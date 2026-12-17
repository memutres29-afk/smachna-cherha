// Decorative restaurant scenery per theme: the back wall (behind the chef) and the floor
// (under the conveyor). Flat cartoon vector art with the same dark-brown outline as the dishes.
// Pure SVG strings: no text, no external refs; ids are prefixed per theme and function.

const O = '#4a2a18';
const SW = (w = 2.5) => ` stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const G = (inner, w = 2.5, ex = '') => `<g${SW(w)}${ex}>${inner}</g>`;
const NS = ' stroke="none"';
const n = v => Math.round(v * 10) / 10;
const R = (x, y, w, h, f, rx = 0, ex = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${rx}"` : ''} fill="${f}"${ex}/>`;
const C = (x, y, r, f, ex = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}"${ex}/>`;
const E = (x, y, rx, ry, f, ex = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${ry}" fill="${f}"${ex}/>`;
const P = (d, f, ex = '') => `<path d="${d}" fill="${f}"${ex}/>`;
const W = (d, ex = '') => `<path d="${d}" fill="none"${ex}/>`;
const T = (x, y, inner, s = 1) => `<g transform="translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ''}">${inner}</g>`;
const sk = (col, w = 2.5) => ` stroke="${col}" stroke-width="${w}"`;
const glow = (id, col, op = 0.55) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
const sh = (x, y, rx, ry = rx * 0.28) => E(x, y, rx, n(ry), '#3c1e0a', ' opacity=".2" stroke="none"');
const arch = (x1, x2, top, bot) => {
  const r = (x2 - x1) / 2;
  return `M${x1} ${bot}V${top + r}A${r} ${r} 0 0 1 ${x2} ${top + r}V${bot}Z`;
};
const pat = (id, w, h, inner) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${inner}</pattern>`;
const svg = (cls, vb, par, defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="${par}" class="${cls}" aria-hidden="true" width="100%" height="100%">` +
  `${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;

// ---------------------------------------------------------------- shared wall props
function wains(top, fill, rail, line, step = 40) {
  let d = '';
  for (let x = step / 2; x < 400; x += step) d += `M${x} ${top + 6}V240`;
  return R(0, top, 400, 240 - top, fill, 0, NS) + W(d, sk(line, 2)) + G(R(-4, top - 4, 408, 7, rail));
}
function pendant(x, y, shade, gid) {
  return C(x, y + 18, 40, `url(#${gid})`, NS) +
    G(W(`M${x} 0V${y}`) + E(x, y + 13, 5, 4.5, '#fff4c2') +
      P(`M${x - 16} ${y + 13}Q${x - 16} ${y - 3} ${x} ${y - 3}Q${x + 16} ${y - 3} ${x + 16} ${y + 13}Z`, shade) +
      W(`M${x - 9} ${y + 5}Q${x - 8} ${y + 1} ${x - 4} ${y}`, sk('#fff', 2) + ' opacity=".7"'));
}
function lantern(x, y, body, gid, rx = 13, ry = 17, cap = '#2b2b33') {
  let ribs = '';
  for (const k of [-0.55, 0, 0.55]) {
    const yy = y + k * ry, w = rx * Math.sqrt(1 - k * k);
    ribs += `M${n(x - w)} ${n(yy)}Q${x} ${n(yy + 4)} ${n(x + w)} ${n(yy)}`;
  }
  return C(x, y, n(rx * 2.8), `url(#${gid})`, NS) +
    G(W(`M${x} 0V${y - ry}`) + E(x, y, rx, ry, body) + W(ribs, ' stroke-width="1.6"') +
      E(x - rx * 0.45, y - ry * 0.3, 2.5, 5, '#fff', ' opacity=".45" stroke="none"') +
      R(x - 6, y - ry - 4, 12, 5, cap, 1.5) + R(x - 6, y + ry - 1, 12, 5, cap, 1.5) +
      W(`M${x} ${y + ry + 4}V${y + ry + 13}`, sk('#f4c542', 3)));
}
function shelf(x, y, w, wood) {
  return G(P(`M${x + 8} ${y + 5}h10l-10 11z`, wood) + P(`M${x + w - 8} ${y + 5}h-10l10 11z`, wood) + R(x, y, w, 6, wood, 2));
}
function awning(a, b, h) {
  const d = ['', ''], sc = ['', ''];
  let shd = '';
  for (let x = 0, i = 0; x < 400; x += 25, i++) {
    d[i % 2] += `M${x} 0h25v${h}h-25z`;
    sc[i % 2] += `M${x} ${h}a12.5 12.5 0 0 0 25 0z`;
    shd += `M${x} ${h + 4}a12.5 12.5 0 0 0 25 0z`;
  }
  return P(shd, '#3c1e0a', ' opacity=".1"') + P(d[0], a) + P(d[1], b) + G(P(sc[0], a) + P(sc[1], b) + W(`M0 ${h - 10}H400`, ' opacity=".35"'));
}

// ---------------------------------------------------------------- walls
const WALLS = {
  sushi(id) {
    const defs = glow(id + 'g', '#ffcf7a') + `<clipPath id="${id}c"><circle cx="52" cy="116" r="35"/></clipPath>`;
    const view = R(14, 78, 80, 80, '#cfeaf0', 0, NS) + P('M10 156L54 100L98 156Z', '#86a9cc', NS) +
      P('M46 110L54 100L62 110L58 108L54 113L50 108Z', '#fff', NS) + E(52, 160, 52, 16, '#8cc58a', NS) +
      W('M16 88Q34 88 46 98', sk('#7a4a2a', 3)) +
      [[22, 86], [32, 92], [42, 92], [28, 82], [46, 100]].map(([x, y]) => C(x, y, 3.5, '#f7a8c9', NS)).join('');
    const cat = G(
      P('M-11 -34l1 -12 9 7z', '#fffaf0') + P('M11 -34l-1 -12 -9 7z', '#fffaf0') +
      P('M-14 0Q-16 -26 0 -26Q16 -26 14 0Z', '#fffaf0') +
      P('M8 -16L13 -36L21 -34L16 -15Z', '#fffaf0') + C(17, -38, 5, '#fffaf0') +
      C(0, -32, 12, '#fffaf0') + E(-5, -39, 4, 3, '#f4a261', NS) +
      W('M-7 -33q2 -2 4 0M3 -33q2 -2 4 0', ' stroke-width="1.8"') + C(0, -29, 1.4, '#f08ca0', NS) +
      W('M-10 -21Q0 -16 10 -21', sk('#d6342c', 3)) + C(0, -18, 3, '#f4c542') +
      E(-6, -2, 4.5, 2.5, '#fffaf0'), 2.2);
    const teapot = G(
      P('M9 -12l9 -8 3 3-8 9z', '#5f8f6b') + W('M-10 -17q-9 1 -7 10', ' stroke-width="3.5"') +
      E(0, -10, 12, 10, '#5f8f6b') + E(0, -19, 6, 2.5, '#4c7558') + C(0, -22, 2, '#4c7558') +
      W('M-6 -12q6 3 12 0', sk('#cfe3c6', 2)), 2.2);
    const cup = x => G(R(x - 5, 94, 10, 10, '#f3efe6', 2) + R(x - 5, 97, 10, 3, '#3a6ea5', 0, NS), 2);
    const bonsai = G(R(-11, -9, 22, 9, '#3a6ea5', 2) + W('M0 -9q-5 -8 2 -14q4 -4 -1 -10', sk('#7a4a2a', 3.5)) +
      E(-7, -24, 9, 6, '#6aa84f') + E(8, -28, 9, 6, '#6aa84f') + E(0, -35, 8, 5, '#7cb85c'), 2.2);
    const body =
      R(0, 0, 400, 240, '#f4e2bf', 0, NS) +
      W('M100 14V208M300 14V208', sk('#ead2a6', 6)) +
      G(R(-4, 0, 408, 14, '#8a5a34')) +
      G(C(52, 116, 41, '#8a5a34')) + `<g clip-path="url(#${id}c)">${view}</g>` + G(C(52, 116, 35, 'none'), 2.5) +
      lantern(116, 66, '#e2513f', id + 'g') + lantern(284, 66, '#e2513f', id + 'g') +
      G(W('M186 14L190 38M214 14L210 38') + R(172, 38, 56, 24, '#c08552', 5) +
        P('M186 50q11 -10 22 0q-11 10 -22 0z', '#e07a5f') + P('M207 50l8 -6v12z', '#e07a5f') + C(192, 49, 1.4, O, NS)) +
      shelf(314, 104, 80, '#8a5a34') + T(334, 104, teapot) + cup(360) + cup(377) +
      shelf(314, 170, 80, '#8a5a34') + T(338, 170, cat) + T(374, 170, bonsai) +
      G(R(22, 168, 60, 10, '#7a4a2a', 3) + R(30, 178, 6, 30, '#7a4a2a') + R(68, 178, 6, 30, '#7a4a2a') +
        T(52, 168, E(0, -6, 11, 6, '#f3efe6') + R(-4, -18, 8, 8, '#3a6ea5', 2))) +
      wains(208, '#a0683c', '#7a4a2a', '#8e5a32', 20);
    return { defs, body };
  },

  pizza(id) {
    const defs = glow(id + 'g', '#ffd27a', 0.6) + glow(id + 'f', '#ff8a3d', 0.7) +
      pat(id + 'b', 44, 22, '<rect width="44" height="22" fill="#e39a69"/><path d="M0 1H44M0 12H44M11 1V12M33 12V22" stroke="#f2c29b" stroke-width="2"/>');
    let caps = '', glows = '';
    const bl = ['', '', ''];
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13, x = Math.round(-4 + 408 * t), y = Math.round((1 - t) ** 2 * 40 + 2 * t * (1 - t) * 84 + t * t * 40);
      glows += C(x, y + 8, 14, `url(#${id}g)`);
      caps += `M${x - 2.5} ${y}h5v4h-5z`;
      bl[i % 3] += `M${x - 4} ${y + 8}a4 5.5 0 1 0 8 0a4 5.5 0 1 0-8 0z`;
    }
    const bulbs = P(caps, '#6b6b6b') + P(bl[0], '#ffe27a') + P(bl[1], '#ffb35c') + P(bl[2], '#fff2b8');
    const bricks = [[0, 2, 1], [3, 1, 0], [7, 3, 1], [8, 6, 0], [1, 8, 0], [6, 9, 1], [0, 13, 1], [8, 14, 0], [2, 4, 0], [7, 12, 0]]
      .map(([c, r, o]) => R(c * 44 + (r % 2 ? 34 : 12) + o * 0, r * 11 + 2, 20, 9, '#d78657', 0, NS)).join('');
    const bottle = (x, col) => G(R(x - 6, 68, 12, 28, col, 4) + R(x - 2.5, 56, 5, 14, col, 1.5) + R(x - 3, 52, 6, 5, '#e0b27a', 1.5) +
      R(x - 6, 78, 12, 9, '#f3e3cf', 0, ' stroke-width="1.5"') + R(x - 3, 60, 2, 30, '#fff', 1, ' opacity=".3" stroke="none"'));
    const herb = x => G(P(`M${x} 141q-13 -6 -11 -19q9 2 11 19z`, '#5fa14a') + P(`M${x} 141q13 -6 11 -19q-9 2 -11 19z`, '#6fb35a') +
      P(`M${x} 141q-6 -14 0 -23q6 9 0 23z`, '#7cc268') + P(`M${x - 10} 142h20l-3 15h-14z`, '#c8643b') + R(x - 11, 140, 22, 5, '#d9774a', 1.5));
    const body =
      R(0, 0, 400, 240, `url(#${id}b)`, 0, NS) + bricks +
      // stone oven
      G(R(38, 58, 24, 52, '#a89379') + R(34, 52, 32, 8, '#8d7760', 2) +
        P('M4 214V150Q4 104 50 104Q96 104 96 150V214Z', '#c9b49a')) +
      [[20, 130], [36, 116], [64, 116], [80, 132], [16, 160], [84, 162], [20, 190], [82, 192], [50, 122]]
        .map(([x, y]) => E(x, y, 7, 4.5, '#b39c80', ' stroke="#9c8569" stroke-width="1.5"')).join('') +
      C(50, 192, 30, `url(#${id}f)`, NS) +
      G(P('M24 214V178Q24 156 50 156Q76 156 76 178V214Z', '#3b2418') +
        P('M34 206q-4 -14 6 -24q2 8 6 10q2 -8 8 -12q8 10 2 26z', '#ff8a3d', ' stroke-width="2"') +
        P('M42 206q-2 -8 4 -13q2 6 4 6q4 -4 4 -6q4 6 0 13z', '#ffd23f', NS) +
        R(30, 204, 40, 7, '#7a4a2a', 3) + R(0, 210, 100, 8, '#8d7760', 2)) +
      W('M-4 40Q200 84 404 40', sk(O, 2)) + `<g stroke="none">${glows}</g>` + G(bulbs, 1.8) +
      shelf(312, 96, 82, '#7a4a2a') + bottle(326, '#3f6b45') + bottle(342, '#8e2b3a') + bottle(358, '#3f6b45') +
      G(R(371, 76, 18, 20, '#c9e3a6', 4) + R(370, 71, 20, 6, '#d6342c', 2) +
        [[376, 84], [384, 86], [379, 91]].map(([x, y]) => C(x, y, 3, '#6a8f3a', ' stroke-width="1.2"')).join('')) +
      shelf(312, 157, 82, '#7a4a2a') + herb(330) + herb(354) + herb(378) +
      wains(208, '#5f7f4a', '#7a4a2a', '#53703f', 40);
    return { defs, body };
  },

  tacos(id) {
    const wall = '#f8d77e';
    const defs = pat(id + 't', 24, 24, '<rect width="24" height="24" fill="#f9f3e6"/><path d="M12 5l7 7-7 7-7-7z" fill="#5b8fcf"/><path d="M0 0h5a5 5 0 0 1-5 5zM24 0v5a5 5 0 0 1-5-5zM0 24v-5a5 5 0 0 1 5 5zM24 24h-5a5 5 0 0 1 5-5z" fill="#7fb0dd"/><circle cx="12" cy="12" r="2.4" fill="#f4c542"/><path d="M0 23.5H24M23.5 0V24" stroke="#e6d9c0"/>') +
      `<clipPath id="${id}c"><path d="${arch(17, 79, 66, 152)}"/></clipPath>`;
    const fc = ['#ff5d8f', '#2ec4b6', '#ff9f1c', '#9b5de5', '#7bd389'], fd = ['', '', '', '', ''];
    let holes = '';
    for (let i = 0; i < 16; i++) {
      const x = 4 + i * 25, t = (x + 14) / 408, y = Math.round((1 - t) ** 2 * 38 + 2 * t * (1 - t) * 60 + t * t * 38);
      fd[i % 5] += `M${x} ${y}h20v20l-2.5 4-2.5-4-2.5 4-2.5-4-2.5 4-2.5-4-2.5 4-2.5-4z`;
      holes += `M${x + 7} ${y + 9}a3 3 0 1 0 6 0a3 3 0 1 0-6 0zM${x + 4} ${y + 16}h2v2h-2zM${x + 14} ${y + 16}h2v2h-2z`;
    }
    const flags = fd.map((d, i) => P(d, fc[i])).join('') + P(holes, wall, NS);
    let chili = '';
    for (let i = 0; i < 9; i++) {
      const y = 70 + i * 10, s = i % 2 ? 1 : -1;
      chili += P(`M316 ${y}q${s * 14} 2 ${s * 12} 14q${s * -4} -2 ${s * -12} -14z`, i % 3 === 1 ? '#b8241c' : '#d6342c', ' stroke-width="2"') +
        W(`M316 ${y}l${s * 3} -2`, sk('#3f7f3a', 2.5));
    }
    const body =
      R(0, 0, 400, 240, wall, 0, NS) +
      [[150, 90, 14], [250, 120, 10], [120, 170, 12], [280, 70, 9], [210, 150, 8], [60, 20, 10]]
        .map(([x, y, r]) => E(x, y, r, r * 0.6, '#f0c86a', NS)).join('') +
      W('M-4 38Q200 60 404 38', sk(O, 2)) + G(flags, 2) +
      // arched window with desert view
      G(P(arch(10, 86, 58, 156), '#c8643b')) +
      `<g clip-path="url(#${id}c)">${R(10, 60, 80, 100, '#ffb366', 0, NS) + R(10, 60, 80, 30, '#ffd27a', 0, NS) +
        C(58, 108, 10, '#fff0a8', NS) + P('M10 160V122H28L34 116H50L56 126H90V160Z', '#e8956a', NS) +
        P('M10 160V134H22L28 130H40L46 138H90V160Z', '#c9603e', NS) +
        P('M70 136v-14q0 -3 3 -3t3 3v14zM73 126h-5v-6', '#3f7f3a', NS)}</g>` +
      G(P(arch(17, 79, 66, 152), 'none')) + G(R(6, 150, 84, 8, '#d9774a', 2)) +
      // potted cactus
      G(R(39, 118, 16, 52, '#5fae5a', 8) + P('M41 146h-8q-6 0 -6 -6v-12', 'none', sk('#5fae5a', 7)) +
        P('M53 138h8q6 0 6 -6v-10', 'none', sk('#5fae5a', 7))) +
      G(W('M41 146h-8q-6 0 -6 -6v-12M53 138h8q6 0 6 -6v-10', ' stroke-width="1.2" opacity=".6"')) +
      C(47, 117, 5, '#ff5d8f', ' stroke-width="2"') +
      G(P('M28 176h38l-5 32h-28z', '#c8643b') + R(26, 168, 42, 10, '#d9774a', 2) + W('M32 190l5 -5 5 5 5 -5 5 5 5 -5 5 5', sk('#f8efe0', 2.2))) +
      // sombrero + ristra
      T(362, 104, G(W('M0 -36v6') + E(0, 0, 34, 9, '#f4c542') + P('M-16 0Q-14 -32 0 -32Q14 -32 16 0Z', '#f4c542') +
        W('M-14 -10l5 -4 5 4 5 -4 5 4 5 -4 4 4', sk('#d6342c', 3)) + E(0, 1, 26, 4, '#e0a92e', NS))) +
      G(W('M316 62V160', sk('#b98a5a', 2))) + G(chili, 2) + G(P('M312 162l4 -4 4 4-4 8z', '#3f7f3a')) +
      shelf(330, 170, 64, '#a0683c') +
      G(P('M346 170q-10 -2 -10 -14q0 -10 8 -14v-6h8v6q8 4 8 14q0 12 -10 14z', '#c8643b') + W('M338 152h18', sk('#f8efe0', 2)) +
        P('M370 170l-3 -16h20l-3 16z', '#d9774a') + R(366, 151, 22, 5, '#c8643b', 1.5)) +
      R(0, 208, 400, 32, `url(#${id}t)`, 0, NS) + G(R(-4, 203, 408, 7, '#2a9d8f'));
    return { defs, body };
  },

  desserts(id) {
    const defs = pat(id + 's', 26, 40, '<rect width="26" height="40" fill="#ffd6e8"/><rect width="13" height="40" fill="#ffe6f1"/>');
    const mac = (x, y, col) => G(E(x, y + 4, 11, 4.5, col) + R(x - 10, y - 1.5, 20, 3.5, '#fffaf0', 1.5, ' stroke-width="1.5"') + E(x, y - 4, 11, 4.5, col), 2);
    let tower = '';
    [[5, 0], [4, 1], [3, 2], [2, 3], [1, 4]].forEach(([k, r]) => {
      for (let j = 0; j < k; j++) tower += C(336 + (j - (k - 1) / 2) * 9, 162 - r * 9, 5, ['#f7a8c9', '#a8e0c9', '#d3c0f2', '#ffe08a'][(j + r) % 4]);
    });
    const body =
      R(0, 0, 400, 240, `url(#${id}s)`, 0, NS) + awning('#9fdcc4', '#fffaf5', 50) +
      // cake under a glass dome, macarons, candy jar
      `<g transform="translate(0 16)">` + shelf(6, 112, 86, '#c98f6a') +
      G(R(43, 98, 6, 14, '#f2c14e') + E(46, 110, 12, 3, '#f2c14e') + E(46, 97, 24, 3.5, '#f2c14e') +
        R(30, 74, 32, 22, '#ffb3cf', 4) + R(30, 81, 32, 5, '#fffaf0', 0, ' stroke-width="1.5"') +
        P('M30 78q0 -4 4 -4h24q4 0 4 4q-4 6 -7 0q-4 6 -8 0q-4 6 -8 0q-4 6 -9 0z', '#fffaf0', ' stroke-width="2"') +
        C(46, 69, 4.5, '#e63946')) +
      G(P('M20 97Q20 50 46 50Q72 50 72 97', '#e8f7ff', ' opacity=".35"') + W('M20 97Q20 50 46 50Q72 50 72 97') +
        C(46, 47, 3.5, '#f2c14e') + W('M28 84Q28 62 40 57', sk('#fff', 3) + ' opacity=".8"')) +
      shelf(6, 172, 86, '#c98f6a') + mac(28, 164, '#f7a8c9') + mac(28, 153, '#a8e0c9') + mac(28, 142, '#d3c0f2') + mac(28, 131, '#ffe08a') +
      G(R(56, 140, 26, 32, '#e8f7ff', 6, ' opacity=".9"') + R(54, 134, 30, 7, '#f26d9b', 2) +
        [[62, 160, '#ff5d8f'], [72, 164, '#2ec4b6'], [66, 152, '#ffd23f'], [76, 154, '#9b5de5'], [62, 166, '#7bd389']]
          .map(([x, y, c]) => C(x, y, 3.2, c, ' stroke-width="1.5"')).join('')) + '</g>' +
      // cupcake picture
      T(352, 102, G(E(0, 0, 28, 34, '#f2c14e') + E(0, 0, 21, 27, '#fff3f8') +
        P('M-12 2h24l-4 18h-16z', '#8fd3c1') + W('M-6 4l1 14M0 4v14M6 4l-1 14', ' stroke-width="1.5"') +
        E(0, -4, 14, 6, '#ff9ec7') + E(0, -11, 10, 5, '#ff9ec7') + E(0, -17, 6, 4, '#ff9ec7') + C(0, -23, 3, '#e63946')), 0.82) +
      `<g transform="translate(0 12)">` + shelf(310, 172, 84, '#c98f6a') + G(tower, 1.8) + G(C(336, 120, 3, '#f26d9b')) +
      G(E(374, 170, 14, 3, '#fffaf0') + P('M364 152h20q0 14 -10 16q-10 -2 -10 -16z', '#fffaf0') + W('M384 156q6 0 5 6q-1 3 -5 3') +
        W('M366 157h16', sk('#f7a8c9', 2.5))) +
      W('M370 146q-3 -4 0 -8M377 146q-3 -4 0 -8', sk('#fff', 2) + ' opacity=".9"') + '</g>' +
      R(0, 208, 400, 32, '#a8e0c9', 0, NS) + W([...Array(20)].map((_, i) => `M${i * 20 + 10} 214V240`).join(''), sk('#93cfb6', 2)) +
      G(R(-4, 203, 408, 7, '#fffaf5'));
    return { defs, body };
  },

  burgers(id) {
    const defs = glow(id + 'g', '#fff1c4', 0.6) +
      pat(id + 'k', 28, 28, '<rect width="28" height="28" fill="#f4f4f0"/><rect width="14" height="14" fill="#2b2b33"/><rect x="14" y="14" width="14" height="14" fill="#2b2b33"/>');
    const neon = (d, col) => W(d, sk(col, 10) + ' opacity=".25" stroke-linecap="round" stroke-linejoin="round"') +
      W(d, sk(col, 4.5) + ' stroke-linecap="round" stroke-linejoin="round"') + W(d, sk('#fff', 1.5) + ' opacity=".8" stroke-linecap="round"');
    let star = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 21;
      star += `${i ? 'L' : 'M'}${n(354 + Math.cos(a) * r)} ${n(72 + Math.sin(a) * r)}`;
    }
    const body =
      R(0, 0, 400, 240, '#cfe2fb', 0, NS) + W([...Array(10)].map((_, i) => `M${i * 40 + 20} 0V196`).join(''), sk('#c3d8f4', 3)) +
      pendant(128, 50, '#e63946', id + 'g') + pendant(272, 50, '#e63946', id + 'g') +
      G(C(200, 54, 15, '#fffaf0') + C(200, 54, 15, 'none', sk('#e63946', 3)) + W('M200 54V45M200 54l7 4') + C(200, 54, 1.8, O, NS)) +
      neon('M24 76Q24 52 48 52Q72 52 72 76ZM22 85q6 -5 13 0t13 0t13 0t13 0M26 94H70Q70 104 60 104H36Q26 104 26 94Z', '#ff4f9a') +
      neon(star + 'Z', '#36d8f0') +
      // jukebox
      G(P('M14 210V150Q14 114 50 114Q86 114 86 150V210Z', '#e85d4a') + P('M23 152Q23 124 50 124Q77 124 77 152V160H23Z', '#ffd27a') +
        W('M36 158V136M50 158V128M64 158V136', sk('#ff4f9a', 3.5)) + W('M43 158V131M57 158V131', sk('#36d8f0', 3.5)) +
        R(28, 166, 44, 16, '#3a3f58', 3) + E(42, 174, 9, 4, '#1d1f2a', ' stroke-width="1.5"') + E(58, 174, 9, 4, '#1d1f2a', ' stroke-width="1.5"') +
        R(26, 186, 48, 20, '#c9ced6', 3) + W('M32 191H68M32 196H68M32 201H68', ' stroke-width="1.5"') +
        W('M18 150V206M82 150V206', sk('#ffd27a', 2.5))) +
      // milkshake poster
      G(R(318, 110, 66, 80, '#fffaf0', 3) + R(325, 117, 52, 66, '#ffd84d', 2, ' stroke-width="1.5"') +
        W('M356 134l10 -18', sk('#e63946', 4)) + P('M340 140H362L358 172H344Z', '#ff9ec7') + R(338, 136, 26, 5, '#fffaf0', 2) +
        E(343, 132, 6, 5, '#fffaf0') + E(351, 129, 7, 6, '#fffaf0') + E(359, 132, 6, 5, '#fffaf0') + C(351, 121, 4, '#e63946') +
        E(351, 174, 10, 3, '#c9ced6')) +
      R(0, 194, 400, 5, '#e8edf3', 0, NS) + R(0, 199, 400, 8, '#e63946', 0, NS) +
      R(0, 210, 400, 30, `url(#${id}k)`, 0, NS) + G(R(-4, 205, 408, 6, '#c9ced6')) + W('M0 199H400', sk(O, 1.5));
    return { defs, body };
  },

  fruit(id) {
    const defs = pat(id + 'p', 120, 22, '<rect width="120" height="22" fill="#ecd3a0"/><path d="M0 21H120M40 0V21M100 0V21" stroke="#d8b47e" stroke-width="2"/>');
    const apples = [16, 34, 52, 70].map((x, i) => C(x, 168 - (i % 2) * 3, 9, i % 2 ? '#e0463a' : '#f06a4a') + W(`M${x} ${159 - (i % 2) * 3}l2 -5`, ' stroke-width="2"')).join('') +
      [25, 43, 61].map(x => C(x, 160, 8, '#f4a23a')).join('');
    let grapes = '';
    [[336, 162], [346, 162], [356, 162], [341, 154], [351, 154], [346, 147], [330, 168], [362, 168]].forEach(([x, y]) => (grapes += C(x, y, 5.5, '#8e4fb8', ' stroke-width="2"')));
    const body =
      R(0, 0, 400, 240, `url(#${id}p)`, 0, NS) + awning('#5bab5a', '#fffaf0', 50) +
      // chalk board with fruit pictograms
      `<g transform="translate(0 -18)">` + G(W('M48 92L30 104M48 92L66 104', ' stroke-width="2"') + C(48, 91, 2.5, '#a0683c') + R(10, 104, 76, 52, '#a0683c', 4) + R(15, 109, 66, 42, '#3c4a3e', 2) +
        C(30, 130, 8, 'none', sk('#ff8a8a', 2.5)) + W('M30 122l2 -5', sk('#a6e39a', 2.5)) +
        W('M48 122q-4 10 2 16q8 2 10 -6q-8 -2 -12 -10z', sk('#ffe17a', 2.5)) +
        [[68, 124], [64, 132], [72, 132], [68, 139]].map(([x, y]) => C(x, y, 3, 'none', sk('#d0a8ff', 2))).join('')) + '</g>' +
      G([[6, 70, -20], [14, 80, 10], [8, 92, -10], [392, 70, 20], [386, 82, -10]].map(([x, y, a]) => E(x, y, 5, 9, '#5fa14a', ` transform="rotate(${a} ${x} ${y})"`)).join(''), 2) +
      G(apples) + G(R(6, 172, 84, 38, '#c08a4e', 3) + W('M6 185H90M6 197H90', ' stroke-width="1.8"') + R(36, 178, 24, 22, '#e7c28a', 2, ' stroke-width="1.5"') +
        C(48, 189, 5, '#e0463a', ' stroke-width="1.5"')) +
      // hanging scale with bananas
      `<g transform="translate(0 8)">` + G(W('M352 50V60') + C(352, 72, 13, '#fffaf0') + W('M352 72l6 -7', sk('#e63946', 2.5)) + C(352, 72, 1.6, O, NS) +
        W('M352 85L334 112M352 85L370 112M352 85V112', ' stroke-width="1.6"') +
        P('M336 108q8 -8 16 -10q-10 6 -12 14z', '#ffd23f', ' stroke-width="2"') + P('M344 110q8 -10 18 -12q-12 8 -12 16z', '#ffe066', ' stroke-width="2"') +
        P('M330 112H374Q370 124 352 124Q334 124 330 112Z', '#c9ced6')) + '</g>' +
      // pineapple & grapes crate
      G(P('M380 146l-8 -14 8 6 0 -12 4 12 6 -8 -4 16z', '#5fae5a') + E(381, 158, 10, 13, '#f0b429') +
        W('M373 152l14 12M373 162l12 -10M376 147l11 8', ' stroke-width="1.5"')) +
      G(grapes) + G(R(318, 172, 76, 38, '#c08a4e', 3) + W('M318 185H394M318 197H394', ' stroke-width="1.8"') +
        P('M352 180q8 0 8 9q-8 0 -8 -9z', '#7cb85c', ' stroke-width="1.5"')) +
      wains(210, '#7fb46a', '#5e8f4a', '#6fa45c', 20);
    return { defs, body };
  },

  noodles(id) {
    const defs = glow(id + 'g', '#ff9a5a', 0.6) + pat(id + 's', 14, 240, '<rect width="14" height="240" fill="#6f5ea8"/><path d="M13 0V240" stroke="#5f4f96" stroke-width="2"/>');
    let panels = '';
    for (let i = 0; i < 4; i++) panels += R(108 + i * 46, 37, 43, 44, '#2b2f73', 2);
    const tag = (x, pic) => G(W(`M${x} 96v6`) + C(x, 96, 2, '#c08552') + R(x - 11, 102, 22, 30, '#e9c58f', 3) + pic, 2);
    const stool = x => G(R(x - 2.5, 190, 5, 50, '#3d2a52', 1) + E(x, 222, 10, 3, 'none', sk(O, 2.5)) + E(x, 189, 15, 5, '#c0392b'));
    const body =
      R(0, 0, 400, 240, `url(#${id}s)`, 0, NS) +
      lantern(40, 66, '#e2513f', id + 'g', 16, 21) + lantern(360, 66, '#e2513f', id + 'g', 16, 21) +
      // noren curtain
      G(W('M104 0V34M296 0V34') + panels + R(100, 32, 200, 7, '#8a5a34', 3)) + W('M108 74H151M154 74H197M200 74H243M246 74H289', sk('#fff', 2) + ' opacity=".5"') +
      `<g transform="translate(0 12)">` + W('M184 42H216Q214 56 200 56Q186 56 184 42Z', sk('#fff', 3) + ' stroke-linejoin="round"') +
      W('M206 44l14 -14M210 44l14 -12M193 37q-3 -4 0 -8M200 37q-3 -4 0 -8', sk('#fff', 2.5) + ' stroke-linecap="round"') + '</g>' +
      // steaming pots on shelf
      shelf(6, 152, 86, '#8a5a34') +
      G(R(14, 120, 34, 32, '#c9ced6', 3) + E(31, 120, 18, 4, '#b0b5c0') + R(28, 112, 6, 5, '#7d8290', 1.5) +
        W('M14 128h-4M48 128h4', ' stroke-width="3"') + R(56, 128, 28, 24, '#d8a25a', 3) + E(70, 128, 15, 3.5, '#c08a45') +
        W('M56 134h-4M84 134h4', ' stroke-width="3"')) +
      W('M24 106q-5 -7 0 -13t0 -13M36 106q-5 -7 0 -13t0 -13M66 120q-5 -7 0 -13t0 -13M76 120q-5 -7 0 -13', sk('#fff', 3) + ' opacity=".75" stroke-linecap="round"') +
      // menu tags with pictograms
      tag(326, P('M318 114h16q-1 9 -8 9q-7 0 -8 -9z', '#fffaf0', ' stroke-width="1.8"') + W('M329 112l6 -7', ' stroke-width="1.8"')) +
      tag(352, P('M343 120q0 -10 9 -10q9 0 9 10z', '#fff4e0', ' stroke-width="1.8"') + W('M347 112l1 3M352 110v4M357 112l-1 3', ' stroke-width="1.4"')) +
      tag(378, E(378, 117, 7, 8, '#fffaf0', ' stroke-width="1.8"') + C(378, 119, 3.5, '#f4b13a', ' stroke-width="1.4"')) +
      shelf(312, 178, 82, '#8a5a34') +
      G(R(324, 156, 16, 22, '#c0392b', 3) + W('M327 156l-3 -16M331 156l-1 -18M335 156l2 -17M338 156l4 -14', sk('#e9c58f', 2.5)) +
        W('M324 166h16', sk('#f4c542', 2))) +
      G([170, 162, 154].map((y, i) => P(`M${356 + i} ${y}h${28 - 2 * i}q-2 8 ${-(14 - i)} 8q${-(12 - i)} 0 ${-(14 - i)} -8z`, '#fffaf0') +
        W(`M${358 + i} ${y + 3}h${24 - 2 * i}`, sk('#3a6ea5', 2))).join(''), 2) +
      wains(206, '#4a3566', '#8a5a34', '#3d2a57', 20) + stool(24) + stool(66);
    return { defs, body };
  },

  breakfast(id) {
    const defs = glow(id + 'g', '#fff1b0', 0.6) + glow(id + 'u', '#fff6c8', 0.9) +
      pat(id + 'd', 20, 20, '<rect width="20" height="20" fill="#fff0b8"/><circle cx="10" cy="10" r="1.8" fill="#f6dc8c"/><circle cx="0" cy="0" r="1.8" fill="#f6dc8c"/><circle cx="20" cy="20" r="1.8" fill="#f6dc8c"/><circle cx="0" cy="20" r="1.8" fill="#f6dc8c"/><circle cx="20" cy="0" r="1.8" fill="#f6dc8c"/>') +
      pat(id + 'q', 8, 8, '<rect width="8" height="8" fill="#fffaf0"/><rect width="4" height="8" fill="#e54848" opacity=".45"/><rect width="8" height="4" fill="#e54848" opacity=".45"/>') +
      `<clipPath id="${id}c"><rect x="18" y="62" width="64" height="86"/></clipPath>`;
    const mug = (x, col) => G(W(`M${x} 68v5`, ' stroke-width="2"') + W(`M${x + 8} 80q7 0 7 6t-7 6`, ' stroke-width="3"') + R(x - 8, 73, 16, 20, col, 3) +
      R(x - 5, 76, 3, 12, '#fff', 1.5, ' opacity=".4" stroke="none"'));
    const body =
      R(0, 0, 400, 240, `url(#${id}d)`, 0, NS) +
      pendant(136, 50, '#f4a63a', id + 'g') + pendant(264, 50, '#f4a63a', id + 'g') +
      // sunrise window
      G(R(12, 56, 76, 98, '#fffaf0', 3)) +
      `<g clip-path="url(#${id}c)">${R(18, 62, 64, 86, '#ffe7b0', 0, NS) + R(18, 112, 64, 40, '#ffcf96', 0, NS) +
        C(50, 122, 36, `url(#${id}u)`, NS) + C(50, 124, 16, '#ffd23f', NS) + E(32, 96, 10, 4, '#fff', NS) + E(70, 100, 8, 3.5, '#fff', NS) +
        E(28, 152, 34, 18, '#8cc58a', NS) + E(76, 154, 30, 16, '#74b06d', NS)}</g>` +
      G(R(18, 62, 64, 86, 'none') + R(18, 84, 64, 4, '#fffaf0', 0, ' stroke-width="1.5"') + R(48, 62, 4, 24, '#fffaf0', 0, ' stroke-width="1.5"')) +
      G(P('M4 52H26Q20 92 26 112Q16 122 18 162H4Z', `url(#${id}q)`) + P('M96 52H74Q80 92 74 112Q84 122 82 162H96Z', `url(#${id}q)`) +
        R(20, 108, 9, 7, '#e54848', 2) + R(71, 108, 9, 7, '#e54848', 2) +
        R(0, 48, 100, 6, '#c08a4e', 3) + R(8, 154, 84, 8, '#fffaf0', 2) +
        P('M60 154l-2 -10h14l-2 10z', '#d9774a') + W('M65 144v-6', ' stroke-width="2"') + C(65, 136, 4.5, '#e54848') + C(65, 136, 1.8, '#ffd23f', NS)) +
      // mug rack
      G(R(316, 60, 74, 10, '#c08a4e', 3)) + mug(331, '#2a9d8f') + mug(353, '#e85d4a') + mug(375, '#f4c542') +
      // toaster & jam
      shelf(312, 138, 82, '#c08a4e') +
      G(R(330, 102, 10, 16, '#e3a55b', 3) + R(342, 98, 10, 20, '#e3a55b', 3) + R(320, 112, 40, 26, '#d9dde3', 9) +
        R(360, 120, 4, 8, O, 1) + W('M326 120q4 -4 8 -4', sk('#fff', 2.5) + ' opacity=".8"')) +
      G(R(366, 116, 16, 22, '#d6342c', 3) + R(365, 111, 18, 6, `url(#${id}q)`, 2) + R(384, 124, 9, 14, '#f4a23a', 2) + R(383, 120, 11, 5, `url(#${id}q)`, 1.5)) +
      shelf(312, 188, 82, '#c08a4e') +
      G(P('M334 188l-3 -14h18l-3 14z', '#2a9d8f') + P('M340 174q-10 -4 -12 -16q10 2 12 16z', '#5fa14a') + P('M340 174q10 -6 10 -18q-10 4 -10 18z', '#6fb35a') +
        P('M340 174q-2 -12 2 -22q4 12 -2 22z', '#7cc268')) +
      G(P('M362 188q0 -18 14 -18q14 0 14 18z', '#e3a55b') + W('M370 178l3 -4M377 177l3 -4M384 179l2 -3', ' stroke-width="2"')) +
      R(0, 208, 400, 32, '#fffaf0', 0, NS) + W([...Array(40)].map((_, i) => `M${i * 10 + 5} 212V240`).join(''), sk('#efe3c8', 1.5)) +
      G(R(-4, 203, 408, 7, '#e9b84a'));
    return { defs, body };
  },
};

