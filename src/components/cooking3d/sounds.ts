/**
 * Small kitchen sounds for the 3D cooking game, made with the Web Audio API —
 * no sound files to load. Every sound is short and quiet.
 */

let context: AudioContext | null = null;
let muted = false;

export function setSoundMuted(value: boolean): void {
  muted = value;
}

export function isSoundMuted(): boolean {
  return muted;
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || muted) return null;
  if (!context) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === "suspended") void context.resume();
  return context;
}

function noiseSource(ctx: AudioContext, seconds: number): AudioBufferSourceNode {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

/** A short click: the stove knob turning. */
export function playKnob(): void {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(720, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.06);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

/** A sizzle: something landing in the hot pot. */
export function playSizzle(): void {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const source = noiseSource(ctx, 0.5);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 2200;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(now);
  source.stop(now + 0.5);
}

/** Pouring oil: a soft, low, wobbling stream. */
export function playPour(): void {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const source = noiseSource(ctx, 1.1);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(650, now);
  filter.frequency.linearRampToValueAtTime(420, now + 1);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.08);
  gain.gain.setValueAtTime(0.12, now + 0.9);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(now);
  source.stop(now + 1.15);
}

/** Stirring: a swirling swoosh. */
export function playStir(): void {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const source = noiseSource(ctx, 1.2);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(300, now);
  filter.frequency.linearRampToValueAtTime(900, now + 0.6);
  filter.frequency.linearRampToValueAtTime(350, now + 1.1);
  filter.Q.value = 1.2;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.1, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(now);
  source.stop(now + 1.2);
}

/** A soft bell when the dish is ready. */
export function playDing(): void {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  for (const [frequency, delay] of [
    [880, 0],
    [1320, 0.12],
  ] as [number, number][]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.14, now + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.9);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + 1);
  }
}

export const kitchenSounds = {
  knob: playKnob,
  sizzle: playSizzle,
  pour: playPour,
  stir: playStir,
  ding: playDing,
};
