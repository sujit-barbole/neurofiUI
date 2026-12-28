/**
 * The home pages' moving picture: a few thousand points of light, each a little of your
 * money. As the page scrolls, the same points rearrange from one picture to the next, and
 * at the end they form the logo. What the pictures are is up to each page's story:
 * see fundsStory.ts and lifeStory.ts.
 */

const PHONE_WIDTH = 860;

const N_PATH =
  'M194 445C194 374 222 337 268 337C298 337 328 356 358 387L587 667V446A49.5 49.5 0 0 1 686 446V683C686 755 658 792 611 792C582 792 552 773 521 741L292 461V761A49 49 0 0 1 194 761Z';
const SPARK_PATH = 'M702 210L726 317L833 341L726 365L702 472L678 365L571 341L678 317Z';

/** Fixed random numbers from 0 to 1 that keep each point's path its own. */
export type Point = { d: number; u: number; v: number; w: number };
/** Where a point is, from the middle of the screen. Gold when `gold` is over 0.5. */
export type Spot = { x: number; y: number; z: number; gold: number; alpha: number };
export type Frame = {
  width: number; height: number; narrow: boolean;
  /** Centre and size of the picture that sits beside the words, or under them on a phone. */
  x: number; y: number; size: number;
};
export type Place = (label: string, x: number, y: number, opacity: number, anchorX?: number, anchorY?: number) => void;
export type Story<P extends Point> = {
  points: P[];
  resize: (frame: Frame) => void;
  /** One per step of the page. Each writes where point `p` sits at time `t`. */
  pictures: ((p: P, t: number, out: Spot) => void)[];
  /** How deep each picture is, so far points can fade, and how bright it is. */
  look: () => { depth: number; light: number }[];
  /** Puts the words that belong to the pictures on screen. */
  labels: (progress: number, place: Place) => void;
  /** Logo size and centre, as shares of the last section's height. */
  logo: { size: number; y: number };
};

type LogoPoint = { x: number; y: number; z: number; gold: boolean; angle: number; reach: number; d: number };

export const TAU = Math.PI * 2;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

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
      gold, angle: random() * TAU, reach: 0.5 + random() * 1.1, d: random(),
    };
  });
}

/**
 * Runs the moving picture inside `root` (the page), and returns a function that stops it.
 * With reduced motion it draws still pictures, only when the page scrolls or resizes.
 */
