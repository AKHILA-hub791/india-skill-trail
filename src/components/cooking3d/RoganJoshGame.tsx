import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Flame, RotateCcw } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import {
  INITIAL_COOKING_STATE,
  ROGAN_JOSH_INGREDIENTS,
  ROGAN_JOSH_STEPS,
  currentStep,
  finishSimmer,
  remainingIngredients,
  stirPot,
  tapIngredient,
  type CookingResult,
  type CookingState,
} from "@/lib/cooking-game";
import { cn } from "@/lib/utils";
import { counterTexture, tileTexture } from "./textures";

/**
 * "Cook it in 3D" — the Rogan Josh cooking game for Kashmir.
 *
 * A cartoon kitchen in three.js: flat bright colours with ink outlines, like a
 * picture-book cooking scene. The traveller taps the ingredient the step asks
 * for, it drops into the pot, then stirs with the spoon and simmers over the
 * flame. The rules live in src/lib/cooking-game.ts and are tested there; this
 * file only draws them.
 */

const LABEL_WIDTH = 1.55;
const LABEL_HEIGHT = 0.4;

/** The ink colour of every outline, and the dark text on the labels. */
const INK = 0x23213a;

/** Where each ingredient sits on the counter: three left, three right, one at the front. */
function ingredientPosition(index: number): [number, number, number] {
  if (index < 3) return [-4.5 + index * 1.5, 0.05, 1.9];
  if (index < 6) return [1.5 + (index - 3) * 1.5, 0.05, 1.9];
  return [0, 0.05, 3.2];
}

/** A white pill label with dark text, like the labels on jars in a picture book. */
function makeLabelSprite(text: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#ffffff";
    context.strokeStyle = "#23213a";
    context.lineWidth = 8;
    context.beginPath();
    if (typeof context.roundRect === "function") {
      context.roundRect(10, 26, 492, 76, 36);
    } else {
      context.rect(10, 26, 492, 76);
    }
    context.fill();
    context.stroke();

    context.fillStyle = "#23213a";
    context.font = "700 46px system-ui, -apple-system, 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 256, 66, 450);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(LABEL_WIDTH, LABEL_HEIGHT, 1);
  return sprite;
}

/** A three-step light ramp, so the toon shading shows two crisp bands. */
function makeToonGradient(): THREE.DataTexture {
  const data = new Uint8Array([90, 165, 255]);
  const texture = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

const OUTLINE_SCALE = 1.07;

/** Adds an ink outline to every mesh in a group (an inverted hull, slightly bigger). */
function addOutlines(group: THREE.Group, material: THREE.Material): void {
  const meshes: THREE.Mesh[] = [];
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) meshes.push(child as THREE.Mesh);
  });

  for (const mesh of meshes) {
    const outline = new THREE.Mesh(mesh.geometry, material);
    outline.position.copy(mesh.position);
    outline.rotation.copy(mesh.rotation);
    outline.scale.copy(mesh.scale).multiplyScalar(OUTLINE_SCALE);
    mesh.parent?.add(outline);
  }
}

type Toon = (color: number, options?: { side?: THREE.Side }) => THREE.MeshToonMaterial;

function makeToon(gradientMap: THREE.DataTexture): Toon {
  return (color, options) =>
    new THREE.MeshToonMaterial({
      color,
      gradientMap,
      side: options?.side ?? THREE.FrontSide,
    });
}

const BOWL_PROFILE = [
  new THREE.Vector2(0.02, 0),
  new THREE.Vector2(0.2, 0),
  new THREE.Vector2(0.3, 0.06),
  new THREE.Vector2(0.38, 0.22),
  new THREE.Vector2(0.42, 0.36),
];

/** A bright bowl holding a mound of food. */
function makeBowl(toon: Toon, bowlColor: number, pileColor: number): THREE.Group {
  const group = new THREE.Group();

  const bowl = new THREE.Mesh(
    new THREE.LatheGeometry(BOWL_PROFILE, 36),
    toon(bowlColor, { side: THREE.DoubleSide }),
  );
  group.add(bowl);

  const pile = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 16), toon(pileColor));
  pile.scale.set(1, 0.5, 1);
  pile.position.y = 0.35;
  group.add(pile);

  return group;
}

