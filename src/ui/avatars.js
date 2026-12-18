import { mulberry32 } from '../core/rng.js?v=a3e101af84';

// Hand-drawn cartoon people. Every avatar is one SVG string, viewBox 0 0 100 110.
// CSS hooks used by the game: .breath (idle scale), .eyes (blink), .mouth-n / .mouth-h.

const INK = '#4a2a18';
const OUT = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const THIN = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;

const SKIN = ['#fde3cb', '#f7d0ab', '#ebb98f', '#d99a68', '#bb7a4c', '#955c36', '#6f4127'];
const HAIR = ['#2b1b12', '#4b2c18', '#7b4a22', '#b8742f', '#e3b65a', '#b83a1f', '#9a9aa6', '#3b2f5e'];
const CLOTH = ['#e0523f', '#3f9480', '#4b7bdc', '#e9a52a', '#8d5eb8', '#2f84a6', '#e06a90', '#5f9440', '#f0873a', '#c94a6e'];

const pick = (arr, r) => arr[Math.floor(r() * arr.length)];
const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => {
  const x = rgb(a), y = rgb(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
const light = (c, t) => mix(c, '#ffffff', t);
const dark = (c, t) => mix(c, '#2a1208', t);

const HEAD = 'M50 16 C71 16 81 31 81 48 C81 67 68 78 50 78 C32 78 19 67 19 48 C19 31 29 16 50 16Z';
const BODY = 'M9 114 C9 93 25 83 50 83 C75 83 91 93 91 114Z';

// Union of circles with one shared outline (stroke under, fill over).
const blob = (circles, fill) =>
  circles.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${INK}" stroke="${INK}" stroke-width="6"/>`).join('') +
  circles.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${fill}"/>`).join('');

function defs(id, skin, hair, cloth, accent) {
  return `<defs>
<radialGradient id="${id}s" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${light(skin, .25)}"/><stop offset=".55" stop-color="${skin}"/><stop offset="1" stop-color="${dark(skin, .16)}"/></radialGradient>
<linearGradient id="${id}h" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${light(hair, .25)}"/><stop offset="1" stop-color="${dark(hair, .15)}"/></linearGradient>
<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(cloth, .15)}"/><stop offset="1" stop-color="${dark(cloth, .2)}"/></linearGradient>
<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(accent, .2)}"/><stop offset="1" stop-color="${dark(accent, .15)}"/></linearGradient>
<clipPath id="${id}b"><path d="${BODY}"/></clipPath>
</defs>`;
}

// ---------- face parts (shared by guests and chef) ----------

function ears(id, skin) {
  const inner = dark(skin, .22);
  return `<ellipse cx="19.5" cy="52" rx="6.5" ry="7.5" fill="url(#${id}s)" ${OUT}/>` +
    `<ellipse cx="80.5" cy="52" rx="6.5" ry="7.5" fill="url(#${id}s)" ${OUT}/>` +
    `<path d="M21 49 Q17.5 52 21 55.5" fill="none" stroke="${inner}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M79 49 Q82.5 52 79 55.5" fill="none" stroke="${inner}" stroke-width="2" stroke-linecap="round"/>`;
}

function headShape(id, skin) {
  return `<path d="${HEAD}" fill="url(#${id}s)" ${OUT}/>` +
    `<path d="M26 66 C32 74 42 77 50 77" fill="none" stroke="${dark(skin, .1)}" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
}

function brows(color, kind) {
  const p = `fill="none" stroke="${color}" stroke-linecap="round"`;
  if (kind === 1) return `<path d="M32 41 Q38 36 45 39.5" ${p} stroke-width="3.6"/><path d="M68 41 Q62 36 55 39.5" ${p} stroke-width="3.6"/>`;
  if (kind === 2) return `<path d="M32.5 40 Q38 38.5 44.5 41" ${p} stroke-width="2.6"/><path d="M67.5 40 Q62 38.5 55.5 41" ${p} stroke-width="2.6"/>`;
  if (kind === 3) return `<path d="M33 42 Q38 37 44 40" ${p} stroke-width="2.8"/><path d="M56 38.5 Q62 35 67 38" ${p} stroke-width="2.8"/>`;
  return `<path d="M33 41 Q38.5 37.5 44 40" ${p} stroke-width="2.8"/><path d="M67 41 Q61.5 37.5 56 40" ${p} stroke-width="2.8"/>`;
}

function eyes(lash) {
  const lashes = lash
    ? `<path d="M34.6 46.5 L32 44.6 M65.4 46.5 L68 44.6" stroke="#2a1710" stroke-width="2" stroke-linecap="round"/>`
    : '';
  return `<g class="eyes">${lashes}` +
    `<ellipse cx="39" cy="50" rx="4.6" ry="5.6" fill="#2a1710"/><ellipse cx="61" cy="50" rx="4.6" ry="5.6" fill="#2a1710"/>` +
    `<circle cx="40.8" cy="47.6" r="1.9" fill="#fff"/><circle cx="62.8" cy="47.6" r="1.9" fill="#fff"/>` +
    `<circle cx="37.6" cy="52.6" r=".95" fill="#fff" opacity=".9"/><circle cx="59.6" cy="52.6" r=".95" fill="#fff" opacity=".9"/></g>`;
}

function cheeks(freckles, skin) {
  let s = `<ellipse cx="29.5" cy="60" rx="5.8" ry="3.7" fill="#ff6f5e" opacity=".42"/><ellipse cx="70.5" cy="60" rx="5.8" ry="3.7" fill="#ff6f5e" opacity=".42"/>`;
  if (freckles) {
    const f = dark(skin, .35);
    s += [[27, 57], [31, 56], [29, 59.5], [73, 57], [69, 56], [71, 59.5]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="${f}" opacity=".8"/>`).join('');
  }
  return s;
}

