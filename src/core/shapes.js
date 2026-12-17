export const SHAPES = ['ring', 'roundedRect', 'wideRect', 'pill'];
export const MIN_PICKUP_GAP = 3;

export function minSlotsFor(customerCount) {
  return MIN_PICKUP_GAP * customerCount;
}

// width, height and corner radius of the rounded rectangle, centred in the unit square
const GEOMETRY = {
  ring: { w: 1, h: 1, r: 0.5 },
  roundedRect: { w: 1, h: 0.78, r: 0.18 },
  wideRect: { w: 1, h: 0.5, r: 0.1 },
  pill: { w: 1, h: 0.45, r: 0.225 },
};

export function boxHeight(shape) {
  const g = GEOMETRY[shape];
  if (!g) throw new Error('Unknown shape: ' + shape);
  return g.h;
}

// Maps a path point to a viewBox 0 0 1000 (1000 * boxHeight) that hugs the shape.
export function toBox(shape, p) {
  const h = boxHeight(shape);
  return { x: p.x * 1000, y: (p.y - (1 - h) / 2) * 1000, angle: p.angle };
}

const cache = new Map();

function buildPath(shape) {
  const g = GEOMETRY[shape];
  if (!g) throw new Error('Unknown shape: ' + shape);
  const left = 0.5 - g.w / 2, right = 0.5 + g.w / 2, top = 0.5 - g.h / 2, bottom = 0.5 + g.h / 2, r = g.r;
  const pts = [];
  const push = (x, y) => {
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(x - last[0], y - last[1]) > 1e-9) pts.push([x, y]);
  };
  const edge = (x0, y0, x1, y1) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.004));
    for (let i = 0; i <= n; i++) push(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
  };
  const arc = (cx, cy, a0, a1) => {
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
      push(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
  };
  edge(0.5, bottom, left + r, bottom);
  arc(left + r, bottom - r, 90, 180);
  edge(left, bottom - r, left, top + r);
  arc(left + r, top + r, 180, 270);
  edge(left + r, top, right - r, top);
  arc(right - r, top + r, 270, 360);
  edge(right, top + r, right, bottom - r);
  arc(right - r, bottom - r, 0, 90);
  edge(right - r, bottom, 0.5, bottom);
  push(pts[0][0], pts[0][1]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, length: cum[cum.length - 1] };
}

function pathOf(shape) {
  let p = cache.get(shape);
  if (!p) { p = buildPath(shape); cache.set(shape, p); }
  return p;
}

export function pathPoint(shape, t) {
  const { pts, cum, length } = pathOf(shape);
  const u = (((t % 1) + 1) % 1) * length;
  let lo = 0, hi = cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= u) lo = mid; else hi = mid;
  }
  const seg = cum[hi] - cum[lo] || 1;
  const f = (u - cum[lo]) / seg;
  const [x0, y0] = pts[lo], [x1, y1] = pts[hi];
  return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, angle: Math.atan2(y1 - y0, x1 - x0) };
}

export function slotPositions(shape, slotCount) {
  return Array.from({ length: slotCount }, (_, i) => pathPoint(shape, i / slotCount));
}
