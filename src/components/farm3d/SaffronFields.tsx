import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import { Button } from "@/components/ui/button";
import {
  SAFFRON,
  autoTarget,
  buyCorm,
  createSaffron,
  harvestPlot,
  isRipe,
  plantCorm,
  sellThreads,
  tickSaffron,
  waterPlot,
  type SaffronState,
} from "@/lib/saffron-game";

/**
 * Saffron Fields — the farming game for Kashmir, after the picture: a meadow of
 * crocus plots under snow peaks. Plant a corm, water it, harvest the bloom for
 * threads, sell them at a market that moves, buy more corms, and reach the goal.
 * Drag to orbit, scroll to zoom.
 */

type SceneApi = {
  update: (state: SaffronState, time: number) => void;
  dispose: () => void;
};

const PLOT_ROWS = 3;
const PLOT_COLS = 4;
const PLOT_SPACING_X = 4;
const PLOT_SPACING_Z = 3.8;

function plotPosition(index: number): { x: number; z: number } {
  const row = Math.floor(index / PLOT_COLS);
  const col = index % PLOT_COLS;
  return {
    x: -((PLOT_COLS - 1) * PLOT_SPACING_X) / 2 + col * PLOT_SPACING_X,
    z: 1.4 - row * PLOT_SPACING_Z,
  };
}

/** A crocus: purple petals round a little orange stigma. */
function crocus(scale: number): THREE.Group {
  const flower = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x4f8a3a, roughness: 0.9 });
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0x8a5fc8,
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  const stigmaMat = new THREE.MeshStandardMaterial({ color: 0xd9822b, roughness: 0.7 });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 5), stemMat);
  stem.position.y = 0.25;
  flower.add(stem);

  for (let petal = 0; petal < 5; petal += 1) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 5), petalMat);
    leaf.position.y = 0.58;
    leaf.rotation.z = 0.5;
    leaf.rotation.y = (petal / 5) * Math.PI * 2;
    leaf.translateY(0.1);
    leaf.castShadow = true;
    flower.add(leaf);
  }

  for (let stigma = 0; stigma < 3; stigma += 1) {
    const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 4), stigmaMat);
    thread.position.set((stigma - 1) * 0.03, 0.62, 0);
    thread.rotation.z = (stigma - 1) * 0.25;
    flower.add(thread);
  }

  flower.scale.setScalar(scale);
  return flower;
}

