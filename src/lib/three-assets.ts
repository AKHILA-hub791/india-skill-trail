import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

import broadPlant from "@/assets/library/broad-plant.glb.asset.json";
import brick from "@/assets/library/brick.webp.asset.json";
import concrete from "@/assets/library/concrete.webp.asset.json";
import deskLamp from "@/assets/library/desk-lamp.glb.asset.json";
import tallPlant from "@/assets/library/tall-plant.glb.asset.json";
import terracotta from "@/assets/library/terracotta-plaster.webp.asset.json";
import wood from "@/assets/library/wood.webp.asset.json";

import autoRickshaw from "@/assets/street/auto-rickshaw.glb.asset.json";
import bench from "@/assets/street/bench.glb.asset.json";
import bush from "@/assets/street/bush.glb.asset.json";
import grassColor from "@/assets/street/grass-color.webp.asset.json";
import grassNormal from "@/assets/street/grass-normal.webp.asset.json";
import grassRoughness from "@/assets/street/grass-roughness.webp.asset.json";
import marketStall from "@/assets/street/market-stall.glb.asset.json";
import pavementTile from "@/assets/street/pavement-tile.glb.asset.json";
import player from "@/assets/street/player.glb.asset.json";
import roadTile from "@/assets/street/road-tile.glb.asset.json";
import sandColor from "@/assets/street/sand-color.webp.asset.json";
import sandNormal from "@/assets/street/sand-normal.webp.asset.json";
import sandRoughness from "@/assets/street/sand-roughness.webp.asset.json";
import scooter from "@/assets/street/scooter.glb.asset.json";
import shopfront from "@/assets/street/shopfront.glb.asset.json";
import shopkeeper from "@/assets/street/shopkeeper.glb.asset.json";
import streetLamp from "@/assets/street/street-lamp.glb.asset.json";
import sunnySky from "@/assets/street/sunny-sky.hdr.asset.json";
import tree from "@/assets/street/tree.glb.asset.json";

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

/**
 * The street set in src/assets/street (Quaternius, Kenney, Grab3D and Poly
 * Haven, all CC0) — the characters, the shop, the vehicles, the tiles, the
 * ground textures and the sunny sky the language street is built from.
 */

export type StreetModel =
  | "player"
  | "shopkeeper"
  | "market-stall"
  | "shopfront"
  | "auto-rickshaw"
  | "scooter"
  | "bench"
  | "street-lamp"
  | "tree"
  | "bush"
  | "road-tile"
  | "pavement-tile";

const STREET_MODEL_URLS: Record<StreetModel, string> = {
  player: player.url,
  shopkeeper: shopkeeper.url,
  "market-stall": marketStall.url,
  shopfront: shopfront.url,
  "auto-rickshaw": autoRickshaw.url,
  scooter: scooter.url,
  bench: bench.url,
  "street-lamp": streetLamp.url,
  tree: tree.url,
  bush: bush.url,
  "road-tile": roadTile.url,
  "pavement-tile": pavementTile.url,
};

const STREET_TEXTURE_URLS = {
  grass: { color: grassColor.url, normal: grassNormal.url, roughness: grassRoughness.url },
  sand: { color: sandColor.url, normal: sandNormal.url, roughness: sandRoughness.url },
};

/** A street model with its animations; the callback gets the whole glTF. */
export function loadStreetModel(name: StreetModel, onLoad: (gltf: GLTF) => void): void {
  new GLTFLoader().load(STREET_MODEL_URLS[name], (gltf) => {
    gltf.scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    onLoad(gltf);
  });
}

/** The grass or sand ground set: colour, normal and roughness maps. */
export function loadStreetGround(kind: "grass" | "sand", repeat = 8): THREE.MeshStandardMaterial {
  const urls = STREET_TEXTURE_URLS[kind];
  const loader = new THREE.TextureLoader();
  const map = loader.load(urls.color);
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = loader.load(urls.normal);
  const roughnessMap = loader.load(urls.roughness);
  for (const texture of [map, normalMap, roughnessMap]) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
  }
  return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, roughness: 1 });
}

/** The sunny sky HDRI, for lighting and reflections. */
export function loadStreetSky(onLoad: (texture: THREE.Texture) => void): void {
  new RGBELoader().load(sunnySky.url, (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    onLoad(texture);
  });
}