// ---------------------------------------------------------------- shared floor props
const pot = (w, h, col, rim) => P(`M${-w / 2} ${-h}h${w}l${-w * 0.12} ${h}h${-w * 0.76}z`, col) + R(-w / 2 - 3, -h - 6, w + 6, 8, rim, 2);
const plantLeaves = (col1, col2) =>
  [[-14, -34, -35], [14, -34, 35], [-6, -46, -12], [8, -50, 15], [0, -38, 0], [-18, -50, -40], [18, -52, 40]]
    .map(([x, y, a], i) => E(x, y, 7, 15, i % 2 ? col1 : col2, ` transform="rotate(${a} ${x} ${y})"`)).join('');
const basket = (w, h, col) => P(`M${-w / 2} ${-h}H${w / 2}L${w / 2 - 6} 0H${-w / 2 + 6}Z`, col) +
  W(`M${-w / 2 + 2} ${-h * 0.66}H${w / 2 - 2}M${-w / 2 + 4} ${-h * 0.33}H${w / 2 - 4}`, ' stroke-width="1.6"');
const crate = (w, h, col) => R(-w / 2, -h, w, h, col, 3) + W(`M${-w / 2} ${-h * 0.66}H${w / 2}M${-w / 2} ${-h * 0.33}H${w / 2}`, ' stroke-width="1.8"');
function catSit(col, chest, ear) {
  return G(P('M12 -4q26 0 20 -28q-2 -4 -6 -2q4 20 -14 22z', col) +
    P('M-18 0Q-22 -34 0 -38Q22 -34 18 0Z', col) + E(0, -16, 8, 13, chest, NS) +
    P('M-13 -52l-1 -16 12 8z', col) + P('M13 -52l1 -16 -12 8z', col) + C(0, -46, 15, col) +
    P('M-11 -56l-1 -7 5 4z', ear, NS) + P('M11 -56l1 -7 -5 4z', ear, NS) +
    C(-5.5, -47, 2.2, O, NS) + C(5.5, -47, 2.2, O, NS) + P('M-2 -42h4l-2 2.5z', '#f08ca0', ' stroke-width="1.2"') +
    W('M-3 -38q1.5 1.5 3 0q1.5 1.5 3 0M-9 -42l-9 -2M9 -42l9 -2M-9 -40l-9 2M9 -40l9 2', ' stroke-width="1.3"') +
    E(-7, -1, 5.5, 3, chest) + E(7, -1, 5.5, 3, chest), 2.5);
}
// ---------------------------------------------------------------- floors
const FLOORS = {
  sushi(id) {
    const defs = pat(id + 'w', 20, 10, `<rect width="20" height="10" fill="#e6eef0"/><path d="M0 10a10 10 0 0 1 20 0M4 10a6 6 0 0 1 12 0M8 10a2 2 0 0 1 4 0M-10 5a10 10 0 0 1 20 0M-6 5a6 6 0 0 1 12 0M10 5a10 10 0 0 1 20 0M14 5a6 6 0 0 1 12 0" fill="none" stroke="#9ab8cf" stroke-width="1.4"/>`);
    let straw = '';
    for (let x = 36; x < 366; x += 7) straw += `M${x} 22V278`;
    const bamboo = G(
      [[-12, -118, 7], [0, -96, 7], [12, -130, 7]].map(([x, top, w]) => R(x - w / 2, top, w, -top - 22, '#86c262', 3) +
        W(`M${x - w / 2} ${top + 26}h${w}M${x - w / 2} ${top + 52}h${w}M${x - w / 2} ${top + 78}h${w}`, ' stroke-width="1.6"')).join('') +
      [[-22, -116, -40], [-4, -124, 20], [22, -130, 40], [8, -100, 30], [-20, -90, -30], [24, -110, 50]]
        .map(([x, y, a]) => E(x, y, 4, 12, '#5fa14a', ` transform="rotate(${a} ${x} ${y})"`)).join('') +
      pot(46, 26, '#3f4a5a', '#56627a'), 2.3);
    const lanternStone = G(R(-17, -8, 34, 8, '#a7a39a', 2) + R(-6, -36, 12, 28, '#bdb8ad') + R(-14, -56, 28, 20, '#bdb8ad', 3) +
      R(-6, -52, 12, 12, '#ffd46b', 2) + P('M-24 -55L0 -72L24 -55Z', '#8f8a80') + C(0, -75, 4, '#8f8a80'), 2.3);
    const tea = G(R(-36, -30, 72, 40, '#b9433a', 12) + W('M-30 -10h60', sk('#d6675b', 2)) + C(-36, -30, 4, '#f4c542') + C(36, -30, 4, '#f4c542') +
      C(-36, 10, 4, '#f4c542') + C(36, 10, 4, '#f4c542') + R(-22, -22, 44, 24, '#7a4a2a', 4) + E(-6, -10, 9, 8, '#5f8f6b') +
      C(-6, -18, 2.5, '#4c7558') + R(8, -16, 9, 9, '#f3efe6', 2), 2.3);
    const body =
      G(R(24, 10, 352, 280, '#d8cf92', 8)) + W(straw, sk('#cbbf7c', 1.5)) +
      G(R(24, 10, 352, 14, '#3f5e46', 4) + R(24, 276, 352, 14, '#3f5e46', 4)) +
      R(62, 40, 276, 220, `url(#${id}w)`, 14, ' opacity=".32"') + R(62, 40, 276, 220, 'none', 14, sk('#3a6ea5', 3) + ' opacity=".35"') +
      sh(36, 292, 30) + T(36, 292, bamboo) + sh(36, 186, 24) + T(36, 186, lanternStone) +
      sh(352, 278, 40) + T(352, 266, tea) + sh(362, 198, 16) +
      T(362, 198, G(W('M0 -40Q-10 -64 -22 -72M0 -44Q8 -66 20 -76M0 -40Q4 -56 -2 -82', sk('#7a4a2a', 3)) +
        [[-22, -72], [-14, -62], [20, -76], [12, -64], [-2, -82], [2, -60]].map(([x, y]) => C(x, y, 4.5, '#f7a8c9')).join('') +
        P('M-10 0Q-16 -20 -6 -36H6Q16 -20 10 0Z', '#3a6ea5') + W('M-12 -14Q0 -9 12 -14', sk('#fffaf0', 2.5)) + E(0, -36, 7, 2.5, '#2d5a8a'), 2.3));
    return { defs, body };
  },

  pizza(id) {
    const defs = pat(id + 'k', 24, 24, '<rect width="24" height="24" fill="#f3e3cf"/><rect width="12" height="12" fill="#c84b3c"/><rect x="12" y="12" width="12" height="12" fill="#c84b3c"/><rect width="24" height="24" fill="#c84b3c" opacity=".18"/>');
    let fringe = '';
    for (let x = 34; x <= 366; x += 8) fringe += `M${x} 14v-8M${x} 286v8`;
    const tomatoes = [[-14, -28, 10], [4, -30, 10], [18, -25, 9], [-4, -40, 9], [12, -42, 8]]
      .map(([x, y, r]) => C(x, y, r, '#e0463a') + P(`M${x - 4} ${y - r + 1}l4 3 4 -3`, '#5fa14a', ' stroke-width="1.8"')).join('');
    const sack = G(P('M-22 0Q-27 -30 -15 -46L-19 -56H19L15 -46Q27 -30 22 0Z', '#f3ead8') + W('M-15 -46H15', sk('#a0683c', 3)) +
      W('M0 -10V-34M0 -18l-6 -5M0 -18l6 -5M0 -26l-6 -5M0 -26l6 -5', sk('#e0b25a', 2.5)) + E(0, -55, 14, 3, '#fffaf0'), 2.3);
    const barrel = G(P('M-22 0Q-27 -26 -22 -52H22Q27 -26 22 0Z', '#a5683b') + R(-24, -46, 48, 5, '#6b6b73', 2) + R(-25, -12, 50, 5, '#6b6b73', 2) +
      W('M-8 -52Q-10 -26 -8 0M8 -52Q10 -26 8 0', ' stroke-width="1.6"') + E(0, -52, 22, 5, '#c08552'), 2.3);
    const body =
      W(fringe, sk('#f3e3cf', 2.5)) + G(R(26, 14, 348, 272, `url(#${id}k)`, 6)) +
      R(60, 44, 280, 212, '#f3e3cf', 10, ' opacity=".55" stroke="none"') + G(R(60, 44, 280, 212, 'none', 10), 2, ' opacity=".4"') +
      sh(40, 290, 30) + T(40, 290, G(tomatoes + basket(56, 26, '#c8945a'), 2.3)) +
      sh(36, 196, 24) + T(36, 196, sack) +
      sh(360, 290, 28) + T(360, 290, G(plantLeaves('#5fa14a', '#7cc268') + pot(40, 26, '#c8643b', '#d9774a'), 2.3)) +
      sh(362, 196, 26) + T(362, 196, barrel);
    return { defs, body };
  },

  tacos(id) {
    const defs = pat(id + 's', 400, 46, '<rect width="400" height="46" fill="#f8efe0"/><rect y="0" width="400" height="10" fill="#e63946"/><rect y="10" width="400" height="5" fill="#f4a261"/><rect y="19" width="400" height="7" fill="#2a9d8f"/><rect y="26" width="400" height="3" fill="#f6e05e"/><rect y="33" width="400" height="6" fill="#7b2cbf"/>');
    let fringe = '';
    for (let y = 22; y <= 278; y += 8) fringe += `M22 ${y}h-10M378 ${y}h10`;
    const cactus = G(E(0, -48, 22, 24, '#5fae5a') + W('M-11 -68Q-16 -48 -11 -28M0 -72V-24M11 -68Q16 -48 11 -28', ' stroke-width="1.6"') +
      C(-4, -74, 5, '#ff5d8f') + C(5, -73, 4, '#ff9f1c') +
      pot(46, 28, '#c8643b', '#d9774a') + W('M-16 -14l6 -6 6 6 6 -6 6 6 6 -6', sk('#f8efe0', 2.2)), 2.3);
    const sombrero = G(E(0, 0, 38, 12, '#f4c542') + E(0, 0, 26, 7, '#e0a92e', NS) + P('M-15 0Q-14 -30 0 -30Q14 -30 15 0Z', '#f4c542') +
      W('M-14 -8l5 -4 5 4 5 -4 5 4 5 -4 4 4', sk('#d6342c', 3)), 2.3);
    const maraca = (a, col) => `<g transform="rotate(${a})">${E(0, -36, 11, 14, col) + R(-3, -24, 6, 24, '#c08552', 2) +
      W('M-9 -36h18', sk('#fff', 2.5)) + C(0, -42, 2.5, '#fff', NS)}</g>`;
    const pear = G(E(-8, -44, 12, 16, '#5fae5a') + E(10, -52, 11, 15, '#6fbf62') + E(0, -70, 10, 13, '#5fae5a') + C(0, -84, 4, '#e63946') +
      [[-10, -48], [-4, -40], [8, -56], [12, -46], [-2, -72], [3, -66]].map(([x, y]) => C(x, y, 1.2, '#f8efe0', NS)).join('') +
      pot(40, 26, '#d9774a', '#c8643b'), 2.3);
    const body =
      W(fringe, sk('#f8efe0', 2.5)) + G(R(22, 14, 356, 272, `url(#${id}s)`, 4)) +
      R(60, 42, 280, 216, '#f8efe0', 10, ' opacity=".72" stroke="none"') +
      sh(38, 292, 28) + T(38, 292, cactus) + sh(352, 284, 40) + T(352, 282, sombrero) +
      T(38, 200, G(maraca(-20, '#ff5d8f') + maraca(18, '#2ec4b6'), 2.3)) + sh(362, 200, 24) + T(362, 200, pear);
    return { defs, body };
  },

  desserts(id) {
    const heart = (cx, cy, s) => `M${cx} ${cy + 110 * s}C${cx - 190 * s} ${cy} ${cx - 160 * s} ${cy - 110 * s} ${cx - 85 * s} ${cy - 115 * s}C${cx - 35 * s} ${cy - 118 * s} ${cx} ${cy - 80 * s} ${cx} ${cy - 60 * s}C${cx} ${cy - 80 * s} ${cx + 35 * s} ${cy - 118 * s} ${cx + 85 * s} ${cy - 115 * s}C${cx + 160 * s} ${cy - 110 * s} ${cx + 190 * s} ${cy} ${cx} ${cy + 110 * s}Z`;
    const box = (w, h, col, rib) => R(-w / 2, -h, w, h, col, 2) + R(-4, -h, 8, h, rib, 0, ' stroke-width="1.6"') + R(-w / 2 - 2, -h - 7, w + 4, 8, col, 2) +
      P(`M0 ${-h - 7}q-12 -12 -14 -2q2 4 14 2q12 2 14 -2q-2 -10 -14 2z`, rib, ' stroke-width="1.8"');
    const pouf = G(E(0, -6, 34, 10, '#f7a8c9') + R(-31, -20, 62, 12, '#fffaf0', 6) + E(0, -24, 34, 12, '#f7a8c9') + E(-10, -28, 10, 3, '#fff', ' opacity=".5" stroke="none"'), 2.3);
    const balloons = G(W('M0 0Q-14 -30 -16 -60M0 0Q2 -36 4 -74M0 0Q14 -30 18 -56', ' stroke-width="1.5"') +
      E(-16, -72, 12, 14, '#d3c0f2') + E(18, -68, 12, 14, '#a8e0c9') + E(4, -88, 13, 15, '#f7a8c9') +
      E(0, 0, 5, 3.5, '#f26d9b') + E(0, -93, 3, 5, '#fff', ' opacity=".6" stroke="none"'), 2.3);
    const topiary = G(W('M0 -24V-46', sk('#7a4a2a', 3.5)) + C(0, -58, 18, '#6fb35a') + C(-6, -64, 4, '#f7a8c9', NS) + C(7, -54, 4, '#f7a8c9', NS) +
      C(4, -68, 3, '#fffaf0', NS) + pot(30, 22, '#f7a8c9', '#fffaf0'), 2.3);
    const defs = '';
    const body =
      G(P(heart(200, 160, 1.08), '#f7a8c9')) + P(heart(200, 160, 0.9), '#ffd6e8', ' opacity=".9"') +
      P(heart(200, 160, 0.9), 'none', sk('#fffaf5', 4) + ' stroke-dasharray="2 9" stroke-linecap="round"') +
      sh(38, 292, 34) + T(38, 292, G(box(52, 26, '#a8e0c9', '#f26d9b') + T(4, -34, box(34, 20, '#f7a8c9', '#fffaf0')), 2.3)) +
      sh(358, 288, 36) + T(358, 288, pouf) + sh(36, 210, 8) + T(36, 210, balloons) + sh(362, 196, 18) + T(362, 196, topiary);
    return { defs, body };
  },

  burgers(id) {
    const defs = pat(id + 'k', 40, 40, '<rect width="40" height="40" fill="#efefe9"/><rect width="20" height="20" fill="#34343c"/><rect x="20" y="20" width="20" height="20" fill="#34343c"/>');
    const crateB = G([-18, -6, 6, 18].map(x => R(x - 4, -44, 8, 20, '#7fb88a', 3) + R(x - 2.5, -50, 5, 7, '#7fb88a', 1.5) + R(x - 3.5, -53, 7, 4, '#e63946', 1.5)).join('') +
      R(-30, -26, 60, 26, '#e63946', 3) + R(-20, -18, 40, 9, '#fffaf0', 4, ' stroke-width="1.6"') + W('M-14 -13.5h28', sk('#e63946', 2.5)), 2.3);
    const gum = G(R(-12, -6, 24, 6, '#c9ced6', 2) + P('M-10 -6l3 -26h14l3 26z', '#e63946') + R(-4, -20, 8, 8, '#c9ced6', 2) +
      C(0, -50, 19, '#e8f6ff') + [[-8, -46, '#ffd23f'], [0, -42, '#36d8f0'], [8, -47, '#ff4f9a'], [-3, -52, '#7bd389'], [6, -56, '#ff9f1c'], [-9, -57, '#9b5de5'], [1, -62, '#e63946']]
        .map(([x, y, c]) => C(x, y, 4, c, ' stroke-width="1.4"')).join('') + R(-8, -72, 16, 6, '#e63946', 3) + E(-8, -58, 3, 6, '#fff', ' opacity=".7" stroke="none"'), 2.3);
    const dog = G(W('M16 -8q16 -4 18 -20', sk(O, 8)) + W('M16 -8q16 -4 18 -20', sk('#e8c391', 4)) +
      P('M-20 0Q-22 -36 0 -40Q22 -36 20 0Z', '#e8c391') + E(0, -18, 9, 13, '#fff4e0', NS) +
      E(0, -54, 17, 15, '#e8c391') + P('M-13 -64q-14 0 -12 22q8 2 12 -10z', '#9c6a3c') + P('M13 -64q14 0 12 22q-8 2 -12 -10z', '#9c6a3c') +
      E(0, -47, 9, 7, '#fff4e0') + E(0, -51, 3.5, 2.5, O) + C(-6, -57, 2.2, O, NS) + C(6, -57, 2.2, O, NS) + E(2, -41, 3, 4, '#f08ca0', ' stroke-width="1.5"') +
      W('M-12 -38q12 7 24 0', sk('#e63946', 4)) + C(0, -34, 3, '#f4c542', ' stroke-width="1.5"') +
      E(-8, -1, 6, 3.5, '#e8c391') + E(8, -1, 6, 3.5, '#e8c391'), 2.3);
    const snake = G([[-10, -60, -10], [0, -74, 0], [10, -58, 12], [-4, -48, -4], [6, -66, 6]]
      .map(([x, y, a]) => P(`M${x - 5} -18Q${x - 7} ${y + 20} ${x} ${y}Q${x + 7} ${y + 20} ${x + 5} -18Z`, '#4f8f4a', ` transform="rotate(${a} ${x} -18)"`)).join('') +
      W('M-6 -40l2 6M6 -46l-2 6', sk('#a9d48f', 1.6)) + pot(32, 22, '#fffaf0', '#e63946'), 2.3);
    const body =
      R(0, 0, 400, 300, `url(#${id}k)`, 0, ' opacity=".9"') +
      G(R(54, 26, 292, 248, '#6fb5ae', 18)) + R(66, 38, 268, 224, 'none', 12, sk('#e8f4f2', 3) + ' opacity=".7"') +
      R(80, 52, 240, 196, '#8cc7c0', 10, ' opacity=".6"') +
      sh(40, 292, 32) + T(40, 292, crateB) + sh(36, 200, 16) + T(36, 200, gum) + sh(358, 292, 26) + T(358, 292, dog) +
      sh(364, 196, 18) + T(364, 196, snake);
    return { defs, body };
  },

  fruit(id) {
    const defs = pat(id + 'j', 12, 12, '<rect width="12" height="12" fill="#ddc086"/><path d="M0 3H12M0 9H12" stroke="#cfae6e" stroke-width="2.5"/><path d="M3 0V12M9 0V12" stroke="#e8d09c" stroke-width="1.5"/>');
    const melon = (x, y) => E(x, y, 20, 13, '#4f9a45') + W(`M${x - 14} ${y - 6}q14 -6 28 0M${x - 18} ${y + 1}h36M${x - 14} ${y + 8}q14 6 28 0`, sk('#2f6b2a', 2.2));
    const fruits = [[-16, -30, '#f4a23a'], [0, -33, '#e0463a'], [16, -30, '#f4a23a'], [-8, -40, '#e0463a'], [8, -41, '#8fcf5a']]
      .map(([x, y, c]) => C(x, y, 9.5, c) + W(`M${x} ${y - 9}l2 -4`, ' stroke-width="2"')).join('');
    const bananas = G(R(-24, -20, 48, 20, '#c08a4e', 3) + W('M-24 -10H24', ' stroke-width="1.8"') +
      P('M-18 -20q2 -20 22 -24q-14 10 -14 24z', '#ffd23f') + P('M-8 -20q4 -22 24 -22q-14 8 -16 22z', '#ffe066') +
      P('M2 -20q6 -18 22 -16q-12 4 -14 16z', '#ffd23f') + R(2, -46, 5, 6, '#7a4a2a', 2), 2.3);
    const can = G(W('M14 -24l14 -20', sk(O, 7)) + W('M14 -24l14 -20', sk('#5bab5a', 3)) + E(29, -45, 4, 3, '#4a8f4a') +
      R(-16, -34, 32, 34, '#5bab5a', 5) + W('M-12 -36Q0 -52 12 -36', ' stroke-width="3.5"') + R(-10, -26, 6, 18, '#fff', 3, ' opacity=".35" stroke="none"'), 2.3);
    const body =
      G(R(24, 12, 352, 276, `url(#${id}j)`, 12)) + G(R(36, 24, 328, 252, 'none', 8, sk('#a8823f', 3)), 2, ' stroke-dasharray="6 6"') +
      R(62, 42, 276, 216, '#ddc086', 8, ' opacity=".55"') +
      sh(40, 292, 34) + T(40, 292, G(melon(-12, -30) + melon(12, -36) + crate(64, 28, '#c08a4e'), 2.3)) +
      sh(360, 290, 30) + T(360, 290, G(fruits + basket(58, 26, '#c8945a'), 2.3)) +
      sh(36, 198, 26) + T(36, 198, bananas) + sh(360, 198, 22) + T(360, 198, can);
    return { defs, body };
  },

  noodles(id) {
    const defs = glow(id + 'g', '#ffd27a', 0.7) + pat(id + 'm', 400, 8, '<rect width="400" height="8" fill="#c9a26b"/><path d="M0 7H400" stroke="#b18a55" stroke-width="2"/>');
    const andon = C(0, -40, 34, `url(#${id}g)`, NS) + G(R(-16, -66, 32, 54, '#ffe7b0', 2) + W('M-16 -48H16M-16 -30H16M0 -66V-12', sk('#a0683c', 2)) +
      R(-19, -70, 38, 6, '#7a4a2a', 2) + R(-19, -14, 38, 6, '#7a4a2a', 2) + W('M-15 -8V0M15 -8V0', ' stroke-width="3.5"'), 2.3);
    const barrel = G(R(-24, -44, 48, 44, '#f3ead8', 5) + R(-25, -40, 50, 6, '#c8a46a', 2) + R(-25, -10, 50, 6, '#c8a46a', 2) +
      C(0, -22, 8, '#d6342c', ' stroke-width="2"') + E(0, -44, 24, 5, '#e3d6bb') + W('M-24 -22h-6M24 -22h6', sk('#c8a46a', 3)), 2.3);
    const umbrella = G(P('M-3 -80L-12 -20H12L3 -80Z', '#d6342c') + W('M-6 -60L-9 -24M0 -78V-22M6 -60L9 -24', sk('#a02a22', 1.6)) +
      W('M0 -80V-90', sk('#7a4a2a', 3)) + P('M-14 0V-30H14V0Z', '#5b5b63') + W('M-14 -20H14M-14 -10H14', sk('#7d7d88', 2)) + W('M0 -18q8 4 12 -6', sk('#7a4a2a', 3)), 2.3);
    const body =
      G(R(24, 12, 352, 276, '#b9433a', 10)) + R(36, 24, 328, 252, `url(#${id}m)`, 4) +
      R(62, 42, 276, 216, '#c9a26b', 6, ' opacity=".55"') + W('M36 24H364M36 276H364', sk(O, 2)) +
      sh(38, 292, 28) + T(38, 292, andon) + sh(36, 198, 30) + T(36, 198, barrel) +
      sh(358, 290, 28) + T(358, 290, catSit('#8d8f9e', '#fffaf0', '#f08ca0')) + sh(362, 200, 18) + T(362, 200, umbrella);
    return { defs, body };
  },

  breakfast(id) {
    const rings = ['#d9774a', '#f4d28a', '#e9a15a', '#f8e6b8', '#d9774a', '#f4d28a', '#f8e6b8'];
    const rug = rings.map((c, i) => E(200, 150, 186 - i * 14, 140 - i * 14, c, i ? NS : '')).join('');
    const loaf = G(W('M-14 -24l-8 -34M2 -24l8 -36', sk(O, 9)) + W('M-14 -24l-8 -34M2 -24l8 -36', sk('#e3a55b', 5)) +
      W('M-17 -44l4 -2M-15 -36l4 -2M5 -46l4 1M7 -38l4 1', sk('#a8642c', 1.6)) + E(6, -28, 16, 10, '#d48a45') +
      W('M-2 -32l4 -4M5 -33l4 -4M12 -31l3 -4', sk('#f8d9a6', 2)) + basket(58, 26, '#c8945a'), 2.3);
    const cat = G(E(0, -14, 34, 16, '#f4a23a') + W('M-30 -10q-2 14 24 12q20 0 30 -6', sk(O, 9)) + W('M-30 -10q-2 14 24 12q20 0 30 -6', sk('#f4a23a', 5)) +
      W('M-12 -28q4 6 0 14M4 -30q4 6 0 14M18 -26q4 6 0 12', sk('#d9822a', 3)) +
      P('M-34 -24l0 -14 9 7z', '#f4a23a') + P('M-16 -26l4 -12 4 10z', '#f4a23a') + E(-24, -16, 14, 12, '#f4a23a') +
      W('M-31 -17q3 2 6 0M-21 -17q3 2 6 0', ' stroke-width="1.6"') + P('M-24 -12h3l-1.5 2z', '#f08ca0', ' stroke-width="1"') +
      E(-24, -9, 5, 3, '#fff4e0', NS), 2.3);
    const fig = G(W('M0 -24V-86', sk('#7a4a2a', 3.5)) +
      [[-14, -50, -40], [14, -58, 40], [-12, -78, -30], [12, -88, 30], [0, -100, 0], [-16, -66, -60], [16, -72, 60]]
        .map(([x, y, a]) => E(x, y, 9, 13, '#5fa14a', ` transform="rotate(${a} ${x} ${y})"`)).join('') +
      pot(34, 26, '#fffaf0', '#2a9d8f'), 2.3);
    const milk = G([-14, 0, 14].map(x => R(x - 6, -50, 12, 30, '#fffaf0', 4) + R(x - 4, -56, 8, 8, '#fffaf0', 2) + R(x - 4.5, -58, 9, 4, '#2a9d8f', 1.5)).join('') +
      crate(48, 26, '#c08a4e'), 2.3);
    const defs = '';
    const body = G(E(200, 150, 186, 140, 'none')) + rug + G(E(200, 150, 186, 140, 'none'), 2, ' opacity=".5"') +
      E(200, 150, 92, 68, '#f8e6b8', ' opacity=".6"') +
      sh(40, 290, 32) + T(40, 290, loaf) + sh(358, 284, 38) + T(360, 286, cat) + sh(36, 206, 20) + T(36, 206, fig) + sh(360, 196, 26) + T(360, 196, milk);
    return { defs, body };
  },
};

const pick = (table, themeId) => (table[themeId] ? themeId : 'sushi');

export function wallSvg(themeId) {
  const t = pick(WALLS, themeId);
  const { defs, body } = WALLS[t](`w-${t}-`);
  return svg('wall-art', '0 0 400 240', 'xMidYMax slice', defs, body);
}

export function floorSvg(themeId) {
  const t = pick(FLOORS, themeId);
  const { defs, body } = FLOORS[t](`f-${t}-`);
  return svg('floor-art', '0 0 400 300', 'xMidYMid slice', defs, body);
}