function buildScene(canvas: HTMLCanvasElement, onSelect: (index: number) => void): SceneApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x7fc0e8);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 300);
  camera.position.set(0, 7, 12);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.6, -3);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 5;
  controls.maxDistance = 26;
  controls.maxPolarAngle = Math.PI / 2.2;

  const sky = new THREE.HemisphereLight(0xffffff, 0x4a5a3a, 0.9);
  scene.add(sky);
  const sun = new THREE.DirectionalLight(0xfff2dc, 2);
  sun.position.set(-10, 16, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -18;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -18;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 60;
  scene.add(sun);

  // The meadow
  const meadow = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.MeshStandardMaterial({ color: 0x6f9e5a, roughness: 0.98 }),
  );
  meadow.rotation.x = -Math.PI / 2;
  meadow.receiveShadow = true;
  scene.add(meadow);

  // Snow peaks on the horizon
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8a94a0, roughness: 0.95 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.9 });
  for (const [x, z, size] of [
    [-34, -62, 40],
    [0, -72, 54],
    [32, -60, 36],
  ] as [number, number, number][]) {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(size * 0.8, size, 5), rockMat);
    peak.position.set(x, size / 2 - 2, z);
    scene.add(peak);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(size * 0.34, size * 0.42, 5), snowMat);
    cap.position.set(x, size - 2 - size * 0.21, z);
    scene.add(cap);
  }

  // The plots: discs of soil, each with a cluster of crocus that grows
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.98 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.95 });
  const plotMeshes: THREE.Mesh[] = [];
  const plotRings: THREE.Mesh[] = [];
  const plotFlowers: THREE.Group[] = [];

  for (let index = 0; index < SAFFRON.plots; index += 1) {
    const { x, z } = plotPosition(index);
    const soil = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32), soilMat);
    soil.rotation.x = -Math.PI / 2;
    soil.position.set(x, 0.02, z);
    soil.receiveShadow = true;
    soil.userData["plot"] = index;
    scene.add(soil);
    plotMeshes.push(soil);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.12, 6, 32), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, 0.06, z);
    scene.add(rim);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.7, 0.06, 6, 40),
      new THREE.MeshBasicMaterial({ color: 0xffe066 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 0.08, z);
    ring.visible = false;
    scene.add(ring);
    plotRings.push(ring);

    const flowers = new THREE.Group();
    for (let bloom = 0; bloom < 5; bloom += 1) {
      const flower = crocus(1);
      const angle = (bloom / 5) * Math.PI * 2;
      flower.position.set(Math.cos(angle) * 0.7, 0, Math.sin(angle) * 0.7);
      flower.rotation.y = angle;
      flowers.add(flower);
    }
    flowers.position.set(x, 0, z);
    flowers.scale.setScalar(0.001);
    flowers.visible = false;
    scene.add(flowers);
    plotFlowers.push(flowers);
  }

  // Clicking a plot selects it
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function onPointerDown(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(plotMeshes, false)[0];
    const index = hit?.object.userData["plot"];
    if (typeof index === "number") onSelect(index);
  }
  canvas.addEventListener("pointerdown", onPointerDown);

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

  const dayColour = new THREE.Color(0x7fc0e8);
  const nightColour = new THREE.Color(0x1a2438);
  const background = new THREE.Color();

  return {
    update(state, time) {
      controls.update();

      // Day and night: the sky and the sun follow the clock
      const light = Math.max(0, Math.sin(state.day * Math.PI));
      background.copy(nightColour).lerp(dayColour, light);
      scene.background = background;
      sun.intensity = 0.4 + light * 2.2;
      sky.intensity = 0.35 + light * 0.8;

      state.plots.forEach((plot, index) => {
        const flowers = plotFlowers[index];
        const ring = plotRings[index];
        if (flowers) {
          const growth = plot.planted ? Math.max(0.02, plot.growth) : 0;
          flowers.visible = growth > 0.02;
          flowers.scale.setScalar(growth * 1.1);
          flowers.rotation.z = Math.sin(time * 1.6 + index) * 0.03;
        }
        if (ring) ring.visible = index === state.selected;
      });

      renderer.render(scene, camera);
    },
    dispose() {
      observer.disconnect();
      controls.dispose();
      canvas.removeEventListener("pointerdown", onPointerDown);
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

export function SaffronFields({ onCorrect }: { onCorrect: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const stateRef = useRef<SaffronState>(createSaffron());
  const doneRef = useRef(false);
  const onCorrectRef = useRef(onCorrect);
  onCorrectRef.current = onCorrect;

  const [hud, setHud] = useState(() => {
    const state = stateRef.current;
    return {
      coins: state.coins,
      corms: state.corms,
      threads: state.threads,
      price: state.price,
      selected: state.selected,
      ready: state.plots.filter(isRipe).length,
      won: state.won,
    };
  });
  const [message, setMessage] = useState("Plant a corm (1) in a plot to start.");
  const [webglError, setWebglError] = useState(false);

  const apply = useCallback((result: { state: SaffronState; ok: boolean; message: string }) => {
    stateRef.current = result.state;
    setMessage(result.message);
    if (result.state.won && !doneRef.current) {
      doneRef.current = true;
      onCorrectRef.current();
    }
  }, []);

  const act = useCallback(
    (action: "plant" | "water" | "harvest" | "sell" | "buy") => {
      const state = stateRef.current;
      if (action === "sell") return apply(sellThreads(state));
      if (action === "buy") return apply(buyCorm(state));

      const target = state.selected;
      if (action === "plant") return apply(plantCorm(state, target));
      if (action === "water") return apply(waterPlot(state, target));
      return apply(harvestPlot(state, target));
    },
    [apply],
  );

  const select = useCallback((index: number) => {
    stateRef.current = { ...stateRef.current, selected: index };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let api: SceneApi;
    try {
      api = buildScene(canvas, select);
    } catch {
      setWebglError(true);
      return;
    }
    apiRef.current = api;

    const clock = new THREE.Clock();
    let frame = 0;
    let hudTimer = 0;

    function tick() {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.1);
      const time = clock.elapsedTime;

      stateRef.current = tickSaffron(stateRef.current, dt);
      api.update(stateRef.current, time);

      hudTimer += dt;
      if (hudTimer > 0.2) {
        hudTimer = 0;
        const state = stateRef.current;
        setHud({
          coins: state.coins,
          corms: state.corms,
          threads: state.threads,
          price: state.price,
          selected: state.selected,
          ready: state.plots.filter(isRipe).length,
          won: state.won,
        });
      }
    }
    tick();

    return () => {
      cancelAnimationFrame(frame);
      api.dispose();
      apiRef.current = null;
    };
  }, [select]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      if (key === "1") act("plant");
      if (key === "2") act("water");
      if (key === "3") act("harvest");
      if (key === "s") act("sell");
      if (key === "b") act("buy");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act]);

  function restart() {
    stateRef.current = createSaffron();
    doneRef.current = false;
    setMessage("Plant a corm (1) in a plot to start.");
  }

  const selected = stateRef.current.plots[hud.selected];

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#7fc0e8]">
        {webglError ? (
          <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
            3D needs WebGL, which this browser has turned off.
          </div>
        ) : (
          <canvas ref={canvasRef} className="block h-full w-full touch-none" aria-hidden="true" />
        )}

        {/* Score over the meadow */}
        <div className="pointer-events-none absolute inset-x-2 top-2 flex flex-wrap gap-1.5 text-xs font-semibold">
          <span className="rounded-full bg-background/85 px-2.5 py-1">Coins {hud.coins}</span>
          <span className="rounded-full bg-background/85 px-2.5 py-1">Corms {hud.corms}</span>
          <span className="rounded-full bg-background/85 px-2.5 py-1">Threads {hud.threads}</span>
          <span className="rounded-full bg-background/85 px-2.5 py-1">
            Market {hud.price}/thread
          </span>
          <span className="rounded-full bg-background/85 px-2.5 py-1">Goal {SAFFRON.goal}</span>
        </div>

        {hud.won && (
          <div className="absolute inset-0 grid place-items-center bg-background/70 p-4">
            <div className="rounded-2xl border bg-card px-6 py-5 text-center shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Saffron Fields
              </p>
              <p className="mt-1 font-display text-3xl">{SAFFRON.goal} coins!</p>
              <p className="mt-1 text-sm text-muted-foreground">
                That&apos;s the farming skill ticked. You can keep growing.
              </p>
              <Button className="mt-4" size="sm" variant="outline" onClick={restart}>
                <RotateCcw /> Play again
              </Button>
            </div>
          </div>
        )}
      </div>

      <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {message}
        {selected && !selected.planted ? " · the ringed plot is empty" : ""}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => act("plant")}>
          1 · Plant
        </Button>
        <Button size="sm" onClick={() => act("water")}>
          2 · Water
        </Button>
        <Button size="sm" onClick={() => act("harvest")}>
          3 · Harvest
        </Button>
        <Button size="sm" variant="outline" onClick={() => act("sell")}>
          S · Sell {hud.threads} threads
        </Button>
        <Button size="sm" variant="outline" onClick={() => act("buy")}>
          B · Buy corm ({SAFFRON.cormCost})
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => select(autoTarget(stateRef.current, "harvest"))}
        >
          Next ready plot
        </Button>
        <Button size="sm" variant="ghost" onClick={restart}>
          <RotateCcw /> Start over
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Click a plot to choose it, drag to orbit, scroll to zoom. Keys: 1 plant · 2 water · 3
        harvest · S sell · B buy.
      </p>
    </div>
  );
}