const nose = (skin) => `<path d="M47.5 55.5 Q50 58.5 52.5 55.5" fill="none" stroke="${dark(skin, .35)}" stroke-width="2.2" stroke-linecap="round"/>`;

function mouths(y = 0) {
  const t = y ? ` transform="translate(0 ${y})"` : '';
  return `<path class="mouth-n"${t} d="M43 63 Q50 69.5 57 63" fill="none" stroke="#6b2318" stroke-width="2.8" stroke-linecap="round"/>` +
    `<g class="mouth-h"${t}><path d="M40.5 61.5 Q50 63.2 59.5 61.5 Q59 75 50 75 Q41 75 40.5 61.5Z" fill="#6b2318" ${THIN}/>` +
    `<path d="M43.6 70.6 Q50 66.6 56.4 70.6 Q54 74 50 74 Q46 74 43.6 70.6Z" fill="#f07a6e"/>` +
    `<path d="M42.4 62.6 Q50 64.2 57.6 62.6 L57.2 65 Q50 66.2 42.8 65Z" fill="#fff"/></g>`;
}

// Waiting moods, drawn over the calm face; CSS shows the one the guest is in.
function moods(skin, brow) {
  const line = `fill="none" stroke="#6b2318" stroke-width="3" stroke-linecap="round"`;
  const b = `fill="none" stroke="${brow}" stroke-width="3.4" stroke-linecap="round"`;
  const lid = x => `<path d="M${x - 6} 49 Q${x - 6} 43 ${x} 43 Q${x + 6} 43 ${x + 6} 49Z" fill="${skin}" stroke="#2a1710" stroke-width="2"/>`;
  return `<g class="f-want"><ellipse cx="50" cy="66" rx="6" ry="7" fill="#6b2318" ${THIN}/>` +
    `<path d="M88 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffd34d" ${THIN} stroke-width="2"/></g>` +
    `<g class="f-bored">${lid(39)}${lid(61)}<path d="M43 66 H57" ${line}/>` +
    `<g ${THIN} stroke-width="2"><circle cx="86" cy="18" r="11" fill="#fffaf0"/><path d="M86 11 V18 L91 21" fill="none"/></g></g>` +
    `<g class="f-sad"><path d="M32 41 L44 36.5 M68 41 L56 36.5" ${b}/><path d="M42 69 Q50 60 58 69" ${line}/>` +
    `<path d="M84 8 Q93 20 93 25 A8 8 0 0 1 77 25 Q77 20 84 8Z" fill="#7ec8f5" ${THIN} stroke-width="2.2"/></g>` +
    `<g class="f-love"><path d="M85 30 C70 20 72 7 79 7 Q83 7 85 12 Q87 7 91 7 C98 7 100 20 85 30Z" fill="#ff5d6c" ${THIN} stroke-width="2.2"/></g>`;
}

