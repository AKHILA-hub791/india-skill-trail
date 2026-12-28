import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import { GameTutorial } from "@/components/GameTutorial";
import { fightingArt, type FightingArt } from "@/data/fighting-arts";
import { advanceMatch, createMatch, type Input, type Match } from "@/lib/fight-game";
import { cn } from "@/lib/utils";
import { animateFighter, makeFighterModel, type FighterModel } from "./fighter-model";
import { fightSounds } from "./sounds";

/**
 * "Fight it in 3D" — a real-time bout on the akhada mat.
 *
 * You move with WASD or the arrow keys (or the pad below), punch with J, kick
 * with K and hold L to block; the rival moves and fights back. The rules live
 * in src/lib/fight-game.ts and are tested there; this file draws them.
 */

type ArenaApi = {
  render: (match: Match, time: number, dt: number) => void;
  dispose: () => void;
};

function buildArena(canvas: HTMLCanvasElement, config: FightingArt): ArenaApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd9e6f2);
  scene.fog = new THREE.Fog(0xd9e6f2, 24, 48);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 3.4, 10);
  camera.lookAt(0, 1.1, 0);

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
    new THREE.MeshStandardMaterial({ color: config.mat, roughness: 0.95 }),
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

  // The two fighters
  const player: FighterModel = makeFighterModel(0xe07a2c, config.weapon);
  scene.add(player.root);

  const rival: FighterModel = makeFighterModel(0x4a7fc1, config.weapon);
  scene.add(rival.root);

  let walkPhase = 0;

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

  function faceTowards(model: FighterModel, dx: number, dz: number) {
    if (Math.hypot(dx, dz) < 0.0001) return;
    // Models are built facing +x; turning about Y points +x at (dx, dz).
    model.root.rotation.y = Math.atan2(-dz, dx);
  }

  function render(match: Match, time: number, dt: number) {
    player.root.position.set(match.player.x, 0, match.player.z);
    rival.root.position.set(match.rival.x, 0, match.rival.z);

    faceTowards(player, match.rival.x - match.player.x, match.rival.z - match.player.z);
    faceTowards(rival, match.player.x - match.rival.x, match.player.z - match.rival.z);

    if (match.player.action === "walk" || match.rival.action === "walk") walkPhase += dt * 9;

    animateFighter(player, {
      action: match.player.action,
      actionLeft: match.player.actionLeft,
      actionTime: 0.4,
      walkPhase,
      time,
    });
    animateFighter(rival, {
      action: match.rival.action,
      actionLeft: match.rival.actionLeft,
      actionTime: 0.4,
      walkPhase: walkPhase + Math.PI,
      time,
    });

    renderer.render(scene, camera);
  }

  return {
    render,
    dispose() {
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

const KEY_MOVES: Record<string, "left" | "right" | "up" | "down"> = {
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
  arrowup: "up",
  w: "up",
  arrowdown: "down",
  s: "down",
};

const FIGHT_TUTORIAL = [
  { title: "Move", text: "WASD or the arrow keys to walk around the mat — or use the pad below." },
  { title: "Strike", text: "J to punch and K to kick. Get close to your rival first." },
  { title: "Guard", text: "Hold L to block. Drain the rival's health bar to win the bout." },
];

export function FightGame({ art, onCorrect }: { art: string; onCorrect: () => void }) {
  const config = fightingArt(art);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<Input>({ moveX: 0, moveZ: 0, punch: false, kick: false, block: false });
  const matchRef = useRef<Match>(createMatch());
  const doneRef = useRef(false);
  const onCorrectRef = useRef(onCorrect);
  onCorrectRef.current = onCorrect;

  const [hud, setHud] = useState({
    player: 100,
    rival: 100,
    status: "fighting" as Match["status"],
  });
  const [message, setMessage] = useState(`${art}: ${config.note}`);
  const [webglError, setWebglError] = useState(false);

  const heldKeys = useRef(new Set<string>());
  const pad = useRef({ left: false, right: false, up: false, down: false });

  const syncMove = useCallback(() => {
    const input = inputRef.current;
    const keys = heldKeys.current;
    const left = keys.has("left") || pad.current.left;
    const right = keys.has("right") || pad.current.right;
    const up = keys.has("up") || pad.current.up;
    const down = keys.has("down") || pad.current.down;
    input.moveX = (right ? 1 : 0) - (left ? 1 : 0);
    input.moveZ = (down ? 1 : 0) - (up ? 1 : 0);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      const move = KEY_MOVES[key];
      if (move) {
        heldKeys.current.add(move);
        syncMove();
        return;
      }
      if (key === "j") inputRef.current.punch = true;
      if (key === "k") inputRef.current.kick = true;
      if (key === "l" || key === "shift") inputRef.current.block = true;
    }
    function onKeyUp(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      const move = KEY_MOVES[key];
      if (move) {
        heldKeys.current.delete(move);
        syncMove();
        return;
      }
      if (key === "j") inputRef.current.punch = false;
      if (key === "k") inputRef.current.kick = false;
      if (key === "l" || key === "shift") inputRef.current.block = false;
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [syncMove]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let arena: ArenaApi;
    try {
      arena = buildArena(canvas, config);
    } catch {
      setWebglError(true);
      return;
    }

    let frame = 0;
    let last = performance.now();
    let time = 0;
    let lastHud = { player: 100, rival: 100, status: "fighting" as Match["status"] };

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;

      const match = matchRef.current;
      const before = {
        playerAction: match.player.action,
        rivalAction: match.rival.action,
        playerHealth: match.player.health,
        rivalHealth: match.rival.health,
      };

      if (match.status === "fighting") advanceMatch(match, inputRef.current, dt);

      if (match.player.action !== before.playerAction) {
        if (match.player.action === "punch" || match.player.action === "kick") fightSounds.swish();
      }
      if (match.rival.action !== before.rivalAction) {
        if (match.rival.action === "punch" || match.rival.action === "kick") fightSounds.swish();
      }
      if (match.player.health < before.playerHealth || match.rival.health < before.rivalHealth) {
        fightSounds.thud();
      }

      arena.render(match, time, dt);

      if (
        match.player.health !== lastHud.player ||
        match.rival.health !== lastHud.rival ||
        match.status !== lastHud.status
      ) {
        lastHud = { player: match.player.health, rival: match.rival.health, status: match.status };
        setHud(lastHud);
      }

      if (match.status !== "fighting" && !doneRef.current) {
        doneRef.current = true;
        fightSounds.bell();
        if (match.status === "won") {
          setMessage(`You win the ${art} bout!`);
          onCorrectRef.current();
        } else {
          setMessage("Your rival wins this bout. Try again.");
        }
      }
    }

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      arena.dispose();
    };
  }, [art, config]);

  function restart() {
    matchRef.current = createMatch();
    doneRef.current = false;
    setHud({ player: 100, rival: 100, status: "fighting" });
    setMessage(`${art}: ${config.note}`);
  }

  function pressMove(direction: "left" | "right" | "up" | "down", down: boolean) {
    pad.current[direction] = down;
    syncMove();
  }

  function tap(action: "punch" | "kick") {
    inputRef.current[action] = true;
    window.setTimeout(() => {
      inputRef.current[action] = false;
    }, 120);
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#d9e6f2]">
        {webglError ? (
          <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
            3D needs WebGL, which this browser has turned off.
          </div>
        ) : (
          <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
        )}

        <GameTutorial id="fighting" steps={FIGHT_TUTORIAL} />

        {/* Health bars over the arena */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center gap-3 text-xs font-semibold">
          <div className="flex-1">
            <div className="mb-1 flex justify-between text-foreground/80">
              <span>You</span>
              <span>{hud.player}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-background/70">
              <div
                className="h-full rounded-full bg-success transition-[width] duration-200"
                style={{ width: `${hud.player}%` }}
              />
            </div>
          </div>
          <div className="flex-1">
            <div className="mb-1 flex justify-between text-foreground/80">
              <span>{art}</span>
              <span>{hud.rival}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-background/70">
              <div
                className="h-full rounded-full bg-destructive transition-[width] duration-200"
                style={{ width: `${hud.rival}%` }}
              />
            </div>
          </div>
        </div>

        {hud.status !== "fighting" && (
          <div className="absolute inset-0 grid place-items-center bg-background/60">
            <div className="rounded-2xl border bg-card px-6 py-4 text-center">
              <p className="font-display text-3xl">
                {hud.status === "won" ? "You win!" : "You lost"}
              </p>
              <Button className="mt-3" size="sm" onClick={restart}>
                <RotateCcw />
                Rematch
              </Button>
            </div>
          </div>
        )}
      </div>

      <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {message}
      </p>

      {/* Touch / click pad */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-3 gap-1.5">
          <span />
          <Button
            size="sm"
            variant="outline"
            aria-label="Move up"
            onPointerDown={() => pressMove("up", true)}
            onPointerUp={() => pressMove("up", false)}
            onPointerLeave={() => pressMove("up", false)}
          >
            ▲
          </Button>
          <span />
          <Button
            size="sm"
            variant="outline"
            aria-label="Move left"
            onPointerDown={() => pressMove("left", true)}
            onPointerUp={() => pressMove("left", false)}
            onPointerLeave={() => pressMove("left", false)}
          >
            ◀
          </Button>
          <Button
            size="sm"
            variant="outline"
            aria-label="Move down"
            onPointerDown={() => pressMove("down", true)}
            onPointerUp={() => pressMove("down", false)}
            onPointerLeave={() => pressMove("down", false)}
          >
            ▼
          </Button>
          <Button
            size="sm"
            variant="outline"
            aria-label="Move right"
            onPointerDown={() => pressMove("right", true)}
            onPointerUp={() => pressMove("right", false)}
            onPointerLeave={() => pressMove("right", false)}
          >
            ▶
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => tap("punch")}>
            {config.strike} (J)
          </Button>
          <Button size="sm" onClick={() => tap("kick")}>
            {config.sweep} (K)
          </Button>
          <Button
            size="sm"
            variant="outline"
            onPointerDown={() => {
              inputRef.current.block = true;
            }}
            onPointerUp={() => {
              inputRef.current.block = false;
            }}
            onPointerLeave={() => {
              inputRef.current.block = false;
            }}
          >
            {config.guard} (L)
          </Button>
          <Button size="sm" variant="ghost" onClick={restart}>
            <RotateCcw />
            Rematch
          </Button>
        </div>
      </div>

      <p className={cn("text-xs text-muted-foreground")}>
        WASD or arrow keys to move · J {config.strike.toLowerCase()} · K{" "}
        {config.sweep.toLowerCase()} · hold L to {config.guard.toLowerCase()}
      </p>
    </div>
  );
}
