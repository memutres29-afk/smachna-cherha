// Looks for the conveyor belt. Patterns are dashed strokes along the belt path, so they travel with the belt and cost
// almost nothing; effects are a handful of small SVG shapes animated by CSS.
// layer: w = stroke width (the track is 168), on/off = dash lengths, c = colour, ph = phase shift, cap = linecap
const L = (w, on, off, c, ph = 0, cap = 'butt') => ({ w, on, off, c, ph, cap });
const dots = (w, gap, c, ph = 0) => L(w, 0.1, gap, c, ph, 'round');
const bands = (colors, seg, w = 168) => colors.map((c, i) => L(w, seg, seg * (colors.length - 1), c, seg * i));

export const LOOKS = {
  gold: { track: '#8a6512', layers: [L(168, 26, 74, '#f0c14b'), L(168, 8, 92, '#fff3b0', 30), dots(26, 100, '#fff8d8', 60)], fx: { shape: 'coin', color: '#ffd54f', count: 9 } },
  berry: { track: '#7a2350', layers: [dots(62, 96, '#e86aa0'), dots(30, 96, '#ffc1da', 48)], fx: { shape: 'heart', color: '#ff7eb0', count: 7 } },
  night: { track: '#141b3d', layers: [dots(14, 58, '#9fb4ff'), dots(24, 143, '#fff2a8', 70), L(168, 3, 97, '#34457a')], fx: { shape: 'moon', color: '#fff2a8', count: 8 } },
  friends: { track: '#127060', layers: [L(168, 45, 45, '#1f9e89'), L(84, 45, 45, '#8fe3d0', 45), dots(22, 90, '#fff8ea', 22)], fx: { shape: 'clover', color: '#b6ff8a', count: 8 } },
  threads: { track: '#000000', layers: [dots(150, 190, '#1c1c1c'), dots(10, 64, '#ffffff'), dots(7, 96, '#8a8a8a', 33)], fx: { shape: 'threads', color: '#ffffff', count: 9, scale: 3, spread: .2 }, glow: '#ffffff' },
  champion: { track: '#3a1d5c', layers: [L(168, 40, 80, '#e0a100'), L(168, 10, 110, '#fff0a8', 52), L(120, 40, 80, '#7b3fb5', 60), dots(22, 120, '#fff8ea', 20)], fx: { shape: 'cup', color: '#ffd54f', count: 9 }, glow: '#ffc531' },
  cosmos: { track: '#0d0a2a', layers: [dots(120, 150, 'rgba(123,63,181,.55)'), dots(70, 150, 'rgba(64,190,255,.5)', 75), dots(12, 46, '#ffffff'), dots(22, 138, '#fff2a8', 23)], fx: { shape: 'planet', color: '#ffb347', count: 8 }, glow: '#8f6bff' },
  weekly: { track: '#8a241c', layers: [L(168, 30, 62, '#b5332a'), L(168, 6, 86, '#ffc531', 38), dots(30, 92, '#fff4dc', 62)], fx: { shape: 'ticket', color: '#fff4dc', count: 8 } },
  checker: { track: '#f4ead3', layers: [L(168, 56, 56, '#3a2414'), L(84, 56, 56, '#f4ead3'), L(84, 56, 56, '#3a2414', 56)], fx: { shape: 'crown', color: '#ffc531', count: 6 } },
  candy: { track: '#fff4ee', layers: [L(168, 42, 42, '#e8574a'), L(168, 8, 76, '#ffb0a6', 58)], fx: { shape: 'candy', color: '#ff5fa2', count: 7 } },
  ocean: { track: '#155e8a', layers: [L(120, 46, 40, '#1f86b8', 0, 'round'), L(46, 22, 64, '#7fd3ee', 26, 'round'), dots(16, 86, '#e2f8ff', 60)], fx: { shape: 'bubble', color: '#c8f1ff', count: 8 } },
  sakura: { track: '#8c5a6b', layers: [dots(48, 112, '#ffc4d6'), dots(20, 112, '#fff0f4'), dots(20, 56, '#f78fb3', 30)], fx: { shape: 'petal', color: '#ffc4d6', count: 9 } },
  ice: { track: '#7fb8d8', layers: [L(168, 34, 66, '#b9e2f5'), L(96, 6, 94, '#ffffff', 50), dots(18, 100, '#ffffff', 20)], fx: { shape: 'snow', color: '#ffffff', count: 9 } },
  lava: { track: '#2a1210', layers: [L(96, 30, 66, '#c0391b', 0, 'round'), L(44, 16, 80, '#ff8a1e', 7, 'round'), dots(20, 96, '#ffd54f', 14)], fx: { shape: 'flame', color: '#ffe45c', count: 10 } },
  rainbow: { track: '#ffffff', layers: bands(['#ef5350', '#ff9f43', '#ffd93d', '#6bcf6b', '#4aa8ff', '#a66bd6'], 44), fx: { shape: 'spark', color: '#ffffff', count: 10 } },
  disco: { track: '#24143a', layers: [dots(46, 132, '#ff4fa3'), dots(46, 132, '#4fe3ff', 44), dots(46, 132, '#ffe45c', 88)], fx: { shape: 'note', color: '#ffe45c', count: 7 }, glow: '#ff4fa3' },
};