const glassesSvg = (frame) =>
  `<g fill="#fff" fill-opacity=".22" stroke="${frame}" stroke-width="2.6"><circle cx="39" cy="50" r="8.6"/><circle cx="61" cy="50" r="8.6"/></g>` +
  `<path d="M47.6 49 Q50 47 52.4 49 M30.4 48.5 L21.5 46.5 M69.6 48.5 L78.5 46.5" fill="none" stroke="${frame}" stroke-width="2.4" stroke-linecap="round"/>` +
  `<path d="M34 46 L37 43.6 M56 46 L59 43.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;

// ---------- guest hair ----------

const shine = (d, hair) => `<path d="${d}" fill="none" stroke="${light(hair, .5)}" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>`;
const sideTufts = (f) =>
  `<path d="M19.5 57 C15 47 16.5 37 24 31.5 C23 40 24.5 47 27 55Z" fill="${f}" ${OUT}/>` +
  `<path d="M80.5 57 C85 47 83.5 37 76 31.5 C77 40 75.5 47 73 55Z" fill="${f}" ${OUT}/>`;

function hairBack(style, id, hair, accent) {
  const f = `url(#${id}h)`;
  switch (style) {
    case 1: return `<path d="M17 46 C13 18 33 6 50 6 C67 6 87 18 83 46 L88 96 C81 101 72 99 68 93 L64 66 L36 66 L32 93 C28 99 19 101 12 96Z" fill="${f}" ${OUT}/>`;
    case 2: return blob([[50, 10, 10.5]], f) + shine('M44 7 Q48 3 53 4', hair) +
      `<path d="M41 18 Q50 22.5 59 18" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>`;
    case 3: return blob([[21, 42, 11], [26, 26, 12], [39, 15, 13], [55, 12, 13], [70, 20, 12], [79, 34, 11], [80, 49, 9], [19, 56, 8], [82, 60, 7]], f);
    case 6: return blob([[13, 45, 10.5], [10, 57, 7]], f) + blob([[87, 45, 10.5], [90, 57, 7]], f) +
      `<circle cx="20.5" cy="42" r="3.4" fill="${accent}" ${THIN}/><circle cx="79.5" cy="42" r="3.4" fill="${accent}" ${THIN}/>`;
    case 9: return `<path d="M16 50 C12 22 32 8 50 8 C68 8 88 22 84 50 L86 73 C79 78 72 76 69 70 L31 70 C28 76 21 78 14 73Z" fill="${f}" ${OUT}/>`;
    default: return '';
  }
}

