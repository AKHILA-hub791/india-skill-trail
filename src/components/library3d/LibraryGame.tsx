import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, RotateCcw, X } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import { booksFor } from "@/data/books";

/**
 * "Read it in 3D" — a reading room built from shapes: brick wall, tall
 * windows, plants, bookshelves and a table with an open book. Click the book
 * (or the Read button) to open it and read through the state's legendary works,
 * one page each. Finishing the last page marks the reading skill learned.
 */

type RoomApi = {
  dispose: () => void;
};

function addBookshelf(scene: THREE.Scene, x: number, z: number, turn: number): void {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.85 });

  const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 0.1), wood);
  back.position.set(0, 1.6, -0.3);
  group.add(back);

  for (const side of [-1, 1]) {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.2, 0.6), wood);
    upright.position.set(side * 1.05, 1.6, 0);
    group.add(upright);
  }

  const colours = [0xc0392b, 0x2e86c1, 0x27ae60, 0xd4a017, 0x8e44ad, 0xe67e22, 0x16a085];

  for (let shelf = 0; shelf < 4; shelf += 1) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.6), wood);
    board.position.set(0, 0.35 + shelf * 0.8, 0);
    group.add(board);

    let cursor = -0.95;
    let book = 0;
    while (cursor < 0.95) {
      const width = 0.09 + ((book * 37) % 5) * 0.02;
      const height = 0.45 + ((book * 53) % 7) * 0.04;
      const spine = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, 0.42),
        new THREE.MeshStandardMaterial({
          color: colours[(book + shelf) % colours.length] ?? 0xc0392b,
          roughness: 0.85,
        }),
      );
      spine.position.set(cursor + width / 2, 0.4 + shelf * 0.8 + height / 2, 0.02);
      group.add(spine);
      cursor += width + 0.012;
      book += 1;
    }
  }

  group.position.set(x, 0, z);
  group.rotation.y = turn;
  scene.add(group);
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
  for (let index = 0; index < 7; index += 1) {
    const blob = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), leaf);
    blob.scale.set(1, 1.3, 1);
    const angle = (index / 7) * Math.PI * 2;
    blob.position.set(Math.cos(angle) * 0.2, 0.72 + (index % 3) * 0.16, Math.sin(angle) * 0.2);
    group.add(blob);
  }

  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  scene.add(group);
}

