// One master timeline: every pose and camera is a pure function of the frame number.
import { Easing } from "remotion";
import { Pose } from "./chars";

export const FPS = 30;
export const DURATION = 600; // 20 s
export const BEAT = { town: 0, hush: 120, mocha: 212, rocket: 332, launch: 450, finale: 528 };

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const seg = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: number[], b: number[], t: number) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)] as [number, number, number];
export const eOut = Easing.bezier(0.16, 1, 0.3, 1);
export const eInOut = Easing.inOut(Easing.cubic);
export const eIn = Easing.in(Easing.quad);
export const back = Easing.out(Easing.back(2.2));

// ---------- line-up (beats 2-3): zig-zag so all six fit the 9:16 frame ----------
export const LINE = [0, 1, 2, 3, 4, 5].map((i) => [-2.5 + i * 1.0, 0, 1.7 - (i % 2) * 0.9] as [number, number, number]);
const DOOR: [number, number, number] = [-6, 0, -3.1];
const HATCH: [number, number, number] = [7, 0, -0.7];

// ---------- final pyramid (beat 6), recreating the team photo ----------
export const PYR: { pos: [number, number, number]; pose: Pose }[] = [
  { pos: [0, 3.0, -0.6], pose: { armL: { z: 3.38 }, armR: { z: -3.38 } } }, // top: hands joined over the head
  { pos: [-1.1, 2.25, 0.1], pose: { armL: { z: 0.5 }, armR: { z: -2.5 }, tilt: 0.22 } }, // left: arm up, leaning
  { pos: [1.1, 2.25, 0.1], pose: { armL: { z: 2.5 }, armR: { z: -0.4 }, tilt: -0.12 } }, // right: arm up
  { pos: [0, 1.5, 0.8], pose: { armL: { z: 2.15, x: -0.2 }, armR: { z: -2.15, x: -0.2 } } }, // middle: arms out and up
  { pos: [0, 0.85, 1.55], pose: { armL: { z: 1.35, x: -0.35 }, armR: { z: -1.35, x: -0.35 }, crouch: true } }, // hijab: arms wide
  { pos: [0, 0, 2.3], pose: { armL: { x: -1.3, z: -0.42 }, armR: { x: -1.3, z: 0.42 }, crouch: true } }, // front: hands together
];

export type AvState = { visible: boolean; pos: [number, number, number]; rotY: number; pose: Pose; cup: number; sparkle: boolean; squash: number; scale: number };

function walk(phase: number, amp: number): Pose {
  const s = Math.sin(phase);
  return { legL: s * amp, legR: -s * amp, armL: { x: -s * amp * 0.8 }, armR: { x: s * amp * 0.8 } };
}

export function avatarState(i: number, f: number): AvState {
  const hidden: AvState = { visible: false, pos: [0, 0, 0], rotY: 0, pose: {}, cup: 0, sparkle: false, squash: 1, scale: 1 };
  const exit = BEAT.hush + 4 + i * 13;

  // ---- beat 6: drop from the sky into the pyramid, bottom row first ----
  const land = BEAT.finale + 6 + (5 - i) * 5;
  if (f >= land - 14) {
    const p = PYR[i];
    const tf = seg(f, land - 14, land);
    const y = p.pos[1] + (1 - eIn(tf)) * 9;
    const sinceLand = f - land;
    let squash = 1;
    if (sinceLand >= 0) squash = 1 - 0.22 * Math.exp(-sinceLand / 3) * Math.cos(sinceLand * 0.7);
    else squash = 1.12; // stretched while falling
    return { visible: true, pos: [p.pos[0], y, p.pos[2]], rotY: 0, pose: p.pose, cup: 0, sparkle: f > land + 20 && f < land + 30, squash, scale: 1 };
  }
  if (f >= BEAT.launch) return hidden;
  if (f < exit) return hidden;

  const spot = LINE[i];

  // ---- beat 4: run to the rocket and hop in ----
  const run = BEAT.rocket + i * 7;
  if (f >= run) {
    const t = seg(f, run, run + 36);
    const hop = seg(f, run + 36, run + 48);
    if (hop >= 1) return hidden;
    const pos = lerp3(spot, HATCH, eInOut(t));
    const dx = HATCH[0] - spot[0], dz = HATCH[2] - spot[2];
    if (hop > 0) {
      pos[1] = Math.sin(hop * Math.PI * 0.6) * 2.6;
      pos[2] = lerp(HATCH[2], -1.3, hop);
      const sc = 1 - seg(hop, 0.55, 1);
      return { visible: true, pos, rotY: Math.PI, pose: { armL: { z: 2.6 }, armR: { z: -2.6 }, legL: 0.5, legR: -0.3 }, cup: 0, sparkle: false, squash: 1.08, scale: sc };
    }
    const ph = (f - run) * 0.62;
    pos[1] = Math.abs(Math.sin(ph)) * 0.18;
    // anticipation: a small crouch-back before the sprint
    const ant = f - run < 5 ? -0.25 * Math.sin(((f - run) / 5) * Math.PI) : 0;
    return { visible: true, pos: [pos[0] + ant, pos[1], pos[2]], rotY: Math.atan2(dx, dz), pose: walk(ph, 1.0), cup: 0, sparkle: false, squash: 1, scale: 1 };
  }

  // ---- beat 2: tiptoe out of the cafe, finger on lips ----
  const arrive = exit + 52;
  if (f < arrive) {
    const t = eInOut(seg(f, exit, arrive));
    const pos = lerp3(DOOR, spot, t);
    pos[0] += Math.sin(t * Math.PI) * -0.6; // arc
    const ph = (f - exit) * 0.36;
    pos[1] = Math.abs(Math.sin(ph)) * 0.1;
    const dir = Math.atan2(spot[0] - DOOR[0], spot[2] - DOOR[2]);
    const face = lerp(dir, 0, seg(f, arrive - 12, arrive));
    const w = walk(ph, 0.35);
    return { visible: true, pos, rotY: face, pose: { ...w, armR: { x: -2.05, z: 0.5 } }, cup: 0, sparkle: false, squash: 1, scale: 1 };
  }

  // ---- beat 3: get a Thai Mocha, drink, eyes sparkle, cheer ----
  const cupAt = BEAT.mocha + 26 + i * 5;
  const hushDrop = eOut(seg(f, BEAT.mocha, BEAT.mocha + 10));
  const cup = back(seg(f, cupAt, cupAt + 10));
  const hold = eOut(seg(f, cupAt, cupAt + 8));
  const drink = eInOut(seg(f, 280 + i * 2, 296 + i * 2)) * (1 - eOut(seg(f, 306, 314)));
  const cheer = eOut(seg(f, 308 + i, 318 + i));
  const breathe = Math.sin(f * 0.12 + i) * 0.03;
  let armRx = lerp(-2.05, 0, hushDrop);
  armRx = lerp(armRx, -0.95, hold);
  armRx = lerp(armRx, -2.35, drink);
  const armRz = lerp(lerp(0.5, 0, hushDrop), -2.7, cheer);
  const armLz = lerp(0.05 + breathe, 2.7, cheer);
  const jump = Math.max(0, Math.sin(seg(f, 312 + i, 326 + i) * Math.PI)) * 0.6;
  const touch = f - (326 + i);
  const squash = touch >= 0 && touch < 10 ? 1 - 0.15 * Math.exp(-touch / 2.5) : 1;
  const sparkle = f >= 298 && f < 334;
  return {
    visible: true,
    pos: [spot[0], spot[1] + jump, spot[2]],
    rotY: 0,
    pose: { armR: { x: armRx * (1 - cheer), z: armRz }, armL: { x: 0, z: armLz }, legL: 0, legR: 0 },
    cup,
    sparkle,
    squash,
    scale: 1,
  };
}

