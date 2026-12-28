import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Sprout } from "lucide-react";
import * as THREE from "three";

import { Button } from "@/components/ui/button";
import { GameTutorial } from "@/components/GameTutorial";
import { cropFor, type Crop } from "@/data/crops";
import { loadModel, loadTexture } from "@/lib/three-assets";

/**
 * "Grow it in 3D" — a clearing in the forest, built to the picture: a pond and
 * a palm at one side, a tent and a campfire in the middle, lanterns on the
 * ground, trees all round and a rock ledge across the front. The state's own
 * crop is grown in the clearing: plough, sow, water, harvest.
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

/** Mottled forest-floor grass, drawn on a canvas. */
function terrainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#3f4a26";
    ctx.fillRect(0, 0, 512, 512);
    const greens = ["#4a5a2c", "#55682f", "#3a4420", "#6a6a35", "#2f3a1c", "#7a6a3a"];
    for (let patch = 0; patch < 900; patch += 1) {
      ctx.fillStyle = greens[patch % greens.length] ?? "#4a5a2c";
      ctx.globalAlpha = 0.35;
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const radius = 8 + Math.random() * 34;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, ctx.fillStyle);
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 9);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Dusk sky, drawn on a canvas. */
function skyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, "#3b4a5a");
    gradient.addColorStop(0.5, "#5f6f6a");
    gradient.addColorStop(1, "#8a8f6a");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 4, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A palm tree: a curved trunk and a crown of drooping fronds. */
function palmTree(): THREE.Group {
  const tree = new THREE.Group();

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.5, 1.8, 0.2),
    new THREE.Vector3(0.4, 3.6, 0.1),
    new THREE.Vector3(-0.4, 5.2, 0),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 24, 0.19, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.95 }),
  );
  trunk.castShadow = true;
  tree.add(trunk);

  const frondMat = new THREE.MeshStandardMaterial({
    color: 0x3f7a3a,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const crown = new THREE.Vector3(-0.4, 5.2, 0);
  for (let frond = 0; frond < 9; frond += 1) {
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 3.2, 1, 6), frondMat);
    // Bend the leaf so it droops like a palm frond
    const position = leaf.geometry.attributes["position"] as THREE.BufferAttribute;
    for (let vertex = 0; vertex < position.count; vertex += 1) {
      const y = position.getY(vertex);
      const droop = ((y + 1.6) / 3.2) ** 2;
      position.setZ(vertex, -droop * 1.1);
    }
    position.needsUpdate = true;
    leaf.geometry.computeVertexNormals();
    leaf.position.copy(crown);
    leaf.rotation.y = (frond / 9) * Math.PI * 2;
    leaf.rotation.x = -0.9;
    leaf.translateY(-1.5);
    leaf.castShadow = true;
    tree.add(leaf);
  }

  return tree;
}

/** A round leafy tree for the forest behind the clearing. */
function forestTree(height: number): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, height * 0.45, 7),
    new THREE.MeshStandardMaterial({ color: 0x4a3a26, roughness: 0.95 }),
  );
  trunk.position.y = height * 0.22;
  tree.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x3c5a2e,
    roughness: 0.9,
  });
  for (let blob = 0; blob < 4; blob += 1) {
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(height * (0.28 - blob * 0.03), 10, 8),
      leafMat,
    );
    crown.position.set((blob - 1.5) * height * 0.12, height * 0.55 + blob * height * 0.1, 0);
    crown.castShadow = true;
    tree.add(crown);
  }
  return tree;
}

/** A small lantern glowing on the ground, like the lit patches in the picture. */
function lantern(x: number, z: number, colour: number, intensity: number): THREE.Group {
  const group = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 0.5, 6),
    new THREE.MeshStandardMaterial({ color: 0x3a2b22, roughness: 0.9 }),
  );
  post.position.y = 0.25;
  group.add(post);

  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 8),
    new THREE.MeshBasicMaterial({ color: colour }),
  );
  glass.position.y = 0.6;
  group.add(glass);

  const light = new THREE.PointLight(colour, intensity, 7, 2);
  light.position.y = 0.6;
  group.add(light);

  group.position.set(x, 0, z);
  return group;
}