function hairFront(style, id, hair, accent) {
  const f = `url(#${id}h)`;
  const a = `url(#${id}a)`;
  switch (style) {
    case 0: return `<path d="M17.5 50 C12 25 30 8 52 9.5 C74 11 89 28 82.5 50 C80.5 42 77 37 72.5 33.5 C67 35 61 32 57.5 27 C50 34 37 36.5 26 38.5 C21.5 41.5 19 45.5 17.5 50Z" fill="${f}" ${OUT}/>` +
      shine('M32 19 Q42 13 54 14', hair) + `<path d="M57.5 27 Q55 20 50 16" fill="none" stroke="${dark(hair, .3)}" stroke-width="1.8" stroke-linecap="round"/>`;
    case 1: return `<path d="M18 53 C13 24 32 9 50 9 C68 9 87 24 82 53 C78 40 68 29 54 25.5 C48 35 34 43 18 53Z" fill="${f}" ${OUT}/>` +
      shine('M30 20 Q38 14 48 13', hair);
    case 2: case 6: return `<path d="M18 48 C16 26 32 13.5 50 13.5 C68 13.5 84 26 82 48 C78 35 66 27.5 52 27.5 C46 30 38 28.5 32 30.5 C26 34 21 40 18 48Z" fill="${f}" ${OUT}/>` +
      shine('M31 21 Q39 16.5 48 16.5', hair) + `<path d="M50 14 Q51 21 52 27" fill="none" stroke="${dark(hair, .3)}" stroke-width="1.8" stroke-linecap="round"/>`;
    case 3: return blob([[28, 31, 7.5], [38, 25.5, 8], [50, 23.5, 8.5], [62, 25.5, 8], [72, 31, 7.5]], f) +
      shine('M44 19 Q49 16 55 18', hair);
    case 4: return sideTufts(f) +
      `<ellipse cx="38" cy="24" rx="8" ry="3.6" fill="#fff" opacity=".5" transform="rotate(-24 38 24)"/>`;
    case 5: return sideTufts(f) +
      `<path d="M18.5 43 C16 18 33 6.5 50 6.5 C67 6.5 84 18 81.5 43 C70 37.5 30 37.5 18.5 43Z" fill="${a}" ${OUT}/>` +
      `<path d="M50 7 C45.5 18 44.5 29 45.5 38.5" fill="none" stroke="${INK}" stroke-width="1.8" opacity=".6"/>` +
      `<path d="M29 15 C26 22 25 30 26 39" fill="none" stroke="${INK}" stroke-width="1.8" opacity=".45"/>` +
      `<path d="M47 40.5 C60 33.5 84 33 95 41.5 C91 48.5 70 47 49 46.5Z" fill="${dark(accent, .18)}" ${OUT}/>` +
      `<circle cx="50" cy="7" r="3.2" fill="${dark(accent, .1)}" ${THIN}/>` +
      `<path d="M30 19 Q36 13 44 11.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>`;
    case 7: return `<path d="M17.5 51 C13 32 21 16 35 12.5 C39 3.5 60 0 71 8 C83 12.5 87 32 82.5 51 C78.5 39 71 32.5 61 32 C55 29 51 24 48.5 20.5 C44 30 31 34 25 39.5 C21 43 19 47 17.5 51Z" fill="${f}" ${OUT}/>` +
      shine('M40 9 Q50 4 61 6.5', hair) + `<path d="M48.5 20.5 Q52 13 60 10" fill="none" stroke="${dark(hair, .3)}" stroke-width="1.8" stroke-linecap="round"/>`;
    case 8: return sideTufts(f) +
      `<path d="M18.5 40 C18 18 33 9.5 50 9.5 C67 9.5 82 18 81.5 40Z" fill="${a}" ${OUT}/>` +
      `<path d="M32 15 L34 36 M41 11 L42 35 M50 9.5 L50 35 M59 11 L58 35 M68 15 L66 36" stroke="${dark(accent, .25)}" stroke-width="1.6" opacity=".55"/>` +
      `<path d="M15 33 Q50 26.5 85 33 L85.5 44.5 Q50 38 14.5 44.5Z" fill="${dark(accent, .12)}" ${OUT}/>` +
      `<path d="M24 31.5 V41.5 M33 30.2 V40 M42 29.5 V39 M51 29.3 V38.8 M60 29.6 V39.1 M69 30.4 V40 M78 31.6 V41.6" stroke="${dark(accent, .35)}" stroke-width="1.6" opacity=".6"/>` +
      blob([[50, 8.5, 7]], light(accent, .55)) + `<circle cx="47.5" cy="6.5" r="2" fill="#fff" opacity=".7"/>`;
    case 9: return `<path d="M19.5 47 C17 24 32 11.5 50 11.5 C68 11.5 83 24 80.5 47 C76 39 66 34.5 50 34.5 C34 34.5 24 39 19.5 47Z" fill="${f}" ${OUT}/>` +
      shine('M30 21 Q40 15 52 15', hair);
    default: return '';
  }
}

