import * as THREE from "three";

import type { FightWeapon } from "@/data/fighting-arts";
import type { Action } from "@/lib/fight-game";

/**
 * A fighter built from shapes — broad chest, shoulders, biceps, thighs, a
 * headband — with a pose for every action. Built facing +x, so the rival can
 * reuse the same model turned around.
 */

export type FighterModel = {
  root: THREE.Group;
  body: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  elbowL: THREE.Group;
  armR: THREE.Group;
  elbowR: THREE.Group;
  legL: THREE.Group;
  kneeL: THREE.Group;
  legR: THREE.Group;
  kneeR: THREE.Group;
  /** Smoothed pose, lerped toward the target each frame. */
  pose: Record<string, number>;
  flash: THREE.MeshStandardMaterial[];
};

function capsule(radius: number, length: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 6, 14), material);
  mesh.castShadow = true;
  return mesh;
}

/** A wooden stick, or a sword, in the right fist. */
function addWeapon(elbow: THREE.Group, weapon: FightWeapon): void {
  if (weapon === "bare") return;

  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.8 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.9, roughness: 0.3 });

  if (weapon === "stick") {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 1.15, 10), wood);
    stick.rotation.z = -Math.PI / 2;
    stick.position.set(0.35, -0.33, 0);
    stick.castShadow = true;
    elbow.add(stick);
    return;
  }

  // Sword: handle, guard and blade, pointing forward from the fist
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), wood);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.08, -0.33, 0);
  elbow.add(handle);

  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.06), steel);
  guard.position.set(0.18, -0.33, 0);
  elbow.add(guard);

  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.02), steel);
  blade.position.set(0.62, -0.33, 0);
  blade.castShadow = true;
  elbow.add(blade);
}

/** A round shield on the left forearm. */
function addShield(elbow: THREE.Group): void {
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.05, 24),
    new THREE.MeshStandardMaterial({ color: 0xb9bfc6, metalness: 0.85, roughness: 0.35 }),
  );
  plate.rotation.z = Math.PI / 2;
  plate.position.set(0.14, -0.26, 0);
  plate.castShadow = true;
  elbow.add(plate);

  const boss = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.6 }),
  );
  boss.position.set(0.19, -0.26, 0);
  elbow.add(boss);
}

export function makeFighterModel(topColor: number, weapon: FightWeapon = "bare"): FighterModel {
  const skin = new THREE.MeshStandardMaterial({ color: 0xb5754a, roughness: 0.75 });
  const cloth = new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 0.9 });
  const flash = [skin, cloth];

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // ---- legs ----
  function makeLeg(side: number) {
    const hip = new THREE.Group();
    hip.position.set(0, 1.0, side * 0.18);

    const thigh = capsule(0.16, 0.36, skin);
    thigh.position.y = -0.24;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.5;

    const calf = capsule(0.12, 0.34, skin);
    calf.position.y = -0.22;
    knee.add(calf);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.17), dark);
    foot.position.set(0.08, -0.46, 0);
    foot.castShadow = true;
    knee.add(foot);

    hip.add(knee);
    return { hip, knee };
  }

  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  body.add(legL.hip, legR.hip);

  // ---- torso ----
  const torso = new THREE.Group();
  torso.position.y = 1.0;
  body.add(torso);

  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.28, 16), cloth);
  hips.position.y = 0.06;
  hips.castShadow = true;
  torso.add(hips);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.26, 0.55, 18), cloth);
  chest.position.y = 0.42;
  chest.scale.set(1.12, 1, 0.82);
  chest.castShadow = true;
  torso.add(chest);

  for (const side of [-1, 1]) {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), cloth);
    pec.scale.set(0.8, 0.9, 0.6);
    pec.position.set(0.22, 0.52, side * 0.15);
    torso.add(pec);

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), skin);
    deltoid.position.set(0, 0.72, side * 0.42);
    deltoid.castShadow = true;
    torso.add(deltoid);
  }

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.14, 12), skin);
  neck.position.y = 0.82;
  torso.add(neck);

  // ---- head ----
  const head = new THREE.Group();
  head.position.y = 1.0;
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), skin);
  skull.scale.set(0.95, 1.05, 0.92);
  skull.castShadow = true;
  head.add(skull);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), skin);
  jaw.scale.set(0.9, 0.7, 0.85);
  jaw.position.set(0.05, -0.1, 0);
  head.add(jaw);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    dark,
  );
  hair.position.y = 0.02;
  hair.rotation.z = -0.12;
  head.add(hair);

  const band = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.03, 8, 24), cloth);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.06;
  head.add(band);

  // ---- arms ----
  function makeArm(side: number) {
    const shoulder = new THREE.Group();
    shoulder.position.set(0, 0.72, side * 0.44);

    const upper = capsule(0.115, 0.22, skin);
    upper.position.y = -0.19;
    shoulder.add(upper);

    const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), skin);
    bicep.scale.set(1, 1.25, 1);
    bicep.position.y = -0.2;
    shoulder.add(bicep);

    const elbow = new THREE.Group();
    elbow.position.y = -0.38;

    const forearm = capsule(0.09, 0.2, skin);
    forearm.position.y = -0.15;
    elbow.add(forearm);

    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), skin);
    fist.position.y = -0.33;
    fist.castShadow = true;
    elbow.add(fist);

    shoulder.add(elbow);
    return { shoulder, elbow };
  }

  const armL = makeArm(-1);
  const armR = makeArm(1);
  torso.add(armL.shoulder, armR.shoulder);

  addWeapon(armR.elbow, weapon);
  if (weapon === "sword") addShield(armL.elbow);

  const pose: Record<string, number> = {
    armL: 0.25,
    armR: 0.25,
    elbowL: -0.25,
    elbowR: -0.25,
    legL: 0,
    legR: 0,
    kneeL: 0,
    kneeR: 0,
    lean: 0,
    crouch: 0,
    spin: 0,
  };

  return {
    root,
    body,
    torso,
    head,
    armL: armL.shoulder,
    elbowL: armL.elbow,
    armR: armR.shoulder,
    elbowR: armR.elbow,
    legL: legL.hip,
    kneeL: legL.knee,
    legR: legR.hip,
    kneeR: legR.knee,
    pose,
    flash,
  };
}

