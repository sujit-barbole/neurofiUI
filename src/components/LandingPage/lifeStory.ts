import { TAU, clamp, ease, mix, type Frame, type Point, type Spot, type Story } from './moneyField';

/** The whole financial life: separate worlds, one net worth, the month, the cover, then the score. */

/** `share` is how many of the points each world gets, `size` how big it looks. */
const WORLDS = [
  { name: 'funds', share: 0.29, size: 1, wide: [-0.225, 0.235], narrow: [-0.21, 0.31] },
  { name: 'stocks', share: 0.17, size: 0.8, wide: [0.235, 0.23], narrow: [0.23, 0.31] },
  { name: 'deposits', share: 0.15, size: 0.72, wide: [-0.385, 0.125], narrow: [-0.32, 0.125] },
  { name: 'loans', share: 0.17, size: 0.76, wide: [0.39, 0.12], narrow: [0.32, 0.125] },
  { name: 'savings', share: 0.12, size: 0.62, wide: [-0.115, 0.075], narrow: [-0.23, -0.06] },
  { name: 'insurance', share: 0.1, size: 0.6, wide: [0.125, 0.07], narrow: [0.23, -0.06] },
];
/** Where ₹100 goes: essentials, EMIs, lifestyle, kept. */
const SPLIT = [38, 22, 27, 13];
const KEPT = 3;
/** Five checks out of 20 each, and the one to fix first. They add up to the score. */
const CHECKS = [17, 14, 9, 14, 18];
const FIX_FIRST = 2;
const SCORE = CHECKS.reduce((sum, c) => sum + c, 0);
/** ₹18,40,000 owned against ₹6,15,000 owed. */
const OWNED = 0.75;

const YOU = -1;
const ORBIT = -2;

type LifePoint = Point & {
  /** Picks which part of a picture the point belongs to. */
  part: number;
  x: number; y: number; z: number; angle: number; height: number;
  world: number; way: number; lane: number; check: number; scored: boolean; along: number;
};

/** Finds which of `sizes` the value `at` falls in, and how far into it. */
function locate(at: number, sizes: number[]) {
  let index = 0, rest = at;
  while (index < sizes.length - 1 && rest > sizes[index]) rest -= sizes[index++];
  return { index, rest };
}

function makePoint(i: number, random: () => number): LifePoint {
  // Three steps that never line up, so every part of every picture is evenly filled.
  const part = (i * 0.8191725 + 0.5) % 1;
  const height = 1 - 2 * ((i * 0.6710436 + 0.5 + random() * 0.05) % 1);
  const angle = TAU * ((i * 0.5497005 + 0.5 + random() * 0.05) % 1);
  const ring = Math.sqrt(1 - height * height);
  const r = random() < 0.66 ? 1 : Math.cbrt(random());

  const world = part < 0.06 ? YOU : part < 0.14 ? ORBIT
    : locate((part - 0.14) / 0.86, WORLDS.map((w) => w.share)).index;
  const way = locate(part * 100, SPLIT);
  // Most points show the score; a few faint ones show what is missing from it.
  const scored = part < 0.84;
  const check = scored
    ? locate((part / 0.84) * SCORE, CHECKS)
    : locate(((part - 0.84) / 0.16) * (100 - SCORE), CHECKS.map((c) => 20 - c));

  return {
    part, angle, height,
    x: Math.cos(angle) * ring * r, y: height * r, z: Math.sin(angle) * ring * r,
    d: random(), u: random(), v: random(), w: random(),
    world, way: way.index, lane: way.rest / SPLIT[way.index],
    check: check.index, scored, along: (check.rest + (scored ? 0 : CHECKS[check.index])) / 20,
  };
}

/** Places a point on a ball that has turned by `turn`. */
function onBall(p: LifePoint, turn: number, radius: number, x: number, y: number, out: Spot) {
  const c = Math.cos(turn), s = Math.sin(turn);
  out.x = x + (p.x * c + p.z * s) * radius;
  out.y = y + p.y * radius;
  out.z = (p.z * c - p.x * s) * radius;
}