// ---------- clothes ----------

function outfit(kind, id, cloth, accent) {
  const clip = `clip-path="url(#${id}b)"`;
  const body = `<path d="${BODY}" fill="url(#${id}c)" ${OUT}/>`;
  const fold = `<path d="M27 97 Q29 104 28 112 M73 97 Q71 104 72 112" fill="none" stroke="${dark(cloth, .3)}" stroke-width="2" opacity=".45" stroke-linecap="round"/>`;
  switch (kind) {
    case 0: // striped tee
      return body + `<g ${clip} fill="${light(cloth, .6)}" opacity=".9"><rect x="0" y="92" width="100" height="4.5"/><rect x="0" y="101" width="100" height="4.5"/><rect x="0" y="110" width="100" height="4.5"/></g>` +
        `<path d="${BODY}" fill="none" ${OUT}/>` +
        `<path d="M39 84 Q50 94 61 84" fill="${dark(cloth, .2)}" ${THIN} stroke-width="2.6"/>` + fold;
    case 1: // collared shirt
      return body + `<path d="M50 92 V114" stroke="${dark(cloth, .3)}" stroke-width="2"/>` +
        `<circle cx="50" cy="99" r="1.9" fill="#fff" ${THIN} stroke-width="1.2"/><circle cx="50" cy="107" r="1.9" fill="#fff" ${THIN} stroke-width="1.2"/>` +
        `<path d="M39 82.5 L50 92 L42 99 L34.5 87Z" fill="#fffaf0" ${THIN} stroke-width="2.4"/>` +
        `<path d="M61 82.5 L50 92 L58 99 L65.5 87Z" fill="#fffaf0" ${THIN} stroke-width="2.4"/>` +
        `<rect x="66" y="98" width="9" height="8" rx="1.5" fill="none" stroke="${dark(cloth, .35)}" stroke-width="1.8" opacity=".7"/>` + fold;
    case 2: // V-neck knit sweater
      return body + `<g ${clip}><path d="M0 104 L6 99 L12 104 L18 99 L24 104 L30 99 L36 104 L42 99 L48 104 L54 99 L60 104 L66 99 L72 104 L78 99 L84 104 L90 99 L96 104 L102 99" fill="none" stroke="${light(cloth, .55)}" stroke-width="2.6"/>` +
        [6, 18, 30, 42, 54, 66, 78, 90].map((x) => `<circle cx="${x}" cy="109.5" r="1.6" fill="${light(cloth, .55)}"/>`).join('') + `</g>` +
        `<path d="M38 83.5 L50 99 L62 83.5Z" fill="#fff6e6" ${THIN} stroke-width="2.4"/>` +
        `<path d="M38 83.5 L50 99 L62 83.5" fill="none" stroke="${dark(cloth, .2)}" stroke-width="3.4" stroke-linejoin="round"/>` + fold;
    case 3: // hoodie
      return body + `<path d="M27 90 C30 81 40 79 50 86 C60 79 70 81 73 90 C66 97 58 99 50 95 C42 99 34 97 27 90Z" fill="${dark(cloth, .15)}" ${THIN} stroke-width="2.4"/>` +
        `<path d="M44 95 L43 108 M56 95 L57 108" stroke="#fff6e6" stroke-width="2.2" stroke-linecap="round"/>` +
        `<circle cx="43" cy="109" r="1.9" fill="${accent}"/><circle cx="57" cy="109" r="1.9" fill="${accent}"/>` +
        `<path d="M33 105 Q50 101 67 105" fill="none" stroke="${dark(cloth, .3)}" stroke-width="2" opacity=".6"/>`;
    case 4: // coat + scarf
      return body + `<path d="M50 92 V114" stroke="${dark(cloth, .35)}" stroke-width="2"/>` +
        `<circle cx="44" cy="102" r="2" fill="${dark(cloth, .35)}"/><circle cx="44" cy="110" r="2" fill="${dark(cloth, .35)}"/>` +
        `<path d="M55 88 L64 88 L67 109 L56 109Z" fill="url(#${id}a)" ${THIN} stroke-width="2.4"/>` +
        `<path d="M56.5 95 L65 95 M57.5 101 L66 101" stroke="${light(accent, .6)}" stroke-width="2.4"/>` +
        `<path d="M57 109 V113 M60.5 109 V113 M64 109 V113" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/>` +
        `<path d="M33 82 Q50 92 67 82 L69 89.5 Q50 101 31 89.5Z" fill="url(#${id}a)" ${THIN} stroke-width="2.4"/>` +
        `<path d="M38 87 L37 93.5 M46 89.5 L46 96 M54 89.5 L54 96 M62 87 L63 93.5" stroke="${light(accent, .6)}" stroke-width="2" opacity=".85"/>`;
    default: // polka blouse with round collar
      return body + `<g ${clip} fill="${light(cloth, .6)}">` +
        [[18, 98], [30, 106], [24, 112], [70, 106], [82, 98], [76, 112], [62, 112], [38, 112], [88, 108], [12, 108]]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3"/>`).join('') + `</g>` +
        `<path d="${BODY}" fill="none" ${OUT}/>` +
        `<path d="M50 87 C46 95 36 96 33.5 88.5 C35 84.5 40 83 44 83.5Z" fill="#fffaf0" ${THIN} stroke-width="2.4"/>` +
        `<path d="M50 87 C54 95 64 96 66.5 88.5 C65 84.5 60 83 56 83.5Z" fill="#fffaf0" ${THIN} stroke-width="2.4"/>` +
        `<circle cx="50" cy="91" r="2.6" fill="${accent}" ${THIN} stroke-width="1.4"/>`;
  }
}

