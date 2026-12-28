import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, RotateCcw, X } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import { GameTutorial } from "@/components/GameTutorial";
import { animateFighter, makeFighterModel } from "@/components/fighting3d/fighter-model";
import { booksFor } from "@/data/books";
import { readingPages } from "@/lib/reading";

/**
 * "Read it in 3D" — a two-storey reading room: brick wall, tall arched windows,
 * a mezzanine with a railing, shelves of books, a ladder, plants, lamps and a
 * reader at the table. Click the book on the table (or the Read button) to turn
 * the pages: the place's shelf, each work, its writers, and a question.
 */

type RoomApi = {
  dispose: () => void;
};

const WOOD = 0x8a5a2b;
const DARK_WOOD = 0x6b4320;

function addBookshelf(
  scene: THREE.Scene,
  x: number,
  z: number,
  turn: number,
  shelves = 4,
  width = 2.4,
): THREE.Group {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: WOOD, roughness: 0.85 });
  const height = 0.35 + shelves * 0.8;

  const back = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.1), wood);
  back.position.set(0, height / 2, -0.3);
  group.add(back);

  for (const side of [-1, 1]) {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.12, height, 0.6), wood);
    upright.position.set(side * (width / 2 - 0.06), height / 2, 0);
    group.add(upright);
  }

  const colours = [0xc0392b, 0x2e86c1, 0x27ae60, 0xd4a017, 0x8e44ad, 0xe67e22, 0x16a085, 0xb03a2e];

  for (let shelf = 0; shelf < shelves; shelf += 1) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 0.6), wood);
    board.position.set(0, 0.35 + shelf * 0.8, 0);
    group.add(board);

    let cursor = -(width / 2 - 0.15);
    let book = 0;
    while (cursor < width / 2 - 0.15) {
      const spineWidth = 0.09 + ((book * 37 + shelf * 11) % 5) * 0.02;
      const spineHeight = 0.42 + ((book * 53 + shelf * 7) % 7) * 0.045;
      const spine = new THREE.Mesh(
        new THREE.BoxGeometry(spineWidth, spineHeight, 0.42),
        new THREE.MeshStandardMaterial({
          color: colours[(book + shelf * 3) % colours.length] ?? 0xc0392b,
          roughness: 0.85,
        }),
      );
      spine.position.set(cursor + spineWidth / 2, 0.4 + shelf * 0.8 + spineHeight / 2, 0.02);
      group.add(spine);
      cursor += spineWidth + 0.012;
      book += 1;
    }
  }

  group.position.set(x, 0, z);
  group.rotation.y = turn;
  scene.add(group);
  return group;
}

function addPlant(scene: THREE.Scene, x: number, z: number, scale: number): void {
  const group = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.5, 16),
    new THREE.MeshStandardMaterial({ color: 0xb5653a, roughness: 0.9 }),
  );
  pot.position.y = 0.25;
  group.add(pot);

  const leaf = new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.8 });
  for (let index = 0; index < 9; index += 1) {
    const blob = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), leaf);
    blob.scale.set(1, 1.4, 1);
    const angle = (index / 9) * Math.PI * 2;
    blob.position.set(Math.cos(angle) * 0.22, 0.75 + (index % 3) * 0.2, Math.sin(angle) * 0.22);
    group.add(blob);
  }

  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  scene.add(group);
}

function addPendantLamp(scene: THREE.Scene, x: number, z: number, y: number): void {
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 9.6 - y, 6),
    new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 0.8 }),
  );
  cord.position.set(x, y + (9.6 - y) / 2, z);
  scene.add(cord);

  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.36, 0.4, 20, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.6, side: THREE.DoubleSide }),
  );
  shade.position.set(x, y, z);
  scene.add(shade);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe0a8 }),
  );
  bulb.position.set(x, y - 0.14, z);
  scene.add(bulb);

  const light = new THREE.PointLight(0xffd9a0, 1.1, 10);
  light.position.set(x, y - 0.2, z);
  scene.add(light);
}