/** A bright day sky with a few clouds, drawn on a canvas. */
function daySkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, "#3f86c8");
    gradient.addColorStop(0.6, "#9fd0f0");
    gradient.addColorStop(1, "#e8f4fb");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let cloud = 0; cloud < 14; cloud += 1) {
      const x = Math.random() * 512;
      const y = 30 + Math.random() * 120;
      const width = 40 + Math.random() * 90;
      for (let puff = 0; puff < 4; puff += 1) {
        ctx.beginPath();
        ctx.ellipse(
          x + puff * width * 0.3,
          y + Math.sin(puff) * 8,
          width * 0.4,
          width * 0.18,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Dry, pale farm soil, drawn on a canvas. */
function soilTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#a89678";
    ctx.fillRect(0, 0, 512, 512);
    const soils = ["#8a7a5e", "#b8a482", "#6f5f48", "#c9b795", "#7a6a52"];
    for (let patch = 0; patch < 700; patch += 1) {
      ctx.fillStyle = soils[patch % soils.length] ?? "#a89678";
      ctx.globalAlpha = 0.4;
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const radius = 6 + Math.random() * 26;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, ctx.fillStyle);
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 10);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A cotton bush: a dry brown stem and branches carrying white bolls. */
function cottonPlant(scale = 1): THREE.Group {
  const plant = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.95 });
  const bollMat = new THREE.MeshStandardMaterial({ color: 0xf7f5ee, roughness: 0.85 });
  const calyxMat = new THREE.MeshStandardMaterial({ color: 0x4a3a26, roughness: 0.95 });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.9, 6), stemMat);
  stem.position.y = 0.45;
  stem.castShadow = true;
  plant.add(stem);

  for (let branch = 0; branch < 4; branch += 1) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.5, 5), stemMat);
    arm.position.set(0, 0.4 + branch * 0.12, 0);
    arm.rotation.z = (branch % 2 === 0 ? 1 : -1) * (0.7 + branch * 0.08);
    arm.rotation.y = branch * 1.3;
    plant.add(arm);

    const boll = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), bollMat);
    boll.scale.set(1, 0.9, 1);
    boll.position.set(
      (branch % 2 === 0 ? 1 : -1) * (0.2 + branch * 0.05),
      0.52 + branch * 0.14,
      Math.sin(branch) * 0.2,
    );
    boll.castShadow = true;
    plant.add(boll);

    const calyx = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.1, 6), calyxMat);
    calyx.position.copy(boll.position);
    calyx.position.y -= 0.14;
    calyx.rotation.x = Math.PI;
    plant.add(calyx);
  }

  const top = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), bollMat);
  top.position.y = 0.98;
  top.castShadow = true;
  plant.add(top);

  plant.scale.setScalar(scale);
  return plant;
}

/** An apple tree: a trunk, a leafy crown and red apples hanging in it. */
function appleTree(scale = 1): THREE.Group {
  const tree = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x6b5a44, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.9 });
  const appleMat = new THREE.MeshStandardMaterial({ color: 0xc22a1a, roughness: 0.6 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.6, 8), barkMat);
  trunk.position.y = 0.8;
  trunk.castShadow = true;
  tree.add(trunk);

  for (let branch = 0; branch < 3; branch += 1) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.1, 6), barkMat);
    arm.position.set(0, 1.4 + branch * 0.25, 0);
    arm.rotation.z = (branch % 2 === 0 ? 1 : -1) * 0.6;
    arm.rotation.y = branch * 1.1;
    tree.add(arm);
  }

  const crown = new THREE.Group();
  for (let blob = 0; blob < 7; blob += 1) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.5 - (blob % 3) * 0.08, 10, 8), leafMat);
    const angle = (blob / 7) * Math.PI * 2;
    leaf.position.set(
      Math.cos(angle) * 0.55,
      1.9 + Math.sin(blob * 1.7) * 0.5,
      Math.sin(angle) * 0.55,
    );
    leaf.castShadow = true;
    crown.add(leaf);
  }
  tree.add(crown);

  for (let apple = 0; apple < 14; apple += 1) {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), appleMat);
    const angle = (apple / 14) * Math.PI * 2;
    fruit.position.set(
      Math.cos(angle) * (0.5 + (apple % 3) * 0.12),
      1.7 + ((apple * 7) % 9) * 0.11,
      Math.sin(angle) * (0.5 + (apple % 2) * 0.15),
    );
    tree.add(fruit);
  }

  tree.scale.setScalar(scale);
  return tree;
}

