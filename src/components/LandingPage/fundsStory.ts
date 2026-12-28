import { TAU, clamp, type Frame, type Point, type Story } from './moneyField';

/** Mutual funds: four funds, one shared company, 142 companies, then a fund against an index fund. */

/** The four example funds, as shares of ₹8,60,000, and how much of each is the shared company. */
const FUNDS = [
  { share: 0.372, shared: 0.08 },
  { share: 0.279, shared: 0.07 },
  { share: 0.209, shared: 0.06 },
  { share: 0.14, shared: 0.05 },
];
const COMPANIES = 142;
const REPEATED = 31;
const FUND_RATE = 0.094;
const INDEX_RATE = 0.121;
const YEARS = 5;

type FundPoint = Point & {
  fund: number; x: number; y: number; z: number; gold: boolean; company: number; isFund: boolean;
};

function makePoints(total: number, random: () => number): FundPoint[] {
  const points: FundPoint[] = [];
  FUNDS.forEach((fund, k) => {
    const n = Math.round(total * fund.share);
    for (let i = 0; i < n; i++) {
      // Evenly spread over a sphere, most of them near its surface.
      const y = 1 - (2 * (i + 0.5)) / n;
      const angle = i * 2.39996;
      const ring = Math.sqrt(1 - y * y);
      const r = random() < 0.62 ? 1 : Math.cbrt(random());
      points.push({
        fund: k, x: Math.cos(angle) * ring * r, y: y * r, z: Math.sin(angle) * ring * r,
        gold: random() < fund.shared, d: random(), u: random(), w: random(), v: random(), company: 0, isFund: false,
      });
    }
  });
  points.sort((a, b) => a.u - b.u);
  points.forEach((p, i) => {
    p.company = i % COMPANIES;
    p.isFund = i % 2 === 1;
  });
  return points;
}

export function fundsStory(onPhone: boolean, random: () => number): Story<FundPoint> {
  const points = makePoints(onPhone ? 1900 : 3400, random);
  const repeated = new Set<number>();
  while (repeated.size < REPEATED) repeated.add(Math.floor(random() * COMPANIES));

  let frame: Frame;
  let radii: number[] = [], centres: [number, number][] = [];

  function resize(next: Frame) {
    frame = next;
    const { width: W, height: H, narrow } = frame;
    const biggest = narrow ? Math.min(W * 0.2, H * 0.125) : Math.min(W * 0.108, H * 0.235);
    radii = FUNDS.map((f) => biggest * Math.cbrt(f.share / FUNDS[0].share));
    const gap = W * 0.04;
    let x = -(radii.reduce((sum, r) => sum + r * 2, 0) + gap * 3) / 2;
    const row = radii.map((r) => {
      const centre = x + r;
      x += r * 2 + gap;
      return centre;
    });
    centres = narrow
      ? [[-0.24 * W, 0.02 * H], [0.25 * W, 0.02 * H], [-0.24 * W, 0.315 * H], [0.25 * W, 0.315 * H]]
      : row.map((c) => [c, H * 0.17]);
  }

  const growthY = (gain: number) => frame.y + frame.size * 0.62 - gain * frame.size * 1.62;

  return {
    points,
    resize,
    pictures: [
      // Four funds, slowly turning.
      (p, t, out) => {
        const a = t * (0.16 + 0.03 * p.fund) + p.fund;
        const c = Math.cos(a), s = Math.sin(a);
        const r = radii[p.fund] * (1 + 0.015 * Math.sin(t + p.d * 6));
        out.x = centres[p.fund][0] + (p.x * c + p.z * s) * r;
        out.y = centres[p.fund][1] + p.y * r;
        out.z = (p.z * c - p.x * s) * r;
        out.gold = p.gold ? 1 : 0;
      },
      // The shared company gathers in the middle; everything else circles it.
      (p, t, out) => {
        if (p.gold) {
          const c = Math.cos(t * 0.5), s = Math.sin(t * 0.5), r = frame.size * 0.27;
          out.x = frame.x + (p.x * c + p.z * s) * r;
          out.y = frame.y + p.y * r;
          out.z = (p.z * c - p.x * s) * r;
          out.gold = 1;
          return;
        }
        const r = frame.size * (0.5 + 0.5 * Math.pow(p.u, 0.8));
        const a = p.w * TAU + (t * 0.12) / (0.5 + p.u);
        const x = Math.cos(a) * r, z = Math.sin(a) * r, lift = (p.d - 0.5) * frame.size * 0.07;
        out.x = frame.x + x * 0.96 + lift * 0.3;
        out.y = frame.y + z * 0.34 + lift - x * 0.2;
        out.z = z * 0.9;
        out.gold = 0;
      },
      // 142 companies.
      (p, t, out) => {
        const columns = frame.narrow ? 12 : 14;
        const rows = Math.ceil(COMPANIES / columns);
        const cell = (frame.size * 2.1) / columns;
        const column = p.company % columns, row = Math.floor(p.company / columns);
        const r = Math.sqrt(p.d) * cell * 0.27, a = p.w * TAU;
        out.x = frame.x + (column - (columns - 1) / 2) * cell + Math.cos(a) * r;
        out.y = frame.y + (row - (rows - 1) / 2) * cell + Math.sin(a) * r;
        out.z = Math.sin(t * 0.9 + column * 0.45 + row * 0.35) * cell * 0.55;
        out.gold = repeated.has(p.company) ? 1 : 0;
      },
      // A fund and an index fund, growing over five years.
      (p, t, out) => {
        const u = (p.w + t * 0.035) % 1;
        const gain = Math.pow(1 + (p.isFund ? FUND_RATE : INDEX_RATE), u * YEARS) - 1;
        out.x = frame.x + (u - 0.5) * frame.size * 2.1;
        out.y = growthY(gain) + (p.d - 0.5) * frame.size * 0.07 * (p.v < 0.6 ? 1 : 3.4);
        out.z = (p.u - 0.5) * frame.size * 0.5;
        out.gold = p.isFund ? 1 : 0;
      },
    ],
    look: () => {
      const depth = frame.size * 2.4, light = frame.narrow ? 0.75 : 1;
      return [
        { depth: radii[0] * 2.1, light: 1 }, { depth, light }, { depth, light }, { depth, light: light * 0.5 },
      ];
    },
    labels: (progress, place) => {
      const { x, y, size, narrow } = frame;
      const showFunds = clamp(1 - progress * 5);
      centres.forEach(([cx, cy], i) => place(`fund-${i}`, cx, cy + radii[i] + (narrow ? 8 : 20), showFunds));
      place('shared', x, y + size * (narrow ? 0.62 : 0.66), clamp(1 - Math.abs(progress - 1) * 4));
      const showGrowth = clamp((progress - 2.7) * 4), right = x + size * 1.05;
      place('index', right, growthY(Math.pow(1 + INDEX_RATE, YEARS) - 1) - (narrow ? 64 : 92), showGrowth, -100);
      place('fund', right, growthY(Math.pow(1 + FUND_RATE, YEARS) - 1) + size * (narrow ? 0.5 : 0.4), showGrowth, -100);
    },
    logo: { size: 0.72, y: 0.36 },
  };
}