export function lifeStory(onPhone: boolean, random: () => number): Story<LifePoint> {
  const points = Array.from({ length: onPhone ? 2000 : 3600 }, (_, i) => makePoint(i, random));

  let frame: Frame;
  let worlds: { x: number; y: number; r: number }[] = [];
  let you = { y: 0, r: 0 }, orbit = { x: 0, y: 0 };
  let lanes: { y: number; h: number }[] = [];

  function resize(next: Frame) {
    frame = next;
    const { width: W, height: H, narrow, size } = frame;
    const biggest = narrow ? Math.min(W * 0.145, H * 0.07) : Math.min(W * 0.075, H * 0.115);
    worlds = WORLDS.map((w) => {
      const [x, y] = narrow ? w.narrow : w.wide;
      return { x: x * W, y: y * H, r: biggest * w.size };
    });
    you = { y: H * (narrow ? 0.12 : 0.19), r: biggest * 0.42 };
    orbit = { x: W * (narrow ? 0.36 : 0.37), y: H * (narrow ? 0.19 : 0.13) };

    const total = size * 0.62, gap = size * (narrow ? 0.27 : 0.2);
    let y = frame.y - (total + gap * (SPLIT.length - 1)) / 2;
    lanes = SPLIT.map((share) => {
      const lane = { y, h: (total * share) / 100 };
      y += lane.h + gap;
      return lane;
    });
  }

  return {
    points,
    resize,
    pictures: [
      // Separate worlds, all around you.
      (p, t, out) => {
        out.gold = p.world === YOU ? 1 : 0;
        out.alpha = 1;
        if (p.world === YOU) {
          onBall(p, t * 0.5, you.r, 0, you.y, out);
        } else if (p.world === ORBIT) {
          const a = p.angle + t * 0.05;
          out.x = Math.cos(a) * orbit.x;
          out.y = you.y + Math.sin(a) * orbit.y + (p.d - 0.5) * 3;
          out.z = 0;
          out.alpha = 0.55;
        } else {
          const { x, y, r } = worlds[p.world];
          onBall(p, t * (0.14 + 0.03 * p.world) + p.world, r, x, y + Math.sin(t * 0.6 + p.world * 1.7) * 5, out);
        }
      },
      // One net worth: what you own, ringed by what you owe.
      (p, t, out) => {
        const { x, size } = frame, y = frame.y - size * 0.08;
        if (p.part < OWNED) {
          onBall(p, t * 0.16, size * 0.5, x, y, out);
          out.gold = 0;
          out.alpha = 1;
          return;
        }
        const r = size * (0.7 + 0.26 * p.u), a = p.w * TAU + t * 0.1;
        const rx = Math.cos(a) * r, rz = Math.sin(a) * r;
        out.x = x + rx;
        out.y = y + rz * 0.27 + (p.d - 0.5) * size * 0.03 - rx * 0.2;
        out.z = rz;
        out.gold = 1;
        out.alpha = 0.9;
      },
      // The month, flowing in and splitting into where it goes.
      (p, t, out) => {
        const { x, y, size } = frame, u = (p.w + t * 0.045) % 1;
        const split = ease(clamp((u - 0.2) / 0.45)), lane = lanes[p.way];
        out.x = x + size * (u * 1.55 - 1.05);
        out.y = mix(y + (p.part - 0.5) * size * 0.42, lane.y + p.lane * lane.h, split)
          + Math.sin(u * 7 + t * 0.9) * size * 0.018 + (p.d - 0.5) * size * 0.025;
        out.z = (p.u - 0.5) * size * 0.5;
        out.gold = p.way === KEPT ? 1 : 0;
        out.alpha = clamp(u * 12) * clamp((1 - u) * 9);
      },
      // You, under two domes: health cover inside, life cover outside.
      (p, t, out) => {
        const { x, size } = frame, ground = frame.y + size * 0.3;
        if (p.part < 0.07) {
          onBall(p, t * 0.4, size * 0.13, x, ground - size * 0.13, out);
          out.gold = 1;
          out.alpha = 1;
          return;
        }
        const inner = p.part < 0.3, r = size * (inner ? 0.46 : 0.95);
        const up = Math.abs(p.height), ring = Math.sqrt(1 - up * up);
        const onRib = p.v < 0.62, ribs = inner ? 14 : 22;
        const a = (onRib ? (Math.round((p.angle / TAU) * ribs) / ribs) * TAU : p.angle) + t * (inner ? -0.1 : 0.07);
        out.x = x + Math.cos(a) * ring * r;
        out.z = Math.sin(a) * ring * r;
        out.y = ground - up * r + out.z * 0.14;
        out.gold = 0;
        out.alpha = onRib ? 1 : 0.6;
      },
      // The score: five checks around a ring, one of them to fix first.
      (p, t, out) => {
        const { x, size } = frame, y = frame.y - size * 0.06;
        const a = TAU * ((p.check + 0.04 + p.along * 0.92) / CHECKS.length - 0.25);
        const r = size * (0.8 + (p.u - 0.5) * 0.13 * (p.v < 0.8 ? 1 : 1.9)) + Math.sin(t * 1.2 + p.d * TAU) * size * 0.008;
        out.x = x + Math.cos(a) * r;
        out.y = y + Math.sin(a) * r;
        out.z = (p.w - 0.5) * size * 0.3 + Math.sin(a * 2 + t * 0.7) * size * 0.06;
        out.gold = p.check === FIX_FIRST ? 1 : 0;
        out.alpha = p.scored ? 1 : 0.3;
      },
    ],
    look: () => {
      const { size, narrow } = frame, light = narrow ? 0.85 : 1;
      return [
        { depth: worlds[0].r * 2.1, light },
        { depth: size * 2, light: light * 0.95 },
        { depth: size * 2.4, light: light * 0.72 },
        { depth: size * 2.6, light: light * 0.95 },
        { depth: size * 2.4, light: light * 0.85 },
      ];
    },
    labels: (progress, place) => {
      const { x, y, size, narrow } = frame;
      const during = (picture: number) => clamp(1 - Math.abs(progress - picture) * 4);
      const first = clamp(1 - progress * 5);
      worlds.forEach((w, i) => place(WORLDS[i].name, w.x, w.y + w.r + (narrow ? 6 : 14), first));
      place('you', 0, you.y + you.r + (narrow ? 4 : 8), first);
      place('worth', x, y + size * (narrow ? 0.6 : 0.58), during(1));
      lanes.forEach((lane, i) => place(`way-${i}`, x + size * 0.54, lane.y + lane.h / 2, during(2), 0, -50));
      place('life', x - size * 0.5, y + size * 0.55, during(3));
      place('health', x + size * 0.5, y + size * 0.55, during(3));
      place('score', x, y - size * 0.06, during(4), -50, -50);
      place('fix', x, y + size * (narrow ? 0.96 : 0.93), during(4));
    },
    logo: { size: 0.66, y: 0.33 },
  };
}
