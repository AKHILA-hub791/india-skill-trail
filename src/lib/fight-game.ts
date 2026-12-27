/**
 * The 3D fighting game's rules: a small real-time brawl on the akhada mat.
 *
 * The player moves, punches, kicks and blocks; a rival fights back. This file
 * is pure state and numbers (no three.js), so the fight can be tested without
 * a browser: advanceMatch(state, input, dt) moves everything on by dt seconds.
 */

export type Action = "idle" | "walk" | "punch" | "kick" | "block" | "hit" | "ko";

export type Fighter = {
  /** Position on the mat; x is across, z is depth. */
  x: number;
  z: number;
  health: number;
  action: Action;
  /** Seconds left in the current action. */
  actionLeft: number;
  /** Seconds until the next attack is allowed. */
  cooldown: number;
  /** Whether the current attack has already landed. */
  landed: boolean;
};

export type MatchStatus = "fighting" | "won" | "lost";

export type Match = {
  player: Fighter;
  rival: Fighter;
  status: MatchStatus;
  elapsed: number;
  /** Simple random state for the rival's decisions. */
  rng: number;
  rivalTimer: number;
  rivalMoveX: number;
  rivalMoveZ: number;
};

export type Input = {
  moveX: number;
  moveZ: number;
  punch: boolean;
  kick: boolean;
  block: boolean;
};

export const ARENA = {
  radius: 4.0,
  walkSpeed: 2.7,
  punchRange: 1.75,
  kickRange: 2.25,
  punchDamage: 9,
  kickDamage: 14,
  blockFactor: 0.25,
  punchTime: 0.36,
  kickTime: 0.55,
  hitTime: 0.32,
  cooldown: 0.3,
  maxHealth: 100,
};

function fighter(x: number, z: number): Fighter {
  return {
    x,
    z,
    health: ARENA.maxHealth,
    action: "idle",
    actionLeft: 0,
    cooldown: 0,
    landed: false,
  };
}

export function createMatch(): Match {
  return {
    player: fighter(-1.6, 0),
    rival: fighter(1.6, 0),
    status: "fighting",
    elapsed: 0,
    rng: 12345,
    rivalTimer: 0.6,
    rivalMoveX: 0,
    rivalMoveZ: 0,
  };
}

/** A small deterministic random: 0 to 1, and the state moves on. */
function random(match: Match): number {
  match.rng = (match.rng * 1664525 + 1013904223) >>> 0;
  return match.rng / 4294967296;
}

export function distance(a: Fighter, b: Fighter): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function clampToArena(f: Fighter): void {
  const d = Math.hypot(f.x, f.z);
  if (d > ARENA.radius) {
    f.x = (f.x / d) * ARENA.radius;
    f.z = (f.z / d) * ARENA.radius;
  }
}

function isAttacking(f: Fighter): boolean {
  return f.action === "punch" || f.action === "kick";
}

/** Start an attack if the fighter is free to. */
function startAttack(f: Fighter, action: "punch" | "kick"): void {
  f.action = action;
  f.actionLeft = action === "punch" ? ARENA.punchTime : ARENA.kickTime;
  f.landed = false;
  f.cooldown = f.actionLeft + ARENA.cooldown;
}

/** Check whether an attack in progress lands, and apply the damage. */
function resolveAttack(attacker: Fighter, target: Fighter, match: Match): void {
  if (!isAttacking(attacker) || attacker.landed) return;
  const total = attacker.action === "punch" ? ARENA.punchTime : ARENA.kickTime;
  const hitMoment = total * 0.45;
  // The blow lands when the action has run past the hit moment.
  if (attacker.actionLeft > total - hitMoment) return;

  attacker.landed = true;
  const range = attacker.action === "punch" ? ARENA.punchRange : ARENA.kickRange;
  if (distance(attacker, target) > range) return;

  const blocked = target.action === "block";
  const base = attacker.action === "punch" ? ARENA.punchDamage : ARENA.kickDamage;
  const damage = blocked ? base * ARENA.blockFactor : base;
  target.health = Math.max(0, target.health - damage);

  if (target.health <= 0) {
    target.action = "ko";
    target.actionLeft = 0;
    match.status = target === match.rival ? "won" : "lost";
    return;
  }
  if (!blocked) {
    target.action = "hit";
    target.actionLeft = ARENA.hitTime;
    target.landed = false;
  }
}

