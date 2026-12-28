import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Flame, RotateCcw, Volume2, VolumeX } from "lucide-react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { Button } from "@/components/ui/button";
import { GameTutorial } from "@/components/GameTutorial";
import { dishImage } from "@/data/dish-images";
import type { Dish, DishIngredient } from "@/data/dishes";
import {
  INITIAL_COOKING_STATE,
  currentStep,
  finishSimmer,
  remainingIngredients,
  stirPot,
  tapIngredient,
  turnGas,
  type CookingResult,
  type CookingState,
  type GasLevel,
} from "@/lib/cooking-game";
import { cn } from "@/lib/utils";
import { kitchenSounds, setSoundMuted } from "./sounds";
import {
  clothTexture,
  grainTexture,
  steelRoughnessTexture,
  tileTexture,
  woodTexture,
} from "./textures";

/**
 * "Cook it in 3D" — the cooking game for a dish: a three.js kitchen counter.
 *
 * The traveller lights the gas stove at its knob, taps the ingredient the step
 * asks for, pours the oil by lifting and tilting the bottle, stirs with the
 * spoon and turns the flame down to simmer. The dish (its ingredients and
 * steps) comes from src/data/dishes.ts; the rules live in src/lib/cooking-game.ts
 * and are tested there; this file only draws them.
 */

const LABEL_WIDTH = 1.7;
const LABEL_HEIGHT = 0.42;

/** Where each ingredient sits on the counter: three left, three right, one at the front. */
function ingredientPosition(index: number): [number, number, number] {
  if (index < 3) return [-4.7 + index * 1.5, 0.05, 1.7];
  if (index < 6) return [1.7 + (index - 3) * 1.5, 0.05, 1.7];
  // More than six ingredients (Rogan Josh): spread them along the front of the counter
  return [-2.2 + (index - 6) * 1.5, 0.05, 3.2];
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

/** Textures for the kitchen, drawn once when the scene is built. */
type KitchenKit = {
  wood: THREE.CanvasTexture;
  tiles: THREE.CanvasTexture;
  steelRoughness: THREE.CanvasTexture;
  cardamom: THREE.CanvasTexture;
  cloth: THREE.CanvasTexture;
};

function makeKitchenKit(): KitchenKit {
  return {
    wood: woodTexture(),
    tiles: tileTexture(),
    steelRoughness: steelRoughnessTexture(),
    cardamom: grainTexture("#6f8a3a", "#4f6a24"),
    cloth: clothTexture(),
  };
}

const CERAMIC = 0xf4efe6;

function cssColor(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}

function ceramicMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: CERAMIC,
    roughness: 0.3,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
}

/** A small ceramic bowl holding a mound of powder or chopped food. */
function makeBowl(color: number): THREE.Group {
  const group = new THREE.Group();

  const bowlProfile = [
    new THREE.Vector2(0.02, 0),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.28, 0.06),
    new THREE.Vector2(0.36, 0.22),
    new THREE.Vector2(0.4, 0.34),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 32), ceramicMaterial());
  group.add(bowl);

  const pile = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 24, 16),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: grainTexture(cssColor(color), "rgba(0, 0, 0, 0.35)"),
      roughness: 0.95,
    }),
  );
  pile.scale.set(1, 0.45, 1);
  pile.position.y = 0.33;
  group.add(pile);

  return group;
}

/** A glass bottle of oil with a label and a dark cap. */
function makeOilBottle(color: number): THREE.Group {
  const group = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.12,
    metalness: 0,
    transparent: true,
    opacity: 0.92,
    clearcoat: 0.6,
    clearcoatRoughness: 0.15,
  });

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

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.09, 18),
    new THREE.MeshStandardMaterial({ color: 0x2f2a26, roughness: 0.5 }),
  );
  cap.position.y = 1.07;
  group.add(cap);

  const label = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.24, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xf7efd8, roughness: 0.85 }),
  );
  label.position.set(0, 0.45, 0.245);
  group.add(label);

  return group;
}