// ---------- rocket ----------
export function rocketState(f: number) {
  const ant = seg(f, 425, 450);
  let sy = 1 - 0.1 * Math.sin(ant * Math.PI * 0.5);
  let y = 0;
  if (f >= BEAT.launch) {
    const t = f - BEAT.launch;
    y = t * t * 0.0068;
    sy = 1.0 + 0.14 * Math.exp(-t / 8);
  }
  return { y, sy, flame: f >= 446 && f < BEAT.finale };
}

// ---------- camera ----------
type Shot = { a: number; b: number; from: [number[], number[]]; to: [number[], number[]]; ease: (t: number) => number };
const SHOTS: Shot[] = [
  { a: 0, b: 120, from: [[1.5, 4.2, 18], [-4.5, 2.6, -3]], to: [[-4.2, 3.0, 10.5], [-5.8, 2.6, -2]], ease: eInOut },
  { a: 120, b: BEAT.mocha, from: [[-1.5, 2.2, 8.6], [-4.6, 1.2, -1.0]], to: [[0.4, 2.3, 9.6], [-2.0, 1.2, 0.6]], ease: eInOut },
  { a: BEAT.mocha, b: BEAT.rocket, from: [[0, 2.7, 12.2], [0, 1.1, 1.2]], to: [[0, 2.6, 10.9], [0, 1.2, 1.2]], ease: eInOut },
  { a: BEAT.rocket, b: BEAT.launch, from: [[0.5, 3.4, 12.5], [2.6, 2.2, -0.5]], to: [[3.4, 3.4, 13], [6.6, 3.4, -2]], ease: eInOut },
  { a: BEAT.launch, b: BEAT.finale, from: [[3.2, 2.4, 15], [7, 3.5, -2]], to: [[3.2, 2.4, 15], [7, 3.5, -2]], ease: eInOut },
  { a: BEAT.finale, b: DURATION, from: [[0.4, 3.9, 15.2], [0, 3.15, 0.4]], to: [[0.2, 3.7, 13.6], [0, 3.2, 0.4]], ease: eOut },
];

export function cameraAt(f: number) {
  const s = SHOTS.find((x) => f >= x.a && f < x.b) ?? SHOTS[SHOTS.length - 1];
  const t = s.ease(seg(f, s.a, s.b));
  let pos = lerp3(s.from[0], s.to[0], t);
  let look = lerp3(s.from[1], s.to[1], t);
  if (s.a === BEAT.launch) {
    const r = rocketState(f);
    look = [7, 3.5 + r.y * 0.92, -2];
    pos = [3.2 - r.y * 0.04, 2.4 + r.y * 0.62, 15 + r.y * 0.15];
    const k = Math.exp(-(f - BEAT.launch) / 6) * 0.12; // small shake on ignition
    pos[0] += Math.sin(f * 2.3) * k;
    pos[1] += Math.cos(f * 3.1) * k;
  }
  if (s.a === BEAT.mocha) {
    // punch-in on the sparkle
    const p = seg(f, 298, 316);
    pos[2] -= (1 - eOut(p)) * (p > 0 ? 0.8 : 0);
  }
  return { pos, look };
}
