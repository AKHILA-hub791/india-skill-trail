import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Volume2 } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import { useBulbul } from "@/components/ListenButton";
import {
  animateFighter,
  makeFighterModel,
  type FighterModel,
} from "@/components/fighting3d/fighter-model";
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
  placeName,
  phrases,
  languageCode,
  onCorrect,
}: {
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
      api = buildStreet(canvas);
    } catch {
      return;
    }
    apiRef.current = api;
    return () => {
      api.dispose();
      apiRef.current = null;
    };
  }, []);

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

/** The 3D street: shop front, awning, crates of produce, the shopkeeper and you. */
function buildStreet(canvas: HTMLCanvasElement): {
  react: (good: boolean) => void;
  dispose: () => void;
} {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbfe3f2);
  scene.fog = new THREE.Fog(0xcfe6f2, 26, 70);

  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 200);
  camera.position.set(0, 3.4, 8.6);
  camera.lookAt(0, 1.5, -2);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b7a55, 0.9));
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
  sun.position.set(-6, 12, 6);
  sun.castShadow = true;
  scene.add(sun);

  // The road and the footpath
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 14),
    new THREE.MeshStandardMaterial({ color: 0x9a9c9f, roughness: 0.95 }),
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, 2);
  road.receiveShadow = true;
  scene.add(road);

  const footpath = new THREE.Mesh(
    new THREE.BoxGeometry(60, 0.3, 12),
    new THREE.MeshStandardMaterial({ color: 0xd9c9a8, roughness: 0.95 }),
  );
  footpath.position.set(0, 0.15, -6);
  footpath.receiveShadow = true;
  scene.add(footpath);

  // The shop: wall, shutter, awning, counter and crates of produce
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(14, 7, 0.6),
    new THREE.MeshStandardMaterial({ color: 0xe8d6b8, roughness: 0.9 }),
  );
  wall.position.set(0, 3.5, -9.4);
  wall.receiveShadow = true;
  scene.add(wall);

  const shutter = new THREE.Mesh(
    new THREE.BoxGeometry(8, 4, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x2f5d3a, roughness: 0.8 }),
  );
  shutter.position.set(0, 2.4, -9.05);
  scene.add(shutter);

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(9.4, 0.25, 3.4),
    new THREE.MeshStandardMaterial({ color: 0xd9542f, roughness: 0.85 }),
  );
  awning.position.set(0, 4.6, -7.6);
  awning.rotation.x = -0.12;
  awning.castShadow = true;
  scene.add(awning);

  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(8, 1.1, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.9 }),
  );
  counter.position.set(0, 0.55, -8.2);
  counter.castShadow = true;
  scene.add(counter);

  const produceColours = [0xd9822b, 0xc0392b, 0x6f9e4a, 0xe0b93a, 0x7a4fb5];
  for (let crate = 0; crate < 5; crate += 1) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.5, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xb98a54, roughness: 0.9 }),
    );
    box.position.set(-3.2 + crate * 1.6, 1.35, -8.1);
    scene.add(box);
    for (let item = 0; item < 5; item += 1) {
      const fruit = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 8),
        new THREE.MeshStandardMaterial({
          color: produceColours[(crate + item) % produceColours.length] ?? 0xd9822b,
          roughness: 0.7,
        }),
      );
      fruit.position.set(
        -3.5 + crate * 1.6 + (item % 3) * 0.28,
        1.68,
        -8.25 + Math.floor(item / 3) * 0.3,
      );
      scene.add(fruit);
    }
  }

  // A tree on either side
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f7a3a, roughness: 0.9 });
  for (const x of [-9, 9]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 4.4, 8), trunkMat);
    trunk.position.set(x, 2.2, -4.4);
    trunk.castShadow = true;
    scene.add(trunk);
    for (let blob = 0; blob < 3; blob += 1) {
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.9 - blob * 0.35, 12, 10), leafMat);
      crown.position.set(x + (blob - 1) * 0.7, 4.6 + blob * 0.7, -4.4);
      crown.castShadow = true;
      scene.add(crown);
    }
  }

  // The shopkeeper behind the counter and you in front of it
  const keeper: FighterModel = makeFighterModel(0xe07a2c);
  keeper.root.position.set(0, 0.1, -8.9);
  keeper.root.rotation.y = -Math.PI / 2;
  keeper.root.scale.setScalar(1.15);
  scene.add(keeper.root);

  const you: FighterModel = makeFighterModel(0x2f6b3a);
  you.root.position.set(0, 0.3, -5.2);
  you.root.rotation.y = -Math.PI / 2;
  scene.add(you.root);

  const clock = new THREE.Clock();
  let frame = 0;
  let nodUntil = 0;
  let shakeUntil = 0;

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
    clock.getDelta();
    const time = clock.elapsedTime;

    animateFighter(keeper, {
      action: time < nodUntil ? "block" : "idle",
      actionLeft: 0,
      actionTime: time,
      walkPhase: time * 1.6,
      time,
    });
    animateFighter(you, {
      action: time < shakeUntil ? "hit" : "idle",
      actionLeft: 0,
      actionTime: time,
      walkPhase: time * 1.6,
      time,
    });

    keeper.root.position.y = 0.1 + Math.sin(time * 1.6) * 0.01;
    renderer.render(scene, camera);
  }
  render();

  return {
    react(good) {
      const now = clock.elapsedTime;
      if (good) nodUntil = now + 0.9;
      else shakeUntil = now + 0.7;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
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