export type FighterAnimation = {
  action: Action;
  /** Seconds left in the action, and the whole length of it. */
  actionLeft: number;
  actionTime: number;
  /** Walking phase in radians. */
  walkPhase: number;
  time: number;
};

/** Pose a fighter for its current action, easing toward the target. */
export function animateFighter(model: FighterModel, anim: FighterAnimation): void {
  const { action, time } = anim;
  const progress = anim.actionTime > 0 ? 1 - anim.actionLeft / anim.actionTime : 0;

  const target: Record<string, number> = {
    armL: 0.3 + Math.sin(time * 2.1) * 0.05,
    armR: 0.3 - Math.sin(time * 2.1) * 0.05,
    elbowL: -0.35,
    elbowR: -0.35,
    legL: 0,
    legR: 0,
    kneeL: 0,
    kneeR: 0,
    lean: 0,
    crouch: 0,
    spin: 0,
  };

  if (action === "walk") {
    const swing = Math.sin(anim.walkPhase);
    target["legL"] = swing * 0.55;
    target["legR"] = -swing * 0.55;
    target["armL"] = 0.3 - swing * 0.45;
    target["armR"] = 0.3 + swing * 0.45;
    target["crouch"] = 0.04;
  } else if (action === "punch") {
    // The right arm shoots forward, the left guards
    const extend = Math.sin(Math.min(progress, 1) * Math.PI);
    target["armR"] = 0.4 + extend * 1.5;
    target["elbowR"] = -0.3 + extend * 0.25;
    target["armL"] = 1.1;
    target["lean"] = 0.12 * extend;
    target["crouch"] = 0.05;
  } else if (action === "kick") {
    const extend = Math.sin(Math.min(progress, 1) * Math.PI);
    target["legR"] = extend * 1.35;
    target["kneeR"] = -extend * 0.9;
    target["armL"] = 1.3;
    target["armR"] = 1.3;
    target["lean"] = -0.15 * extend;
  } else if (action === "block") {
    target["armL"] = 2.25;
    target["armR"] = 2.25;
    target["elbowL"] = -1.0;
    target["elbowR"] = -1.0;
    target["crouch"] = 0.12;
  } else if (action === "hit") {
    target["lean"] = -0.32;
    target["armL"] = 0.9;
    target["armR"] = 0.9;
    target["crouch"] = 0.06;
  } else if (action === "ko") {
    target["lean"] = -0.6;
    target["crouch"] = 0.55;
    target["armL"] = 0.1;
    target["armR"] = 0.1;
  }

  const pose = model.pose;
  for (const key of Object.keys(target)) {
    const current = pose[key] ?? 0;
    const goal = target[key] ?? 0;
    pose[key] = current + (goal - current) * 0.25;
  }

  model.armL.rotation.z = pose["armL"] ?? 0;
  model.armR.rotation.z = pose["armR"] ?? 0;
  model.elbowL.rotation.z = pose["elbowL"] ?? 0;
  model.elbowR.rotation.z = pose["elbowR"] ?? 0;
  model.legL.rotation.z = pose["legL"] ?? 0;
  model.legR.rotation.z = pose["legR"] ?? 0;
  model.kneeL.rotation.z = pose["kneeL"] ?? 0;
  model.kneeR.rotation.z = pose["kneeR"] ?? 0;
  model.torso.rotation.z = pose["lean"] ?? 0;
  model.body.position.y = -(pose["crouch"] ?? 0);

  // A little breathing bob, so a standing fighter never looks frozen
  model.torso.position.y = 1.0 + Math.sin(time * 2.4) * 0.012;
}
