/**
 * The mutual funds page's moving picture: a few thousand points of light, each a little of
 * your money. As the page scrolls, the same points become four funds, one shared company,
 * 142 companies, then a fund against an index fund. At the end they form the logo.
 */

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
const PHONE_WIDTH = 860;

const N_PATH =
  'M194 445C194 374 222 337 268 337C298 337 328 356 358 387L587 667V446A49.5 49.5 0 0 1 686 446V683C686 755 658 792 611 792C582 792 552 773 521 741L292 461V761A49 49 0 0 1 194 761Z';
const SPARK_PATH = 'M702 210L726 317L833 341L726 365L702 472L678 365L571 341L678 317Z';

type Point = {
  fund: number; x: number; y: number; z: number; gold: boolean;
  // Fixed random numbers that keep each point's path its own.
  d: number; u: number; v: number; w: number;
  company: number; isFund: boolean;
};
type Spot = { x: number; y: number; z: number; g: number };
type LogoPoint = { x: number; y: number; z: number; gold: boolean; angle: number; reach: number; d: number };

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function seededRandom() {
  let seed = 7;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function glow(rgb: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const fill = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  fill.addColorStop(0, `rgba(${rgb},1)`);
  fill.addColorStop(0.22, `rgba(${rgb},.85)`);
  fill.addColorStop(0.5, `rgba(${rgb},.18)`);
  fill.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 32, 32);
  return canvas;
}