const SHAPES = {
  // the Threads mark, drawn on a 24×24 box
  threads: 'M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z',
  cup: 'M-13-18h26v10a13 13 0 0 1-26 0zM-13-15h-8c0 12 6 13 10 13M13-15h8c0 12-6 13-10 13M-4 4h8v9h8v6h-24v-6h8z',
  planet: 'M0-12a12 12 0 1 0 .1 0zM-24 6C-20 16 24 0 24-6C22-10 14-9 11-8C20-6 18-1 2 5C-14 11-22 10-18 3z',
  ticket: 'M-22-13h44v8a5 5 0 0 0 0 10v8h-44v-8a5 5 0 0 0 0-10z',
  coin: 'M0-18a18 18 0 1 0 .1 0zM-3-9h6v18h-6z',
  crown: 'M-20 14l-3-28 13 12 10-18 10 18 13-12-3 28z',
  candy: 'M0-12a12 12 0 1 0 .1 0zM-12 0l-14-11v22zM12 0l14-11v22z',
  moon: 'M6-20a20 20 0 1 0 14 30a16 16 0 1 1-14-30z',
  clover: 'M0 0C-22-4-20-26-6-22Q0-20 0-10Q0-20 6-22C20-26 22-4 0 0C22 4 20 26 6 22Q2 20 1 10L4 28h-8l3-18Q-2 20-6 22C-20 26-22 4 0 0z',
  spark: 'M0-22L6-6 22 0 6 6 0 22-6 6-22 0-6-6z',
  heart: 'M0 18C-30-2-22-24-9-20Q0-17 0-9Q0-17 9-20C22-24 30-2 0 18z',
  petal: 'M0-20C16-14 16 10 0 20C-16 10-16-14 0-20z',
  snow: 'M-3-22h6v15l11-11 4 4-11 11h15v6H7l11 11-4 4L3 7v15h-6V7l-11 11-4-4L-7 3h-15v-6h15l-11-11 4-4 11 11z',
  flame: 'M0-26C4-10 18-8 14 8C11 20-11 20-14 8C-16-2-8-6-6-14C-2-8-2-6 0-4C3-12 0-18 0-26z',
  bubble: 'M0-18a18 18 0 1 0 .1 0zM-6-10a5 5 0 1 1-.1 0z',
  note: 'M2-22h6c2 10 12 10 12 20-4-6-8-7-12-8v22c0 12-22 14-22 2 0-10 12-12 16-8z',
};

// dashed layers for a path of the given length; each period is adjusted so the pattern closes without a seam
export function patternPaths(look, d, length) {
  return look.layers.map(l => {
    const period = length / Math.max(1, Math.round(length / (l.on + l.off)));
    const off = Math.max(0.1, period - l.on);
    return `<path class="belt-pat" d="${d}" style="stroke:${l.c};stroke-width:${l.w};stroke-linecap:${l.cap};stroke-dashoffset:${l.ph}px;--ph:${l.ph}px" stroke-dasharray="${l.on} ${off.toFixed(2)}" data-period="${period.toFixed(3)}" data-ph="${l.ph}"/>`;
  }).join('');
}

export function fxNodes(look, pointAt) {
  const fx = look.fx;
  if (!fx) return '';
  return Array.from({ length: fx.count }, (_, i) => {
    const p = pointAt((i + 0.37) / fx.count), jitter = ((i * 53) % 90) - 45;
    return `<g transform="translate(${(p.x + jitter * (fx.spread ?? 1)).toFixed(1)} ${(p.y + (((i * 31) % 70) - 35) * (fx.spread ?? 1)).toFixed(1)}) scale(${fx.scale ?? 1.6})">${fx.shape === 'threads' ? '<g transform="translate(-12 -12)">' : '<g>'}<path class="bfx bfx-${fx.shape}" d="${SHAPES[fx.shape]}" style="fill:${fx.color};animation-delay:-${((i * 0.47) % 2.4).toFixed(2)}s"/></g></g>`;
  }).join('');
}

// small straight piece of belt for the shop
export function beltPreview(id) {
  const look = LOOKS[id];
  const d = 'M-40 100H660';
  if (!look) return `<svg class="bprev" viewBox="0 0 620 200" aria-hidden="true"><path d="${d}" stroke="#8d6a4e" stroke-width="200"/><path d="${d}" stroke="#5a463a" stroke-width="168"/><path d="${d}" stroke="#2b1f18" stroke-width="168" stroke-dasharray="8 92" opacity=".6"/></svg>`;
  return `<svg class="bprev" viewBox="0 0 620 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="${d}" stroke="${look.layers[0].c}" stroke-width="200"/><path d="${d}" stroke="${look.track}" stroke-width="168"/>${patternPaths(look, d, 700)}${fxNodes(look.fx && look.fx.scale ? { ...look, fx: { ...look.fx, count: 4 } } : look, t => ({ x: t * 620, y: 100 }))}</svg>`;
}