/** A wooden board with pieces of the main ingredient, coloured for that food. */
function makeChunkBoard(kit: KitchenKit, color: number): THREE.Group {
  const group = new THREE.Group();

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.07, 0.75),
    new THREE.MeshStandardMaterial({ map: kit.wood, color: 0xd8b78f, roughness: 0.85 }),
  );
  board.position.y = 0.035;
  group.add(board);

  const food = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
  const chunks: [number, number, number, number][] = [
    [-0.22, 0.2, 0.1, 0.19],
    [0.05, 0.22, -0.12, 0.17],
    [0.24, 0.2, 0.14, 0.16],
    [-0.05, 0.2, 0.2, 0.15],
    [0.18, 0.19, -0.22, 0.15],
  ];
  for (const [x, y, z, radius] of chunks) {
    const chunk = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 14), food);
    chunk.position.set(x, y, z);
    chunk.scale.set(1.15, 0.8, 1);
    chunk.rotation.set(x * 3, y * 5, z * 4);
    group.add(chunk);
  }

  return group;
}

/** A tray of whole spices: green cardamom pods, cinnamon sticks and cloves. */
function makeSpiceTray(kit: KitchenKit): THREE.Group {
  const group = new THREE.Group();

  const tray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.36, 0.08, 28),
    new THREE.MeshStandardMaterial({ map: kit.wood, color: 0xc39a6d, roughness: 0.85 }),
  );
  tray.position.y = 0.04;
  group.add(tray);

  const podMaterial = new THREE.MeshStandardMaterial({ map: kit.cardamom, roughness: 0.65 });
  const pods: [number, number][] = [
    [-0.16, 0.1],
    [0.02, -0.12],
    [0.18, 0.12],
    [-0.04, 0.18],
  ];
  for (const [x, z] of pods) {
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), podMaterial);
    pod.scale.set(1.4, 0.85, 0.9);
    pod.position.set(x, 0.14, z);
    pod.rotation.y = x * 4;
    group.add(pod);
  }

  const cinnamonMaterial = new THREE.MeshStandardMaterial({ color: 0x8a4b24, roughness: 0.85 });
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
    stick.position.set(x, 0.1, z);
    group.add(stick);
  }

  const cloveMaterial = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.55 });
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

/** The 3D model for an ingredient, chosen by how it looks. */
function makeIngredientModel(ingredient: DishIngredient, kit: KitchenKit): THREE.Group {
  if (ingredient.look === "oil") return makeOilBottle(ingredient.color);
  if (ingredient.look === "chunks") return makeChunkBoard(kit, ingredient.color);
  if (ingredient.look === "spices") return makeSpiceTray(kit);
  return makeBowl(ingredient.color);
}

type SceneHandlers = {
  onIngredient: (id: string) => void;
  onStir: () => void;
  onGas: () => void;
  onOilPoured: () => void;
};