function buildRoom(canvas: HTMLCanvasElement, onBookClick: () => void): RoomApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf2e6d0);
  scene.fog = new THREE.Fog(0xf2e6d0, 24, 46);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 2.6, 6.6);
  camera.lookAt(0, 1.4, -2);

  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x6b4a30, 1));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.2);
  sun.position.set(-5, 8, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -10;
  sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 10;
  sun.shadow.camera.bottom = -10;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 30;
  scene.add(sun);

  const lamp = new THREE.PointLight(0xffd9a0, 1.2, 8);
  lamp.position.set(0.4, 1.7, 0.6);
  scene.add(lamp);

  // Terracotta floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({ color: 0xb5643c, roughness: 0.9 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Brick back wall
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(20, 9, 0.4),
    new THREE.MeshStandardMaterial({ color: 0xa9573c, roughness: 0.95 }),
  );
  wall.position.set(0, 4.5, -6);
  wall.receiveShadow = true;
  scene.add(wall);

  // Tall windows
  const glass = new THREE.MeshBasicMaterial({ color: 0xe8f3ff });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.7 });
  for (const side of [-1, 1]) {
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.4), glass);
    glassPane.position.set(side * 5.2, 4.6, -5.78);
    scene.add(glassPane);

    for (const offset of [-2, -0.7, 0.7, 2]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.4, 0.1), frameMat);
      bar.position.set(side * 5.2 + offset, 4.6, -5.72);
      scene.add(bar);
    }
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(4, 0.08, 0.1), frameMat);
    crossBar.position.set(side * 5.2, 4.6, -5.72);
    scene.add(crossBar);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.14, 0.4), frameMat);
    sill.position.set(side * 5.2, 2.4, -5.7);
    scene.add(sill);
  }

  // Wooden ceiling beams
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x7a4a22, roughness: 0.85 });
  for (let index = 0; index < 5; index += 1) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.4, 12), beamMat);
    beam.position.set(-6 + index * 3, 8.6, -2);
    scene.add(beam);
  }

  // Bookshelves and plants
  addBookshelf(scene, -4.2, -4.4, 0.25);
  addBookshelf(scene, 4.2, -4.4, -0.25);
  addPlant(scene, -2.2, -2.6, 1.3);
  addPlant(scene, 2.4, -2.8, 1.1);
  addPlant(scene, 3.4, 1.2, 0.8);

  // The reading table
  const table = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.8 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.4), wood);
  top.position.y = 0.95;
  top.castShadow = true;
  top.receiveShadow = true;
  table.add(top);

  for (const [x, z] of [
    [-1.15, -0.55],
    [1.15, -0.55],
    [-1.15, 0.55],
    [1.15, 0.55],
  ] as [number, number][]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), wood);
    leg.position.set(x, 0.475, z);
    table.add(leg);
  }
  table.position.set(0, 0, 0.4);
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
    page.rotation.x = -Math.PI / 2;
    page.rotation.z = side * 0.06;
    page.position.set(side * 0.26, 0.06, 0);
    page.rotation.y = 0;
    page.rotation.x = -Math.PI / 2 + side * 0.04;
    book.add(page);
  }

  book.position.set(0, 1.02, 0.3);
  book.rotation.y = 0.1;
  scene.add(book);

  // A stool
  const stool = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 20), wood);
  seat.position.y = 0.62;
  stool.add(seat);
  for (let index = 0; index < 3; index += 1) {
    const angle = (index / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 8), wood);
    leg.position.set(Math.cos(angle) * 0.22, 0.31, Math.sin(angle) * 0.22);
    stool.add(leg);
  }
  stool.position.set(-1.4, 0, 1.6);
  scene.add(stool);

  // Clicking the book opens it
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function onPointerDown(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.intersectObject(book, true).length > 0) onBookClick();
  }

  function onPointerMove(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    canvas.style.cursor = raycaster.intersectObject(book, true).length > 0 ? "pointer" : "default";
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

    // The book glows gently so the eye finds it
    book.position.y = 1.02 + Math.sin(time * 1.8) * 0.015;
    lamp.intensity = 1.2 + Math.sin(time * 2.3) * 0.15;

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

export function LibraryGame({ placeId, onCorrect }: { placeId: string; onCorrect: () => void }) {
  const works = booksFor(placeId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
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

  const work = works[Math.min(page, works.length - 1)];
  if (!work) return null;

  const lastPage = page >= works.length - 1;

  function nextPage() {
    if (!lastPage) {
      setPage(page + 1);
      return;
    }
    setOpen(false);
    setPage(0);
    if (!doneRef.current) {
      doneRef.current = true;
      onCorrectRef.current();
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

        <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-background/85 px-3 py-1 text-xs font-semibold">
          Reading room · {works.length} legendary works
        </div>

        {open && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 p-4">
            <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-2xl border bg-card p-5 shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {work.author} · {work.date} · {work.language} · {work.form}
                  </p>
                  <h3 className="font-display text-2xl">{work.title}</h3>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Close the book"
                  onClick={() => {
                    setOpen(false);
                    setPage(0);
                  }}
                >
                  <X />
                </Button>
              </div>

              <p className="mt-3 leading-relaxed">{work.about}</p>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  Work {page + 1} of {works.length}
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
          }}
        >
          <RotateCcw /> Close
        </Button>
        <p className="text-xs text-muted-foreground">
          Click the book on the table (or the button) to open it and read the works, one page each.
        </p>
      </div>
    </div>
  );
}
