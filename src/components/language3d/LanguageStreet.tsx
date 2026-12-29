import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Volume2 } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import { useBulbul } from "@/components/ListenButton";
import { loadStreetGround, loadStreetModel, loadStreetSky } from "@/lib/three-assets";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { streetLook } from "@/data/streets";
import type { SpeechLanguageCode } from "@/lib/bulbul";

/**
 * The language street — a shop on the corner, the way you would really use the
 * words: the shopkeeper says what he needs, and you answer in the state's
 * language. Three exchanges and the language skill is ticked.
 */

export type StreetPhrase = { phrase: string; meaning: string };

export type Round = { prompt: string; answer: StreetPhrase; options: StreetPhrase[] };

/** Take three phrases and shuffle two wrong options under each. */
export function buildRounds(phrases: StreetPhrase[]): Round[] {
  const picked = phrases
    .filter((item) => item.phrase.length > 2 && item.meaning.length > 2)
    .slice(0, 3);

  return picked.map((answer, index) => {
    const others = phrases.filter((item) => item.phrase !== answer.phrase);
    const wrong = [
      others[(index * 2) % others.length],
      others[(index * 2 + 1) % others.length],
    ].filter((item): item is StreetPhrase => Boolean(item));
    const options = [answer, ...wrong].sort((a, b) => a.phrase.localeCompare(b.phrase));
    return { prompt: answer.meaning, answer, options };
  });
}

