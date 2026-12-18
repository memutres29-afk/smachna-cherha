import { SYMBOLS as SET_A } from './foods/set-a.js?v=a057dbf329';
import { SYMBOLS as SET_B } from './foods/set-b.js?v=a057dbf329';
import { SYMBOLS as SET_A2 } from './foods/set-a2.js?v=a057dbf329';
import { SYMBOLS as SET_B2 } from './foods/set-b2.js?v=a057dbf329';
// Hand-built SVG food set (viewBox 0 0 100 100). Every dish: soft ground shadow, dark outline, highlight.
const O = '#4a2a18';
const sh = '<ellipse cx="50" cy="88" rx="30" ry="7" fill="rgba(60,30,10,.28)"/>';
const hl = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".4"/>`;
const st = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;

const A = {
  // maki / round roll: wrapper ring, rice, filling
  roll: (a, b, c) => `${sh}<circle cx="50" cy="52" r="34" fill="${a}" ${st}/><circle cx="50" cy="52" r="26" fill="#fff8ea" stroke="#e6d9bd" stroke-width="2"/><circle cx="50" cy="52" r="12" fill="${b}" ${st}/><circle cx="46" cy="49" r="4" fill="${c}"/>${hl(38, 36, 9, 5)}`,
  // nigiri: rice block + topping draped over
  nigiri: (a, b) => `${sh}<rect x="14" y="48" width="72" height="32" rx="16" fill="#fff8ea" ${st}/><path d="M10 52 Q50 8 90 52 Q50 62 10 52Z" fill="${a}" ${st}/><path d="M26 44 Q50 24 74 44" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/>${hl(36, 40, 10, 3)}`,
  ball: (a, b, c) => `${sh}<circle cx="50" cy="54" r="32" fill="${a}" ${st}/><path d="M50 22 Q46 10 36 12 Q44 20 50 22Z M50 22 Q58 8 68 12 Q58 20 50 22Z" fill="${c}" ${st}/><circle cx="36" cy="46" r="3" fill="${b}"/><circle cx="62" cy="62" r="3" fill="${b}"/>${hl(37, 40, 8, 12)}`,
  bowl: (a, b, c) => `${sh}<path d="M12 46 H88 Q86 80 50 82 Q14 80 12 46Z" fill="${a}" ${st}/><ellipse cx="50" cy="46" rx="38" ry="12" fill="${b}" ${st}/><path d="M28 44 Q36 32 44 44 Q54 30 62 44 Q70 34 74 44" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="43" r="5" fill="${c}" ${st}/>`,
  slice: (a, b, c) => `${sh}<path d="M50 84 L12 26 Q50 8 88 26Z" fill="${a}" ${st}/><path d="M12 26 Q50 8 88 26 L84 34 Q50 18 16 34Z" fill="${b}" ${st}/><circle cx="42" cy="44" r="6" fill="${c}" ${st}/><circle cx="60" cy="38" r="5" fill="${c}" ${st}/><circle cx="52" cy="58" r="5" fill="${c}" ${st}/>`,
  stack: (a, b, c) => `${sh}<rect x="14" y="26" width="72" height="14" rx="7" fill="${a}" ${st}/><rect x="10" y="40" width="80" height="10" rx="5" fill="${c}" ${st}/><rect x="14" y="50" width="72" height="12" rx="6" fill="${b}" ${st}/><rect x="14" y="62" width="72" height="14" rx="7" fill="${a}" ${st}/>${hl(30, 31, 12, 2.5)}`,
  egg: (a, b) => `${sh}<path d="M50 14 Q82 40 78 66 Q74 86 50 86 Q26 86 22 66 Q18 40 50 14Z" fill="${a}" ${st}/><path d="M30 60 Q50 74 70 60" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/>${hl(40, 38, 6, 12)}`,
  skewer: (a, b, c) => `${sh}<line x1="14" y1="84" x2="86" y2="16" stroke="#c89358" stroke-width="5" stroke-linecap="round"/><circle cx="34" cy="64" r="12" fill="${a}" ${st}/><circle cx="50" cy="48" r="12" fill="${b}" ${st}/><circle cx="66" cy="32" r="12" fill="${c}" ${st}/>`,
  cup: (a, b, c) => `${sh}<path d="M32 50 L68 50 L56 86 L44 86Z" fill="${a}" ${st}/><circle cx="50" cy="38" r="20" fill="${b}" ${st}/><circle cx="50" cy="20" r="8" fill="${c}" ${st}/>${hl(42, 34, 6, 8)}`,
  ring: (a, b, c) => `${sh}<circle cx="50" cy="54" r="32" fill="${a}" ${st}/><circle cx="50" cy="54" r="11" fill="#f6dcae" ${st}/><path d="M24 48 Q50 24 76 48 Q50 38 24 48Z" fill="${b}"/><circle cx="36" cy="40" r="2.5" fill="${c}"/><circle cx="58" cy="36" r="2.5" fill="${c}"/><circle cx="68" cy="50" r="2.5" fill="${c}"/>`,
  crescent: (a, b, c) => `${sh}<path d="M10 66 Q50 -2 90 66 Q50 82 10 66Z" fill="${a}" ${st}/><path d="M22 60 Q50 20 78 60" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round"/><circle cx="40" cy="54" r="4" fill="${c}"/><circle cx="58" cy="52" r="4" fill="${c}"/>`,
  leaf: (a, b) => `${sh}<path d="M50 84 Q14 60 22 22 Q60 14 80 50 Q82 74 50 84Z" fill="${a}" ${st}/><path d="M50 84 Q44 50 30 28" fill="none" stroke="${b}" stroke-width="3.5" stroke-linecap="round"/>${hl(52, 36, 6, 12)}`,
};