const neck = (id, skin) =>
  `<path d="M41.5 70 L41.5 85 Q50 91 58.5 85 L58.5 70Z" fill="${dark(skin, .12)}" ${OUT}/>`;

// ---------- characters ----------

function customerSvg(seed, r) {
  const id = `av${seed}g`;
  const style = Math.floor(r() * 10);
  const skin = pick(SKIN, r);
  let hair = pick(HAIR, r);
  if (style === 4 && r() < 0.6) hair = pick(['#9a9aa6', '#7d7d88', '#4b2c18'], r);
  const cloth = pick(CLOTH, r);
  let accent = pick(CLOTH, r);
  if (accent === cloth) accent = CLOTH[(CLOTH.indexOf(cloth) + 3) % CLOTH.length];
  const kind = Math.floor(r() * 6);
  const masculine = [0, 4, 5, 7, 8].includes(style);
  const facial = masculine ? r() : 1; // <.3 beard, <.5 mustache
  const glasses = style === 4 || r() < 0.22;
  const freckles = r() < 0.3;
  const lash = [1, 2, 6, 9].includes(style) || r() < 0.15;
  const brow = Math.floor(r() * 4);
  const earring = !masculine && r() < 0.5;
  const browColor = dark(hair, .25);

  const beard = facial < 0.3
    ? `<path d="M19.5 49 C19 72 34 85 50 85 C66 85 81 72 80.5 49 C78.5 59 73 66 66 69.5 C61 72.5 56 73 50 73 C44 73 39 72.5 34 69.5 C27 66 21.5 59 19.5 49Z" fill="url(#${id}h)" ${OUT}/>` +
      `<path d="M40 79 Q50 83 60 79" fill="none" stroke="${light(hair, .4)}" stroke-width="2" opacity=".6" stroke-linecap="round"/>`
    : '';
  const stache = facial < 0.5
    ? `<path d="M50 60.5 C47 57.5 41 58 38.5 61 C37 63 39.5 64.5 42 63.8 C45 63 48 62.5 50 61.8 C52 62.5 55 63 58 63.8 C60.5 64.5 63 63 61.5 61 C59 58 53 57.5 50 60.5Z" fill="${dark(hair, .1)}" ${THIN} stroke-width="1.8"/>`
    : '';
  const rings = earring
    ? `<circle cx="18" cy="61.5" r="2.6" fill="#ffd34d" ${THIN} stroke-width="1.4"/><circle cx="82" cy="61.5" r="2.6" fill="#ffd34d" ${THIN} stroke-width="1.4"/>`
    : '';
  const frame = pick(['#4a2a18', '#b8352a', '#2f5fa8', '#7a4a22'], r);

  return `<svg class="avatar guest" viewBox="0 -6 100 116" aria-hidden="true">${defs(id, skin, hair, cloth, accent)}<g class="breath">` +
    hairBack(style, id, hair, accent) +
    outfit(kind, id, cloth, accent) +
    neck(id, skin) +
    ears(id, skin) + rings +
    headShape(id, skin) +
    beard +
    hairFront(style, id, hair, accent) +
    cheeks(freckles, skin) +
    brows(browColor, brow) +
    eyes(lash) +
    nose(skin) +
    mouths() +
    stache +
    (glasses ? glassesSvg(frame) : '') +
    moods(skin, browColor) +
    `</g></svg>`;
}

