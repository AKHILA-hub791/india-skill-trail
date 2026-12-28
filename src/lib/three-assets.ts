import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import broadPlant from "@/assets/library/broad-plant.glb.asset.json";
import brick from "@/assets/library/brick.webp.asset.json";
import concrete from "@/assets/library/concrete.webp.asset.json";
import deskLamp from "@/assets/library/desk-lamp.glb.asset.json";
import tallPlant from "@/assets/library/tall-plant.glb.asset.json";
import terracotta from "@/assets/library/terracotta-plaster.webp.asset.json";
import wood from "@/assets/library/wood.webp.asset.json";

/**
 * The real models and textures in src/assets/library (all Poly Haven, CC0):
 * brick, concrete, terracotta plaster and plywood textures, and the potted
 * plants and desk lamp models. The 3D scenes use these instead of flat colours.
 */

export type TextureName = "brick" | "concrete" | "terracotta" | "wood";
export type ModelName = "broad-plant" | "tall-plant" | "desk-lamp";

const TEXTURE_URLS: Record<TextureName, string> = {
  brick: brick.url,
  concrete: concrete.url,
  terracotta: terracotta.url,
  wood: wood.url,
};

const MODEL_URLS: Record<ModelName, string> = {
  "broad-plant": broadPlant.url,
  "tall-plant": tallPlant.url,
  "desk-lamp": deskLamp.url,
};

const textureCache = new Map<string, THREE.Texture>();

/** A CC0 texture from the library, tiled and ready for a material. */
export function loadTexture(name: TextureName, repeatX = 1, repeatY = 1): THREE.Texture {
  const key = `${name}:${repeatX}:${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const texture = new THREE.TextureLoader().load(TEXTURE_URLS[name]);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = 4;
  textureCache.set(key, texture);
  return texture;
}

/** A CC0 model from the library; calls back once it has loaded. */
export function loadModel(name: ModelName, onLoad: (model: THREE.Group) => void): void {
  new GLTFLoader().load(MODEL_URLS[name], (gltf) => {
    gltf.scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    onLoad(gltf.scene);
  });
}