function addWindow(scene: THREE.Scene, x: number): void {
  const glass = new THREE.MeshBasicMaterial({ color: 0xeaf4ff });
  const frame = new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.7 });

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.6), glass);
  pane.position.set(x, 6.4, -7.76);
  scene.add(pane);

  const arch = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24, 0, Math.PI), glass);
  arch.position.set(x, 8.7, -7.76);
  scene.add(arch);

  for (const offset of [-1.6, -0.55, 0.55, 1.6]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.6, 0.1), frame);
    bar.position.set(x + offset, 6.4, -7.7);
    scene.add(bar);
  }
  for (const y of [4.6, 6.2, 7.8]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.1), frame);
    cross.position.set(x, y, -7.7);
    scene.add(cross);
  }

  const sill = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.5), frame);
  sill.position.set(x, 4.1, -7.6);
  scene.add(sill);
}

function buildRoom(canvas: HTMLCanvasElement, onBookClick: () => void): RoomApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf2e6d0);
  scene.fog = new THREE.Fog(0xf2e6d0, 26, 52);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 3.4, 9.4);
  camera.lookAt(0, 2.6, -4);

  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x6b4a30, 0.95));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.2);
  sun.position.set(-6, 9, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 34;
  scene.add(sun);

  // ---- the room ----
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.9 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 5),
    new THREE.MeshStandardMaterial({ color: 0x7a2f2a, roughness: 0.95 }),
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.01, 1.4);
  scene.add(rug);

  // Brick back wall, double height
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(26, 10, 0.4),
    new THREE.MeshStandardMaterial({ color: 0xa9573c, roughness: 0.95 }),
  );
  wall.position.set(0, 5, -8);
  wall.receiveShadow = true;
  scene.add(wall);

  // Side walls
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0xb9663f, roughness: 0.95 }),
    );
    sideWall.position.set(side * 9.5, 5, 0);
    scene.add(sideWall);
  }

  // Three tall arched windows
  for (const x of [-5.6, 0, 5.6]) addWindow(scene, x);

  // Mezzanine gallery across the back
  const gallery = new THREE.Mesh(
    new THREE.BoxGeometry(19, 0.3, 3.2),
    new THREE.MeshStandardMaterial({ color: DARK_WOOD, roughness: 0.85 }),
  );
  gallery.position.set(0, 4.4, -6.2);
  scene.add(gallery);

  const railMat = new THREE.MeshStandardMaterial({ color: 0x7a4a22, roughness: 0.8 });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(19, 0.1, 0.12), railMat);
  rail.position.set(0, 5.4, -4.6);
  scene.add(rail);
  for (let index = 0; index < 19; index += 1) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1, 0.08), railMat);
    post.position.set(-9 + index, 4.9, -4.6);
    scene.add(post);
  }

  // Ceiling beams
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x7a4a22, roughness: 0.85 });
  for (let index = 0; index < 6; index += 1) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.4, 18), beamMat);
    beam.position.set(-8 + index * 3.2, 9.7, -2);
    scene.add(beam);
  }

  // ---- shelves ----
  addBookshelf(scene, -6.6, -7.2, 0, 4, 2.4);
  addBookshelf(scene, -3.9, -7.2, 0, 4, 2.4);
  addBookshelf(scene, 3.9, -7.2, 0, 4, 2.4);
  addBookshelf(scene, 6.6, -7.2, 0, 4, 2.4);
  addBookshelf(scene, -8.9, -4.2, Math.PI / 2, 4, 2.4);
  addBookshelf(scene, -8.9, -1.4, Math.PI / 2, 4, 2.4);
  addBookshelf(scene, 8.9, -4.2, -Math.PI / 2, 4, 2.4);
  addBookshelf(scene, 8.9, -1.4, -Math.PI / 2, 4, 2.4);
  // On the gallery
  const upperLeft = addBookshelf(scene, -6.4, -7.4, 0, 3, 2.2);
  upperLeft.position.y = 4.55;
  const upperRight = addBookshelf(scene, 6.4, -7.4, 0, 3, 2.2);
  upperRight.position.y = 4.55;

  // A ladder leaning on the shelves
  const ladder = new THREE.Group();
  const ladderMat = new THREE.MeshStandardMaterial({ color: 0xc49a5a, roughness: 0.85 });
  for (const side of [-1, 1]) {
    const railPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 4.4, 0.09), ladderMat);
    railPost.position.set(side * 0.32, 2.2, 0);
    ladder.add(railPost);
  }
  for (let rung = 0; rung < 9; rung += 1) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, 0.06), ladderMat);
    bar.position.set(0, 0.4 + rung * 0.45, 0);
    ladder.add(bar);
  }
  ladder.position.set(2.1, 0, -6.7);
  ladder.rotation.x = -0.16;
  ladder.rotation.y = 0.2;
  scene.add(ladder);

  // Plants and lamps
  addPlant(scene, -2.4, -3.2, 1.5);
  addPlant(scene, 3.0, -2.6, 1.2);
  addPlant(scene, 5.4, 2.2, 1.0);
  addPlant(scene, -5.4, 2.6, 1.1);
  addPendantLamp(scene, -3.4, -1.4, 6.6);
  addPendantLamp(scene, 0, -0.6, 6.9);
  addPendantLamp(scene, 3.4, -1.4, 6.6);

  // ---- the reading table ----
  const table = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.8 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 1.6), wood);
  top.position.y = 0.95;
  top.castShadow = true;
  top.receiveShadow = true;
  table.add(top);

  for (const [x, z] of [
    [-1.3, -0.62],
    [1.3, -0.62],
    [-1.3, 0.62],
    [1.3, 0.62],
  ] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), wood);
    leg.position.set(x, 0.475, z);
    table.add(leg);
  }

  // A desk lamp on the table
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.2, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: 0x2f2f34, roughness: 0.6 }),
  );
  lampBase.position.set(1.1, 1.05, -0.35);
  table.add(lampBase);
  const lampStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x2f2f34, roughness: 0.6 }),
  );
  lampStem.position.set(1.1, 1.35, -0.35);
  table.add(lampStem);
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.3, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.7, side: THREE.DoubleSide }),
  );
  lampShade.position.set(1.1, 1.7, -0.35);
  table.add(lampShade);
  const lampLight = new THREE.PointLight(0xffd9a0, 1.2, 6);
  lampLight.position.set(1.1, 1.6, -0.35);
  table.add(lampLight);

  table.position.set(0, 0, 0.6);
  scene.add(table);

  // The open book on the table — the thing to click
  const book = new THREE.Group();
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xfdf8ea,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const coverMat = new THREE.MeshStandardMaterial({ color: 0x8a2f2a, roughness: 0.8 });

  const cover = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.72), coverMat);
  cover.position.y = 0.02;
  book.add(cover);

  for (const side of [-1, 1]) {
    const page = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.66), pageMat);
    page.rotation.x = -Math.PI / 2 + side * 0.04;
    page.position.set(side * 0.26, 0.06, 0);
    book.add(page);
  }

  book.position.set(-0.2, 1.03, 0.55);
  book.rotation.y = 0.08;
  scene.add(book);

  // A stack of books and a globe beside it
  const stackColours = [0x2e86c1, 0xc0392b, 0xd4a017];
  stackColours.forEach((colour, index) => {
    const stacked = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.1, 0.36),
      new THREE.MeshStandardMaterial({ color: colour, roughness: 0.85 }),
    );
    stacked.position.set(-1.1, 1.07 + index * 0.1, 0.35);
    stacked.rotation.y = 0.2 * index;
    scene.add(stacked);
  });

  const globeStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.2, 0.5, 12),
    new THREE.MeshStandardMaterial({ color: 0x6b4320, roughness: 0.8 }),
  );
  globeStand.position.set(4.4, 0.25, -1.6);
  scene.add(globeStand);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0x2e86c1, roughness: 0.6 }),
  );
  globe.position.set(4.4, 0.95, -1.6);
  scene.add(globe);

  // An armchair
  const chair = new THREE.Group();
  const cushion = new THREE.MeshStandardMaterial({ color: 0x7a2f2a, roughness: 0.9 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.85), cushion);
  seat.position.y = 0.5;
  chair.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.85, 0.2), cushion);
  back.position.set(0, 0.95, -0.42);
  chair.add(back);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.4, 0.85), cushion);
    arm.position.set(side * 0.45, 0.7, 0);
    chair.add(arm);
  }
  chair.position.set(-3.4, 0, 1.6);
  chair.rotation.y = 0.5;
  scene.add(chair);

  // ---- a reader at the shelves ----
  const reader = makeFighterModel(0xefe6d2);
  reader.root.position.set(2.9, 0, -5.4);
  reader.root.rotation.y = Math.PI / 2;
  scene.add(reader.root);

  // Clicking the book opens it
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function hitsBook(event: PointerEvent): boolean {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObject(book, true).length > 0;
  }

  function onPointerDown(event: PointerEvent) {
    if (hitsBook(event)) onBookClick();
  }

  function onPointerMove(event: PointerEvent) {
    canvas.style.cursor = hitsBook(event) ? "pointer" : "default";
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);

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

    book.position.y = 1.03 + Math.sin(time * 1.8) * 0.015;
    lampLight.intensity = 1.2 + Math.sin(time * 2.3) * 0.12;

    animateFighter(reader, {
      action: "idle",
      actionLeft: 0,
      actionTime: 0.4,
      walkPhase: time * 1.4,
      time,
    });

    renderer.render(scene, camera);
  }
  render();

  return {
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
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

const READING_TUTORIAL = [
  {
    title: "Open the book",
    text: "Click the book on the table — or the Read button — to open it.",
  },
  {
    title: "Turn the pages",
    text: "Read the shelf, then each work, then the writers, with Next page.",
  },
  {
    title: "Answer the question",
    text: "The last page asks one question. Get it right and the skill is ticked.",
  },
];

export function LibraryGame({ placeId, onCorrect }: { placeId: string; onCorrect: () => void }) {
  const works = booksFor(placeId);
  const pages = readingPages(placeId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const doneRef = useRef(false);
  const onCorrectRef = useRef(onCorrect);
  onCorrectRef.current = onCorrect;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let api: RoomApi;
    try {
      api = buildRoom(canvas, () => setOpen(true));
    } catch {
      setWebglError(true);
      return;
    }
    return () => api.dispose();
  }, []);

  if (works.length === 0 || pages.length === 0) return null;

  const current = pages[Math.min(page, pages.length - 1)];
  const lastPage = page >= pages.length - 1;

  function nextPage() {
    if (!lastPage) {
      setPage(page + 1);
      setWrong(false);
      return;
    }
    setOpen(false);
    setPage(0);
    setWrong(false);
    if (!doneRef.current) {
      doneRef.current = true;
      onCorrectRef.current();
    }
  }

  function answer(index: number) {
    if (current?.kind !== "quiz") return;
    if (index === current.answer) {
      nextPage();
    } else {
      setWrong(true);
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#f2e6d0]">
        {webglError ? (
          <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
            3D needs WebGL, which this browser has turned off. Use the Read button below.
          </div>
        ) : (
          <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
        )}

        <GameTutorial id="reading" steps={READING_TUTORIAL} />

        <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-background/85 px-3 py-1 text-xs font-semibold">
          Reading room · {works.length} legendary works
        </div>

        {open && current && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 p-4">
            <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-2xl border bg-card p-5 shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {current.kind === "quiz"
                      ? "One question"
                      : `Page ${page + 1} of ${pages.length}`}
                  </p>
                  <h3 className="font-display text-2xl">{current.heading}</h3>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Close the book"
                  onClick={() => {
                    setOpen(false);
                    setPage(0);
                    setWrong(false);
                  }}
                >
                  <X />
                </Button>
              </div>

              {current.kind === "text" ? (
                <>
                  <p className="mt-3 whitespace-pre-line leading-relaxed">{current.body}</p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">
                      Page {page + 1} of {pages.length}
                    </span>
                    <Button size="sm" onClick={nextPage}>
                      {lastPage ? (
                        <>
                          <BookOpen /> Finish reading
                        </>
                      ) : (
                        <>
                          Next page <ArrowRight />
                        </>
                      )}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-3 leading-relaxed">{current.question}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {current.options.map((option, index) => (
                      <Button
                        key={option}
                        size="sm"
                        variant="outline"
                        onClick={() => answer(index)}
                      >
                        {option}
                      </Button>
                    ))}
                  </div>
                  {wrong && (
                    <p className="mt-2 text-sm text-destructive" role="alert">
                      Not that one — read the pages again and try once more.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => setOpen(true)}>
          <BookOpen /> Read the works of this place
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setOpen(false);
            setPage(0);
            setWrong(false);
          }}
        >
          <RotateCcw /> Close
        </Button>
        <p className="text-xs text-muted-foreground">
          <Check className="inline size-3" /> Click the book on the table to read {pages.length}{" "}
          pages: the shelf, each work, its writers, and a question.
        </p>
      </div>
    </div>
  );
}
