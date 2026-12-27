import { useCallback, useEffect, useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import {
  FIGHT_ACTIONS,
  FIGHT_STEPS,
  INITIAL_FIGHT_STATE,
  chooseAction,
  partnerReply,
  type FightAction,
  type FightState,
} from "@/lib/fight-game";
import { cn } from "@/lib/utils";
import { fightSounds } from "./sounds";

/**
 * "Train it in 3D" — the fighting drill on a mud akhada.
 *
 * Two fighters built from simple shapes stand on the mat: the traveller on the
 * left, a partner on the right. The partner's cue tells the traveller which
 * move to make — stance, guard, strike, block, salute — and the figures act it
 * out. The rules live in src/lib/fight-game.ts and are tested there.
 */

type Pose = { armLeft: number; armRight: number; crouch: number; lean: number; step: number };

const IDLE: Pose = { armLeft: 0.3, armRight: 0.3, crouch: 0, lean: 0, step: 0 };

const POSES: Record<FightAction, Pose> = {
  stance: { armLeft: 0.95, armRight: 0.95, crouch: 0.16, lean: 0.04, step: 0.05 },
  guard: { armLeft: 2.05, armRight: 2.05, crouch: 0.08, lean: 0.02, step: 0 },
  strike: { armLeft: 0.45, armRight: 1.75, crouch: 0.05, lean: 0.18, step: 0.45 },
  block: { armLeft: 2.35, armRight: 2.35, crouch: 0.12, lean: -0.05, step: -0.3 },
  salute: { armLeft: 1.25, armRight: 1.25, crouch: 0.02, lean: 0.02, step: 0 },
};

type Fighter = {
  group: THREE.Group;
  armLeft: THREE.Group;
  armRight: THREE.Group;
  torso: THREE.Mesh;
};

function makeFighter(topColor: number): Fighter {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xb5764a, roughness: 0.8 });
  const cloth = new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.85 });

  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.95, 16), cloth);
    leg.position.set(0, 0.5, side * 0.22);
    leg.castShadow = true;
    group.add(leg);
  }

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.55, 8, 16), cloth);
  torso.position.y = 1.28;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), skin);
  head.position.y = 1.9;
  head.castShadow = true;
  group.add(head);

  const arms: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const armGroup = new THREE.Group();
    armGroup.position.set(0, 1.52, side * 0.4);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.85, 14), skin);
    arm.position.y = -0.4;
    arm.castShadow = true;
    armGroup.add(arm);
    group.add(armGroup);
    arms.push(armGroup);
  }

  const [armLeft, armRight] = arms;
  if (!armLeft || !armRight) throw new Error("Fighter arms were not built.");

  return { group, armLeft, armRight, torso };
}

type SceneApi = {
  perform: (who: "player" | "partner", action: FightAction) => void;
  reset: () => void;
  dispose: () => void;
};