type SceneApi = {
  highlight: (ids: string[]) => void;
  addToPot: (id: string) => void;
  pickUpOil: () => void;
  pourOil: () => void;
  stir: () => void;
  setGas: (level: GasLevel) => void;
  setSteam: (on: boolean) => void;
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

const POT_MOUTH = new THREE.Vector3(0, 1.9, 0);

function buildScene(
  canvas: HTMLCanvasElement,
  handlers: { current: SceneHandlers },
  dish: Dish,
): SceneApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const kit = makeKitchenKit();
  const oilId = dish.ingredients.find((item) => item.look === "oil")?.id ?? "oil";

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf3e3c4);

  // A soft room for the steel to reflect, so the pot looks like metal, not grey.
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 5.6, 9.4);
  camera.lookAt(0, 1.0, 0.3);

  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6a4527, 0.75));

  const sun = new THREE.DirectionalLight(0xfff1dc, 2.4);
  sun.position.set(5, 9, 6);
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

  const fire = new THREE.PointLight(0x6fb8ff, 2.4, 9);
  fire.position.set(0, 1.5, 0);
  scene.add(fire);

  // The wall behind the counter, tiled
  const wallMap = kit.tiles.clone();
  wallMap.needsUpdate = true;
  wallMap.repeat.set(5, 2);
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 9),
    new THREE.MeshStandardMaterial({ map: wallMap, roughness: 0.35 }),
  );
  wall.position.set(0, 4, -4.6);
  wall.receiveShadow = true;
  scene.add(wall);

  // The wooden counter top
  const counterMap = kit.wood.clone();
  counterMap.needsUpdate = true;
  counterMap.repeat.set(3, 1.6);
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.5, 8),
    new THREE.MeshStandardMaterial({ map: counterMap, roughness: 0.75 }),
  );
  counter.position.y = -0.25;
  counter.receiveShadow = true;
  scene.add(counter);

  // A two-burner gas stove: steel body, cast-iron pan support and a knob to turn.
  const stoveBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 0.42, 2.5),
    new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.5, metalness: 0.6 }),
  );
  stoveBody.position.y = 0.21;
  stoveBody.castShadow = true;
  stoveBody.receiveShadow = true;
  scene.add(stoveBody);

  const stoveTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.94, 0.04, 2.54),
    new THREE.MeshStandardMaterial({ color: 0x8f949b, roughness: 0.35, metalness: 0.9 }),
  );
  stoveTop.position.y = 0.44;
  stoveTop.receiveShadow = true;
  scene.add(stoveTop);

  const burner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.55, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: 0x3a3a3f, roughness: 0.6, metalness: 0.7 }),
  );
  burner.position.y = 0.49;
  scene.add(burner);

  const castIron = new THREE.MeshStandardMaterial({
    color: 0x26262a,
    roughness: 0.75,
    metalness: 0.5,
  });
  const grateRing = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.045, 10, 40), castIron);
  grateRing.rotation.x = Math.PI / 2;
  grateRing.position.y = 0.55;
  scene.add(grateRing);
  for (let index = 0; index < 4; index += 1) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.07), castIron);
    bar.rotation.y = (index * Math.PI) / 4;
    bar.position.y = 0.55;
    scene.add(bar);
  }

  // The knob on the front of the stove; clicking it turns the gas on or down.
  const knob = new THREE.Group();
  const knobDial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.1, 24),
    new THREE.MeshStandardMaterial({ color: 0xd8d8dc, roughness: 0.35, metalness: 0.6 }),
  );
  knobDial.rotation.x = Math.PI / 2;
  knob.add(knobDial);
  const knobMark = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.12, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xd23b2c, roughness: 0.5 }),
  );
  knobMark.position.set(0, 0.07, 0.06);
  knob.add(knobMark);
  knob.position.set(-0.95, 0.24, 1.3);
  knob.userData["action"] = "gas";
  scene.add(knob);

  // A second knob on the other side of the stove, which also turns the gas.
  const knobTwo = knob.clone(true);
  knobTwo.position.set(0.95, 0.24, 1.3);
  knobTwo.userData["action"] = "gas";
  scene.add(knobTwo);

  // A folded kitchen towel, for the look of the place
  const towelMap = kit.cloth.clone();
  towelMap.needsUpdate = true;
  const towel = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.07, 0.7),
    new THREE.MeshStandardMaterial({ map: towelMap, roughness: 0.9 }),
  );
  towel.position.set(4.6, 0.035, -2.4);
  towel.rotation.y = -0.25;
  towel.castShadow = true;
  scene.add(towel);

  // The pot: a lathed steel vessel, so its walls curve like a real handi.
  const steel = new THREE.MeshStandardMaterial({
    color: 0xb9bfc6,
    metalness: 1,
    roughness: 0.32,
    roughnessMap: kit.steelRoughness,
    envMapIntensity: 1.1,
    side: THREE.DoubleSide,
  });

  const pot = new THREE.Group();
  pot.position.y = 0.42;
  const potProfile = [
    new THREE.Vector2(0.0, 0.18),
    new THREE.Vector2(0.95, 0.18),
    new THREE.Vector2(1.02, 0.3),
    new THREE.Vector2(1.08, 0.75),
    new THREE.Vector2(1.14, 1.2),
    new THREE.Vector2(1.2, 1.33),
  ];
  const potBody = new THREE.Mesh(new THREE.LatheGeometry(potProfile, 48), steel);
  potBody.castShadow = true;
  potBody.receiveShadow = true;
  pot.add(potBody);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.055, 12, 48), steel);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.33;
  rim.castShadow = true;
  pot.add(rim);

  for (const side of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 10, 20, Math.PI), steel);
    handle.rotation.set(0, side === 1 ? 0 : Math.PI, Math.PI / 2);
    handle.position.set(side * 1.2, 1.16, 0);
    handle.castShadow = true;
    pot.add(handle);
  }

  const contentsMaterial = new THREE.MeshStandardMaterial({
    color: 0x7a3b1c,
    roughness: 0.55,
    metalness: 0.05,
  });
  const contents = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.93, 1, 32), contentsMaterial);
  contents.position.y = 0.2;
  contents.scale.y = 0.05;
  pot.add(contents);
  scene.add(pot);

  // The plated dish: shown on the counter once the dish is ready
  const plateGroup = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.56, 0.08, 36),
    new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.35 }),
  );
  plate.position.y = 0.04;
  plate.receiveShadow = true;
  plateGroup.add(plate);

  const plateRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.78, 0.035, 8, 40),
    new THREE.MeshStandardMaterial({ color: 0xdfd8c8, roughness: 0.4 }),
  );
  plateRim.rotation.x = Math.PI / 2;
  plateRim.position.y = 0.09;
  plateGroup.add(plateRim);

  const mainLook = dish.ingredients.find((item) => item.look === "chunks") ?? dish.ingredients[0];
  const spiceLook = dish.ingredients.find((item) => item.look === "powder") ?? dish.ingredients[0];
  const extraLook = dish.ingredients.find((item) => item.look === "bowl") ?? dish.ingredients[0];

  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: mainLook?.color ?? 0xa33b1f, roughness: 0.55 }),
  );
  mound.scale.set(1, 0.62, 1);
  mound.position.y = 0.08;
  mound.castShadow = true;
  plateGroup.add(mound);

  // A second colour, the gravy or the masala, spooned over the mound
  const gravy = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: spiceLook?.color ?? 0xc22a1a, roughness: 0.5 }),
  );
  gravy.scale.set(1, 0.5, 1);
  gravy.position.set(0.06, 0.2, 0.04);
  plateGroup.add(gravy);

  // The finishing touch scattered over the top
  const garnishMat = new THREE.MeshStandardMaterial({
    color: extraLook?.color ?? 0x4f8a3a,
    roughness: 0.6,
  });
  for (let speck = 0; speck < 26; speck += 1) {
    const piece = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), garnishMat);
    const angle = (speck / 26) * Math.PI * 2;
    const radius = 0.12 + (speck % 4) * 0.09;
    piece.position.set(
      Math.cos(angle) * radius,
      0.34 + (speck % 3) * 0.03,
      Math.sin(angle) * radius,
    );
    plateGroup.add(piece);
  }

  plateGroup.position.set(2.7, 0.03, 3.4);
  plateGroup.rotation.y = -0.3;
  plateGroup.visible = false;
  scene.add(plateGroup);

  // Blue gas flames round the base of the pot, lit when the knob is turned.
  const flameGroup = new THREE.Group();
  const flameMaterial = new THREE.MeshBasicMaterial({
    color: 0x57b6ff,
    transparent: true,
    opacity: 0.92,
  });
  const flames: THREE.Mesh[] = [];
  for (let index = 0; index < 14; index += 1) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 8), flameMaterial);
    const angle = (index / 14) * Math.PI * 2;
    flame.position.set(Math.cos(angle) * 1.0, 0.52, Math.sin(angle) * 1.0);
    flame.visible = false;
    flames.push(flame);
    flameGroup.add(flame);
  }
  scene.add(flameGroup);

  // The spoon; clicking it stirs.
  const spoon = new THREE.Group();
  const spoonSteel = new THREE.MeshStandardMaterial({
    color: 0xd4d8dd,
    metalness: 1,
    roughness: 0.25,
    roughnessMap: kit.steelRoughness,
  });
  const spoonHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 12), spoonSteel);
  spoonHandle.position.y = 0.9;
  spoonHandle.castShadow = true;
  const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), spoonSteel);
  spoonBowl.scale.set(1, 0.6, 1);
  spoonBowl.castShadow = true;
  spoon.add(spoonHandle, spoonBowl);
  spoon.position.set(3.1, 0.3, -1.6);
  spoon.rotation.z = -0.5;
  spoon.userData["action"] = "stir";
  const spoonHome = spoon.position.clone();
  scene.add(spoon);

  // Ingredients on the counter
  const ingredients = new Map<string, IngredientNode>();
  const clickables: THREE.Object3D[] = [knob, knobTwo, spoon];

  dish.ingredients.forEach((ingredient, index) => {
    const group = new THREE.Group();
    group.add(makeIngredientModel(ingredient, kit));
    group.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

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

  // A thin stream of oil, shown while the bottle is tilted over the pot.
  const oilStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.025, 1, 10),
    new THREE.MeshStandardMaterial({
      color: 0xe0a81a,
      transparent: true,
      opacity: 0.92,
      roughness: 0.15,
      metalness: 0.1,
    }),
  );
  oilStream.visible = false;
  scene.add(oilStream);

  // ---- state the scene keeps for itself ----
  let highlighted = new Set<string>();
  let gasLevel: GasLevel = "off";
  let steamOn = false;

  // The oil bottle is lifted, tilted by dragging, and poured.
  type OilStage = "idle" | "lifting" | "lifted" | "pouring" | "returning";
  let oilStage: OilStage = "idle";
  let oilTilt = 0;
  let oilTiltTarget = 0;
  let oilPourTime = 0;
  let dingPlayed = false;
  let oilDragStartX: number | null = null;
  const oilLiftPoint = new THREE.Vector3(0.9, 2.5, 0.75);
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
    // The lifted oil bottle: press and drag sideways to tilt it over the pot.
    if (hit.ingredientId === oilId && oilStage === "lifted") {
      oilDragStartX = event.clientX;
      // Keep receiving moves even if the pointer leaves the canvas.
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is not available everywhere; the window listener below still works.
      }
      return;
    }
    if (hit.ingredientId) handlers.current.onIngredient(hit.ingredientId);
    else if (hit.action === "stir") handlers.current.onStir();
    else if (hit.action === "gas") {
      kitchenSounds.knob();
      handlers.current.onGas();
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (oilDragStartX !== null) {
      // Either direction tilts the bottle; it always leans towards the pot.
      const drag = Math.abs(event.clientX - oilDragStartX);
      oilTiltTarget = Math.min(drag / 140, 1) * 1.4;
      return;
    }
    canvas.style.cursor = pick(event) ? "pointer" : "default";
  }

  function onPointerUp() {
    if (oilDragStartX === null) return;
    const dragged = oilTiltTarget;
    oilDragStartX = null;
    if (oilStage !== "lifted") return;
    if (dragged >= 0.8) {
      startOilPour();
    } else if (dragged < 0.25) {
      // A click (no real drag) tilts the bottle and pours on its own.
      startOilPour();
    } else {
      oilTiltTarget = 0;
    }
  }

  function startOilPour() {
    if (oilStage !== "lifted") return;
    oilStage = "pouring";
    oilPourTime = 0;
    oilTiltTarget = 1.4;
    oilStream.visible = true;
    kitchenSounds.pour();
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("pointerup", onPointerUp);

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

    // The plated dish rises into view when the dish is ready
    if (plateGroup.visible && plateGroup.scale.x < 1) {
      const grown = plateGroup.scale.x + (1 - plateGroup.scale.x) * 0.14;
      plateGroup.scale.setScalar(Math.min(1, grown));
    }

    const gasOn = gasLevel !== "off";
    const lift = gasLevel === "high" ? 1 : gasLevel === "low" ? 0.45 : 0.001;
    for (let index = 0; index < flames.length; index += 1) {
      const flame = flames[index];
      if (!flame) continue;
      flame.visible = gasOn;
      flame.scale.y = lift * (1 + Math.sin(time * 11 + index) * 0.18);
    }
    fire.intensity = gasOn ? (gasLevel === "high" ? 2.6 : 1.2) + Math.sin(time * 9) * 0.3 : 0;

    // The knob turns to where the gas is set.
    const knobTarget = gasLevel === "off" ? 0 : gasLevel === "high" ? -0.9 : -1.7;
    knob.rotation.z += (knobTarget - knob.rotation.z) * 0.15;
    knobTwo.rotation.z = knob.rotation.z;

    ingredients.forEach((node, id) => {
      // The oil bottle is driven by the pour animation while it is lifted.
      if (id === oilId && oilStage !== "idle") return;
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
        kitchenSounds.sizzle();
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

    // The oil bottle: lift it over the pot, tilt it, pour, then set it back down.
    const oilNode = ingredients.get(oilId);
    if (oilNode && oilStage !== "idle") {
      if (oilStage === "lifting") {
        oilNode.group.position.lerp(oilLiftPoint, 0.12);
        if (oilNode.group.position.distanceTo(oilLiftPoint) < 0.06) {
          oilNode.group.position.copy(oilLiftPoint);
          oilStage = "lifted";
        }
      } else if (oilStage === "lifted" || oilStage === "pouring") {
        oilTilt += (oilTiltTarget - oilTilt) * 0.14;
        oilNode.group.rotation.z = oilTilt;
      }

      if (oilStage === "pouring") {
        oilPourTime += delta;
        oilNode.group.updateMatrixWorld();
        const mouth = oilNode.group.localToWorld(new THREE.Vector3(0, 1.05, 0));
        const target = POT_MOUTH.clone();
        const direction = new THREE.Vector3().subVectors(target, mouth);
        const length = Math.max(direction.length(), 0.01);
        oilStream.position.copy(mouth).addScaledVector(direction, 0.5);
        oilStream.scale.set(1, length, 1);
        oilStream.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          direction.clone().normalize(),
        );

        if (oilPourTime > 1) {
          oilStage = "returning";
          oilStream.visible = false;
          oilTiltTarget = 0;
          handlers.current.onOilPoured();
        }
      } else if (oilStage === "returning") {
        oilTilt += (0 - oilTilt) * 0.16;
        oilNode.group.rotation.z = oilTilt;
        oilNode.group.position.lerp(oilNode.home, 0.14);
        if (oilNode.group.position.distanceTo(oilNode.home) < 0.05) {
          oilNode.group.position.copy(oilNode.home);
          oilNode.group.rotation.z = 0;
          oilNode.label.visible = true;
          oilTilt = 0;
          oilTiltTarget = 0;
          oilStage = "idle";
        }
      }
    }

    renderer.render(scene, camera);
  }
  render();

  // ---- the API the React component drives ----
  const api: SceneApi = {
    highlight(ids) {
      highlighted = new Set(ids);
    },
    pickUpOil() {
      if (oilStage !== "idle") return;
      oilStage = "lifting";
      oilTilt = 0;
      oilTiltTarget = 0;
      const oilNode = ingredients.get(oilId);
      if (oilNode) oilNode.label.visible = false;
    },
    pourOil() {
      startOilPour();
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
      kitchenSounds.stir();
    },
    setGas(level) {
      gasLevel = level;
    },
    setSteam(on) {
      steamOn = on;
    },
    setDone() {
      if (!dingPlayed) {
        dingPlayed = true;
        kitchenSounds.ding();
      }
      steamOn = true;
      contentsMaterial.color.set(0xa33b1f);
      if (!plateGroup.visible) {
        plateGroup.visible = true;
        plateGroup.scale.setScalar(0.2);
      }
    },
    reset() {
      plateGroup.visible = false;
      plateGroup.scale.setScalar(1);
      tweens.length = 0;
      addedCount = 0;
      contentsTarget = 0.05;
      contents.scale.y = 0.05;
      contentsMaterial.color.set(0x7a3b1c);
      gasLevel = "off";
      steamOn = false;
      oilStage = "idle";
      oilTilt = 0;
      oilTiltTarget = 0;
      oilDragStartX = null;
      dingPlayed = false;
      oilStream.visible = false;
      knob.rotation.z = 0;
      knobTwo.rotation.z = 0;
      spoon.position.copy(spoonHome);
      ingredients.forEach((node) => {
        node.group.visible = true;
        node.group.position.copy(node.home);
        node.group.rotation.set(0, 0, 0);
        node.group.scale.setScalar(1);
        node.label.visible = true;
      });
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("pointerup", onPointerUp);
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else material?.dispose?.();
      });
      steamTexture.dispose();
      for (const texture of Object.values(kit)) texture.dispose();
      renderer.dispose();
    },
  };

  return api;
}

