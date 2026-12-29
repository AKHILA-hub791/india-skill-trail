import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Volume2 } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import { useBulbul } from "@/components/ListenButton";
import { loadStreetGround, loadStreetModel, loadStreetSky } from "@/lib/three-assets";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as skeletonClone } from "three/examples/jsm/utils/SkeletonUtils.js";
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
      api = buildStreet(canvas, placeId);
    } catch {
      return;
    }
    apiRef.current = api;
    return () => {
      api.dispose();
      apiRef.current = null;
    };
  }, [placeId]);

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

type GoodsKind = "vegetables" | "fruits" | "flowers" | "food";

/** A crate of the stall's goods, in the colours of that kind of thing. */
function addGoods(scene: THREE.Scene, x: number, z: number, kind: GoodsKind, turn: number): void {
  const colours: Record<GoodsKind, number[]> = {
    vegetables: [0x3f8a3a, 0xd9822b, 0xc0392b, 0x6f9e4a, 0xe0b93a],
    fruits: [0xe0b93a, 0xd9822b, 0xc0392b, 0x8a4fb5, 0x9acd32],
    flowers: [0xe05a9a, 0xf2e6a0, 0xd94f4f, 0xffffff, 0xb56fd9],
    food: [0xb5651d, 0xd9a441, 0x8a5a34, 0xc0392b, 0xe0a12a],
  };

  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.3, 0.8),
    new THREE.MeshStandardMaterial({ color: 0xb98a54, roughness: 0.9 }),
  );
  crate.position.set(x, 1.02, z + 0.75);
  crate.rotation.y = turn;
  crate.castShadow = true;
  scene.add(crate);

  const palette = colours[kind];
  for (let item = 0; item < 9; item += 1) {
    const colour = palette[item % palette.length] ?? 0xd9822b;
    const isFlower = kind === "flowers";
    const piece = new THREE.Mesh(
      isFlower
        ? new THREE.SphereGeometry(0.1, 8, 6)
        : kind === "food"
          ? new THREE.BoxGeometry(0.2, 0.12, 0.2)
          : new THREE.SphereGeometry(0.13, 10, 8),
      new THREE.MeshStandardMaterial({ color: colour, roughness: 0.7 }),
    );
    piece.position.set(
      x + ((item % 3) - 1) * 0.42,
      1.24 + (isFlower ? 0.05 : 0),
      z + 0.75 + (Math.floor(item / 3) - 1) * 0.26,
    );
    piece.castShadow = true;
    scene.add(piece);
  }
}

/** The 3D street, built from the CC0 models in src/assets/street. */
function buildStreet(
  canvas: HTMLCanvasElement,
  placeId: string,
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
    // The main stall, and a few more down the street — vegetables, fruit, flowers and hot food
    const stalls: { x: number; z: number; turn: number; goods: GoodsKind }[] = [
      { x: side * -4.6, z: -7.6, turn: 0.35, goods: "vegetables" },
      { x: side * -8.8, z: -5.2, turn: 0.9, goods: "fruits" },
      { x: side * 8.6, z: -5.8, turn: -0.8, goods: "flowers" },
      { x: side * -2.6, z: -3.2, turn: 0.15, goods: "food" },
    ];
    loadStreetModel("market-stall", (gltf) => {
      for (const stall of stalls) {
        const model = gltf.scene.clone(true);
        model.position.set(stall.x, 0, stall.z);
        model.rotation.y = stall.turn;
        scene.add(model);
        addGoods(scene, stall.x, stall.z, stall.goods, stall.turn);
      }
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
  let playerMarker: THREE.Mesh | null = null;
  const walkers: {
    person: THREE.Object3D;
    from: number;
    to: number;
    speed: number;
    phase: number;
  }[] = [];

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

    // A marker over your head and a ring at your feet, so you can find yourself
    const marker = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.42, 4),
      new THREE.MeshStandardMaterial({
        color: 0xffd23f,
        emissive: 0xffb703,
        emissiveIntensity: 0.6,
        roughness: 0.4,
      }),
    );
    marker.rotation.x = Math.PI;
    marker.position.set(0, 2.35, 0);
    playerModel.add(marker);
    playerMarker = marker;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.05, 8, 28),
      new THREE.MeshStandardMaterial({
        color: 0xffd23f,
        emissive: 0xffb703,
        emissiveIntensity: 0.5,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.05, 0);
    playerModel.add(ring);

    // Passers-by: the same figure cloned about the street, each with its own idle
    const idleClip = gltf.animations.find((animation) => animation.name === "Idle");
    const walkClip = gltf.animations.find((animation) => animation.name === "Walk");
    const crowd: [number, number, number][] = [
      [-3.4, -3.2, 0.5],
      [3.6, -2.4, -0.8],
      [-5.8, -0.4, 1.9],
      [6.2, -1.6, -2.2],
      [-2.2, -6.4, 0.2],
    ];
    // A vendor behind each of the extra stalls
    const vendors: [number, number, number][] = [
      [side * -8.4, -5.9, 0.6],
      [side * 8.2, -6.5, -0.9],
      [side * -2.4, -3.9, 0.1],
    ];

    const people = [...crowd, ...vendors];

    people.forEach(([x, z, turn], index) => {
      const person = skeletonClone(gltf.scene) as THREE.Object3D;
      person.position.set(x, 0, z);
      person.rotation.y = turn;
      person.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
      });
      scene.add(person);

      const walker = index % 2 === 1 && walkClip;
      const clip = walker ? walkClip : idleClip;
      if (!clip) return;
      const mixer = new THREE.AnimationMixer(person);
      mixers.push(mixer);
      const action = mixer.clipAction(clip);
      action.time = index * 0.4;
      action.play();
      if (walker) {
        // The walkers pace up and down the pavement
        walkers.push({
          person,
          from: x - 2.4,
          to: x + 2.4,
          speed: 0.35 + index * 0.05,
          phase: index,
        });
      }
    });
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

    // The marker over your head bobs, so you are easy to find
    if (playerMarker) {
      playerMarker.position.y = 2.35 + Math.sin(time * 3) * 0.08;
      playerMarker.rotation.y = time * 1.4;
    }

    // The walkers pace up and down the pavement
    for (const walker of walkers) {
      const span = walker.to - walker.from;
      const progress = (Math.sin(time * walker.speed + walker.phase) + 1) / 2;
      walker.person.position.x = walker.from + span * progress;
      walker.person.rotation.y = Math.cos(time * walker.speed + walker.phase) > 0 ? 1.5 : -1.5;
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