function buildArena(canvas: HTMLCanvasElement): SceneApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd9e6f2);
  scene.fog = new THREE.Fog(0xd9e6f2, 22, 44);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 3.2, 9.2);
  camera.lookAt(0, 1.2, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x7a6a58, 0.9));
  const sun = new THREE.DirectionalLight(0xfff2e0, 2.1);
  sun.position.set(4, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 30;
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  // The mud akhada
  const mat = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.6, 0.3, 64),
    new THREE.MeshStandardMaterial({ color: 0xc98f5c, roughness: 0.95 }),
  );
  mat.position.y = -0.15;
  mat.receiveShadow = true;
  scene.add(mat);

  const border = new THREE.Mesh(
    new THREE.TorusGeometry(5.6, 0.14, 12, 80),
    new THREE.MeshStandardMaterial({ color: 0x8a5a35, roughness: 0.85 }),
  );
  border.rotation.x = Math.PI / 2;
  border.position.y = 0.02;
  scene.add(border);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(5.9, 5.9, 1.1, 64, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xb8ad9c,
      roughness: 0.9,
      side: THREE.DoubleSide,
    }),
  );
  wall.position.y = 0.55;
  scene.add(wall);

  // The two fighters, facing each other across the mat
  const player = makeFighter(0xe07a2c);
  player.group.position.set(-1.9, 0, 0);
  scene.add(player.group);

  const partner = makeFighter(0x4a7fc1);
  partner.group.position.set(1.9, 0, 0);
  partner.group.rotation.y = Math.PI;
  scene.add(partner.group);

  const fighters = { player, partner };

  const pose: Record<"player" | "partner", { current: Pose; target: Pose; until: number }> = {
    player: { current: { ...IDLE }, target: IDLE, until: 0 },
    partner: { current: { ...IDLE }, target: IDLE, until: 0 },
  };

  // ---- sizing ----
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

  // ---- the loop ----
  const clock = new THREE.Clock();
  let frame = 0;

  function render() {
    frame = requestAnimationFrame(render);
    // getDelta() is what moves the clock on; without it elapsedTime stays at 0.
    clock.getDelta();
    const time = clock.elapsedTime;

    for (const who of ["player", "partner"] as const) {
      const state = pose[who];
      if (time > state.until) state.target = IDLE;

      const current = state.current;
      const target = state.target;
      current.armLeft += (target.armLeft - current.armLeft) * 0.2;
      current.armRight += (target.armRight - current.armRight) * 0.2;
      current.crouch += (target.crouch - current.crouch) * 0.2;
      current.lean += (target.lean - current.lean) * 0.2;
      current.step += (target.step - current.step) * 0.2;

      const fighter = fighters[who];
      const facing = who === "player" ? 1 : -1;
      fighter.armLeft.rotation.z = current.armLeft;
      fighter.armRight.rotation.z = current.armRight;
      // A little breathing bob, so the fighters never stand frozen
      const breath = Math.sin(time * 2.2 + (who === "player" ? 0 : 1.4)) * 0.02;
      fighter.group.position.y = -current.crouch + breath;
      fighter.group.position.x = (who === "player" ? -1.9 : 1.9) + facing * current.step;
      fighter.torso.rotation.z = current.lean;
      fighter.group.rotation.x = Math.sin(time * 1.6 + (who === "player" ? 0 : 1.4)) * 0.02;
    }

    renderer.render(scene, camera);
  }
  render();

  const api: SceneApi = {
    perform(who, action) {
      pose[who].target = POSES[action];
      pose[who].until = clock.elapsedTime + 1.3;
    },
    reset() {
      for (const who of ["player", "partner"] as const) {
        pose[who].current = { ...IDLE };
        pose[who].target = IDLE;
        pose[who].until = 0;
      }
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

  return api;
}

export function FightGame({ art, onCorrect }: { art: string; onCorrect: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apiRef = useRef<SceneApi | null>(null);

  const [state, setState] = useState<FightState>(INITIAL_FIGHT_STATE);
  const [message, setMessage] = useState(`${art}: step onto the mat and take your stance.`);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;
  const onCorrectRef = useRef(onCorrect);
  onCorrectRef.current = onCorrect;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let api: SceneApi;
    try {
      api = buildArena(canvas);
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

  const apply = useCallback((action: FightAction) => {
    const result = chooseAction(stateRef.current, action);
    setMessage(result.message);

    if (!result.ok) {
      fightSounds.thud();
      apiRef.current?.perform("player", action);
      apiRef.current?.perform("partner", "strike");
      return;
    }

    fightSounds.swish();
    apiRef.current?.perform("player", action);
    apiRef.current?.perform("partner", partnerReply(action));

    stateRef.current = result.state;
    setState(result.state);
    if (result.state.done) {
      fightSounds.bell();
      onCorrectRef.current();
    }
  }, []);

  function restart() {
    stateRef.current = INITIAL_FIGHT_STATE;
    setState(INITIAL_FIGHT_STATE);
    apiRef.current?.reset();
    setMessage(`${art}: step onto the mat and take your stance.`);
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#d9e6f2]">
        {webglError ? (
          <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
            3D needs WebGL, which this browser has turned off. Use the buttons below instead.
          </div>
        ) : (
          <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
        )}
      </div>

      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {art} · training drill
      </p>

      <ol className="space-y-2">
        {FIGHT_STEPS.map((item, index) => {
          const complete = state.done || index < state.stepIndex;
          const active = !state.done && index === state.stepIndex;
          return (
            <li
              key={item.id}
              className={cn(
                "flex items-start gap-3 rounded-lg border px-3 py-2 text-sm",
                active && "border-primary bg-accent/40",
                complete && "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-semibold",
                  complete
                    ? "bg-success text-primary-foreground"
                    : active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted",
                )}
              >
                {complete ? <Check className="size-3" strokeWidth={3} /> : index + 1}
              </span>
              <span className={cn(complete && "line-through")}>{item.prompt}</span>
            </li>
          );
        })}
      </ol>

      <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {message}
      </p>

      <div className="flex flex-wrap gap-2">
        {FIGHT_ACTIONS.map((action) => (
          <Button
            key={action.id}
            size="sm"
            variant="outline"
            disabled={state.done}
            onClick={() => apply(action.id)}
          >
            {action.label}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={restart}>
          <RotateCcw />
          Start over
        </Button>
      </div>
    </div>
  );
}