// 8 foods per theme (same order as THEMES[i].foods): [archetype, c1, c2, c3]
const SPECS = {
  sushi:     [['nigiri', '#ff8a65', '#ffd1c2'], ['roll', '#1f3a2e', '#ff7043', '#ffd54f'], ['egg', '#ffa94d', '#ff7043'], ['ball', '#f3e3c3', '#e0a96d', '#6aa84f'], ['skewer', '#ef6c57', '#ffd54f', '#7cb342'], ['egg', '#90caf9', '#1976d2'], ['leaf', '#7cb342', '#33691e'], ['stack', '#7e57c2', '#ff8a65', '#fff8ea']],
  pizza:     [['slice', '#f6c667', '#e8a33d', '#d64530'], ['ball', '#e5493a', '#ff8a7a', '#43a047'], ['slice', '#ffe082', '#ffca28', '#f9a825'], ['ball', '#d9b99b', '#b08968', '#8d6e63'], ['ball', '#7cb342', '#c5e1a5', '#33691e'], ['leaf', '#e53935', '#b71c1c'], ['stack', '#ef9a9a', '#e57373', '#fff8ea'], ['bowl', '#fff3d6', '#f6c667', '#d64530']],
  tacos:     [['crescent', '#f2c45a', '#7cb342', '#e53935'], ['stack', '#f3e0b0', '#8d6e63', '#7cb342'], ['crescent', '#e0a96d', '#c0392b', '#ffd54f'], ['ball', '#7cb342', '#c5e1a5', '#33691e'], ['egg', '#fdd835', '#f9a825'], ['ring', '#ce93d8', '#f3e5f5', '#fff'], ['ball', '#8d3b2a', '#c0685a', '#4e2a1e'], ['leaf', '#e53935', '#b71c1c']],
  desserts:  [['slice', '#f8bbd0', '#fff8ea', '#e53935'], ['cup', '#ce93d8', '#f8bbd0', '#e53935'], ['ring', '#f48fb1', '#fff8ea', '#ffd54f'], ['ball', '#e0a96d', '#6d4c41', '#c89358'], ['stack', '#6d4c41', '#8d6e63', '#a1887f'], ['bowl', '#f6c667', '#8d5a2b', '#fff3d6'], ['cup', '#ffe0b2', '#fff3d6', '#f48fb1'], ['slice', '#e0a96d', '#f6c667', '#c0392b']],
  burgers:   [['stack', '#e8a33d', '#6d4c41', '#7cb342'], ['stack', '#ffd54f', '#ffe082', '#e8a33d'], ['crescent', '#e0a96d', '#e53935', '#ffd54f'], ['cup', '#e53935', '#90caf9', '#fff'], ['ball', '#d9a05b', '#8d5a2b', '#ffd54f'], ['stack', '#f3e0b0', '#7cb342', '#e53935'], ['egg', '#d9822b', '#8d4a1b'], ['leaf', '#7cb342', '#33691e']],
  fruit:     [['ball', '#e53935', '#ff8a80', '#43a047'], ['crescent', '#ffe135', '#f9a825', '#fff176'], ['skewer', '#7b1fa2', '#9c27b0', '#ab47bc'], ['ball', '#ec407a', '#f48fb1', '#43a047'], ['ball', '#fb8c00', '#ffb74d', '#43a047'], ['ball', '#fdd835', '#c0a400', '#43a047'], ['ball', '#8bc34a', '#558b2f', '#6d4c41'], ['slice', '#e53935', '#43a047', '#212121']],
  noodles:   [['bowl', '#e53935', '#ffd54f', '#7cb342'], ['ball', '#f3e3c3', '#e0a96d', '#ff8a65'], ['egg', '#f3e0b0', '#d9a05b'], ['skewer', '#e0a96d', '#c0392b', '#ffd54f'], ['egg', '#fff8ea', '#ffb300'], ['bowl', '#a1523b', '#ffd54f', '#43a047'], ['skewer', '#f8bbd0', '#fff8ea', '#a5d6a7'], ['stack', '#c89358', '#8d6e63', '#e0a96d']],
  breakfast: [['stack', '#e8a33d', '#ffd54f', '#c0392b'], ['crescent', '#e0a96d', '#c4833a', '#ffd54f'], ['stack', '#f6c667', '#e8a33d', '#ffe082'], ['ring', '#fff8ea', '#ffb300', '#e8a33d'], ['stack', '#e57373', '#ef9a9a', '#c0392b'], ['stack', '#e0a96d', '#c4833a', '#f6c667'], ['ring', '#d9b99b', '#f3e0b0', '#8d6e63'], ['stack', '#ffe082', '#fff8ea', '#f9a825']],
};

