/**
 * Tiny synthesized sound effects (Web Audio, no audio files to download).
 * Sounds only start after a tap, which also satisfies browser autoplay rules.
 */
const KEY = 'storylingo.sound';
let ctx: AudioContext | null = null;

export const isMuted = (): boolean => {
  try {
    return localStorage.getItem(KEY) === 'off';
  } catch {
    return false;
  }
};

export const setMuted = (muted: boolean): void => {
  try {
    localStorage.setItem(KEY, muted ? 'off' : 'on');
  } catch {
    // Storage can be unavailable in embedded views; the choice just isn't remembered.
  }
};

const audio = (): AudioContext | null => {
  if (!ctx) {
    if (typeof AudioContext === 'undefined') return null;
    ctx = new AudioContext();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

const tone = (
  c: AudioContext,
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType,
  volume: number
) => {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(c.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
};

/** A bright rising three-note chime. */
export const playCorrect = (): void => {
  if (isMuted()) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  tone(c, 659.25, t, 0.16, 'sine', 0.18);
  tone(c, 987.77, t + 0.08, 0.22, 'sine', 0.16);
  tone(c, 1318.51, t + 0.16, 0.32, 'triangle', 0.08);
};

/** A short, soft two-step buzz. */
export const playWrong = (): void => {
  if (isMuted()) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  tone(c, 220, t, 0.16, 'square', 0.05);
  tone(c, 164.81, t + 0.12, 0.24, 'square', 0.05);
};

/** A quick pitch drop: the "pop" of something appearing or landing. */
const pop = (c: AudioContext, start: number, from: number, to: number) => {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + 0.09);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.22, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
  osc.connect(gain).connect(c.destination);
  osc.start(start);
  osc.stop(start + 0.17);
};

/** A new sticker appears: a pop and a little sparkle. */
export const playSticker = (): void => {
  if (isMuted()) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  pop(c, t, 520, 1040);
  tone(c, 1567.98, t + 0.1, 0.18, 'sine', 0.07);
  tone(c, 2093, t + 0.17, 0.26, 'sine', 0.05);
};

/** The sticker slaps onto the suitcase. */
export const playSlap = (): void => {
  if (isMuted()) return;
  const c = audio();
  if (!c) return;
  pop(c, c.currentTime, 380, 140);
};
