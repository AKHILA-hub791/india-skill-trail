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

/**
 * "Cook it in 3D" — the Rogan Josh cooking game for Kashmir.
 *
 * A three.js scene of a kitchen counter: the traveller taps the ingredient the
 * step asks for, it drops into the pot, then stirs with the spoon and simmers
 * over the flame. The rules live in src/lib/cooking-game.ts and are tested there;
 * this file only draws them.
 */

const LABEL_WIDTH = 1.7;
const LABEL_HEIGHT = 0.42;

/** Where each ingredient sits on the counter: three left, three right, one at the front. */
function ingredientPosition(index: number): [number, number, number] {
  if (index < 3) return [-4.7 + index * 1.5, 0.05, 1.7];
  if (index < 6) return [1.7 + (index - 3) * 1.5, 0.05, 1.7];
  return [0, 0.05, 3.2];
}

function makeLabelSprite(text: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "rgba(26, 20, 14, 0.72)";
    context.fillRect(8, 24, 496, 80);
    context.fillStyle = "#fff7e8";
    context.font = "600 44px system-ui, -apple-system, 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 256, 66, 470);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(LABEL_WIDTH, LABEL_HEIGHT, 1);
  return sprite;
}

/** A small bowl holding a mound of powder or paste. */
function makeBowl(powderColor: number): THREE.Group {
  const group = new THREE.Group();

  const bowlMaterial = new THREE.MeshStandardMaterial({
    color: 0xf2ede4,
    roughness: 0.5,
    side: THREE.DoubleSide,
  });
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.26, 0.3, 24, 1, true),
    bowlMaterial,
  );
  bowl.position.y = 0.15;
  group.add(bowl);

  const base = new THREE.Mesh(
    new THREE.CircleGeometry(0.26, 24),
    new THREE.MeshStandardMaterial({ color: 0xf2ede4, roughness: 0.5 }),
  );
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.01;
  group.add(base);

  const powder = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 20, 14),
    new THREE.MeshStandardMaterial({ color: powderColor, roughness: 0.95 }),
  );
  powder.scale.set(1, 0.5, 1);
  powder.position.y = 0.3;
  group.add(powder);

  return group;
}

/** A glass bottle of mustard oil with a label and a dark cap. */
function makeOilBottle(): THREE.Group {
  const group = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({
    color: 0xd9a21b,
    roughness: 0.15,
    metalness: 0.05,
  });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.72, 20), glass);
  body.position.y = 0.36;
  group.add(body);

  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 12), glass);
  shoulder.scale.set(1, 0.6, 1);
  shoulder.position.y = 0.72;
  group.add(shoulder);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 14), glass);
  neck.position.y = 0.92;
  group.add(neck);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.09, 14),
    new THREE.MeshStandardMaterial({ color: 0x2f2a26, roughness: 0.6 }),
  );
  cap.position.y = 1.07;
  group.add(cap);

  const label = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.24, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xf7efd8, roughness: 0.8 }),
  );
  label.position.set(0, 0.45, 0.245);
  group.add(label);

  return group;
}

/** A wooden board with chunks of lamb and two bone ends. */
function makeLambPieces(): THREE.Group {
  const group = new THREE.Group();

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.07, 0.75),
    new THREE.MeshStandardMaterial({ color: 0xb07a45, roughness: 0.9 }),
  );
  board.position.y = 0.035;
  group.add(board);

  const meat = new THREE.MeshStandardMaterial({ color: 0x8a3d2b, roughness: 0.85 });
  const chunks: [number, number, number, number][] = [
    [-0.22, 0.2, 0.1, 0.19],
    [0.05, 0.22, -0.12, 0.17],
    [0.24, 0.2, 0.14, 0.16],
    [-0.05, 0.2, 0.2, 0.15],
    [0.18, 0.19, -0.22, 0.15],
  ];
  for (const [x, y, z, radius] of chunks) {
    const chunk = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 10), meat);
    chunk.position.set(x, y, z);
    chunk.scale.set(1.15, 0.8, 1);
    group.add(chunk);
  }

  const bone = new THREE.MeshStandardMaterial({ color: 0xf0e6d2, roughness: 0.6 });
  const bones: [number, number][] = [
    [-0.3, -0.2],
    [0.32, 0.05],
  ];
  for (const [x, z] of bones) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 8), bone);
    stick.rotation.z = Math.PI / 2.4;
    stick.position.set(x, 0.18, z);
    group.add(stick);
  }

  return group;
}

/** A tray of whole spices: green cardamom pods, cinnamon sticks and cloves. */
function makeWholeSpices(): THREE.Group {
  const group = new THREE.Group();

  const tray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.36, 0.08, 24),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.8 }),
  );
  tray.position.y = 0.04;
  group.add(tray);

  const podMaterial = new THREE.MeshStandardMaterial({ color: 0x6f8a3a, roughness: 0.7 });
  const pods: [number, number][] = [
    [-0.16, 0.1],
    [0.02, -0.12],
    [0.18, 0.12],
    [-0.04, 0.18],
  ];
  for (const [x, z] of pods) {
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), podMaterial);
    pod.scale.set(1.4, 0.85, 0.9);
    pod.position.set(x, 0.14, z);
    group.add(pod);
  }

  const cinnamonMaterial = new THREE.MeshStandardMaterial({ color: 0x8a4b24, roughness: 0.8 });
  const sticks: [number, number, number][] = [
    [-0.02, 0.02, 0.5],
    [0.12, -0.1, -0.3],
  ];
  for (const [x, z, turn] of sticks) {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.42, 10),
      cinnamonMaterial,
    );
    stick.rotation.z = Math.PI / 2;
    stick.rotation.y = turn;
    stick.position.set(x, 0.1, z);
    group.add(stick);
  }

  const cloveMaterial = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.6 });
  const cloves: [number, number][] = [
    [-0.2, -0.14],
    [0.08, 0.2],
    [0.24, -0.16],
  ];
  for (const [x, z] of cloves) {
    const clove = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.14, 6), cloveMaterial);
    clove.rotation.z = Math.PI / 2.6;
    clove.position.set(x, 0.1, z);
    group.add(clove);
  }

  return group;
}