const ART = {};
for (const [set, more] of [[SET_A, SET_A2], [SET_B, SET_B2]]) {
  for (const id of Object.keys(set)) ART[id] = [...set[id], ...more[id]]; // 8 original + 4 new dishes per theme
}

export function foodSymbols(themeId, prefix = 'f') {
  const art = ART[themeId];
  if (art) return art.map((inner, i) => `<symbol id="${prefix}${i}" viewBox="0 0 100 100" overflow="visible">${inner}</symbol>`).join('');
  const spec = SPECS[themeId] || SPECS.sushi;
  return spec.map(([k, a, b, c], i) => `<symbol id="${prefix}${i}" viewBox="0 0 100 100" overflow="visible">${A[k](a, b, c || b)}</symbol>`).join('');
}

export const foodIcon = (i, prefix = 'f') => `<svg class="fi" viewBox="0 0 100 100" aria-hidden="true"><use href="#${prefix}${i}"/></svg>`;

export const logoSvg = () => `<svg class="logo" viewBox="0 0 100 100" aria-hidden="true"><defs>${foodSymbols('sushi')}</defs><rect width="100" height="100" rx="24" fill="#fff4dc"/><g transform="translate(10 8) scale(.8)"><use href="#f1" width="100" height="100"/></g></svg>`;
