// Food set B2: four more dishes per theme (burgers, fruit, noodles, breakfast). Same flat bold icon
// style as set-b.js, viewBox 0 0 100 100: flat colours, one darker shade shape, one white highlight,
// bold dark outline. No gradients, no ids.
const O = '#4a2a18';
const S = `stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const SH = '<ellipse cx="50" cy="89" rx="32" ry="6" fill="rgba(60,30,10,.25)"/>';
const f = n => +n.toFixed(1);
const W = (x, y, rx, ry, r = 0, o = 0.85) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
const F = (d, fill, shade = '') => `<path d="${d}" fill="${fill}"/>${shade}<path d="${d}" fill="none" ${S}/>`;
const sh = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const cres = (cx, cy, rx, ry, fill, a0 = -15, a1 = 155, k = 1.3) => {
  const p = a => [cx + Math.cos((a * Math.PI) / 180) * rx, cy + Math.sin((a * Math.PI) / 180) * ry];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `<path d="M${f(x0)} ${f(y0)} A${rx} ${ry} 0 0 1 ${f(x1)} ${f(y1)} Q${f(cx + rx * 0.1)} ${f(cy + ry * k)} ${f(x0)} ${f(y0)}Z" fill="${fill}"/>`;
};
const E = (cx, cy, rx, ry, fill, shade) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>${shade ? cres(cx, cy, rx, ry, shade) : ''}<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${S}/>`;
const stick = (d, w, fill) =>
  `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 10}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dots = (pts, rx, ry, fill) => pts.map(([x, y, a = 0]) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${a ? ` transform="rotate(${a} ${x} ${y})"` : ''}/>`).join('');
const blob = (cx, cy, rx, ry, n, amp, rot = 0) => {
  const pt = (a, k) => `${f(cx + Math.cos(a) * rx * k)} ${f(cy + Math.sin(a) * ry * k)}`;
  let d = `M${pt(rot, 1)}`;
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i / n) * Math.PI * 2, a1 = rot + ((i + 1) / n) * Math.PI * 2;
    d += ` Q${pt((a0 + a1) / 2, 1 + amp)} ${pt(a1, 1)}`;
  }
  return d + 'Z';
};
// full ellipse as a path (for even-odd rings)
const ell = (x, y, a, b) => `M${f(x - a)} ${f(y)} A${f(a)} ${f(b)} 0 1 0 ${f(x + a)} ${f(y)} A${f(a)} ${f(b)} 0 1 0 ${f(x - a)} ${f(y)}Z`;

// one golden onion ring seen from above: side band, dark hole, crumbs
const ring = (cx, cy, rx, ry, r) => {
  const hx = rx * 0.48, hy = ry * 0.42;
  const crumbs = [0.6, 1.9, 2.9, 4.1, 5.3].map((a, i) =>
    [f(cx + Math.cos(a) * rx * 0.74), f(cy + Math.sin(a) * ry * 0.72), i * 30]);
  return `<g transform="rotate(${r} ${cx} ${cy})">
<path d="M${cx - rx} ${cy} V${cy + 7} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + 7} V${cy}Z" fill="#c4701e" ${S}/>
<ellipse cx="${cx}" cy="${cy}" rx="${f(hx)}" ry="${f(hy)}" fill="#6e3612"/>
<path fill-rule="evenodd" d="${ell(cx, cy, rx, ry)} ${ell(cx, cy, hx, hy)}" fill="#f7b843" ${S}/>
${dots(crumbs, 2.4, 1.6, '#d98a24')}</g>`;
};