/** A bottle of mustard oil: orange body, teal cap, white label. */
function makeOilBottle(toon: Toon): THREE.Group {
  const group = new THREE.Group();
  const glass = toon(0xef8a2b);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.72, 28), glass);
  body.position.y = 0.36;
  group.add(body);

  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), glass);
  shoulder.scale.set(1, 0.6, 1);
  shoulder.position.y = 0.72;
  group.add(shoulder);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 18), glass);
  neck.position.y = 0.92;
  group.add(neck);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 18), toon(0x2ab7b0));
  cap.position.y = 1.08;
  group.add(cap);

  const label = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.02), toon(0xfff6e0));
  label.position.set(0, 0.45, 0.245);
  group.add(label);

  return group;
}

/** A grey bowl of lamb cubes, pink-red like the meat in the reference picture. */
function makeLambPieces(toon: Toon): THREE.Group {
  const group = makeBowl(toon, 0xb9bec7, 0x8a3d2b);

  const cubePositions: [number, number, number][] = [
    [-0.17, 0.46, 0.08],
    [0.06, 0.48, -0.1],
    [0.19, 0.45, 0.13],
    [-0.04, 0.47, 0.18],
    [0.14, 0.44, -0.17],
  ];
  for (const [x, y, z] of cubePositions) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.15, 0.17), toon(0xe8607a));
    cube.position.set(x, y, z);
    cube.rotation.set(x * 4, z * 5, y * 3);
    group.add(cube);
  }

  return group;
}

/** A teal bowl of whole spices: green cardamom pods, cinnamon sticks and cloves. */
function makeWholeSpices(toon: Toon): THREE.Group {
  const group = makeBowl(toon, 0x2ab7b0, 0x6b4a2f);

  const podMaterial = toon(0x7fc242);
  const pods: [number, number][] = [
    [-0.16, 0.1],
    [0.02, -0.12],
    [0.18, 0.12],
    [-0.04, 0.18],
  ];
  for (const [x, z] of pods) {
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), podMaterial);
    pod.scale.set(1.4, 0.85, 0.9);
    pod.position.set(x, 0.48, z);
    group.add(pod);
  }

  const cinnamonMaterial = toon(0x8a4b24);
  const sticks: [number, number, number][] = [
    [-0.02, 0.02, 0.5],
    [0.12, -0.1, -0.3],
  ];
  for (const [x, z, turn] of sticks) {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.42, 12),
      cinnamonMaterial,
    );
    stick.rotation.z = Math.PI / 2;
    stick.rotation.y = turn;
    stick.position.set(x, 0.44, z);
    group.add(stick);
  }

  return group;
}

/** A teal bowl of red chilli powder with two dried chillies on top. */
function makeChilliBowl(toon: Toon): THREE.Group {
  const group = makeBowl(toon, 0x2ab7b0, 0xe63946);
  const chilliMaterial = toon(0xb3252c);
  const chillies: [number, number, number][] = [
    [-0.1, 0.06, 0.5],
    [0.12, -0.04, -0.4],
  ];
  for (const [x, z, turn] of chillies) {
    const chilli = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 10), chilliMaterial);
    chilli.rotation.z = Math.PI / 2;
    chilli.rotation.y = turn;
    chilli.position.set(x, 0.44, z);
    group.add(chilli);
  }
  return group;
}

/** A bowl of whisked yogurt with a swirl on top. */
function makeYogurtBowl(toon: Toon): THREE.Group {
  const group = makeBowl(toon, 0x2ab7b0, 0xfff6e0);
  const swirl = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 10, 28), toon(0xffffff));
  swirl.rotation.x = Math.PI / 2;
  swirl.position.y = 0.48;
  group.add(swirl);
  return group;
}

/** The 3D model for an ingredient: a bright picture-book dish, not a bare shape. */
function makeIngredientModel(id: string, toon: Toon): THREE.Group {
  if (id === "oil") return makeOilBottle(toon);
  if (id === "lamb") return makeLambPieces(toon);
  if (id === "spices") return makeWholeSpices(toon);
  if (id === "chilli") return makeChilliBowl(toon);
  if (id === "fennel") return makeBowl(toon, 0x9b6ef3, 0x8fbf4d);
  if (id === "ginger") return makeBowl(toon, 0x4d9bf0, 0xd9a441);
  if (id === "yogurt") return makeYogurtBowl(toon);
  return makeBowl(toon, 0x2ab7b0, 0xd9a441);
}