function chefSvg(seed, r, gold, crown) {
  const id = `av${seed}c`;
  const skin = pick(SKIN, r);
  const hair = pick(['#2b1b12', '#4b2c18', '#7b4a22', '#b83a1f', '#9a9aa6'], r);
  const scarf = '#d8392b';
  const apron = pick(['#2f6f8f', '#3f7f5a', '#7a4a8c', '#c9702a'], r);
  const browColor = dark(hair, .2);

  const toque = blob([[28, 23, 10.5], [38, 15, 10.5], [50, 14, 11], [62, 15, 10.5], [72, 23, 10.5], [50, 22, 13]], `url(#${id}t)`) +
    `<path d="M38 20 Q40.5 25 39.5 29 M50 19 Q51.5 24 50 29 M62 20 Q59.5 25 60.5 29" fill="none" stroke="#d9d0c0" stroke-width="2.2" stroke-linecap="round"/>` +
    `<path d="M24.5 27 L75.5 27 L74 41 Q50 37 26 41Z" fill="url(#${id}t)" ${OUT}/>` +
    `<path d="M34 29 L33.5 38.5 M42 29 L41.8 37.6 M50 29 L50 37.3 M58 29 L58.2 37.6 M66 29 L66.5 38.5" stroke="#d9d0c0" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M32 12 Q37 6.5 45 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`;

  const jacket = `<path d="${BODY}" fill="url(#${id}j)" ${OUT}/>` +
    `<path d="M36 97 L64 97 L67 114 L33 114Z" fill="${apron}" ${OUT}/>` +
    `<rect x="44" y="102" width="12" height="7" rx="2" fill="${dark(apron, .15)}" ${THIN} stroke-width="1.6"/>` +
    [[24, 96], [24, 104], [76, 96], [76, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="#d9d0c0" ${THIN} stroke-width="1.2"/>`).join('') +
    '';
  const neckerchief = `<path d="M48 90 L40.5 100.5 Q44 102.5 47.5 100.5 L50.5 93Z" fill="${dark(scarf, .08)}" ${THIN} stroke-width="2"/>` +
    `<path d="M52 90 L59.5 100.5 Q56 102.5 52.5 100.5 L49.5 93Z" fill="${scarf}" ${THIN} stroke-width="2"/>` +
    `<path d="M35 83 Q50 93 65 83 L66 87.5 Q50 97 34 87.5Z" fill="${scarf}" ${THIN} stroke-width="2.2"/>` +
    `<circle cx="50" cy="90" r="4" fill="${dark(scarf, .1)}" ${THIN} stroke-width="2"/>` +
    `<circle cx="42" cy="88.5" r=".9" fill="#fff" opacity=".8"/><circle cx="58" cy="88.5" r=".9" fill="#fff" opacity=".8"/>`;

  const sideburns = `<path d="M20 51 C18 42 19 35 22.5 31 L27.5 31 C26 39 25.5 47 26 54Z" fill="url(#${id}h)" ${OUT}/>` +
    `<path d="M80 51 C82 42 81 35 77.5 31 L72.5 31 C74 39 74.5 47 74 54Z" fill="url(#${id}h)" ${OUT}/>`;

  const stache = `<path d="M50 59.5 C46 55.5 38 56 35 59.5 C33 62 30.5 62.5 28.5 60 C28 66 36 68.5 43 65.5 C46 64.3 48.5 63 50 62 C51.5 63 54 64.3 57 65.5 C64 68.5 72 66 71.5 60 C69.5 62.5 67 62 65 59.5 C62 56 54 55.5 50 59.5Z" fill="url(#${id}h)" ${THIN} stroke-width="2"/>` +
    `<path d="M40 59.5 Q44 58.5 47 60" fill="none" stroke="${light(hair, .45)}" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`;

  const grin = `<path class="mouth-n" d="M42.5 66.5 Q50 67.8 57.5 66.5 Q55.5 74 50 74 Q44.5 74 42.5 66.5Z" fill="#6b2318" ${THIN} stroke-width="1.8"/>` +
    `<path d="M43.6 67.3 Q50 68.6 56.4 67.3 L56 69.3 Q50 70.3 44 69.3Z" fill="#fff"/>` +
    `<path d="M46 72.3 Q50 70.6 54 72.3 Q52 73.6 50 73.6 Q48 73.6 46 72.3Z" fill="#f07a6e"/>` +
    `<g class="mouth-h"></g>`;

  return `<svg class="avatar chef" viewBox="0 ${crown ? -12 : 0} 100 ${crown ? 122 : 110}" aria-hidden="true">${defs(id, skin, hair, '#ffffff', apron)}` +
    `<defs><linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ece5d8"/></linearGradient>` +
    `<linearGradient id="${id}j" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6ded0"/></linearGradient></defs>` +
    `<g class="breath">` + jacket +
    `<g transform="translate(5 10) scale(.9)">` +
    neck(id, skin) + ears(id, skin) + headShape(id, skin) + sideburns +
    cheeks(false, skin) + brows(browColor, 1) + eyes(false) + nose(skin) + grin + stache +
    `</g>` + neckerchief +
    toque +
    (crown ? `<path d="M31 13L27 -5L39 4L50 -10L61 4L73 -5L69 13Z" fill="#ffd34d" ${OUT}/><circle cx="50" cy="4" r="3.5" fill="#e0523f" ${THIN} stroke-width="1.4"/><circle cx="37" cy="8" r="2.4" fill="#4b7bdc"/><circle cx="63" cy="8" r="2.4" fill="#4b7bdc"/>` : '') +
    (gold ? `<path d="M25.500 34.500 Q50 30 74.500 34.500 L74 41 Q50 37 26 41Z" fill="#ffc531" ${THIN} stroke-width="2"/>` +
      `<g ${THIN} stroke-width="1.800"><path d="M66 95l-4 8 4-1 2 4 3-9z" fill="#d8392b"/><circle cx="71" cy="94" r="6.500" fill="#ffc531"/><path d="M71 90.500l1.200 2.400 2.600.400-1.900 1.800.5 2.600-2.4-1.300-2.4 1.300.5-2.600-1.900-1.800 2.600-.4z" fill="#fff"/></g>` : '') +
    `</g></svg>`;
}

// role: 'customer' | 'chef'. The same seed always draws the same person.
export function avatarSvg(seed, role = 'customer', { gold = false, crown = false } = {}) {
  const s = seed >>> 0;
  const r = mulberry32((s * 9301 + 49297) >>> 0);
  return role === 'chef' ? chefSvg(s, r, gold, crown) : customerSvg(s, r);
}