const burgers = [
  // 0 onion rings: three stacked golden rings
  `${SH}
${ring(50, 66, 43, 16, 0)}
${ring(47, 45, 39, 15, -7)}
${ring(54, 24, 35, 14, 7)}
${W(30, 22, 5, 2.2, -10)}`,

  // 1 milkshake: footed glass, pink shake, whipped cream, cherry, striped straw
  `${SH}
${stick('M60 34 L74 10', 5, '#fff')}
<path d="M60 34 L74 10" fill="none" stroke="#e8233f" stroke-width="5" stroke-dasharray="5 6"/>
${F('M44 70 H56 V80 H44Z', '#ffd0e0')}
${F('M28 87 Q28 79 50 79 Q72 79 72 87Z', '#ffd0e0')}
${F('M20 38 H80 L68 72 Q66 75 62 75 H38 Q34 75 32 72Z', '#ff7fb0',
    sh('M66 38 H80 L68 72 Q66 75 62 75 H56Z', '#e2558a') + sh('M23 46 H77 L75.2 52 H24.8Z', '#fff'))}
${F('M16 40 Q10 30 22 27 Q22 16 36 19 Q42 10 54 15 Q68 11 70 24 Q86 25 84 40Z', '#fffaf4',
    sh('M84 40 Q86 30 76 26 Q78 36 60 40Z', '#ecdccc'))}
${stick('M50 13 Q53 4 61 4', 3, '#6b8a2a')}
${E(47, 17, 8.5, 8.5, '#e8233f', '#b5122c')}
${W(44, 14, 2.5, 1.8, -35, 0.95)}
${W(28, 56, 2.2, 7, -15)}`,

  // 2 corn dog on a stick with a mustard zigzag
  `${SH}
<g transform="rotate(-35 50 50)">
${stick('M4 50 H32', 6, '#f0d29a')}
${F('M38 33 H80 Q97 33 97 50 Q97 67 80 67 H38 Q21 67 21 50 Q21 33 38 33Z', '#e3923a',
    sh('M22 56 Q58 64 96 56 Q93 67 80 67 H38 Q25 67 22 56Z', '#b8641e'))}
<path d="M32 44 L39 54 L46 44 L53 54 L60 44 L67 54 L74 44 L81 54 L87 46" fill="none" stroke="#ffe24a" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
${W(40, 38.5, 9, 2.2)}</g>`,

  // 3 mac and cheese in a green paper cup
  `${SH}
${F('M12 50 Q8 38 20 34 Q22 20 38 22 Q46 12 60 18 Q76 16 78 30 Q92 34 88 50Z', '#ffb52a',
    sh('M88 50 Q92 38 82 33 Q82 44 60 50Z', '#e88a10'))}
${[['M24 40 Q26 30 36 32', 0], ['M44 30 Q52 22 60 30', 0], ['M64 40 Q70 32 78 38', 0], ['M38 46 Q46 38 54 44', 0], ['M30 27 Q36 20 44 24', 0]].map(([d]) =>
    `<path d="${d}" fill="none" stroke="#c96a0a" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffd25a" stroke-width="4" stroke-linecap="round"/>`).join('')}
${F('M10 48 H90 L79 87 H21Z', '#33a86a',
    sh('M76 48 H90 L79 87 H68Z', '#1f7f4c') + sh('M13.4 60 H86.6 L84.3 68 H15.7Z', '#fff'))}
<rect x="6" y="44" width="88" height="9" rx="4.5" fill="#fff" ${S}/>
${W(22, 34, 5, 2.5, -30)}`,
];

const fruit = [
  // 0 cherries: pair on joined stems with a leaf
  `${SH}
${stick('M30 58 Q34 30 58 10', 3.5, '#6b8a2a')}
${stick('M70 52 Q66 28 58 10', 3.5, '#6b8a2a')}
<path d="M58 11 Q72 -1 90 8 Q80 24 58 11Z" fill="#4fb83a" ${S}/>
${E(30, 68, 20, 19, '#d8173a', '#9c0d28')}
${E(70, 63, 20, 19, '#e01f44', '#9c0d28')}
${W(22, 61, 4, 6, 30)}${W(62, 56, 4, 6, 30)}`,

  // 1 pear: green-yellow, narrow top, wide bottom, stem and leaf
  `${SH}
${stick('M50 22 Q50 13 45 6', 4, '#7a4a22')}
<path d="M50 16 Q60 2 82 7 Q74 25 50 16Z" fill="#4fb83a" ${S}/>
${F('M50 20 Q38 20 36 34 Q34 46 24 54 Q10 66 18 79 Q28 90 50 88 Q72 90 82 79 Q90 66 76 54 Q66 46 64 34 Q62 20 50 20Z', '#b9d636',
    cres(50, 70, 32, 17, '#8aac1c', -10, 165, 1.25))}
${dots([[40, 46], [60, 54], [36, 70], [66, 72], [52, 64]], 1.5, 1.5, '#7f9a1c')}
${W(32, 64, 4.5, 9, 25)}`,

  // 2 lemon: pointed ends, bright yellow, leaf
  `${SH}
<g transform="rotate(-18 50 56)">
${F('M6 56 Q8 49 15 47 Q24 27 50 27 Q76 27 85 47 Q92 49 94 56 Q92 63 85 65 Q76 85 50 85 Q24 85 15 65 Q8 63 6 56Z', '#ffe23a',
    sh('M16 64 Q50 74 86 62 Q78 85 50 85 Q22 85 16 64Z', '#e6b414'))}
${dots([[34, 44], [60, 40], [72, 54], [44, 58]], 1.5, 1.5, '#e0b010')}
${W(32, 40, 9, 3.5, -12)}</g>
<path d="M62 30 Q66 10 88 6 Q90 26 62 30Z" fill="#4fb83a" ${S}/>
<path d="M64 28 Q72 18 84 11" fill="none" stroke="#2f8a2a" stroke-width="3" stroke-linecap="round"/>`,

  // 3 peach: peachy with rosy blush, deep cleft, two leaves
  `${SH}
<path d="M50 24 Q40 6 20 8 Q26 26 50 24Z" fill="#4fb83a" ${S}/>
<path d="M50 24 Q60 4 82 8 Q76 28 50 24Z" fill="#3e9a2a" ${S}/>
${F('M50 26 Q32 16 18 28 Q4 42 10 62 Q18 86 50 87 Q82 86 90 62 Q96 42 82 28 Q68 16 50 26Z', '#ffc38a',
    sh('M54 30 Q66 20 80 28 Q94 40 90 62 Q82 86 50 87 Q66 66 54 30Z', '#ff7a78'))}
<path d="M50 27 Q38 46 46 76" fill="none" stroke="#d94a52" stroke-width="4.5" stroke-linecap="round"/>
${W(24, 46, 4.5, 9, 25)}`,
];

const noodles = [
  // 0 spring roll: crispy cylinder, cut end with filling, chili sauce dish
  `${SH}
<ellipse cx="72" cy="78" rx="22" ry="9" fill="#fff" ${S}/>
<ellipse cx="72" cy="77" rx="14" ry="5" fill="#ee3b2e"/>
<g transform="rotate(-28 50 48)">
${F('M20 34 H84 Q94 34 94 48 Q94 62 84 62 H20Z', '#eaa53a',
    sh('M20 55 Q60 60 93 54 Q91 62 84 62 H20Z', '#bf7420'))}
<path d="M38 35 L46 61 M60 35 L68 61" fill="none" stroke="#c98426" stroke-width="3.5" stroke-linecap="round"/>
${dots([[30, 42], [52, 44], [76, 41], [86, 48]], 2.4, 1.6, '#ffd27a')}
<ellipse cx="20" cy="48" rx="9" ry="14" fill="#fff0c8" ${S}/>
<ellipse cx="20" cy="48" rx="5" ry="9.5" fill="#5cc23a"/>
<path d="M19 42 Q22 46 19 50 M21 50 Q18 53 21 56" fill="none" stroke="#ff8a2a" stroke-width="3" stroke-linecap="round"/>
${W(56, 38.5, 9, 2)}</g>`,

  // 1 tempura shrimp: bumpy golden batter, red tail fan
  `${SH}
<g transform="rotate(-40 48 52)">
${F('M78 52 L96 37 Q100 52 96 67Z', '#ff5a36', sh('M78 52 L96 52 L96 67Z', '#d43a1e'))}
<path d="M84 50 L95 44 M84 54 L95 60" fill="none" stroke="#b52a14" stroke-width="3" stroke-linecap="round"/>
${F(blob(45, 52, 37, 17, 13, 0.13), '#f6c24e', cres(45, 52, 35, 16, '#d8952a'))}
${dots([[26, 46], [40, 42], [56, 45], [68, 50], [34, 56], [52, 55]], 2.4, 1.7, '#fff0b0')}
${W(22, 47, 5, 2.4, -10)}</g>`,

  // 2 donburi: black lacquer bowl, rice, beef slices, egg yolk, scallion
  `${SH}
<path d="M8 50 Q10 24 50 21 Q90 24 92 50Z" fill="#fffaf0" ${S}/>
<path d="M14 46 Q14 32 28 31 Q36 24 46 30 Q56 26 60 34 Q52 44 40 42 Q30 50 14 46Z" fill="#a4512a" ${S3}/>
<path d="M58 44 Q62 30 74 31 Q86 30 88 44 Q78 50 58 44Z" fill="#a4512a" ${S3}/>
<path d="M22 40 Q30 36 38 38 M66 38 Q74 35 82 39" fill="none" stroke="#d98a5c" stroke-width="3" stroke-linecap="round"/>
<circle cx="50" cy="40" r="9" fill="#ffaa1a" ${S3}/>
${dots([[34, 31, 30], [70, 28, -30], [62, 50, 10]], 3, 1.8, '#5cc23a')}
${F('M6 47 A44 13 0 0 0 94 47 Q92 84 64 87 H36 Q8 84 6 47Z', '#2e2a36', sh('M11 68 Q50 80 89 68 Q83 85 64 87 H36 Q17 85 11 68Z', '#1b1922'))}
<path d="M12 60 Q50 72 88 60" fill="none" stroke="#e0402e" stroke-width="4.5" stroke-linecap="round"/>
${W(47, 37, 2.5, 1.8, -30, 0.95)}
${W(17, 56, 2.5, 5, -30, 0.6)}`,

  // 3 mochi trio on a red lacquer tray: green, white, pink with dusting
  `${SH}
<ellipse cx="50" cy="78" rx="46" ry="10" fill="#c8352a" ${S}/>
<path d="M10 78 Q50 90 90 78" fill="none" stroke="#9e2219" stroke-width="3" stroke-linecap="round"/>
${F('M10 70 Q8 50 30 48 Q52 48 52 70 Q32 78 10 70Z', '#9fd46a', sh('M10 64 Q30 72 52 64 L52 70 Q32 78 10 70Z', '#74ad40'))}
${F('M48 70 Q46 50 70 48 Q92 48 90 70 Q70 78 48 70Z', '#fffaf2', sh('M48 64 Q70 72 90 64 L90 70 Q70 78 48 70Z', '#e2d6c2'))}
${F('M27 50 Q25 22 50 20 Q75 22 73 50 Q50 60 27 50Z', '#ffadc6', sh('M27.5 42 Q50 52 72.5 42 L73 50 Q50 60 27 50Z', '#ee7fa2'))}
${dots([[40, 30], [58, 28], [50, 40], [64, 40], [20, 58], [38, 60], [62, 60], [80, 58]], 1.4, 1.4, '#fff')}
${W(36, 29, 4, 2.5, -30, 0.9)}`,
];

const breakfast = [
  // 0 blueberry muffin: pleated blue cup, domed golden top, berries
  `${SH}
${F('M20 52 H80 L72 87 H28Z', '#4aa8e8', sh('M69 52 H80 L72 87 H63Z', '#2a7fc4'))}
<path d="M33 56 L36 84 M44 56 L45 84 M56 56 L55 84 M67 56 L64 84" fill="none" stroke="#2a7fc4" stroke-width="3.5" stroke-linecap="round"/>
${F('M10 54 Q6 44 15 40 Q15 12 50 11 Q85 12 85 40 Q94 44 90 54 Q50 62 10 54Z', '#eba548',
    sh('M85 40 Q94 44 90 54 Q50 62 10 54 Q60 54 85 40Z', '#c97a24'))}
${[[34, 26], [58, 20], [70, 36], [44, 42], [24, 44]].map(([x, y]) =>
    `<circle cx="${x}" cy="${y}" r="5.5" fill="#3a3a9e" ${S3}/>`).join('')}
${W(28, 22, 6, 2.6, -30)}`,

  // 1 cereal bowl: turquoise bowl, milk, colourful loops, spoon
  `${SH}
${stick('M66 40 L86 8', 5, '#cfd8de')}
<ellipse cx="50" cy="44" rx="44" ry="13" fill="#fff" ${S}/>
${[[24, 42, '#ff4f8a'], [40, 38, '#ffd23a'], [58, 40, '#5cc23a'], [74, 45, '#ff8a2a'], [34, 49, '#9b6ad8'], [52, 49, '#3aa0e8']].map(([x, y, c]) =>
    `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="5" fill="${c}" ${S3}/><ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.6" fill="${O}"/>`).join('')}
${F('M6 44 A44 13 0 0 0 94 44 Q92 84 64 87 H36 Q8 84 6 44Z', '#2fb3a6', sh('M11 66 Q50 78 89 66 Q83 85 64 87 H36 Q17 85 11 66Z', '#1f8a80'))}
<path d="M14 58 Q50 70 86 58" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>
${W(17, 52, 2.5, 4, -30)}`,

  // 2 orange juice: tall glass, striped straw, orange wheel on the rim
  `${SH}
${stick('M54 46 L68 10', 5, '#fff')}
<path d="M54 46 L68 10" fill="none" stroke="#3fae3a" stroke-width="5" stroke-dasharray="5 6"/>
${F('M22 22 H78 L71 83 Q70 87 66 87 H34 Q30 87 29 83Z', '#ff9a1c',
    sh('M22 22 H78 L77.1 30 H22.9Z', '#e8f6fb') + sh('M66 30 H77.1 L71 83 Q70 87 66 87 H60Z', '#e2700a'))}
<path d="M23 30 H77" fill="none" stroke="#fff1c0" stroke-width="3" stroke-linecap="round"/>
<circle cx="25" cy="22" r="16" fill="#ff8a10" ${S}/>
<circle cx="25" cy="22" r="10.5" fill="#ffc94a"/>
<path d="M25 12 V32 M15 22 H35 M18 15 L32 29 M32 15 L18 29" stroke="#fff3c0" stroke-width="2.5" stroke-linecap="round"/>
${W(33, 50, 2.5, 10, -5)}`,

  // 3 avocado toast: sourdough slice, fanned avocado slices, egg yolk
  `${SH}
${F('M7 58 Q5 28 40 26 Q50 22 64 26 Q95 28 93 56 Q93 86 50 86 Q7 88 7 58Z', '#b8692a',
    sh('M8 66 Q14 86 50 86 Q90 86 92 66 Q50 82 8 66Z', '#8e4a18'))}
<path d="M15 57 Q14 36 42 34 Q50 31 62 34 Q86 36 85 56 Q85 77 50 78 Q15 79 15 57Z" fill="#f2cf8e"/>
${[[22, 60], [32, 55], [42, 51], [52, 47]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(-25) scale(1.3)">
<path d="M0 -17 Q13 -9 13 0 Q13 9 0 17 Q5 0 0 -17Z" fill="#a8dc5a" stroke="#4a2a18" stroke-width="2.8" stroke-linejoin="round"/>
<path d="M3 -13 Q10 -7 10 0 Q10 7 3 13" fill="none" stroke="#3e8a24" stroke-width="3" stroke-linecap="round"/></g>`).join('')}
<path d="M58 62 Q56 46 72 46 Q88 44 88 60 Q90 76 72 76 Q58 76 58 62Z" fill="#fff" ${S3}/>
<circle cx="73" cy="61" r="9" fill="#ffaa1a" ${S3}/>
${dots([[24, 66], [44, 70], [56, 66]], 1.3, 1.3, '#d9302a')}
${W(70, 57, 2.6, 1.8, -30, 0.95)}`,
];

export const SYMBOLS = { burgers, fruit, noodles, breakfast };