type SceneHandlers = {
  onIngredient: (id: string) => void;
  onStir: () => void;
  onSimmer: () => void;
};

type SceneApi = {
  highlight: (ids: string[]) => void;
  addToPot: (id: string) => void;
  stir: () => void;
  setSimmer: (on: boolean) => void;
  setDone: () => void;
  reset: () => void;
  dispose: () => void;
};

type IngredientNode = {
  group: THREE.Group;
  label: THREE.Sprite;
  home: THREE.Vector3;
};

type Tween = {
  group: THREE.Group;
  from: THREE.Vector3;
  to: THREE.Vector3;
  elapsed: number;
  duration: number;
};

const POT_MOUTH = new THREE.Vector3(0, 1.45, 0);

function buildScene(canvas: HTMLCanvasElement, handlers: { current: SceneHandlers }): SceneApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const gradientMap = makeToonGradient();
  const toon = makeToon(gradientMap);
  const outlineMaterial = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fc4f0);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 8.4, 8.4);
  camera.lookAt(0, 0.4, 0.6);

  scene.add(new THREE.AmbientLight(0xffffff, 1.25));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(4, 9, 5);
  scene.add(sun);
  const fire = new THREE.PointLight(0xffa03c, 1.4, 8);
  fire.position.set(0, 1.5, 0);
  scene.add(fire);

  // The tiled wall behind the table
  const wallMap = tileTexture();
  wallMap.repeat.set(5, 2.2);
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 9),
    new THREE.MeshBasicMaterial({ map: wallMap }),
  );
  wall.position.set(0, 4, -4.6);
  scene.add(wall);

  // The yellow checkered table top
  const tableMap = counterTexture();
  tableMap.repeat.set(2.5, 1.3);
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.5, 8),
    new THREE.MeshBasicMaterial({ map: tableMap }),
  );
  counter.position.y = -0.25;
  scene.add(counter);

  // A purple cutting board with a dough circle and a rolling pin, as in the reference
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.2), toon(0x9b6ef3));
  board.position.set(-4.3, 0.04, -2.1);
  board.rotation.y = 0.12;
  scene.add(board);

  const dough = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 28), toon(0xf2d98d));
  dough.position.set(-4.3, 0.1, -2.1);
  scene.add(dough);

  const rollingPin = new THREE.Group();
  const pinBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 16), toon(0xe08b3c));
  pinBody.rotation.z = Math.PI / 2;
  rollingPin.add(pinBody);
  for (const side of [-1, 1]) {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.32, 12),
      toon(0xc4702a),
    );
    handle.rotation.z = Math.PI / 2;
    handle.position.x = side * 0.7;
    rollingPin.add(handle);
  }
  rollingPin.position.set(-4.3, 0.24, -1.72);
  rollingPin.rotation.y = 0.12;
  scene.add(rollingPin);

  // The stove: a dark round hob
  const stove = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.12, 40), toon(0x3f3b63));
  stove.position.y = 0.06;
  scene.add(stove);

  // The pot: a purple handi with a curved wall, like the mixing bowl in the picture
  const pot = new THREE.Group();
  const potProfile = [
    new THREE.Vector2(0.0, 0.18),
    new THREE.Vector2(0.95, 0.18),
    new THREE.Vector2(1.02, 0.3),
    new THREE.Vector2(1.08, 0.75),
    new THREE.Vector2(1.14, 1.2),
    new THREE.Vector2(1.2, 1.33),
  ];
  const potBody = new THREE.Mesh(
    new THREE.LatheGeometry(potProfile, 48),
    toon(0x8b5cf6, { side: THREE.DoubleSide }),
  );
  pot.add(potBody);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.055, 12, 48), toon(0x7c4ce6));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.33;
  pot.add(rim);

  for (const side of [-1, 1]) {
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.05, 10, 20, Math.PI),
      toon(0x7c4ce6),
    );
    handle.rotation.set(0, side === 1 ? 0 : Math.PI, Math.PI / 2);
    handle.position.set(side * 1.2, 1.16, 0);
    pot.add(handle);
  }

  const contentsMaterial = toon(0xf59a2b);
  const contents = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.93, 1, 32), contentsMaterial);
  contents.position.y = 0.2;
  contents.scale.y = 0.05;
  pot.add(contents);
  scene.add(pot);
  addOutlines(pot, outlineMaterial);

  // Flames round the base of the pot; clicking them starts the simmer.
  const flameGroup = new THREE.Group();
  const flameMaterial = new THREE.MeshBasicMaterial({ color: 0xff8a1e });
  const flames: THREE.Mesh[] = [];
  for (let index = 0; index < 6; index += 1) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 8), flameMaterial);
    const angle = (index / 6) * Math.PI * 2;
    flame.position.set(Math.cos(angle) * 1.3, 0.4, Math.sin(angle) * 1.3);
    flames.push(flame);
    flameGroup.add(flame);
  }
  flameGroup.userData["action"] = "simmer";
  scene.add(flameGroup);

  // The spoon; clicking it stirs.
  const spoon = new THREE.Group();
  const spoonHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.9, 12),
    toon(0xd4d8dd),
  );
  spoonHandle.position.y = 0.9;
  spoon.add(spoonHandle);
  const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), toon(0xd4d8dd));
  spoonBowl.scale.set(1, 0.6, 1);
  spoon.add(spoonBowl);
  spoon.position.set(3.1, 0.3, -1.6);
  spoon.rotation.z = -0.5;
  spoon.userData["action"] = "stir";
  const spoonHome = spoon.position.clone();
  scene.add(spoon);
  addOutlines(spoon, outlineMaterial);

  // Ingredients on the counter
  const ingredients = new Map<string, IngredientNode>();
  const clickables: THREE.Object3D[] = [flameGroup, spoon];

  ROGAN_JOSH_INGREDIENTS.forEach((ingredient, index) => {
    const group = new THREE.Group();
    const model = makeIngredientModel(ingredient.id, toon);
    addOutlines(model, outlineMaterial);
    group.add(model);

    const label = makeLabelSprite(ingredient.short);
    // Stagger the labels so neighbours on the counter do not overlap.
    label.position.set(0, index % 2 === 0 ? 1.15 : 1.6, 0);
    group.add(label);

    const position = ingredientPosition(index);
    group.position.set(position[0], position[1], position[2]);
    group.userData["ingredientId"] = ingredient.id;

    scene.add(group);
    clickables.push(group);
    ingredients.set(ingredient.id, { group, label, home: group.position.clone() });
  });

  // Steam, shown while the pot simmers and once the dish is done
  const steamTexture = (() => {
    const steamCanvas = document.createElement("canvas");
    steamCanvas.width = 64;
    steamCanvas.height = 64;
    const context = steamCanvas.getContext("2d");
    if (context) {
      const gradient = context.createRadialGradient(32, 32, 2, 32, 32, 30);
      gradient.addColorStop(0, "rgba(255,255,255,0.85)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, 64, 64);
    }
    return new THREE.CanvasTexture(steamCanvas);
  })();

  const steam: THREE.Sprite[] = [];
  for (let index = 0; index < 10; index += 1) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: steamTexture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    sprite.position.set(0, 1.4, 0);
    sprite.scale.set(0.7, 0.7, 1);
    sprite.visible = false;
    steam.push(sprite);
    scene.add(sprite);
  }

  // ---- state the scene keeps for itself ----
  let highlighted = new Set<string>();
  let simmering = false;
  let steamOn = false;
  let stirUntil = 0;
  let addedCount = 0;
  let contentsTarget = 0.05;
  const tweens: Tween[] = [];

  // ---- pointer picking ----
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function pick(event: PointerEvent): { ingredientId?: string; action?: string } | null {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects(clickables, true);
    const first = hits[0];
    if (!first) return null;

    let object: THREE.Object3D | null = first.object;
    while (object) {
      const data = object.userData as { ingredientId?: string; action?: string };
      if (data.ingredientId) return { ingredientId: data.ingredientId };
      if (data.action) return { action: data.action };
      object = object.parent;
    }
    return null;
  }

  function onPointerDown(event: PointerEvent) {
    const hit = pick(event);
    if (!hit) return;
    if (hit.ingredientId) handlers.current.onIngredient(hit.ingredientId);
    else if (hit.action === "stir") handlers.current.onStir();
    else if (hit.action === "simmer") handlers.current.onSimmer();
  }

  function onPointerMove(event: PointerEvent) {
    canvas.style.cursor = pick(event) ? "pointer" : "default";
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);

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
    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    for (let index = 0; index < flames.length; index += 1) {
      const flame = flames[index];
      if (!flame) continue;
      const lift = simmering ? 1.5 : 1;
      flame.scale.y = lift * (1 + Math.sin(time * 11 + index) * 0.18);
    }
    fire.intensity = (simmering ? 2.2 : 1.2) + Math.sin(time * 9) * 0.3;

    ingredients.forEach((node, id) => {
      const active = highlighted.has(id);
      node.group.position.y = node.home.y + (active ? 0.08 + Math.sin(time * 4) * 0.08 : 0);
      const scale = active ? 1 + Math.sin(time * 5) * 0.05 : 1;
      node.label.scale.set(LABEL_WIDTH * scale, LABEL_HEIGHT * scale, 1);
    });

    // Ingredients on their way into the pot
    for (let index = tweens.length - 1; index >= 0; index -= 1) {
      const tween = tweens[index];
      if (!tween) continue;
      tween.elapsed += delta;
      const progress = Math.min(tween.elapsed / tween.duration, 1);
      tween.group.position.lerpVectors(tween.from, tween.to, progress);
      tween.group.scale.setScalar(1 - progress * 0.7);
      if (progress >= 1) {
        tween.group.visible = false;
        tweens.splice(index, 1);
        addedCount += 1;
        contentsTarget = Math.min(0.05 + addedCount * 0.08, 0.9);
      }
    }

    contents.scale.y += (contentsTarget - contents.scale.y) * 0.12;

    // Stirring: the spoon circles the pot and the contents turn
    if (time < stirUntil) {
      const angle = time * 7;
      spoon.position.set(Math.cos(angle) * 0.55, 1.55, Math.sin(angle) * 0.55);
      spoon.rotation.z = 0;
      contents.rotation.y += 0.25;
    } else {
      spoon.position.lerp(spoonHome, 0.08);
      spoon.rotation.z += (-0.5 - spoon.rotation.z) * 0.08;
    }

    // Steam
    steam.forEach((sprite, index) => {
      sprite.visible = steamOn;
      if (!steamOn) return;
      const phase = (time * 0.5 + index / steam.length) % 1;
      const angle = index * 1.7;
      sprite.position.set(
        Math.cos(angle) * 0.5 * phase,
        1.4 + phase * 1.9,
        Math.sin(angle) * 0.5 * phase,
      );
      const material = sprite.material as THREE.SpriteMaterial;
      material.opacity = Math.sin(phase * Math.PI) * 0.5;
      const size = 0.5 + phase * 0.7;
      sprite.scale.set(size, size, 1);
    });

    renderer.render(scene, camera);
  }
  render();

  // ---- the API the React component drives ----
  const api: SceneApi = {
    highlight(ids) {
      highlighted = new Set(ids);
    },
    addToPot(id) {
      const node = ingredients.get(id);
      if (!node) return;
      tweens.push({
        group: node.group,
        from: node.group.position.clone(),
        to: POT_MOUTH.clone(),
        elapsed: 0,
        duration: 0.5,
      });
    },
    stir() {
      stirUntil = clock.elapsedTime + 1.2;
    },
    setSimmer(on) {
      simmering = on;
      steamOn = on;
    },
    setDone() {
      simmering = true;
      steamOn = true;
      contentsMaterial.color.set(0xd8452f);
    },
    reset() {
      tweens.length = 0;
      addedCount = 0;
      contentsTarget = 0.05;
      contents.scale.y = 0.05;
      contentsMaterial.color.set(0xf59a2b);
      simmering = false;
      steamOn = false;
      spoon.position.copy(spoonHome);
      ingredients.forEach((node) => {
        node.group.visible = true;
        node.group.position.copy(node.home);
        node.group.scale.setScalar(1);
      });
    },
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
      steamTexture.dispose();
      wallMap.dispose();
      tableMap.dispose();
      gradientMap.dispose();
      renderer.dispose();
    },
  };

  return api;
}