/** Move the rival: approach, circle, punch, kick or block. */
function thinkRival(match: Match, dt: number): void {
  const { rival, player } = match;
  match.rivalTimer -= dt;

  if (match.rivalTimer <= 0 && rival.action !== "hit" && !isAttacking(rival)) {
    const d = distance(rival, player);
    const roll = random(match);

    if (rival.action === "block") {
      rival.action = "idle";
      rival.actionLeft = 0;
    }

    if (d > 2.3) {
      match.rivalMoveX = player.x - rival.x;
      match.rivalMoveZ = player.z - rival.z;
      match.rivalTimer = 0.35;
    } else if (rival.cooldown <= 0 && roll < 0.55) {
      startAttack(rival, roll < 0.32 ? "punch" : "kick");
      match.rivalTimer = 0.5;
    } else if (roll < 0.78) {
      rival.action = "block";
      rival.actionLeft = 0.45;
      match.rivalTimer = 0.5;
    } else {
      // Step sideways
      const side = roll < 0.9 ? 1 : -1;
      match.rivalMoveX = -(player.z - rival.z) * side;
      match.rivalMoveZ = (player.x - rival.x) * side;
      match.rivalTimer = 0.5;
    }
  }

  // Blocking is held only while its timer runs
  if (rival.action === "block" && rival.actionLeft > 0) {
    rival.actionLeft -= dt;
    if (rival.actionLeft <= 0) rival.action = "idle";
  }
}

/** Advance the whole match by dt seconds with the player's input. */
export function advanceMatch(match: Match, input: Input, dt: number): Match {
  if (match.status !== "fighting") return match;

  const { player, rival } = match;
  match.elapsed += dt;

  for (const f of [player, rival]) {
    f.cooldown = Math.max(0, f.cooldown - dt);
    if (f.actionLeft > 0 && f.action !== "block") {
      f.actionLeft -= dt;
      if (f.actionLeft <= 0) {
        if (f.action !== "ko") f.action = "idle";
        f.landed = false;
      }
    }
  }

  // ---- the player ----
  const free = player.action === "idle" || player.action === "walk";
  if (free) {
    if (input.block) {
      player.action = "block";
    } else if (input.punch && player.cooldown <= 0) {
      startAttack(player, "punch");
    } else if (input.kick && player.cooldown <= 0) {
      startAttack(player, "kick");
    } else {
      const length = Math.hypot(input.moveX, input.moveZ);
      if (length > 0.01) {
        const step = (ARENA.walkSpeed * dt) / length;
        player.x += input.moveX * step;
        player.z += input.moveZ * step;
        player.action = "walk";
      } else {
        player.action = "idle";
      }
    }
  } else if (player.action === "block" && !input.block) {
    player.action = "idle";
  }

  // ---- the rival ----
  thinkRival(match, dt);
  if (rival.action === "idle" || rival.action === "walk") {
    const length = Math.hypot(match.rivalMoveX, match.rivalMoveZ);
    if (length > 0.01) {
      const step = (ARENA.walkSpeed * 0.8 * dt) / length;
      rival.x += match.rivalMoveX * step;
      rival.z += match.rivalMoveZ * step;
      if (rival.action === "idle") rival.action = "walk";
    } else if (rival.action === "walk") {
      rival.action = "idle";
    }
  }

  clampToArena(player);
  clampToArena(rival);

  // Keep the two apart so they do not stand inside each other
  const gap = distance(player, rival);
  if (gap < 0.9 && gap > 0.001) {
    const push = (0.9 - gap) / 2;
    const nx = (player.x - rival.x) / gap;
    const nz = (player.z - rival.z) / gap;
    player.x += nx * push;
    player.z += nz * push;
    rival.x -= nx * push;
    rival.z -= nz * push;
  }

  resolveAttack(player, rival, match);
  resolveAttack(rival, player, match);

  return match;
}