/** A bed of saffron crocus: purple flowers with orange stigmas, on dark soil. */
function addSaffronField(scene: THREE.Scene): void {
  const rows = 9;
  const cols = 14;
  const count = rows * cols;
  const dummy = new THREE.Object3D();

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x4f7a3a, roughness: 0.9 });
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0x7a55b8,
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  const stigmaMat = new THREE.MeshStandardMaterial({ color: 0xd9822b, roughness: 0.7 });

  const stems = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.012, 0.016, 0.26, 5),
    stemMat,
    count,
  );
  const petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.15), petalMat, count * 4);
  const stigmas = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.1, 4),
    stigmaMat,
    count * 3,
  );
  stems.castShadow = true;
  petals.castShadow = true;

  let flower = 0;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = -8.2 + col * 1.25 + ((row % 2) * 0.5 - 0.25);
      const z = -2.2 - row * 1.05;
      const scale = 1.5 + ((row * 3 + col * 5) % 4) * 0.12;

      dummy.position.set(x, 0.13 * scale, z);
      dummy.rotation.set(0, (row + col) * 0.7, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      stems.setMatrixAt(flower, dummy.matrix);

      for (let petal = 0; petal < 4; petal += 1) {
        dummy.position.set(x, 0.26 * scale, z);
        dummy.rotation.set(-0.9, (petal / 4) * Math.PI * 2 + row, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        petals.setMatrixAt(flower * 4 + petal, dummy.matrix);
      }

      for (let stigma = 0; stigma < 3; stigma += 1) {
        dummy.position.set(x + (stigma - 1) * 0.03, 0.3 * scale, z);
        dummy.rotation.set(0.3 * (stigma - 1), 0, 0.25 * (stigma - 1));
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        stigmas.setMatrixAt(flower * 3 + stigma, dummy.matrix);
      }

      flower += 1;
    }
  }

  stems.instanceMatrix.needsUpdate = true;
  petals.instanceMatrix.needsUpdate = true;
  stigmas.instanceMatrix.needsUpdate = true;
  scene.add(stems, petals, stigmas);

  // The raised beds the flowers stand in
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x5a4530, roughness: 0.98 });
  for (let row = 0; row < rows; row += 1) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(19, 0.16, 0.7), bedMat);
    bed.position.set(0, 0.08, -2.2 - row * 1.05);
    bed.receiveShadow = true;
    scene.add(bed);
  }
}

/** A tall poplar, the tree that lines the roads of the Kashmir valley. */
function poplar(height: number): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.2, height * 0.5, 7),
    new THREE.MeshStandardMaterial({ color: 0x5a4a36, roughness: 0.95 }),
  );
  trunk.position.y = height * 0.25;
  tree.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(height * 0.22, height * 0.72, 9),
    new THREE.MeshStandardMaterial({ color: 0x3a5a2c, roughness: 0.95 }),
  );
  crown.position.y = height * 0.62;
  crown.castShadow = true;
  tree.add(crown);
  return tree;
}