export function RoganJoshGame({ onCorrect }: { onCorrect: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const handlersRef = useRef<SceneHandlers>({
    onIngredient: () => {},
    onStir: () => {},
    onSimmer: () => {},
  });

  const [state, setState] = useState<CookingState>(INITIAL_COOKING_STATE);
  const [message, setMessage] = useState("Tap the mustard oil on the counter to start.");
  const [simmering, setSimmering] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;
  const addedRef = useRef<string[]>([]);
  const simmerTimer = useRef<number | null>(null);
  const onCorrectRef = useRef(onCorrect);
  onCorrectRef.current = onCorrect;

  const apply = useCallback((result: CookingResult) => {
    setMessage(result.message);
    if (!result.ok || result.state === stateRef.current) return;
    stateRef.current = result.state;
    setState(result.state);
    if (result.state.done) onCorrectRef.current();
  }, []);

  const startSimmer = useCallback(() => {
    const step = currentStep(stateRef.current);
    if (!step?.simmerSeconds || stateRef.current.simmered) {
      apply(finishSimmer(stateRef.current));
      return;
    }
    if (simmerTimer.current !== null) return;
    setSimmering(true);
    setMessage("Simmering on low heat…");
    simmerTimer.current = window.setTimeout(() => {
      simmerTimer.current = null;
      setSimmering(false);
      apply(finishSimmer(stateRef.current));
    }, step.simmerSeconds * 1000);
  }, [apply]);

  handlersRef.current = {
    onIngredient: (id) => apply(tapIngredient(stateRef.current, id)),
    onStir: () => {
      const result = stirPot(stateRef.current);
      if (result.ok) apiRef.current?.stir();
      apply(result);
    },
    onSimmer: () => startSimmer(),
  };

  // Build the 3D scene once the canvas is on the page.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let api: SceneApi;
    try {
      api = buildScene(canvas, handlersRef);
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

  // Push the game state into the scene.
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;

    for (const id of state.added) {
      if (!addedRef.current.includes(id)) api.addToPot(id);
    }
    addedRef.current = state.added;

    api.highlight(remainingIngredients(state));
    const step = currentStep(state);
    api.setSimmer(Boolean(step?.simmerSeconds) && !state.simmered && !state.done);
    if (state.done) api.setDone();
  }, [state]);

  useEffect(
    () => () => {
      if (simmerTimer.current !== null) window.clearTimeout(simmerTimer.current);
    },
    [],
  );

  function restart() {
    if (simmerTimer.current !== null) {
      window.clearTimeout(simmerTimer.current);
      simmerTimer.current = null;
    }
    setSimmering(false);
    addedRef.current = [];
    stateRef.current = INITIAL_COOKING_STATE;
    setState(INITIAL_COOKING_STATE);
    apiRef.current?.reset();
    setMessage("Tap the mustard oil on the counter to start.");
  }

  const step = currentStep(state);
  const remaining = remainingIngredients(state);

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#f6e7c8]">
        {webglError ? (
          <div className="grid h-full place-items-center p-6 text-center text-sm text-muted-foreground">
            3D needs WebGL, which this browser has turned off. Use the buttons below instead.
          </div>
        ) : (
          <canvas ref={canvasRef} className="block h-full w-full touch-none" aria-hidden="true" />
        )}
      </div>

      <ol className="space-y-2">
        {ROGAN_JOSH_STEPS.map((item, index) => {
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
              <span className={cn(complete && "line-through")}>{item.title}</span>
            </li>
          );
        })}
      </ol>

      <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {message}
      </p>

      <div className="flex flex-wrap gap-2">
        {ROGAN_JOSH_INGREDIENTS.map((ingredient) => {
          const needed = remaining.includes(ingredient.id);
          const used = state.added.includes(ingredient.id);
          return (
            <Button
              key={ingredient.id}
              size="sm"
              variant={needed ? "default" : "outline"}
              disabled={used || !needed || state.done}
              onClick={() => apply(tapIngredient(stateRef.current, ingredient.id))}
            >
              {ingredient.label}
            </Button>
          );
        })}
        <Button
          size="sm"
          variant="outline"
          disabled={!step?.stir || state.stirred || state.done}
          onClick={() => apply(stirPot(stateRef.current))}
        >
          Stir
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!step?.simmerSeconds || state.simmered || simmering || state.done}
          onClick={() => startSimmer()}
        >
          <Flame />
          {simmering ? "Simmering…" : "Simmer"}
        </Button>
        <Button size="sm" variant="ghost" onClick={restart}>
          <RotateCcw />
          Start over
        </Button>
      </div>
    </div>
  );
}
