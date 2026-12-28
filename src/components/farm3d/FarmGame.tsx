import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Sprout } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import { GameTutorial } from "@/components/GameTutorial";
import { cropFor, type Crop } from "@/data/crops";
import { loadModel, loadTexture } from "@/lib/three-assets";

/**
 * "Grow it in 3D" — a field of the state's own crop: mountains behind, a hut
 * and trees at the edge, and four things to do in order: plough the soil, sow
 * the seed, water it and harvest. Click the field or the button to do each.
 */

type FarmApi = {
  setStep: (step: number) => void;
  dispose: () => void;
};

const FARM_TUTORIAL = [
  {
    title: "Plough the field",
    text: "Click the field (or the button) to turn the soil into rows.",
  },
  { title: "Sow the seed", text: "Click again to scatter the seed along the rows." },
  { title: "Water it", text: "Click to let the water in — the crop starts to grow." },
  { title: "Harvest", text: "Click once more to cut the ripe crop. The skill is ticked." },
];

const STEP_TITLES = ["Plough the field", "Sow the seeds", "Water the field", "Harvest the crop"];

/** A grass texture drawn on a canvas, tiled over the ground. */
function grassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#6f9e5a";
    ctx.fillRect(0, 0, 256, 256);
    for (let blade = 0; blade < 5000; blade += 1) {
      ctx.fillStyle = blade % 2 === 0 ? "rgba(84,134,66,0.55)" : "rgba(126,170,94,0.5)";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 5);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(16, 16);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A sky gradient drawn on a canvas. */
function skyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, "#4f9fe0");
    gradient.addColorStop(0.55, "#a8d8f0");
    gradient.addColorStop(1, "#eaf6e4");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 4, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildFarm(canvas: HTMLCanvasElement, crop: Crop, onFieldClick: () => void): FarmApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = skyTexture();
  scene.fog = new THREE.Fog(0xcfe4f0, 34, 78);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  camera.position.set(0, 3.4, 8.2);
  camera.lookAt(0, 0.7, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x5a6a44, 1));
  const sun = new THREE.DirectionalLight(0xfff2e0, 2.2);
  sun.position.set(-6, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 40;
  scene.add(sun);

  // The land
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ map: grassTexture(), roughness: 0.95 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // The field
  const field = new THREE.Mesh(
    new THREE.BoxGeometry(7, 0.2, 4.6),
    new THREE.MeshStandardMaterial({ map: loadTexture("terracotta", 4, 3), roughness: 0.95 }),
  );
  field.position.set(0, 0.1, 0.4);
  field.receiveShadow = true;
  scene.add(field);

  // Furrows, shown once the field is ploughed
  const furrows = new THREE.Group();
  const furrowMat = new THREE.MeshStandardMaterial({ color: 0x6b4320, roughness: 0.95 });
  for (let row = 0; row < 6; row += 1) {
    const furrow = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.12, 0.34), furrowMat);
    furrow.position.set(0, 0.2, -1.5 + row * 0.76);
    furrows.add(furrow);
  }
  furrows.visible = false;
  scene.add(furrows);

  // Seed, shown once sown
  const seeds = new THREE.Group();
  const seedMat = new THREE.MeshStandardMaterial({ color: 0xd9c27a, roughness: 0.9 });
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      const seed = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), seedMat);
      seed.position.set(-3 + col * 0.55, 0.28, -1.5 + row * 0.76);
      seeds.add(seed);
    }
  }
  seeds.visible = false;
  scene.add(seeds);

  // The crop: a stalk with a head, grown from the furrows
  const plants = new THREE.Group();
  const stalkMat = new THREE.MeshStandardMaterial({ color: crop.colour, roughness: 0.8 });
  const headMat = new THREE.MeshStandardMaterial({ color: crop.grain, roughness: 0.7 });
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      const plant = new THREE.Group();
      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.045, crop.height, 6),
        stalkMat,
      );
      stalk.position.y = crop.height / 2;
      stalk.castShadow = true;
      plant.add(stalk);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), headMat);
      head.scale.set(1, 1.5, 1);
      head.position.y = crop.height + 0.05;
      plant.add(head);

      plant.position.set(-3 + col * 0.55, 0.24, -1.5 + row * 0.76);
      plant.scale.setScalar(0.001);
      plants.add(plant);
    }
  }
  scene.add(plants);

  // A canal at one side, for the watering step
  const canal = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 12),
    new THREE.MeshStandardMaterial({ color: 0x4f9ec4, roughness: 0.3, metalness: 0.1 }),
  );
  canal.rotation.x = -Math.PI / 2;
  canal.position.set(-5.2, 0.02, 0);
  scene.add(canal);

  // A hut and trees at the edge
  const hut = new THREE.Group();
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.5, 2),
    new THREE.MeshStandardMaterial({ map: loadTexture("wood", 2, 2), roughness: 0.85 }),
  );
  wall.position.y = 0.75;
  wall.castShadow = true;
  hut.add(wall);
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2, 1.1, 4),
    new THREE.MeshStandardMaterial({ map: loadTexture("terracotta", 3, 2), roughness: 0.9 }),
  );
  roof.position.y = 2;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  hut.add(roof);
  hut.position.set(6.4, 0, -3.4);
  hut.rotation.y = -0.5;
  scene.add(hut);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4320, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.85 });
  for (const [x, z, scale] of [
    [-7.4, -3.2, 1.3],
    [8.6, 1.4, 1.1],
    [-8.6, 2.2, 1],
    [4.8, -5.6, 1.2],
  ] as [number, number, number][]) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.6, 8), trunkMat);
    trunk.position.y = 0.8;
    tree.add(trunk);
    for (let blob = 0; blob < 3; blob += 1) {
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.9 - blob * 0.15, 12, 10), leafMat);
      crown.position.set(blob * 0.2 - 0.2, 1.9 + blob * 0.5, 0);
      crown.castShadow = true;
      tree.add(crown);
    }
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);
    scene.add(tree);
  }

  // Mountains on the horizon
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x7a8a9a, roughness: 0.95 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf5f7fa, roughness: 0.9 });
  for (const [x, z, size] of [
    [-16, -30, 16],
    [2, -34, 22],
    [18, -28, 14],
  ] as [number, number, number][]) {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(size * 0.75, size, 5), rockMat);
    peak.position.set(x, size / 2 - 1, z);
    scene.add(peak);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(size * 0.3, size * 0.4, 5), snowMat);
    cap.position.set(x, size - 1 - size * 0.2, z);
    scene.add(cap);
  }

  // A brick wall, a concrete path, rocks, a fence, a scarecrow and a well
  const wallBrick = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 1.1, 14),
    new THREE.MeshStandardMaterial({ map: loadTexture("brick", 6, 1), roughness: 0.95 }),
  );
  wallBrick.position.set(9.4, 0.55, -1);
  wallBrick.castShadow = true;
  scene.add(wallBrick);

  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 16),
    new THREE.MeshStandardMaterial({ map: loadTexture("concrete", 2, 12), roughness: 0.95 }),
  );
  path.rotation.x = -Math.PI / 2;
  path.position.set(4.2, 0.02, 0);
  scene.add(path);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.95 });
  for (const [x, z, size] of [
    [-6.6, -5.4, 0.9],
    [7.8, 3.4, 0.7],
    [-8.8, 1.2, 0.6],
  ] as [number, number, number][]) {
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), stoneMat);
    rock.position.set(x, size * 0.5, z);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.castShadow = true;
    scene.add(rock);
  }

  const fenceMat = new THREE.MeshStandardMaterial({
    map: loadTexture("wood", 1, 1),
    roughness: 0.9,
  });
  for (let post = 0; post < 8; post += 1) {
    const stake = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), fenceMat);
    stake.position.set(-4.6, 0.55, -3 + post * 1.1);
    scene.add(stake);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 8.2), fenceMat);
  rail.position.set(-4.6, 0.85, 0.85);
  scene.add(rail);

  const scarecrow = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8),
    new THREE.MeshStandardMaterial({ map: loadTexture("wood", 1, 2), roughness: 0.9 }),
  );
  pole.position.y = 1.1;
  scarecrow.add(pole);
  const arms = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.08, 0.08),
    new THREE.MeshStandardMaterial({ map: loadTexture("wood", 2, 1), roughness: 0.9 }),
  );
  arms.position.y = 1.7;
  scarecrow.add(arms);
  const shirt = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.8, 0.25),
    new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.9 }),
  );
  shirt.position.y = 1.5;
  scarecrow.add(shirt);
  const hat = new THREE.Mesh(
    new THREE.ConeGeometry(0.4, 0.35, 12),
    new THREE.MeshStandardMaterial({ color: 0xd9b98a, roughness: 0.9 }),
  );
  hat.position.y = 2.35;
  scarecrow.add(hat);
  scarecrow.position.set(-3.4, 0, -3.4);
  scene.add(scarecrow);

  const well = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.9, 0.9, 20, 1, true),
    new THREE.MeshStandardMaterial({
      map: loadTexture("brick", 3, 1),
      roughness: 0.95,
      side: THREE.DoubleSide,
    }),
  );
  ring.position.y = 0.45;
  well.add(ring);
  const wellRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.1, 0.7, 4),
    new THREE.MeshStandardMaterial({ map: loadTexture("terracotta", 2, 1), roughness: 0.9 }),
  );
  wellRoof.position.y = 2.1;
  wellRoof.rotation.y = Math.PI / 4;
  well.add(wellRoof);
  const wellPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.1), fenceMat);
  wellPost.position.set(-0.7, 1.5, 0);
  well.add(wellPost);
  const wellPost2 = wellPost.clone();
  wellPost2.position.set(0.7, 1.5, 0);
  well.add(wellPost2);
  well.position.set(-6.6, 0, 2.6);
  scene.add(well);

  // The real plant models from the library, standing in as the trees
  loadModel("tall-plant", (model) => {
    const placements: [number, number, number][] = [
      [-7.4, -3.2, 3.2],
      [8.6, 1.4, 2.6],
      [-8.6, 2.2, 2.4],
      [4.8, -5.6, 2.8],
    ];
    for (const [x, z, scale] of placements) {
      const plant = model.clone(true);
      plant.position.set(x, 0, z);
      plant.scale.setScalar(scale);
      plant.rotation.y = x * 0.7;
      scene.add(plant);
    }
  });

  loadModel("broad-plant", (model) => {
    const placements: [number, number, number][] = [
      [-5.6, -4.2, 2.2],
      [6.6, 2.8, 2],
      [2.4, -4.4, 1.8],
    ];
    for (const [x, z, scale] of placements) {
      const plant = model.clone(true);
      plant.position.set(x, 0, z);
      plant.scale.setScalar(scale);
      plant.rotation.y = z;
      scene.add(plant);
    }
  });

  // Water on the field, shown while watering
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 4.6),
    new THREE.MeshStandardMaterial({
      color: 0x4f9ec4,
      transparent: true,
      opacity: 0.5,
      roughness: 0.2,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0.24, 0.4);
  water.visible = false;
  scene.add(water);

  // A basket of the harvested crop
  const basket = new THREE.Group();
  const basketBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.38, 0.4, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xb98a4a, roughness: 0.9, side: THREE.DoubleSide }),
  );
  basketBody.position.y = 0.2;
  basket.add(basketBody);
  for (let grain = 0; grain < 12; grain += 1) {
    const heap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), headMat);
    heap.position.set(Math.cos(grain) * 0.22, 0.4 + (grain % 3) * 0.05, Math.sin(grain) * 0.22);
    basket.add(heap);
  }
  basket.position.set(4.2, 0, 2.4);
  basket.visible = false;
  scene.add(basket);

  // ---- step state ----
  let targetStep = 0;
  let growth = 0;
  let watered = 0;

  // Click the field to do the next thing
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function onPointerDown(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.intersectObject(field, false).length > 0) onFieldClick();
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

  const clock = new THREE.Clock();
  let frame = 0;

  function render() {
    frame = requestAnimationFrame(render);
    clock.getDelta();
    const time = clock.elapsedTime;

    // Grow the crop after watering, ease it in
    const target = targetStep >= 3 ? 1 : 0;
    growth += (target - growth) * 0.06;
    for (const plant of plants.children) {
      plant.scale.setScalar(Math.max(0.001, growth));
    }
    plants.visible = growth > 0.01;
    plants.rotation.z = Math.sin(time * 1.2) * 0.01;

    // The water sheet fades in while watering and out after the harvest
    const waterTarget = targetStep === 3 ? 0.5 : 0;
    watered += (waterTarget - watered) * 0.08;
    water.visible = watered > 0.02;
    (water.material as THREE.MeshStandardMaterial).opacity = watered;

    furrows.visible = targetStep >= 1;
    seeds.visible = targetStep >= 2 && targetStep < 4;
    basket.visible = targetStep >= 4;

    // The crop turns ripe gold at harvest
    const ripe = targetStep >= 4;
    stalkMat.color.setHex(ripe ? 0xc9a227 : crop.colour);
    headMat.color.setHex(ripe ? 0xe8c547 : crop.grain);

    renderer.render(scene, camera);
  }
  render();

  return {
    setStep(step) {
      targetStep = step;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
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

export function FarmGame({
  placeId,
  onCorrect,
  onNext,
}: {
  placeId: string;
  onCorrect: () => void;
  onNext?: (() => void) | undefined;
}) {
  const crop = cropFor(placeId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apiRef = useRef<FarmApi | null>(null);
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState(`This field grows ${crop.name}. Plough it first.`);
  const [webglError, setWebglError] = useState(false);
  const doneRef = useRef(false);
  const onCorrectRef = useRef(onCorrect);
  onCorrectRef.current = onCorrect;
  const handlersRef = useRef({ next: () => {} });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let api: FarmApi;
    try {
      api = buildFarm(canvas, crop, () => handlersRef.current.next());
    } catch {
      setWebglError(true);
      return;
    }
    apiRef.current = api;
    return () => {
      api.dispose();
      apiRef.current = null;
    };
  }, [crop]);

  const next = useCallback(() => {
    setStep((current) => {
      if (current >= 4) return current;
      const nextStep = current + 1;
      apiRef.current?.setStep(nextStep);
      if (nextStep === 1) setMessage("Soil turned into rows. Now sow the seed.");
      else if (nextStep === 2) setMessage("Seed scattered. Now water the field.");
      else if (nextStep === 3)
        setMessage("Watered — the crop is coming up. Harvest it when it is ripe.");
      else setMessage(`Harvest done — a basket of ${crop.name} for you. The skill is ticked.`);
      if (nextStep === 4 && !doneRef.current) {
        doneRef.current = true;
        onCorrectRef.current();
      }
      return nextStep;
    });
  }, [crop.name]);

  handlersRef.current.next = next;

  function restart() {
    setStep(0);
    doneRef.current = false;
    apiRef.current?.setStep(0);
    setMessage(`This field grows ${crop.name}. Plough it first.`);
  }

  const done = step >= 4;

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#9fd0f0]">
        {webglError ? (
          <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
            3D needs WebGL, which this browser has turned off. Use the button below instead.
          </div>
        ) : (
          <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
        )}

        <GameTutorial id="farming" steps={FARM_TUTORIAL} />

        <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-background/85 px-3 py-1 text-xs font-semibold">
          {crop.name} · step {Math.min(step + 1, 4)} of 4
        </div>

        {done && (
          <div className="absolute inset-0 grid place-items-center bg-background/70 p-4">
            <div className="rounded-2xl border bg-card px-6 py-5 text-center shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Harvest in
              </p>
              <p className="mt-1 font-display text-3xl">{crop.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                That&apos;s the farming skill ticked. Ready for the next one?
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {onNext && (
                  <Button size="sm" onClick={onNext}>
                    Next skill <ArrowRight />
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={restart}>
                  Grow it again
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ol className="space-y-2">
        {STEP_TITLES.map((title, index) => {
          const complete = done || index < step;
          const active = !done && index === step;
          return (
            <li
              key={title}
              className={
                active
                  ? "flex items-start gap-3 rounded-lg border border-primary bg-accent/40 px-3 py-2 text-sm"
                  : "flex items-start gap-3 rounded-lg border px-3 py-2 text-sm"
              }
            >
              <span
                className={
                  complete
                    ? "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success text-primary-foreground"
                    : active
                      ? "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground text-xs font-semibold"
                      : "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold"
                }
              >
                {complete ? <Check className="size-3" strokeWidth={3} /> : index + 1}
              </span>
              <span className={complete ? "text-muted-foreground line-through" : ""}>{title}</span>
            </li>
          );
        })}
      </ol>

      <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {message}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={next} disabled={done}>
          <Sprout /> {done ? "Harvested" : STEP_TITLES[step]}
        </Button>
        <Button size="sm" variant="ghost" onClick={restart}>
          Start over
        </Button>
        <p className="text-xs text-muted-foreground">
          Or click the field in the 3D scene to do the next thing.
        </p>
      </div>
    </div>
  );
}