function buildFarm(canvas: HTMLCanvasElement, crop: Crop, onFieldClick: () => void): FarmApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const cotton = crop.style === "cotton";
  const orchard = crop.style === "orchard";
  const saffron = crop.style === "saffron";

  const scene = new THREE.Scene();
  scene.background = cotton || orchard || saffron ? daySkyTexture() : skyTexture();
  scene.fog = cotton
    ? new THREE.Fog(0xcfe6f5, 55, 110)
    : orchard
      ? new THREE.Fog(0xdfe6e8, 26, 60)
      : saffron
        ? new THREE.Fog(0xdfeaf4, 40, 95)
        : new THREE.Fog(0x6a7358, 22, 62);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 200);
  if (cotton) {
    camera.position.set(0, 1.9, 8.4);
    camera.lookAt(0, 1.2, -6);
  } else if (orchard) {
    camera.position.set(0, 1.75, 7.6);
    camera.lookAt(0, 1.5, -5);
  } else if (saffron) {
    camera.position.set(0, 1.7, 6.8);
    camera.lookAt(0, 1.1, -6);
  } else {
    camera.position.set(0, 7.4, 12);
    camera.lookAt(0, 0.6, -1.4);
  }

  scene.add(new THREE.HemisphereLight(0xdfe8d0, 0x2a3018, 0.85));
  const sun = new THREE.DirectionalLight(0xffe6c0, 1.5);
  sun.position.set(-8, 12, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -16;
  sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16;
  sun.shadow.camera.bottom = -16;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 50;
  scene.add(sun);

  let pond: THREE.Mesh | null = null;
  let fireLight: THREE.PointLight | null = null;
  let embers: THREE.Mesh | null = null;

  if (cotton) {
    // ---- the cotton field, as in the picture ----
    const cottonGround = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshStandardMaterial({ map: soilTexture(), roughness: 0.98 }),
    );
    cottonGround.rotation.x = -Math.PI / 2;
    cottonGround.receiveShadow = true;
    scene.add(cottonGround);

    // Rows of cotton bushes running to the horizon
    for (let row = 0; row < 9; row += 1) {
      for (let col = 0; col < 12; col += 1) {
        const bush = cottonPlant(0.8 + ((row * 7 + col * 3) % 5) * 0.06);
        bush.position.set(-13 + col * 2.4 + (row % 2) * 0.5, 0, -3.4 - row * 1.9);
        bush.rotation.y = row * 0.6 + col;
        scene.add(bush);
      }
    }

    // The tractor in the middle distance
    const tractor = new THREE.Group();
    const tractorBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.9, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.7 }),
    );
    tractorBody.position.y = 0.9;
    tractorBody.castShadow = true;
    tractor.add(tractorBody);
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x1f3a24, roughness: 0.7 }),
    );
    cab.position.set(-0.4, 1.7, 0);
    cab.castShadow = true;
    tractor.add(cab);
    const tyreMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.95 });
    for (const [x, z, radius] of [
      [-0.9, 0.85, 0.6],
      [0.9, 0.85, 0.45],
      [-0.9, -0.85, 0.6],
      [0.9, -0.85, 0.45],
    ] as [number, number, number][]) {
      const tyre = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.4, 14), tyreMat);
      tyre.rotation.x = Math.PI / 2;
      tyre.position.set(x, radius, z);
      tractor.add(tyre);
    }
    tractor.position.set(1.4, 0, -19);
    tractor.rotation.y = 0.2;
    scene.add(tractor);

    // A treeline along the horizon
    const treelineMat = new THREE.MeshStandardMaterial({ color: 0x2f4a26, roughness: 0.95 });
    for (let tree = 0; tree < 46; tree += 1) {
      const crown = new THREE.Mesh(new THREE.SphereGeometry(3 + (tree % 3), 8, 6), treelineMat);
      crown.scale.set(1.4, 0.8, 1);
      crown.position.set(-70 + tree * 3.1, 2, -46);
      scene.add(crown);
    }
  } else if (orchard) {
    // ---- the apple orchard, as in the picture ----
    const orchardGround = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshStandardMaterial({ map: soilTexture(), roughness: 0.98 }),
    );
    orchardGround.rotation.x = -Math.PI / 2;
    orchardGround.receiveShadow = true;
    scene.add(orchardGround);

    // Leafy undergrowth between the rows
    const undergrowthMat = new THREE.MeshStandardMaterial({ color: 0x4f8a3d, roughness: 0.95 });
    const undergrowthDark = new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.95 });
    for (let leaf = 0; leaf < 260; leaf += 1) {
      const blob = new THREE.Mesh(
        new THREE.SphereGeometry(0.3 + (leaf % 4) * 0.09, 7, 5),
        leaf % 3 === 0 ? undergrowthDark : undergrowthMat,
      );
      blob.scale.set(1.3, 0.55, 1.1);
      blob.position.set(
        -16 + (leaf % 20) * 1.7 + ((leaf % 5) - 2) * 0.2,
        0.2,
        -2 - Math.floor(leaf / 20) * 1.5,
      );
      scene.add(blob);
    }

    // Rows of apple trees
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 8; col += 1) {
        const tree = appleTree(0.9 + ((row * 5 + col * 3) % 4) * 0.08);
        tree.position.set(-9.5 + col * 2.9 + (row % 2) * 0.7, 0, -3.4 - row * 2.6);
        tree.rotation.y = row * 1.3 + col * 0.8;
        scene.add(tree);
      }
    }

    // The posts and the netting over the rows
    const postMat = new THREE.MeshStandardMaterial({ color: 0x9a9a92, roughness: 0.85 });
    for (let row = 0; row < 4; row += 1) {
      for (let post = 0; post < 5; post += 1) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.6, 6), postMat);
        pole.position.set(-10 + post * 5.2, 1.8, -2.6 - row * 2.6);
        scene.add(pole);
      }
      for (const height of [3.2, 3.5]) {
        const wire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.012, 21, 4),
          new THREE.MeshBasicMaterial({ color: 0xd8d8d0 }),
        );
        wire.rotation.z = Math.PI / 2;
        wire.position.set(0.4, height, -2.6 - row * 2.6);
        scene.add(wire);
      }
    }

    // A grey day sky of the hills, the netting overhead
    const net = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 14),
      new THREE.MeshBasicMaterial({ color: 0xe8ecec, transparent: true, opacity: 0.16 }),
    );
    net.rotation.x = -Math.PI / 2;
    net.position.set(0, 3.7, -8);
    scene.add(net);
  } else if (saffron) {
    // ---- the saffron beds of Pampore, as in the picture ----
    const valleyGround = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshStandardMaterial({ map: soilTexture(), roughness: 0.98 }),
    );
    valleyGround.rotation.x = -Math.PI / 2;
    valleyGround.receiveShadow = true;
    scene.add(valleyGround);

    addSaffronField(scene);

    // Poplars along the edge of the beds
    for (let tree = 0; tree < 14; tree += 1) {
      const tall = poplar(6 + (tree % 3) * 1.6);
      tall.position.set(-34 + tree * 5.2, 0, -24 - (tree % 2) * 3);
      scene.add(tall);
    }

    // The snow peaks of the Himalaya on the horizon
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x8a94a0, roughness: 0.95 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.9 });
    for (const [x, z, size] of [
      [-46, -70, 44],
      [-8, -78, 58],
      [34, -68, 40],
      [64, -74, 34],
    ] as [number, number, number][]) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(size * 0.8, size, 6), rockMat);
      peak.position.set(x, size / 2 - 2, z);
      scene.add(peak);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(size * 0.32, size * 0.42, 6), snowMat);
      cap.position.set(x, size - 2 - size * 0.21, z);
      scene.add(cap);
    }

    // A wooden fence round the beds
    const fenceMat = new THREE.MeshStandardMaterial({
      map: loadTexture("wood", 1, 1),
      roughness: 0.9,
    });
    for (let post = 0; post < 12; post += 1) {
      const stake = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), fenceMat);
      stake.position.set(-9.6 + post * 1.75, 0.45, -12.4);
      scene.add(stake);
    }
    const fenceRail = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.08, 0.08), fenceMat);
    fenceRail.position.set(0.4, 0.7, -12.4);
    scene.add(fenceRail);
  } else {
    // ---- the forest floor ----
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshStandardMaterial({ map: terrainTexture(), roughness: 0.98 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // ---- the pond on the left ----
    pond = new THREE.Mesh(
      new THREE.CircleGeometry(4.4, 40),
      new THREE.MeshStandardMaterial({
        color: 0x5f8f9e,
        roughness: 0.15,
        metalness: 0.35,
        transparent: true,
        opacity: 0.92,
      }),
    );
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(-9.5, 0.02, -1.5);
    scene.add(pond);

    const bank = new THREE.Mesh(
      new THREE.TorusGeometry(4.5, 0.22, 6, 40),
      new THREE.MeshStandardMaterial({ color: 0x6a5a3a, roughness: 0.95 }),
    );
    bank.rotation.x = Math.PI / 2;
    bank.position.set(-9.5, 0.06, -1.5);
    scene.add(bank);

    // ---- the palm tree ----
    const palm = palmTree();
    palm.position.set(-6.4, 0, 0.4);
    palm.rotation.y = 0.6;
    scene.add(palm);

    const palm2 = palmTree();
    palm2.position.set(-11.4, 0, -5.6);
    palm2.rotation.y = 2.1;
    palm2.scale.setScalar(0.8);
    scene.add(palm2);

    // ---- the tent ----
    const tent = new THREE.Group();
    const canvasMat = new THREE.MeshStandardMaterial({
      color: 0xc98a4a,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    for (const side of [-1, 1]) {
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.1), canvasMat);
      sheet.rotation.y = side * 0.9;
      sheet.rotation.z = side * 0.12;
      sheet.position.set(side * 0.95, 1.05, 0);
      sheet.castShadow = true;
      tent.add(sheet);
    }
    const back = new THREE.Mesh(
      new THREE.CircleGeometry(1.05, 3),
      new THREE.MeshStandardMaterial({ color: 0x2a2118, roughness: 0.95, side: THREE.DoubleSide }),
    );
    back.position.set(0, 1.05, -0.9);
    back.rotation.y = Math.PI;
    tent.add(back);
    tent.position.set(1.6, 0, -3.4);
    tent.rotation.y = -0.5;
    scene.add(tent);

    // ---- the campfire ----
    const campfire = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7a7a72, roughness: 0.95 });
    for (let stone = 0; stone < 7; stone += 1) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), stoneMat);
      const angle = (stone / 7) * Math.PI * 2;
      rock.position.set(Math.cos(angle) * 0.5, 0.1, Math.sin(angle) * 0.5);
      campfire.add(rock);
    }
    const logMat = new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.95 });
    for (let log = 0; log < 4; log += 1) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.8, 6), logMat);
      stick.rotation.z = Math.PI / 2.4;
      stick.rotation.y = (log / 4) * Math.PI;
      stick.position.y = 0.18;
      campfire.add(stick);
    }
    embers = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 8),
      new THREE.MeshBasicMaterial({ color: 0xff7a1a }),
    );
    embers.position.y = 0.16;
    embers.scale.set(1, 0.5, 1);
    campfire.add(embers);

    fireLight = new THREE.PointLight(0xff8a2a, 6, 14, 2);
    fireLight.position.y = 0.6;
    fireLight.castShadow = true;
    campfire.add(fireLight);
    campfire.position.set(0.6, 0, -1.2);
    scene.add(campfire);

    // ---- lanterns on the ground ----
    scene.add(lantern(-2.6, 1.6, 0xffd98a, 2.4));
    scene.add(lantern(3.6, 1.2, 0xffe0a0, 2.2));
    scene.add(lantern(4.4, -2.4, 0xffd08a, 1.8));
    scene.add(lantern(-4.4, -2.6, 0xffe4b0, 1.6));

    // ---- the forest all round ----
    let seed = 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let tree = 0; tree < 54; tree += 1) {
      const angle = random() * Math.PI * 2;
      const distance = 13 + random() * 22;
      const leafy = forestTree(4 + random() * 5);
      leafy.position.set(Math.cos(angle) * distance, 0, Math.sin(angle) * distance - 6);
      leafy.rotation.y = random() * Math.PI;
      scene.add(leafy);
    }

    // Bushes near the clearing
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x39502a, roughness: 0.95 });
    for (let bush = 0; bush < 26; bush += 1) {
      const blob = new THREE.Mesh(new THREE.SphereGeometry(0.3 + random() * 0.4, 8, 6), bushMat);
      blob.scale.set(1, 0.7, 1);
      const angle = random() * Math.PI * 2;
      const distance = 6 + random() * 9;
      blob.position.set(Math.cos(angle) * distance, 0.2, Math.sin(angle) * distance - 3);
      scene.add(blob);
    }

    // A few rocks
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6f6f66, roughness: 0.95 });
    for (const [x, z, size] of [
      [-3.8, -4.4, 0.6],
      [5.6, -4.2, 0.8],
      [7.2, 1.8, 0.5],
    ] as [number, number, number][]) {
      const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), rockMat);
      rock.position.set(x, size * 0.5, z);
      rock.rotation.set(random(), random(), random());
      rock.castShadow = true;
      scene.add(rock);
    }

    // The library plants, standing by the tent
    loadModel("tall-plant", (model) => {
      for (const [x, z, scale] of [
        [3.4, -4.6, 1.6],
        [-4.6, -3.4, 1.4],
      ] as [number, number, number][]) {
        const plant = model.clone(true);
        plant.position.set(x, 0, z);
        plant.scale.setScalar(scale);
        scene.add(plant);
      }
    });

    // ---- the rock ledge across the front ----
    const ledge = new THREE.Mesh(
      new THREE.BoxGeometry(26, 1.5, 4),
      new THREE.MeshStandardMaterial({ map: loadTexture("terracotta", 6, 2), roughness: 0.98 }),
    );
    ledge.position.set(0, 0.55, 9.6);
    ledge.rotation.x = -0.08;
    ledge.receiveShadow = true;
    scene.add(ledge);

    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1, 1.2),
      new THREE.MeshStandardMaterial({ map: loadTexture("wood", 2, 2), roughness: 0.9 }),
    );
    crate.position.set(-5.4, 0.9, 8.6);
    crate.rotation.y = 0.3;
    scene.add(crate);
  }

  // ---- the field the crop is grown in ----
  const field = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.18, 3.6),
    new THREE.MeshStandardMaterial({ map: loadTexture("terracotta", 4, 2), roughness: 0.98 }),
  );
  field.position.set(0, 0.09, 3.4);
  field.receiveShadow = true;
  scene.add(field);

  const furrows = new THREE.Group();
  const furrowMat = new THREE.MeshStandardMaterial({ color: 0x4a3320, roughness: 0.95 });
  for (let row = 0; row < 6; row += 1) {
    const furrow = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.1, 0.3), furrowMat);
    furrow.position.set(0, 0.18, 1.9 + row * 0.6);
    furrows.add(furrow);
  }
  furrows.visible = false;
  scene.add(furrows);

  const seeds = new THREE.Group();
  const seedMat = new THREE.MeshStandardMaterial({ color: 0xd9c27a, roughness: 0.9 });
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 11; col += 1) {
      const seed = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), seedMat);
      seed.position.set(-2.75 + col * 0.55, 0.24, 1.9 + row * 0.6);
      seeds.add(seed);
    }
  }
  seeds.visible = false;
  scene.add(seeds);

  const plants = new THREE.Group();
  const stalkMat = new THREE.MeshStandardMaterial({ color: crop.colour, roughness: 0.8 });
  const headMat = new THREE.MeshStandardMaterial({ color: crop.grain, roughness: 0.7 });
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 11; col += 1) {
      const plant = cotton ? cottonPlant(0.75) : orchard ? appleTree(0.42) : new THREE.Group();
      if (!cotton && !orchard) {
        const stalk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.045, crop.height, 6),
          stalkMat,
        );
        stalk.position.y = crop.height / 2;
        stalk.castShadow = true;
        plant.add(stalk);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), headMat);
        head.scale.set(1, 1.5, 1);
        head.position.y = crop.height + 0.05;
        plant.add(head);
      }
      plant.position.set(-2.75 + col * 0.55, 0.22, 1.9 + row * 0.6);
      plant.scale.setScalar(0.001);
      plants.add(plant);
    }
  }
  scene.add(plants);

  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 3.6),
    new THREE.MeshStandardMaterial({
      color: 0x4f9ec4,
      transparent: true,
      opacity: 0.5,
      roughness: 0.2,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0.22, 3.4);
  water.visible = false;
  scene.add(water);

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
  basket.position.set(3.6, 0, 3.4);
  basket.visible = false;
  scene.add(basket);

  // ---- state ----
  let targetStep = 0;
  let growth = 0;
  let watered = 0;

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

    // The campfire flickers and the pond shimmers (camp scene only)
    if (fireLight) {
      fireLight.intensity = 5 + Math.sin(time * 9) * 1.2 + Math.sin(time * 17) * 0.6;
    }
    if (embers) embers.scale.y = 0.5 + Math.sin(time * 8) * 0.08;
    if (pond) {
      (pond.material as THREE.MeshStandardMaterial).color.setHSL(
        0.52,
        0.28,
        0.42 + Math.sin(time * 1.4) * 0.03,
      );
    }

    const target = targetStep >= 3 ? 1 : 0;
    growth += (target - growth) * 0.06;
    for (const plant of plants.children) {
      plant.scale.setScalar(Math.max(0.001, growth));
    }
    plants.visible = growth > 0.01;
    plants.rotation.z = Math.sin(time * 1.2) * 0.01;

    const waterTarget = targetStep === 3 ? 0.5 : 0;
    watered += (waterTarget - watered) * 0.08;
    water.visible = watered > 0.02;
    (water.material as THREE.MeshStandardMaterial).opacity = watered;

    furrows.visible = targetStep >= 1;
    seeds.visible = targetStep >= 2 && targetStep < 4;
    basket.visible = targetStep >= 4;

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
