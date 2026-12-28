import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import { GameTutorial } from "@/components/GameTutorial";
import { makeFighterModel, type FighterModel } from "@/components/fighting3d/fighter-model";
import { fightSounds } from "@/components/fighting3d/sounds";
import {
  THODA,
  createThoda,
  shootArrow,
  type ShotOutcome,
  type ThodaState,
} from "@/lib/thoda-game";

/**
 * "Thoda" — the Baisakhi archery contest of the Himachal hills, in 3D.
 *
 * Move the crosshair over the target's legs and click to loose a blunt arrow.
 * A hit below the knee counts, above the knee is a foul, and the target hops
 * and kicks its legs to dodge. The rules live in src/lib/thoda-game.ts.
 */

const TARGET_Z = -12;
const BOW_POSITION = new THREE.Vector3(0.5, 1.35, -0.4);

type ThodaApi = {
  shoot: (aim: { x: number; y: number }, outcome: ShotOutcome) => void;
  reset: () => void;
  dispose: () => void;
};

function buildField(canvas: HTMLCanvasElement): ThodaApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xcfe4f5);
  scene.fog = new THREE.Fog(0xcfe4f5, 26, 60);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  camera.position.set(0.4, 2.1, 3.6);
  camera.lookAt(0, 1.1, -6);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x5a6a44, 1));
  const sun = new THREE.DirectionalLight(0xfff2e0, 2);
  sun.position.set(6, 12, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 40;
  scene.add(sun);

  // The Baisakhi fairground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: 0x6f9e5a, roughness: 0.95 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // A line of whitewashed stones at the shooting line
  for (let index = -3; index <= 3; index += 1) {
    const stone = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.9 }),
    );
    stone.scale.set(1.2, 0.6, 1);
    stone.position.set(index * 0.9, 0.08, 0.6);
    scene.add(stone);
  }

  // The target: a straw dummy with two legs below a red knee line
  const target = new THREE.Group();
  target.position.set(0, 0, TARGET_Z);

  const straw = new THREE.MeshStandardMaterial({ color: 0xd9b26a, roughness: 0.9 });
  const legLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.65, 12), straw);
  legLeft.position.set(-0.2, 0.33, 0);
  legLeft.castShadow = true;
  target.add(legLeft);

  const legRight = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.65, 12), straw);
  legRight.position.set(0.2, 0.33, 0);
  legRight.castShadow = true;
  target.add(legRight);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.7, 8, 16), straw);
  body.position.y = 1.3;
  body.castShadow = true;
  target.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), straw);
  head.position.y = 1.95;
  head.castShadow = true;
  target.add(head);

  // The red knee line: hit below it and the point is yours
  const kneeLine = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.05, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xc22a1a, roughness: 0.6 }),
  );
  kneeLine.position.y = THODA.kneeHeight;
  target.add(kneeLine);

  // The wooden frame the dummy stands in front of
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.85 });
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), frameMat);
    post.position.set(side * 1.1, 1.3, -0.3);
    post.castShadow = true;
    target.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.14), frameMat);
  beam.position.set(0, 2.6, -0.3);
  target.add(beam);

  scene.add(target);

  // The archer, with a bow in hand
  const archer: FighterModel = makeFighterModel(0xe07a2c);
  archer.root.position.set(0, 0, 0);
  archer.root.rotation.y = Math.PI / 2;
  scene.add(archer.root);

  const bow = new THREE.Group();
  const bowWood = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.8 });
  const bowArc = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 24, Math.PI), bowWood);
  bowArc.rotation.z = -Math.PI / 2;
  bow.add(bowArc);
  const string = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 1, 6),
    new THREE.MeshStandardMaterial({ color: 0xf5f1e6, roughness: 0.6 }),
  );
  bow.add(string);
  bow.position.set(0.55, 1.35, 0);
  bow.rotation.y = -Math.PI / 2;
  archer.root.add(bow);

  // The arrow, hidden until it is loosed
  const arrow = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.85, 6),
    new THREE.MeshStandardMaterial({ color: 0xb98a4a, roughness: 0.7 }),
  );
  shaft.rotation.x = Math.PI / 2;
  arrow.add(shaft);
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.12, 8),
    new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.5 }),
  );
  tip.rotation.x = -Math.PI / 2;
  tip.position.z = -0.48;
  arrow.add(tip);
  arrow.visible = false;
  scene.add(arrow);

  // ---- animation state ----
  let flying = false;
  let flightTime = 0;
  const flightDuration = 0.45;
  let flightFrom = BOW_POSITION.clone();
  let flightTo = new THREE.Vector3(0, 0.3, TARGET_Z);
  let kickUntil = 0;
  let hitFlash = false;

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

  const clock = new THREE.Clock();
  let frame = 0;

  function render() {
    frame = requestAnimationFrame(render);
    clock.getDelta();
    const time = clock.elapsedTime;

    // The target hops and kicks its legs when hit
    const kicking = time < kickUntil;
    const kick = kicking ? Math.sin((kickUntil - time) * 18) : 0;
    legLeft.rotation.z = kick * 0.9;
    legRight.rotation.z = -kick * 0.9;
    target.position.y = kicking ? Math.abs(Math.sin((kickUntil - time) * 9)) * 0.25 : 0;
    target.rotation.y = kicking ? Math.sin((kickUntil - time) * 12) * 0.15 : 0;

    if (hitFlash) {
      kneeLine.material.color.set(0x22a04a);
    } else {
      kneeLine.material.color.set(0xc22a1a);
    }

    if (flying) {
      flightTime += 1 / 60;
      const t = Math.min(flightTime / flightDuration, 1);
      arrow.position.lerpVectors(flightFrom, flightTo, t);
      // a gentle arc, as a real arrow flies
      arrow.position.y += Math.sin(t * Math.PI) * 0.6;
      arrow.lookAt(flightTo);
      if (t >= 1) {
        flying = false;
        arrow.visible = false;
      }
    }

    renderer.render(scene, camera);
  }
  render();

  return {
    shoot(aim, outcome) {
      flightFrom = BOW_POSITION.clone();
      flightTo = new THREE.Vector3(aim.x, Math.max(aim.y, 0), TARGET_Z);
      flightTime = 0;
      flying = true;
      arrow.visible = true;
      arrow.position.copy(flightFrom);

      if (outcome === "hit") {
        kickUntil = clock.elapsedTime + 0.9;
        hitFlash = true;
        window.setTimeout(() => {
          hitFlash = false;
        }, 500);
      }
    },
    reset() {
      flying = false;
      arrow.visible = false;
      kickUntil = 0;
      hitFlash = false;
      target.position.y = 0;
      target.rotation.y = 0;
      legLeft.rotation.z = 0;
      legRight.rotation.z = 0;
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

const THODA_TUTORIAL = [
  { title: "Aim", text: "Move the mouse to put the crosshair on the target's legs." },
  {
    title: "Shoot",
    text: "Click to loose an arrow. Below the red knee line scores; above it is a foul.",
  },
  { title: "Win the round", text: "Three hits out of five arrows win it." },
];

export function ThodaGame({ onCorrect }: { onCorrect: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apiRef = useRef<ThodaApi | null>(null);
  const stateRef = useRef<ThodaState>(createThoda());
  const aimRef = useRef({ x: 0, y: 0.3 });
  const doneRef = useRef(false);
  const onCorrectRef = useRef(onCorrect);
  onCorrectRef.current = onCorrect;

  const [state, setState] = useState<ThodaState>(createThoda());
  const [message, setMessage] = useState("Aim at the legs below the red line and click to shoot.");
  const [crosshair, setCrosshair] = useState<{ x: number; y: number } | null>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let api: ThodaApi;
    try {
      api = buildField(canvas);
    } catch {
      setWebglError(true);
      return;
    }
    apiRef.current = api;

    return () => {
      api.dispose();
      apiRef.current = null;
    };
  }, []);

  const aimFromEvent = useCallback((event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    const x = (nx - 0.5) * 2.6;
    const y = (1 - ny) * 2.6 - 0.25;
    aimRef.current = { x, y };
    setCrosshair({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  }, []);

  const shoot = useCallback(() => {
    const current = stateRef.current;
    if (current.status !== "shooting") return;

    const result = shootArrow(current, aimRef.current);
    stateRef.current = result.state;
    setState(result.state);
    setMessage(result.message);
    apiRef.current?.shoot(aimRef.current, result.outcome);

    if (result.outcome === "hit") fightSounds.thud();
    else fightSounds.swish();

    if (result.state.status === "won" && !doneRef.current) {
      doneRef.current = true;
      fightSounds.bell();
      onCorrectRef.current();
    }
  }, []);

  function restart() {
    stateRef.current = createThoda();
    setState(stateRef.current);
    doneRef.current = false;
    setMessage("Aim at the legs below the red line and click to shoot.");
    apiRef.current?.reset();
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#cfe4f5]">
        {webglError ? (
          <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
            3D needs WebGL, which this browser has turned off.
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="block h-full w-full cursor-crosshair"
            onPointerMove={aimFromEvent}
            onPointerLeave={() => setCrosshair(null)}
            onPointerDown={(event) => {
              aimFromEvent(event);
              shoot();
            }}
            aria-label="Thoda archery range: aim at the legs and click to shoot"
          />
        )}

        <GameTutorial id="thoda" steps={THODA_TUTORIAL} />

        {/* Crosshair */}
        {crosshair && state.status === "shooting" && (
          <div
            className="pointer-events-none absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground/80"
            style={{ left: crosshair.x, top: crosshair.y }}
          >
            <span className="absolute left-1/2 top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" />
          </div>
        )}

        {/* Score */}
        <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-background/80 px-3 py-1 text-xs font-semibold">
          Arrows {state.arrowsLeft} · Hits {state.hits}/{THODA.needed}
        </div>

        {state.status !== "shooting" && (
          <div className="absolute inset-0 grid place-items-center bg-background/60">
            <div className="rounded-2xl border bg-card px-6 py-4 text-center">
              <p className="font-display text-3xl">
                {state.status === "won" ? "You win the Thoda round!" : "The other side wins"}
              </p>
              <Button className="mt-3" size="sm" onClick={restart}>
                <RotateCcw />
                Shoot again
              </Button>
            </div>
          </div>
        )}
      </div>

      <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {message}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={shoot} disabled={state.status !== "shooting"}>
          Shoot
        </Button>
        <Button size="sm" variant="ghost" onClick={restart}>
          <RotateCcw />
          Start over
        </Button>
        <p className="text-xs text-muted-foreground">
          Move the mouse over the target, click to loose an arrow. Below the red knee line scores.
        </p>
      </div>
    </div>
  );
}