function makePoints(total: number, random: () => number): Point[] {
  const points: Point[] = [];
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

function makeLogoPoints(total: number, random: () => number): LogoPoint[] {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.scale(size / 1024, size / 1024);
  ctx.fillStyle = '#fff';
  ctx.fill(new Path2D(N_PATH));
  ctx.fillStyle = '#f00';
  ctx.fill(new Path2D(SPARK_PATH));
  const { data } = ctx.getImageData(0, 0, size, size);
  const letter: [number, number][] = [];
  const spark: [number, number][] = [];
  for (let i = 0; i < size * size; i++) {
    if (data[i * 4 + 3] > 128) (data[i * 4 + 1] > 128 ? letter : spark).push([i % size, Math.floor(i / size)]);
  }
  // Some privacy browsers hide canvas pixels; then there is simply no logo picture.
  if (!letter.length || !spark.length) return [];
  return Array.from({ length: total }, (_, i) => {
    const gold = i % 6 === 0;
    const from = gold ? spark : letter;
    const [px, py] = from[Math.floor(random() * from.length)];
    return {
      x: (px + random()) / size - 0.5, y: (py + random()) / size - 0.5, z: (random() - 0.5) * 0.14,
      gold, angle: random() * 6.283, reach: 0.5 + random() * 1.1, d: random(),
    };
  });
}

/**
 * Runs the moving picture inside `root` (the page), and returns a function that stops it.
 * With reduced motion it draws still pictures, only when the page scrolls or resizes.
 */
export function startMoneyField(root: HTMLElement): () => void {
  const find = <T extends Element>(selector: string) => root.querySelector<T>(selector)!;
  const story = find<HTMLElement>('.story');
  const stage = find<HTMLElement>('.stage');
  const field = find<HTMLCanvasElement>('.stage canvas');
  const end = find<HTMLElement>('.end');
  const logo = find<HTMLCanvasElement>('.end canvas');
  const header = find<HTMLElement>('.top');
  const phone = find<HTMLElement>('.phone');
  const steps = [...root.querySelectorAll<HTMLElement>('.step')];
  const lightParts = [...root.querySelectorAll<HTMLElement>('[data-light]')];
  const tags = new Map([...root.querySelectorAll<HTMLElement>('[data-tag]')].map((el) => [el.dataset.tag!, el]));
  const ctx = field.getContext('2d');
  const logoCtx = logo.getContext('2d');
  if (!ctx || !logoCtx) return () => {};

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onPhone = innerWidth < PHONE_WIDTH;
  const random = seededRandom();
  const points = makePoints(onPhone ? 1900 : 3400, random);
  const repeated = new Set<number>();
  while (repeated.size < REPEATED) repeated.add(Math.floor(random() * COMPANIES));
  const logoPoints = makeLogoPoints(onPhone ? 1300 : 2400, random);
  const cool = glow('166,168,246');
  const gold = glow('240,208,136');

  let W = 0, H = 0, density = 1, logoW = 0, logoH = 0;
  let narrow = false, S = 0, originX = 0, originY = 0;
  let radii: number[] = [], centres: [number, number][] = [];
  let progress = 0, formed = 0;
  let mouseX = 0, mouseY = 0, tiltX = 0, tiltY = 0;

  function resize() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    narrow = W < PHONE_WIDTH;
    density = Math.min(devicePixelRatio || 1, narrow ? 2 : 1.75);
    field.width = W * density;
    field.height = H * density;
    logoW = end.clientWidth;
    logoH = end.clientHeight;
    logo.width = logoW * density;
    logo.height = logoH * density;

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
    originX = narrow ? 0 : W * 0.2;
    originY = narrow ? H * 0.17 : 0;
    S = narrow ? Math.min(W * 0.42, H * 0.25) : Math.min(W * 0.235, H * 0.38);
  }

  const growthY = (gain: number) => originY + S * 0.62 - gain * S * 1.62;

  /** Four arrangements of the same points: each writes where point `p` sits at time `t`. */
  const pictures: ((p: Point, t: number, out: Spot) => void)[] = [
    // Four funds, slowly turning.
    (p, t, out) => {
      const a = t * (0.16 + 0.03 * p.fund) + p.fund;
      const c = Math.cos(a), s = Math.sin(a);
      const r = radii[p.fund] * (1 + 0.015 * Math.sin(t + p.d * 6));
      out.x = centres[p.fund][0] + (p.x * c + p.z * s) * r;
      out.y = centres[p.fund][1] + p.y * r;
      out.z = (p.z * c - p.x * s) * r;
      out.g = p.gold ? 1 : 0;
    },
    // The shared company gathers in the middle; everything else circles it.
    (p, t, out) => {
      if (p.gold) {
        const c = Math.cos(t * 0.5), s = Math.sin(t * 0.5), r = S * 0.27;
        out.x = originX + (p.x * c + p.z * s) * r;
        out.y = originY + p.y * r;
        out.z = (p.z * c - p.x * s) * r;
        out.g = 1;
        return;
      }
      const r = S * (0.5 + 0.5 * Math.pow(p.u, 0.8));
      const a = p.w * 6.283 + (t * 0.12) / (0.5 + p.u);
      const x = Math.cos(a) * r, z = Math.sin(a) * r, lift = (p.d - 0.5) * S * 0.07;
      out.x = originX + x * 0.96 + lift * 0.3;
      out.y = originY + z * 0.34 + lift - x * 0.2;
      out.z = z * 0.9;
      out.g = 0;
    },
    // 142 companies.
    (p, t, out) => {
      const columns = narrow ? 12 : 14;
      const rows = Math.ceil(COMPANIES / columns);
      const cell = (S * 2.1) / columns;
      const column = p.company % columns, row = Math.floor(p.company / columns);
      const r = Math.sqrt(p.d) * cell * 0.27, a = p.w * 6.283;
      out.x = originX + (column - (columns - 1) / 2) * cell + Math.cos(a) * r;
      out.y = originY + (row - (rows - 1) / 2) * cell + Math.sin(a) * r;
      out.z = Math.sin(t * 0.9 + column * 0.45 + row * 0.35) * cell * 0.55;
      out.g = repeated.has(p.company) ? 1 : 0;
    },
    // A fund and an index fund, growing over five years.
    (p, t, out) => {
      const u = (p.w + t * 0.035) % 1;
      const gain = Math.pow(1 + (p.isFund ? FUND_RATE : INDEX_RATE), u * YEARS) - 1;
      out.x = originX + (u - 0.5) * S * 2.1;
      out.y = growthY(gain) + (p.d - 0.5) * S * 0.07 * (p.v < 0.6 ? 1 : 3.4);
      out.z = (p.u - 0.5) * S * 0.5;
      out.g = p.isFund ? 1 : 0;
    },
  ];

  const a: Spot = { x: 0, y: 0, z: 0, g: 0 };
  const b: Spot = { x: 0, y: 0, z: 0, g: 0 };

  function place(tag: string, x: number, y: number, opacity: number, anchor = -50) {
    const el = tags.get(tag);
    if (!el) return;
    el.style.opacity = String(opacity);
    el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
    el.style.transform = `translate(${W / 2 + x}px, ${H / 2 + y}px) translate(${anchor}%, 0)`;
  }

  function drawField(t: number) {
    const box = story.getBoundingClientRect();
    if (box.bottom < 0 || box.top > H) return;
    const from = Math.min(pictures.length - 2, Math.floor(progress));
    const between = clamp(progress - from);
    const near0 = from === 0 ? radii[0] * 2.1 : S * 2.4;
    const depth = mix(near0, S * 2.4, between);
    const dim = mix(1, from === 2 ? 0.5 : 1, between) * (narrow && progress > 0.1 ? 0.75 : 1);
    const lens = 1100, turnY = tiltX * 0.1, turnX = tiltY * 0.06, scale = narrow ? 0.85 : 1;

    ctx!.setTransform(density, 0, 0, density, 0, 0);
    ctx!.clearRect(0, 0, W, H);
    ctx!.globalCompositeOperation = 'lighter';
    for (const p of points) {
      const e = ease(clamp(between * 1.45 - p.d * 0.45));
      let { x, y, z, g } = a;
      if (e <= 0 || e >= 1) {
        pictures[e <= 0 ? from : from + 1](p, t, a);
        ({ x, y, z, g } = a);
      } else {
        pictures[from](p, t, a);
        pictures[from + 1](p, t, b);
        const swirl = Math.sin(e * Math.PI) * S * 0.32;
        x = mix(a.x, b.x, e) + swirl * (p.u - 0.5);
        y = mix(a.y, b.y, e) + swirl * (p.v - 0.5);
        z = mix(a.z, b.z, e) + swirl * (p.w - 0.5) * 2;
        g = mix(a.g, b.g, e);
      }
      x += z * turnY;
      y += z * turnX;
      const zoom = lens / (lens + z), sx = W / 2 + x * zoom, sy = H / 2 + y * zoom;
      if (sx < -9 || sx > W + 9 || sy < -9 || sy > H + 9) continue;
      const near = clamp(0.55 - z / depth, 0.1, 1);
      const isGold = g > 0.5;
      const r = (isGold ? 8.4 : 6.6) * scale * zoom * (0.7 + 0.6 * near);
      ctx!.globalAlpha = clamp(near * (isGold ? 1.25 : 0.85)) * dim;
      ctx!.drawImage(isGold ? gold : cool, sx - r, sy - r, r * 2, r * 2);
    }
    ctx!.globalAlpha = 1;

    const showFunds = clamp(1 - progress * 5);
    centres.forEach(([x, y], i) => place(`fund-${i}`, x, y + radii[i] + (narrow ? 8 : 20), showFunds));
    place('shared', originX, originY + S * (narrow ? 0.62 : 0.66), clamp(1 - Math.abs(progress - 1) * 4));
    const showGrowth = clamp((progress - 2.7) * 4), right = originX + S * 1.05;
    place('index', right, growthY(Math.pow(1 + INDEX_RATE, YEARS) - 1) - (narrow ? 64 : 92), showGrowth, -100);
    place('fund', right, growthY(Math.pow(1 + FUND_RATE, YEARS) - 1) + S * (narrow ? 0.5 : 0.4), showGrowth, -100);
  }

  function drawLogo(t: number) {
    const box = end.getBoundingClientRect();
    if (box.top > innerHeight || box.bottom < 0) return;
    formed = still ? 1 : mix(formed, clamp((innerHeight - box.top) / (innerHeight * 0.85)), 0.09);
    logoCtx!.setTransform(density, 0, 0, density, 0, 0);
    logoCtx!.clearRect(0, 0, logoW, logoH);
    logoCtx!.globalCompositeOperation = 'lighter';
    const size = Math.min(logoW * 0.92, logoH * 0.72), cx = logoW / 2, cy = logoH * 0.36;
    const yaw = still ? 0 : Math.sin(t * 0.45) * 0.32 + tiltX * 0.3, c = Math.cos(yaw), s = Math.sin(yaw);
    for (const p of logoPoints) {
      const e = ease(clamp(formed * 1.5 - p.d * 0.5));
      const reach = p.reach * logoW * 0.5, angle = p.angle + t * 0.08;
      const x = mix(Math.cos(angle) * reach, (p.x * c + p.z * s) * size, e);
      const y = mix(Math.sin(angle) * reach * 0.5, p.y * size, e);
      const z = mix(0, p.z * c - p.x * s, e);
      const r = (p.gold ? 7.6 : 6) * (narrow ? 0.8 : 1) * (1 - z * 0.5);
      logoCtx!.globalAlpha = mix(0.35, clamp(0.8 - z * 1.2, 0.25, 1), e);
      logoCtx!.drawImage(p.gold ? gold : cool, cx + x - r, cy + y - r, r * 2, r * 2);
    }
  }

  /** Each picture holds still while its words are read, then turns into the next. */
  function goal() {
    let value = 0;
    for (let i = 1; i < steps.length; i++) {
      value += clamp((H * 0.95 - steps[i].getBoundingClientRect().top) / (H * 0.9));
    }
    return value;
  }

  function draw(now: number) {
    const t = still ? 2 : now / 1000;
    const next = goal();
    progress = still ? Math.round(next) : Math.abs(next - progress) > 1.5 ? next : mix(progress, next, 0.14);
    tiltX = mix(tiltX, mouseX, 0.05);
    tiltY = mix(tiltY, mouseY, 0.05);
    drawField(t);
    drawLogo(t);
    header.classList.toggle('on-light', lightParts.some((part) => {
      const box = part.getBoundingClientRect();
      return box.top < 40 && box.bottom > 40;
    }));
    if (!still) {
      const box = phone.getBoundingClientRect();
      const offset = clamp((box.top + box.height / 2 - innerHeight / 2) / innerHeight, -1, 1);
      phone.style.setProperty('--rx', `${(5 + offset * 22 - tiltY * 5).toFixed(2)}deg`);
      phone.style.setProperty('--ry', `${(-15 + offset * 14 + tiltX * 9).toFixed(2)}deg`);
    }
  }

  let request = 0;
  const loop = (now: number) => {
    draw(now);
    request = requestAnimationFrame(loop);
  };
  const redraw = () => draw(performance.now());
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    mouseX = (e.clientX / innerWidth) * 2 - 1;
    mouseY = (e.clientY / innerHeight) * 2 - 1;
  };
  const observer = new ResizeObserver(() => {
    resize();
    redraw();
  });

  resize();
  progress = goal();
  redraw();
  observer.observe(stage);
  observer.observe(end);
  if (still) {
    addEventListener('scroll', redraw, { passive: true });
  } else {
    addEventListener('pointermove', onPointer, { passive: true });
    request = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(request);
    observer.disconnect();
    removeEventListener('scroll', redraw);
    removeEventListener('pointermove', onPointer);
  };
}