/** A bowl of red chilli powder with two dried chillies on top. */
function makeChilliBowl(): THREE.Group {
  const group = makeBowl(0xc22a1a);
  const chilliMaterial = new THREE.MeshStandardMaterial({ color: 0x9c1b12, roughness: 0.6 });
  const chillies: [number, number, number][] = [
    [-0.1, 0.06, 0.5],
    [0.12, -0.04, -0.4],
  ];
  for (const [x, z, turn] of chillies) {
    const chilli = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), chilliMaterial);
    chilli.rotation.z = Math.PI / 2;
    chilli.rotation.y = turn;
    chilli.position.set(x, 0.4, z);
    group.add(chilli);
  }
  return group;
}

/** A bowl of whisked yogurt with a swirl on top. */
function makeYogurtBowl(): THREE.Group {
  const group = makeBowl(0xfbf8f1);
  const swirl = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.03, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }),
  );
  swirl.rotation.x = Math.PI / 2;
  swirl.position.y = 0.46;
  group.add(swirl);
  return group;
}

/** The 3D model for an ingredient: real-looking food, not a bare shape. */
function makeIngredientModel(id: string): THREE.Group {
  if (id === "oil") return makeOilBottle();
  if (id === "lamb") return makeLambPieces();
  if (id === "spices") return makeWholeSpices();
  if (id === "chilli") return makeChilliBowl();
  if (id === "fennel") return makeBowl(0xa9b86a);
  if (id === "ginger") return makeBowl(0xc79a5b);
  if (id === "yogurt") return makeYogurtBowl();
  return makeBowl(0xaa8844);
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

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf6e7c8);
  scene.fog = new THREE.Fog(0xf6e7c8, 18, 36);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 6.4, 10);
  camera.lookAt(0, 1.1, 0);

  scene.add(new THREE.AmbientLight(0xfff3dd, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(5, 10, 7);
  scene.add(sun);
  const fire = new THREE.PointLight(0xff7a1a, 2.4, 9);
  fire.position.set(0, 1.5, 0);
  scene.add(fire);

  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x8b5a3c, roughness: 0.95 }),
  );
  counter.position.y = -0.25;
  scene.add(counter);

  const stove = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.75, 0.12, 40),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.6, metalness: 0.4 }),
  );
  stove.position.y = 0.06;
  scene.add(stove);

  // The pot
  const pot = new THREE.Group();
  const potBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.0, 1.15, 36, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x3b3b42,
      metalness: 0.85,
      roughness: 0.35,
      side: THREE.DoubleSide,
    }),
  );
  potBody.position.y = 0.75;
  pot.add(potBody);

  const potBottom = new THREE.Mesh(
    new THREE.CircleGeometry(1.0, 36),
    new THREE.MeshStandardMaterial({ color: 0x2b2b30, metalness: 0.6, roughness: 0.5 }),
  );
  potBottom.rotation.x = -Math.PI / 2;
  potBottom.position.y = 0.18;
  pot.add(potBottom);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.06, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0x56565e, metalness: 0.9, roughness: 0.3 }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.33;
  pot.add(rim);

  for (const side of [-1, 1]) {
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.08, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x3b3b42, metalness: 0.8, roughness: 0.4 }),
    );
    handle.position.set(side * 1.22, 1.15, 0);
    pot.add(handle);
  }

  const contentsMaterial = new THREE.MeshStandardMaterial({ color: 0x7a3b1c, roughness: 0.8 });
  const contents = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1, 24), contentsMaterial);
  contents.position.y = 0.2;
  contents.scale.y = 0.05;
  pot.add(contents);
  scene.add(pot);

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
    new THREE.CylinderGeometry(0.05, 0.05, 1.9, 10),
    new THREE.MeshStandardMaterial({ color: 0xcfcfd6, metalness: 0.8, roughness: 0.3 }),
  );
  spoonHandle.position.y = 0.9;
  const spoonBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xd8d8de, metalness: 0.85, roughness: 0.25 }),
  );
  spoonBowl.scale.set(1, 0.6, 1);
  spoon.add(spoonHandle, spoonBowl);
  spoon.position.set(3.1, 0.3, -1.6);
  spoon.rotation.z = -0.5;
  spoon.userData["action"] = "stir";
  const spoonHome = spoon.position.clone();
  scene.add(spoon);

  // Ingredients on the counter
  const ingredients = new Map<string, IngredientNode>();
  const clickables: THREE.Object3D[] = [flameGroup, spoon];

  ROGAN_JOSH_INGREDIENTS.forEach((ingredient, index) => {
    const group = new THREE.Group();
    group.add(makeIngredientModel(ingredient.id));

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
    fire.intensity = (simmering ? 3.4 : 2) + Math.sin(time * 9) * 0.5;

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
      contentsMaterial.color.set(0xa33b1f);
    },
    reset() {
      tweens.length = 0;
      addedCount = 0;
      contentsTarget = 0.05;
      contents.scale.y = 0.05;
      contentsMaterial.color.set(0x7a3b1c);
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