export function startMoneyField<P extends Point>(
  root: HTMLElement,
  makeStory: (onPhone: boolean, random: () => number) => Story<P>,
): () => void {
  const find = <T extends Element>(selector: string) => root.querySelector<T>(selector)!;
  const words = find<HTMLElement>('.story');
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
  const story = makeStory(onPhone, random);
  const logoPoints = makeLogoPoints(onPhone ? 1300 : 2400, random);
  const cool = glow('166,168,246');
  const gold = glow('240,208,136');

  let W = 0, H = 0, density = 1, logoW = 0, logoH = 0;
  let frame: Frame = { width: 0, height: 0, narrow: false, x: 0, y: 0, size: 0 };
  let progress = 0, formed = 0;
  let mouseX = 0, mouseY = 0, tiltX = 0, tiltY = 0;

  function resize() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    const narrow = W < PHONE_WIDTH;
    density = Math.min(devicePixelRatio || 1, narrow ? 2 : 1.75);
    field.width = W * density;
    field.height = H * density;
    logoW = end.clientWidth;
    logoH = end.clientHeight;
    logo.width = logoW * density;
    logo.height = logoH * density;

    frame = {
      width: W, height: H, narrow,
      x: narrow ? 0 : W * 0.2,
      y: narrow ? H * 0.17 : 0,
      size: narrow ? Math.min(W * 0.42, H * 0.25) : Math.min(W * 0.235, H * 0.38),
    };
    story.resize(frame);
  }

  const a: Spot = { x: 0, y: 0, z: 0, gold: 0, alpha: 1 };
  const b: Spot = { x: 0, y: 0, z: 0, gold: 0, alpha: 1 };

  const place: Place = (tag, x, y, opacity, anchorX = -50, anchorY = 0) => {
    const el = tags.get(tag);
    if (!el) return;
    el.style.opacity = String(opacity);
    el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
    el.style.transform = `translate(${W / 2 + x}px, ${H / 2 + y}px) translate(${anchorX}%, ${anchorY}%)`;
  };

  function drawField(t: number) {
    const box = words.getBoundingClientRect();
    if (box.bottom < 0 || box.top > H) return;
    const { pictures } = story;
    const look = story.look();
    const from = Math.min(pictures.length - 2, Math.floor(progress));
    const between = clamp(progress - from);
    const depth = mix(look[from].depth, look[from + 1].depth, between);
    const light = mix(look[from].light, look[from + 1].light, between);
    const lens = 1100, turnY = tiltX * 0.1, turnX = tiltY * 0.06, scale = frame.narrow ? 0.85 : 1;

    ctx!.setTransform(density, 0, 0, density, 0, 0);
    ctx!.clearRect(0, 0, W, H);
    ctx!.globalCompositeOperation = 'lighter';
    for (const p of story.points) {
      const e = ease(clamp(between * 1.45 - p.d * 0.45));
      let { x, y, z, gold: g, alpha } = a;
      if (e <= 0 || e >= 1) {
        pictures[e <= 0 ? from : from + 1](p, t, a);
        ({ x, y, z, gold: g, alpha } = a);
      } else {
        pictures[from](p, t, a);
        pictures[from + 1](p, t, b);
        const swirl = Math.sin(e * Math.PI) * frame.size * 0.32;
        x = mix(a.x, b.x, e) + swirl * (p.u - 0.5);
        y = mix(a.y, b.y, e) + swirl * (p.v - 0.5);
        z = mix(a.z, b.z, e) + swirl * (p.w - 0.5) * 2;
        g = mix(a.gold, b.gold, e);
        alpha = mix(a.alpha, b.alpha, e);
      }
      x += z * turnY;
      y += z * turnX;
      const zoom = lens / (lens + z), sx = W / 2 + x * zoom, sy = H / 2 + y * zoom;
      if (sx < -9 || sx > W + 9 || sy < -9 || sy > H + 9) continue;
      const near = clamp(0.55 - z / depth, 0.1, 1);
      const isGold = g > 0.5;
      const r = (isGold ? 8.4 : 6.6) * scale * zoom * (0.7 + 0.6 * near);
      ctx!.globalAlpha = clamp(near * (isGold ? 1.25 : 0.85)) * light * alpha;
      ctx!.drawImage(isGold ? gold : cool, sx - r, sy - r, r * 2, r * 2);
    }
    ctx!.globalAlpha = 1;

    story.labels(progress, place);
  }

  function drawLogo(t: number) {
    const box = end.getBoundingClientRect();
    if (box.top > innerHeight || box.bottom < 0) return;
    formed = still ? 1 : mix(formed, clamp((innerHeight - box.top) / (innerHeight * 0.85)), 0.09);
    logoCtx!.setTransform(density, 0, 0, density, 0, 0);
    logoCtx!.clearRect(0, 0, logoW, logoH);
    logoCtx!.globalCompositeOperation = 'lighter';
    const size = Math.min(logoW * 0.92, logoH * story.logo.size), cx = logoW / 2, cy = logoH * story.logo.y;
    const yaw = still ? 0 : Math.sin(t * 0.45) * 0.32 + tiltX * 0.3, c = Math.cos(yaw), s = Math.sin(yaw);
    for (const p of logoPoints) {
      const e = ease(clamp(formed * 1.5 - p.d * 0.5));
      const reach = p.reach * logoW * 0.5, angle = p.angle + t * 0.08;
      const x = mix(Math.cos(angle) * reach, (p.x * c + p.z * s) * size, e);
      const y = mix(Math.sin(angle) * reach * 0.5, p.y * size, e);
      const z = mix(0, p.z * c - p.x * s, e);
      const r = (p.gold ? 7.6 : 6) * (frame.narrow ? 0.8 : 1) * (1 - z * 0.5);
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