const COOKING_TUTORIAL = [
  {
    title: "Light the stove",
    text: "Turn the knob on the stove — or press Light the gas — and a flame comes on.",
  },
  {
    title: "Add the ingredients",
    text: "Tap an ingredient button: it drops into the pot. The dish shows what it needs.",
  },
  {
    title: "Pour the oil",
    text: "Lift the oil bottle and tilt it to pour — no pouring straight from the shelf.",
  },
  {
    title: "Stir and simmer",
    text: "Stir the pot, then turn the flame to low and wait for the dish to be ready.",
  },
];

export function CookingGame({
  dish,
  onCorrect,
  onNext,
}: {
  dish: Dish;
  onCorrect: () => void;
  /** Goes to the next skill of this place once the dish is ready. */
  onNext?: (() => void) | undefined;
}) {
  const oilId = dish.ingredients.find((item) => item.look === "oil")?.id ?? "oil";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const handlersRef = useRef<SceneHandlers>({
    onIngredient: () => {},
    onStir: () => {},
    onGas: () => {},
    onOilPoured: () => {},
  });

  const [state, setState] = useState<CookingState>(INITIAL_COOKING_STATE);
  const [message, setMessage] = useState("Turn the stove knob to light the gas.");
  const [showNext, setShowNext] = useState(false);
  const [simmering, setSimmering] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [muted, setMuted] = useState(false);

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
    const step = currentStep(stateRef.current, dish);
    if (!step?.simmerSeconds || stateRef.current.simmered) {
      apply(finishSimmer(stateRef.current, dish));
      return;
    }
    if (simmerTimer.current !== null) return;
    setSimmering(true);
    setMessage("Simmering on low heat…");
    simmerTimer.current = window.setTimeout(() => {
      simmerTimer.current = null;
      setSimmering(false);
      apply(finishSimmer(stateRef.current, dish));
    }, step.simmerSeconds * 1000);
  }, [apply, dish]);

  handlersRef.current = {
    onIngredient: (id) => {
      const current = stateRef.current;
      // The oil is poured, not dropped in: lift the bottle and let the traveller tilt it.
      if (
        id === oilId &&
        !current.added.includes(oilId) &&
        Boolean(currentStep(current, dish)?.needs.includes(oilId))
      ) {
        apiRef.current?.pickUpOil();
        apiRef.current?.pourOil();
        setMessage("Lift the oil bottle over the pot, then drag sideways to tilt it and pour.");
        return;
      }
      apply(tapIngredient(current, dish, id));
    },
    onOilPoured: () => apply(tapIngredient(stateRef.current, dish, oilId)),
    onStir: () => {
      const result = stirPot(stateRef.current, dish);
      if (result.ok) apiRef.current?.stir();
      apply(result);
    },
    onGas: () => {
      const result = turnGas(stateRef.current, dish);
      apply(result);
      if (result.ok && result.state.gas === "low") startSimmer();
    },
  };

  // Build the 3D scene once the canvas is on the page.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let api: SceneApi;
    try {
      api = buildScene(canvas, handlersRef, dish);
    } catch {
      setWebglError(true);
      return;
    }
    apiRef.current = api;

    return () => {
      api.dispose();
      apiRef.current = null;
    };
  }, [dish]);

  // Push the game state into the scene.
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;

    for (const id of state.added) {
      // The oil bottle pours from its own spot and goes back; it does not fly into the pot.
      if (id === oilId) continue;
      if (!addedRef.current.includes(id)) api.addToPot(id);
    }
    addedRef.current = state.added;

    api.highlight(remainingIngredients(state, dish));
    api.setGas(state.gas);
    api.setSteam(state.gas === "low" || state.done);
    if (state.done) api.setDone();
  }, [state, dish, oilId]);

  useEffect(
    () => () => {
      if (simmerTimer.current !== null) window.clearTimeout(simmerTimer.current);
    },
    [],
  );

  // Once the dish is ready, give it a moment to be seen before offering the next skill.
  useEffect(() => {
    if (!state.done) {
      setShowNext(false);
      return;
    }
    const timer = window.setTimeout(() => setShowNext(true), 2500);
    return () => window.clearTimeout(timer);
  }, [state.done]);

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
    setMessage("Turn the stove knob to light the gas.");
  }

  const step = currentStep(state, dish);
  const remaining = remainingIngredients(state, dish);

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

        <GameTutorial id="cooking" steps={COOKING_TUTORIAL} />

        {state.done && (
          <div className="absolute inset-0 grid place-items-center bg-background/70 p-4">
            <div className="w-full max-w-md rounded-2xl border bg-card px-6 py-5 text-center shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Your dish
              </p>
              <p className="mt-1 font-display text-3xl">{dish.name}</p>

              {dishImage(dish.id) ? (
                <img
                  src={dishImage(dish.id) ?? ""}
                  alt={`A plate of ${dish.name}`}
                  className="mx-auto mt-3 aspect-[4/3] w-full max-w-xs rounded-xl object-cover shadow-sm"
                />
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  There it is on the plate, in front of the stove.
                </p>
              )}

              {showNext ? (
                <>
                  <p className="mt-3 text-sm text-muted-foreground">
                    That&apos;s the cooking skill ticked. Ready for the next one?
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {onNext && (
                      <Button size="sm" onClick={onNext}>
                        Next skill <ArrowRight />
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={restart}>
                      <RotateCcw /> Cook it again
                    </Button>
                  </div>
                </>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">Look at your dish…</p>
              )}
            </div>
          </div>
        )}
      </div>

      <ol className="space-y-2">
        {dish.steps.map((item, index) => {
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
        {dish.ingredients.map((ingredient) => {
          const needed = remaining.includes(ingredient.id);
          const used = state.added.includes(ingredient.id);
          return (
            <Button
              key={ingredient.id}
              size="sm"
              variant={needed ? "default" : "outline"}
              disabled={used || !needed || state.done}
              onClick={() => handlersRef.current.onIngredient(ingredient.id)}
            >
              {ingredient.label}
              <span className="ml-1 text-xs opacity-70">{ingredient.amount}</span>
            </Button>
          );
        })}
        <Button
          size="sm"
          variant="outline"
          disabled={!step?.stir || state.stirred || state.done}
          onClick={() => apply(stirPot(stateRef.current, dish))}
        >
          Stir
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={
            state.done ||
            simmering ||
            !(step?.id === "gas" || (Boolean(step?.simmerSeconds) && !state.simmered))
          }
          onClick={() => handlersRef.current.onGas()}
        >
          <Flame />
          {step?.id === "gas"
            ? "Light the gas"
            : simmering
              ? "Simmering…"
              : "Turn the flame to low"}
        </Button>
        <Button size="sm" variant="ghost" onClick={restart}>
          <RotateCcw />
          Start over
        </Button>
        <Button
          size="sm"
          variant="ghost"
          aria-label={muted ? "Turn the kitchen sounds on" : "Turn the kitchen sounds off"}
          title={muted ? "Turn the kitchen sounds on" : "Turn the kitchen sounds off"}
          onClick={() => {
            const next = !muted;
            setMuted(next);
            setSoundMuted(next);
          }}
        >
          {muted ? <VolumeX /> : <Volume2 />}
          {muted ? "Sound off" : "Sound on"}
        </Button>
      </div>
    </div>
  );
}
