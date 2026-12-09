import {Pose} from '../characters/StickFigure';
import {ramp} from '../time';

/** Integer count-up for the SILENCE meter: from → to while f goes a → b. */
export const count = (f: number, a: number, b: number, from: number, to: number) => Math.round(ramp(f, a, b, from, to));

/** Clapping: the hands open and close around `base` (any clap / sitClap pose). */
export const clapPose = (base: Pose, f: number, i = 0, speed = 0.9): Pose => {
  const s = Math.sin(f * speed + i * 1.3);
  return {...base, armF: [base.armF[0] + 9 * s, base.armF[1] - 12 * s], armB: [base.armB[0] - 9 * s, base.armB[1] + 12 * s]};
};

/** Eating: the front hand goes fork → mouth and back. */
export const eatPose = (base: Pose, f: number, i = 0): Pose => {
  const s = Math.max(0, Math.sin(f * 0.11 + i * 2.1));
  return {...base, armF: [base.armF[0] + 30 * s, base.armF[1] + 50 * s], headTilt: (base.headTilt ?? 0) - 6 * s};
};

/** Seated cheering (kids on the sofa). */
export const SIT_CHEER: Pose = {armF: [160, 10], armB: [150, 14], legF: [88, -86], legB: [80, -80], lean: -4, headTilt: -8};

/**
 * Ping-pong rally. t is measured in traversals (0..1 = A → B, 1..2 = B → A, …).
 * The ball leaves a paddle at yHit, bounces once on the far half at yTop and rises to the other paddle.
 */
export const rally = (t: number, xA: number, xB: number, yHit: number, yTop: number, arc = 80) => {
  const n = Math.floor(t);
  const k = t - n;
  const toB = n % 2 === 0;
  const xs = toB ? xA : xB;
  const xe = toB ? xB : xA;
  const x = xs + (xe - xs) * k;
  const kb = 0.66;
  let y: number;
  if (k < kb) {
    const u = k / kb;
    y = yHit + (yTop - yHit) * u - arc * 4 * u * (1 - u);
  } else {
    const u = (k - kb) / (1 - kb);
    y = yTop + (yHit - yTop) * u - arc * 0.6 * 4 * u * (1 - u);
  }
  return {x, y, toB, k, n};
};

/** Positions of the last few frames, for a motion trail. */
export const trail = (fn: (f: number) => [number, number], f: number, n = 5, step = 1.2): [number, number][] =>
  Array.from({length: n}).map((_, i) => fn(f - (n - i) * step));

/** A swing pulse 0..1..0 around frame `at` (for the paddle arm at each hit). */
export const swing = (f: number, at: number, len = 8) => Math.max(0, 1 - Math.abs(f - at) / len);