export function LanguageStreet({
  placeId,
  placeName,
  phrases,
  languageCode,
  onCorrect,
}: {
  placeId: string;
  placeName: string;
  phrases: StreetPhrase[];
  languageCode: SpeechLanguageCode;
  onCorrect: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apiRef = useRef<{ react: (good: boolean) => void; dispose: () => void } | null>(null);
  const [rounds] = useState(() => buildRounds(phrases));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const bulbul = useBulbul();

  const round = rounds[index];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let api: { react: (good: boolean) => void; dispose: () => void };
    try {
      api = buildStreet(canvas, placeId, placeName);
    } catch {
      return;
    }
    apiRef.current = api;
    return () => {
      api.dispose();
      apiRef.current = null;
    };
  }, [placeId, placeName]);

  const choose = useCallback(
    (option: StreetPhrase) => {
      if (!round || done) return;
      if (option.phrase === round.answer.phrase) {
        apiRef.current?.react(true);
        void bulbul.speak(option.phrase, languageCode, `street:${option.phrase}`);
        setWrong([]);
        if (index + 1 >= rounds.length) {
          setDone(true);
          onCorrect();
        } else {
          setIndex(index + 1);
        }
      } else {
        apiRef.current?.react(false);
        setWrong((prev) => [...prev, option.phrase]);
      }
    },
    [bulbul, done, index, languageCode, onCorrect, round, rounds.length],
  );

  function restart() {
    setIndex(0);
    setWrong([]);
    setDone(false);
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#bfe3f2]">
        <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />

        <div className="pointer-events-none absolute left-2 top-2 rounded-full bg-background/85 px-3 py-1 text-xs font-semibold">
          {placeName} · the shop on the corner
        </div>

        {done ? (
          <div className="absolute inset-0 grid place-items-center bg-background/70 p-4">
            <div className="rounded-2xl border bg-card px-6 py-5 text-center shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Bazaar
              </p>
              <p className="mt-1 font-display text-3xl">You spoke it!</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Three exchanges with the shopkeeper — that&apos;s the language skill ticked.
              </p>
              <Button className="mt-4" size="sm" variant="outline" onClick={restart}>
                <RotateCcw /> Play again
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      {round && !done ? (
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            The shopkeeper says
          </p>
          <p className="mt-1 font-medium">
            {round.prompt} <span className="text-muted-foreground">— say it in the language</span>
          </p>

          <div className="mt-3 grid gap-2">
            {round.options.map((option) => {
              const missed = wrong.includes(option.phrase);
              return (
                <button
                  key={option.phrase}
                  type="button"
                  disabled={missed}
                  onClick={() => choose(option)}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                    missed
                      ? "border-destructive/40 text-muted-foreground line-through"
                      : "hover:border-primary hover:bg-accent/50"
                  }`}
                >
                  <span>{option.phrase}</span>
                  <Volume2 className="size-4 shrink-0 text-muted-foreground" />
                </button>
              );
            })}
          </div>

          <p className="mt-3 min-h-5 text-sm text-muted-foreground" aria-live="polite">
            {wrong.length > 0
              ? "Not that one — the shopkeeper tilts his head. Try again."
              : `Round ${index + 1} of ${rounds.length}. Pick the phrase that means it.`}
          </p>
        </div>
      ) : null}
    </div>
  );
}

/** A painted board with the state's name, hung over the shop. */
function signTexture(name: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#7a2f1f";
    context.fillRect(0, 0, 512, 160);
    context.strokeStyle = "#f0d79a";
    context.lineWidth = 6;
    context.strokeRect(10, 10, 492, 140);
    context.fillStyle = "#f6e7c8";
    context.font = "bold 68px Georgia, 'Times New Roman', serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(name, 256, 84, 440);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** The 3D street, built from the CC0 models in src/assets/street. */
function buildStreet(
  canvas: HTMLCanvasElement,
  placeId: string,
  placeName: string,
): {
  react: (good: boolean) => void;
  dispose: () => void;
} {
  const look = streetLook(placeId);

  /** A small seeded random, so each state's street is laid out the same way each time. */
  let seed = 0;
  for (const char of placeId) seed = (seed * 31 + char.charCodeAt(0)) % 100000;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(look.fog, 40, 120);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 400);
  camera.position.set(0, 3.2, 8.4);
  camera.lookAt(0, 1.4, -4);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b7a55, 0.7));
  renderer.toneMappingExposure = 0.75 + look.sunPower * 0.14;

  const sun = new THREE.DirectionalLight(0xfff1d6, look.sunPower);
  sun.position.set(-8, 14, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -18;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -18;
  sun.shadow.camera.far = 60;
  scene.add(sun);

  // The sunny sky lights the street and shows behind it
  loadStreetSky((sky) => {
    scene.environment = sky;
    scene.background = sky;
    scene.backgroundIntensity = 0.9;
  });

  // The ground: leafy grass in the plains and hills, sand on the coast and in the desert
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    loadStreetGround(look.ground, 20),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;
  scene.add(grass);

  if (look.water) {
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 60),
      new THREE.MeshStandardMaterial({ color: 0x3f86a8, roughness: 0.15, metalness: 0.3 }),
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -0.05, -40);
    scene.add(sea);
  }

  loadStreetModel("road-tile", (gltf) => {
    for (let tile = -2; tile <= 2; tile += 1) {
      const road = gltf.scene.clone(true);
      road.position.set(tile * 6, 0, 1);
      scene.add(road);
    }
  });

  loadStreetModel("pavement-tile", (gltf) => {
    for (let tile = -3; tile <= 3; tile += 1) {
      const kerb = gltf.scene.clone(true);
      kerb.position.set(tile * 3, 0, -2.6);
      scene.add(kerb);
    }
  });

  // The signboard over the shop, in the state's name
  if (look.shop) {
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 1.35),
      new THREE.MeshStandardMaterial({ map: signTexture(placeName), roughness: 0.85 }),
    );
    board.position.set(look.mirror ? -5.2 : 0, 4.1, -10.3);
    scene.add(board);
  }

  const side = look.mirror ? -1 : 1;

  // The shop and the stall
  if (look.shop) {
    loadStreetModel("shopfront", (gltf) => {
      const shop = gltf.scene;
      shop.position.set(side * 1.4, 0, -11.5);
      shop.rotation.y = Math.PI;
      shop.scale.setScalar(1.15);
      scene.add(shop);
    });
  }

  if (look.stall) {
    loadStreetModel("market-stall", (gltf) => {
      const stall = gltf.scene;
      stall.position.set(side * -4.6, 0, -7.6);
      stall.rotation.y = 0.35;
      scene.add(stall);
    });
  }

  // A parked rickshaw and a scooter
  if (look.rickshaw) {
    loadStreetModel("auto-rickshaw", (gltf) => {
      const rickshaw = gltf.scene;
      rickshaw.position.set(side * -5.4, 0, 1.4);
      rickshaw.rotation.y = 0.5;
      scene.add(rickshaw);
    });
  }

  if (look.scooter) {
    loadStreetModel("scooter", (gltf) => {
      const scooter = gltf.scene;
      scooter.position.set(side * 5.4, 0, 0.4);
      scooter.rotation.y = -0.7;
      scene.add(scooter);
    });
  }

  if (look.bench) {
    loadStreetModel("bench", (gltf) => {
      const seat = gltf.scene;
      seat.position.set(side * 4.2, 0, -3.4);
      seat.rotation.y = -0.3;
      scene.add(seat);
    });
  }

  // Lamps, trees and bushes along the kerb, laid out per state
  if (look.lamps) {
    loadStreetModel("street-lamp", (gltf) => {
      for (const x of [-7.4, 7.4]) {
        const lamp = gltf.scene.clone(true);
        lamp.position.set(x, 0, -2.2);
        scene.add(lamp);
      }
    });
  }

  loadStreetModel("tree", (gltf) => {
    for (let tree = 0; tree < look.trees; tree += 1) {
      const planting = gltf.scene.clone(true);
      const side = tree % 2 === 0 ? -1 : 1;
      const x = side * (6.5 + random() * 7);
      const z = -2 - random() * 14;
      planting.position.set(x, 0, z);
      planting.scale.setScalar(0.9 + random() * 0.5);
      planting.rotation.y = random() * Math.PI * 2;
      scene.add(planting);
    }
  });

  loadStreetModel("bush", (gltf) => {
    for (let shrub = 0; shrub < look.bushes; shrub += 1) {
      const plant = gltf.scene.clone(true);
      plant.position.set((random() - 0.5) * 18, 0, -1 - random() * 9);
      plant.rotation.y = random() * Math.PI * 2;
      plant.scale.setScalar(0.8 + random() * 0.5);
      scene.add(plant);
    }
  });

  // The two characters, with their animation clips
  const mixers: THREE.AnimationMixer[] = [];
  let keeperWave: THREE.AnimationAction | null = null;
  let keeperIdle: THREE.AnimationAction | null = null;
  let playerIdle: THREE.AnimationAction | null = null;
  let playerWave: THREE.AnimationAction | null = null;
  let keeperModel: THREE.Object3D | null = null;
  let playerModel: THREE.Object3D | null = null;

  function play(gltf: GLTF, clip: string): THREE.AnimationAction | null {
    const found = gltf.animations.find((animation) => animation.name === clip);
    if (!found) return null;
    const mixer = new THREE.AnimationMixer(gltf.scene);
    mixers.push(mixer);
    return mixer.clipAction(found);
  }

  loadStreetModel("shopkeeper", (gltf) => {
    keeperModel = gltf.scene;
    keeperModel.position.set(0, 0, -8.2);
    scene.add(keeperModel);
    keeperIdle = play(gltf, "Idle");
    keeperWave = play(gltf, "Wave");
    keeperIdle?.play();
  });

  loadStreetModel("player", (gltf) => {
    playerModel = gltf.scene;
    playerModel.position.set(0, 0, -4.6);
    playerModel.rotation.y = Math.PI;
    scene.add(playerModel);
    playerIdle = play(gltf, "Idle");
    playerWave = play(gltf, "Interact") ?? play(gltf, "Wave");
    playerIdle?.play();
  });

  const clock = new THREE.Clock();
  let frame = 0;

  function resize() {
    const parent = canvas.parentElement;
    const width = parent?.clientWidth ?? 0;
    const height = parent?.clientHeight ?? 0;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();
  const observer = new ResizeObserver(resize);
  if (canvas.parentElement) observer.observe(canvas.parentElement);

  function render() {
    frame = requestAnimationFrame(render);
    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    for (const mixer of mixers) mixer.update(delta);

    // A small nod from the shopkeeper while he greets you
    if (keeperModel) {
      keeperModel.position.y = Math.sin(time * 1.6) * 0.02;
    }

    renderer.render(scene, camera);
  }
  render();

  return {
    react(good) {
      if (good) {
        keeperIdle?.fadeOut(0.2);
        keeperWave?.reset().fadeIn(0.2).play();
        window.setTimeout(() => {
          keeperWave?.fadeOut(0.3);
          keeperIdle?.reset().fadeIn(0.3).play();
        }, 1200);
      } else {
        playerWave?.reset().fadeIn(0.15).play();
        window.setTimeout(() => {
          playerWave?.fadeOut(0.2);
          playerIdle?.reset().fadeIn(0.2).play();
        }, 600);
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      for (const mixer of mixers) mixer.stopAllAction();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else material?.dispose?.();
      });
      renderer.dispose();
    },
  };
}
