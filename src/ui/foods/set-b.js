// Food set B: burgers, fruit, noodles, breakfast. Flat bold icon style, viewBox 0 0 100 100.
// Each string is the inner markup of one dish: flat colours, one darker shade shape, one white highlight,
// bold dark outline. No gradients, no ids.
const O = '#4a2a18';
const S = `stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const SH = '<ellipse cx="50" cy="89" rx="32" ry="6" fill="rgba(60,30,10,.25)"/>';
const f = n => +n.toFixed(1);
// small flat white highlight
const W = (x, y, rx, ry, r = 0, o = 0.85) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
// flat fill, optional shade drawn inside, then the bold outline on top
const F = (d, fill, shade = '') => `<path d="${d}" fill="${fill}"/>${shade}<path d="${d}" fill="none" ${S}/>`;
const sh = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
// darker crescent along the lower side of an ellipse
const cres = (cx, cy, rx, ry, fill, a0 = -15, a1 = 155, k = 1.3) => {
  const p = a => [cx + Math.cos((a * Math.PI) / 180) * rx, cy + Math.sin((a * Math.PI) / 180) * ry];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `<path d="M${f(x0)} ${f(y0)} A${rx} ${ry} 0 0 1 ${f(x1)} ${f(y1)} Q${f(cx + rx * 0.1)} ${f(cy + ry * k)} ${f(x0)} ${f(y0)}Z" fill="${fill}"/>`;
};
// outlined ellipse with shade crescent
const E = (cx, cy, rx, ry, fill, shade) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>${shade ? cres(cx, cy, rx, ry, shade) : ''}<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${S}/>`;
// thick outlined stick (straw, bone, skewer)
const stick = (d, w, fill) =>
  `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 10}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dots = (pts, rx, ry, fill) => pts.map(([x, y, a = 0]) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${a ? ` transform="rotate(${a} ${x} ${y})"` : ''}/>`).join('');
// crispy blob: n points on an ellipse, each edge bulging outwards
const blob = (cx, cy, rx, ry, n, amp, rot = 0) => {
  const pt = (a, k) => `${f(cx + Math.cos(a) * rx * k)} ${f(cy + Math.sin(a) * ry * k)}`;
  let d = `M${pt(rot, 1)}`;
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i / n) * Math.PI * 2, a1 = rot + ((i + 1) / n) * Math.PI * 2;
    d += ` Q${pt((a0 + a1) / 2, 1 + amp)} ${pt(a1, 1)}`;
  }
  return d + 'Z';
};
// diagonal cross-hatch kept inside an ellipse (pineapple)
const hatch = (cx, cy, rx, ry, step, col, w) => {
  let d = '';
  for (const m of [1, -1]) for (let b = -ry * 2; b <= ry * 2; b += step) {
    const A = 1 / (rx * rx) + 1 / (ry * ry), B = (2 * m * b) / (ry * ry), C = (b * b) / (ry * ry) - 1;
    const disc = B * B - 4 * A * C;
    if (disc <= 0) continue;
    const u1 = (-B - Math.sqrt(disc)) / (2 * A), u2 = (-B + Math.sqrt(disc)) / (2 * A);
    if (u2 - u1 < 6) continue;
    d += `M${f(cx + u1)} ${f(cy + m * u1 + b)}L${f(cx + u2)} ${f(cy + m * u2 + b)}`;
  }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
};

const burgers = [
  // 0 cheeseburger
  `${SH}
${F('M10 70 H90 V75 Q90 87 76 87 H24 Q10 87 10 75Z', '#f6a93b', sh('M11 79 Q50 84 89 79 Q87 87 76 87 H24 Q13 87 11 79Z', '#d9822b'))}
<rect x="6" y="56" width="88" height="18" rx="9" fill="#7a3b1e" ${S}/>
<path d="M6 56 H94 L92 63 H76 L70 74 L64 63 H38 L32 72 L26 63 H8Z" fill="#ffcf2e" ${S}/>
<path d="M4 46 H96 L95 52 Q89 61 83 53 Q77 61 71 53 Q65 61 59 53 Q53 61 47 53 Q41 61 35 53 Q29 61 23 53 Q17 61 11 53 Q6 58 4 52Z" fill="#5cc23a" ${S}/>
${F('M8 44 Q8 5 50 5 Q92 5 92 44 Q92 49 87 49 H13 Q8 49 8 44Z', '#f6a93b', sh('M8.5 36 Q50 45 91.5 36 L92 44 Q92 49 87 49 H13 Q8 49 8 44Z', '#dc8a2c'))}
${dots([[38, 21, -25], [54, 15], [68, 24, 25], [50, 30, -5]], 4, 2.4, '#fff6dc')}
${W(24, 22, 6, 3, -35)}`,

  // 1 fries in red carton
  `${SH}
${[[14, 17, -17], [27, 8, -9], [42, 4, -1], [56, 7, 7], [70, 15, 16], [47, 17, 2]].map(([x, y, r]) =>
    `<rect x="${x}" y="${y}" width="13" height="46" rx="4" fill="#ffd23a" ${S} transform="rotate(${r} ${x + 6.5} ${y + 46})"/>`).join('')}
${F('M10 36 Q30 47 50 39 Q70 47 90 36 L78 87 H22Z', '#e8352b',
    sh('M70 42.3 Q80 41.5 90 36 L78 87 H66Z', '#c02419') + sh('M15.6 60 H84.4 L82.2 69 H17.8Z', '#fff'))}
${W(24, 78, 2.5, 5, -13)}`,

  // 2 hot dog
  `${SH}
<path d="M12 54 Q8 28 30 30 H70 Q92 28 88 54Z" fill="#e48a34" ${S}/>
<rect x="4" y="33" width="92" height="23" rx="11.5" fill="#d9452b" ${S}/>
<path d="M17 44 Q22 37 27 44 T37 44 T47 44 T57 44 T67 44 T77 44 T84 44" fill="none" stroke="#ffd23a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
${F('M8 50 Q30 62 50 62 Q70 62 92 50 Q95 86 70 86 H30 Q5 86 8 50Z', '#f6b24a', sh('M9 70 Q12 86 30 86 H70 Q88 86 91 70 Q50 80 9 70Z', '#dc8a2c'))}
${W(25, 67, 7, 2.5, -4)}`,

  // 3 soda cup with straw
  `${SH}
${stick('M56 30 L62 9 L77 5', 6, '#ff4f6d')}
<path d="M24 31 Q26 17 50 17 Q74 17 76 31Z" fill="#fff" ${S}/>
${F('M21 39 H79 L70 87 H30Z', '#3aa0e8', sh('M66 39 H79 L70 87 H60Z', '#2378c0') + sh('M23.8 54 H76.2 L74.3 64 H25.7Z', '#fff'))}
<rect x="15" y="28" width="70" height="11" rx="5.5" fill="#fff" ${S}/>
${W(30, 47, 2.5, 4.5, -10)}`,

  // 4 chicken nuggets
  `${SH}
<path d="M58 30 H90 L85 54 H63Z" fill="#fff" ${S}/>
<ellipse cx="74" cy="30" rx="16" ry="6" fill="#e8233f" ${S}/>
${[[34, 38, 23, 18, 0.4], [27, 66, 22, 18, 1.2], [71, 67, 23, 18, 0.2]].map(([x, y, rx, ry, rot]) => {
    const d = blob(x, y, rx, ry, 9, 0.1, rot);
    return F(d, '#f5b440', cres(x, y, rx * 0.95, ry * 0.95, '#d98a24'))
      + dots([[x - 8, y - 4], [x + 6, y - 7], [x + 2, y + 3]], 2.2, 2.2, '#c9701a');
  }).join('')}
${W(24, 31, 6, 3, -25)}`,

  // 5 triangle sandwich: bread / lettuce / tomato / bread
  `${SH}
<path d="M34 34 Q16 28 14 38 Q3 42 10 50 Q2 58 14 60 L28 52Z" fill="#5cc23a" ${S}/>
<path d="M66 34 Q84 28 86 38 Q97 42 90 50 Q98 58 86 60 L72 52Z" fill="#5cc23a" ${S}/>
<path d="M50 4 L94 81 Q96 87 89 87 H11 Q4 87 6 81Z" fill="#e0a050"/>
<path d="M50 12 L60.6 31 H39.4Z" fill="#fff0c8"/>
<path d="M39.4 31 H60.6 L70.2 48 H29.8Z" fill="#5cc23a"/>
<path d="M29.8 48 H70.2 L78.1 62 H21.9Z" fill="#ee3b2e"/>
<path d="M21.9 62 H78.1 L88 80 H12Z" fill="#fff0c8"/>
<path d="M39.4 31 H60.6 M29.8 48 H70.2 M21.9 62 H78.1" fill="none" ${S3}/>
<path d="M50 4 L94 81 Q96 87 89 87 H11 Q4 87 6 81Z" fill="none" ${S}/>
${W(46, 21, 1.8, 4, 30)}`,

  // 6 fried chicken drumstick
  `${SH}
<g fill="${O}"><circle cx="83" cy="67" r="11"/><circle cx="69" cy="81" r="11"/></g>
${stick('M50 48 L74 72', 12, '#fff4e0')}
<g fill="#fff4e0"><circle cx="83" cy="67" r="6.5"/><circle cx="69" cy="81" r="6.5"/></g>
${F('M6 36 Q6 6 36 5 Q66 5 72 31 Q75 48 64 59 L58 63 Q46 70 34 62 Q8 55 6 36Z', '#d0702e',
    sh('M71 27 Q75 48 64 59 L58 63 Q46 70 34 62 Q60 58 71 27Z', '#a44f1c'))}
${W(22, 21, 8, 4, -32)}`,

  // 7 salad bowl
  `${SH}
${F('M10 52 Q2 36 18 32 Q16 14 34 18 Q42 4 57 12 Q72 4 77 20 Q96 20 90 36 Q98 46 90 52Z', '#5cc23a',
    sh('M90 36 Q98 46 90 52 H10 Q60 50 90 36Z', '#3e9a2a'))}
<circle cx="33" cy="37" r="9" fill="#ee3b2e" ${S}/>
<circle cx="65" cy="30" r="8.5" fill="#ee3b2e" ${S}/>
${F('M6 50 H94 Q93 86 50 87 Q7 86 6 50Z', '#fffaf0', sh('M9 69 Q50 81 91 69 Q85 86 50 87 Q15 86 9 69Z', '#e4d8c4'))}
<path d="M9 59 Q50 70 91 59" fill="none" stroke="#2fb3a6" stroke-width="6" stroke-linecap="round"/>
${W(30, 34, 3, 2, -30)}`,
];

const fruit = [
  // 0 apple: round with stem and leaf
  `${SH}
${stick('M50 30 Q50 18 54 9', 4, '#7a4a22')}
<path d="M54 17 Q64 2 85 8 Q77 27 54 17Z" fill="#5cc23a" ${S}/>
${F('M50 28 Q34 16 20 24 Q4 36 8 58 Q14 82 34 86 Q42 88 50 84 Q58 88 66 86 Q86 82 92 58 Q96 36 80 24 Q66 16 50 28Z', '#e53b2c',
    cres(50, 55, 41, 30, '#b8231c'))}
${W(27, 44, 5.5, 10, 22)}`,

  // 1 banana
  `${SH}
${F('M16 22 Q12 82 62 84 Q84 84 94 62 Q80 68 60 66 Q30 60 28 20Z', '#ffd93a',
    sh('M17 42 Q18 82 62 84 Q84 84 94 62 Q72 79 46 73 Q22 64 17 42Z', '#eaa81a'))}
<path d="M15 24 L13 9 Q20 5 27 9 L28 22Z" fill="#8a6a2a" ${S}/>
<path d="M90 64 L96 61 L93 57Z" fill="${O}" ${S3}/>
${W(30, 40, 2.5, 9, -10)}`,

  // 2 grape bunch
  `${SH}
${stick('M50 16 Q50 9 55 4', 3.5, '#7a4a22')}
<path d="M54 11 Q64 1 82 5 Q77 18 55 14Z" fill="#5cc23a" ${S}/>
${[[20, 25], [40, 25], [60, 25], [80, 25], [30, 42], [50, 42], [70, 42], [40, 59], [60, 59], [50, 76]].map(([x, y]) =>
    E(x, y, 10.5, 10.5, '#9b48d4', '#6f2aa0') + W(x - 4, y - 4, 2.6, 1.8, -35)).join('')}`,

  // 3 strawberry: heart-shaped, pink-red, seeds, leafy crown
  `${SH}
${F('M50 88 Q20 74 12 46 Q10 26 30 24 Q40 22 50 28 Q60 22 70 24 Q90 26 88 46 Q80 74 50 88Z', '#f2305c',
    sh('M76 32 Q90 34 88 46 Q80 74 50 88 Q76 66 76 32Z', '#c41a45'))}
${dots([[28, 44, -20], [43, 42], [58, 42], [72, 44, 20], [34, 58, -15], [50, 57], [65, 58, 15], [42, 71], [57, 71]], 2.2, 3.4, '#ffe066')}
<path d="M50 27 Q38 13 21 22 Q33 29 31 38 Q42 32 50 40 Q58 32 69 38 Q67 29 79 22 Q62 13 50 27Z" fill="#4fb83a" ${S}/>
${stick('M50 24 Q50 14 54 6', 3.5, '#4fb83a')}
${W(25, 52, 3, 6, 25)}`,

  // 4 orange with leaf
  `${SH}
${E(50, 54, 34, 33, '#ff9a1c', '#e2700a')}
${dots([[38, 34], [62, 40], [70, 58], [44, 66]], 1.6, 1.6, '#e2700a')}
<circle cx="50" cy="21" r="4" fill="#6b8a2a" ${S3}/>
<path d="M52 20 Q62 3 84 8 Q77 28 52 20Z" fill="#4fb83a" ${S}/>
${W(34, 40, 5.5, 9, 30)}`,

  // 5 pineapple
  `${SH}
<path d="M44 42 Q26 38 12 28 Q30 22 48 36Z M56 42 Q74 38 88 28 Q70 22 52 36Z" fill="#2f8a2a" ${S}/>
<path d="M44 42 Q30 26 26 8 Q42 16 52 36Z M56 42 Q70 26 74 8 Q58 16 48 36Z" fill="#4fb83a" ${S}/>
<path d="M44 42 Q41 20 50 4 Q59 20 56 42Z" fill="#6ccc44" ${S}/>
<ellipse cx="50" cy="62" rx="27" ry="25" fill="#ffbe2e"/>
${cres(50, 62, 27, 25, '#e8961a')}
${hatch(50, 62, 24, 22, 12, '#b8700f', 3.5)}
<ellipse cx="50" cy="62" rx="27" ry="25" fill="none" ${S}/>
${W(36, 52, 3, 6.5, 20)}`,

  // 6 kiwi half
  `${SH}
<circle cx="50" cy="51" r="36" fill="#8a5a2e" ${S}/>
<circle cx="50" cy="51" r="28.5" fill="#7cc433"/>
${cres(50, 51, 28.5, 28.5, '#5ea42a')}
<circle cx="50" cy="51" r="9" fill="#f6f2c8"/>
${dots(Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return [f(50 + Math.cos(a) * 17), f(51 + Math.sin(a) * 17), f((a * 180) / Math.PI + 90)];
  }), 1.9, 3.6, '#2a1a10')}
${W(32, 36, 5, 3, -40)}`,

  // 7 watermelon slice: half-disc with green rind
  `${SH}
<path d="M4 28 H96 A46 58 0 0 1 4 28Z" fill="#3fae3a"/>
<path d="M10 28 H90 A40 51 0 0 1 10 28Z" fill="#f4fbe4"/>
<path d="M14 28 H86 A36 46 0 0 1 14 28Z" fill="#f2424a"/>
<path d="M4 28 H96 A46 58 0 0 1 4 28Z" fill="none" ${S}/>
${dots([[34, 40, -15], [50, 46], [66, 40, 15], [42, 58, -10], [58, 58, 10]], 2.4, 4, '#2a1a10')}
${W(32, 32, 12, 2, 0, 0.7)}`,
];

const noodles = [
  // 0 ramen bowl
  `${SH}
<path d="M24 26 Q18 20 24 14 Q30 8 24 4 M42 24 Q36 18 42 12 Q48 6 42 4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
<rect x="61" y="9" width="18" height="34" rx="2" fill="#2c4a36" ${S} transform="rotate(12 70 26)"/>
<ellipse cx="50" cy="46" rx="44" ry="13" fill="#f7c25a" ${S}/>
<path d="M54 50 Q60 44 66 50 T78 49 M16 48 Q20 44 22 48" fill="none" stroke="#fff1b0" stroke-width="4.5" stroke-linecap="round"/>
<ellipse cx="38" cy="45" rx="13" ry="8.5" fill="#fff" ${S}/>
<ellipse cx="38" cy="45" rx="6" ry="4" fill="#ff9a1c"/>
${F('M6 46 A44 13 0 0 0 94 46 Q92 84 64 87 H36 Q8 84 6 46Z', '#e2382b', sh('M11 67 Q50 80 89 67 Q83 85 64 87 H36 Q17 85 11 67Z', '#b52418'))}
<path d="M14 61 Q50 74 86 61" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>
${W(17, 53, 2.5, 4, -30)}`,

  // 1 yakisoba plate with chopsticks
  `${SH}
<ellipse cx="50" cy="73" rx="46" ry="14" fill="#f4f8fa" ${S}/>
${stick('M52 46 L80 7', 4, '#e8c08a')}${stick('M60 48 L90 13', 4, '#e8c08a')}
${F('M12 72 Q8 52 26 42 Q36 26 56 28 Q76 28 82 46 Q92 58 88 72 Q50 84 12 72Z', '#c4702e',
    sh('M13 64 Q50 76 87 62 L88 72 Q50 84 12 72Z', '#9c5220'))}
<path d="M20 66 Q30 58 40 64 T60 63 T82 64 M22 56 Q32 46 42 54 T62 52 T80 54 M30 44 Q40 34 50 42 T72 40" fill="none" stroke="#eba45a" stroke-width="4.5" stroke-linecap="round"/>
<path d="M38 50 l10 -4 M58 64 l9 3" stroke="#ff6f91" stroke-width="5" stroke-linecap="round"/>
${W(26, 50, 2.5, 5, -35, 0.7)}`,

  // 2 gyoza dumpling
  `${SH}
${F('M6 72 Q6 46 22 36 Q26 26 36 28 Q42 18 52 22 Q60 16 68 24 Q78 24 80 34 Q94 46 94 72 Q50 84 6 72Z', '#fff1cf',
    sh('M7 63 Q50 76 93 63 L94 72 Q50 84 6 72Z', '#e39a3e'))}
<path d="M36 29 Q40 38 37 47 M52 23 Q54 33 53 43 M68 25 Q67 35 69 45" fill="none" stroke="#b98a4e" stroke-width="4.5" stroke-linecap="round"/>
${W(20, 52, 3.5, 8, 25)}`,

  // 3 oden skewer: konnyaku triangle, fish-cake disc, fried tofu block
  `${SH}
${stick('M50 4 V78', 5, '#e2b574')}
<path d="M21 34 L50 7 L79 34Z" fill="#9a8fb5" ${S}/>
${dots([[42, 26], [58, 26], [50, 18]], 1.8, 1.8, '#5a5070')}
<circle cx="50" cy="53" r="19" fill="#fff" ${S}/>
<path d="M50 53 m-2 0 a2.5 2.5 0 1 1 5 0 a6 6 0 1 1 -12 0 a9.5 9.5 0 1 1 19 0" fill="none" stroke="#ff4f8a" stroke-width="4" stroke-linecap="round"/>
${F('M27 70 H73 Q78 70 78 75 V82 Q78 87 73 87 H27 Q22 87 22 82 V75 Q22 70 27 70Z', '#e8a04a', sh('M22 80 H78 V82 Q78 87 73 87 H27 Q22 87 22 82Z', '#c47a2a'))}
${W(40, 42, 5, 2.5, -30)}`,

  // 4 soft-boiled egg halves
  `${SH}
${[[30, 56, -12], [70, 56, 12]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">
<ellipse cx="${x}" cy="${y}" rx="22" ry="30" fill="#f0c27c" ${S}/>
<ellipse cx="${x}" cy="${y + 1}" rx="16" ry="23" fill="#fffaf0"/>
<circle cx="${x}" cy="${y + 3}" r="12" fill="#ff8a10" ${S}/>
${W(x - 4, y - 1, 3.5, 2.5, -30)}</g>`).join('')}`,

  // 5 curry rice bowl
  `${SH}
<ellipse cx="50" cy="48" rx="44" ry="12" fill="#1f4588" ${S}/>
<path d="M42 54 Q42 34 64 32 Q86 31 92 50Z" fill="#c8641e" ${S}/>
<rect x="60" y="37" width="10" height="9" rx="2" fill="#ff8a2a" ${S3} transform="rotate(-15 65 41)"/>
<rect x="75" y="39" width="10" height="9" rx="2" fill="#ffd34a" ${S3} transform="rotate(12 80 43)"/>
<path d="M8 52 Q8 16 32 16 Q56 16 60 52Z" fill="#fff" ${S}/>
${F('M6 48 A44 12 0 0 0 94 48 Q92 84 64 87 H36 Q8 84 6 48Z', '#2f6fd0', sh('M11 68 Q50 80 89 68 Q83 85 64 87 H36 Q17 85 11 68Z', '#2352a6'))}
${dots([[26, 69], [50, 74], [74, 69]], 3.5, 3.5, '#fff')}
${W(17, 57, 2.5, 4, -30)}`,

  // 6 tanghulu: candied fruit on a stick
  `${SH}
${stick('M18 87 L84 6', 4, '#e2b574')}
${[[33, 70, 14], [46, 52, 13.5], [59, 35, 13], [71, 19, 12]].map(([x, y, r]) =>
    E(x, y, r, r, '#e8233f', '#b5122c') + W(x - r * 0.35, y - r * 0.35, r * 0.32, r * 0.2, -40, 0.9)).join('')}`,

  // 7 steamed bao bun in bamboo steamer
  `${SH}
<path d="M36 12 Q31 8 36 4 M64 12 Q59 8 64 4" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".8"/>
${F('M14 70 Q10 36 38 24 Q44 15 50 15 Q56 15 62 24 Q90 36 86 70Z', '#fffaf2', sh('M86 52 L86 70 H14 Q60 68 86 52Z', '#e6dccb'))}
<path d="M50 18 Q42 26 34 29 M50 18 Q56 26 66 29 M50 18 V32" fill="none" stroke="#c9bba8" stroke-width="4" stroke-linecap="round"/>
<circle cx="50" cy="19" r="4" fill="#ff6f7a" ${S3}/>
${F('M8 58 Q50 72 92 58 V76 Q92 87 80 87 H20 Q8 87 8 76Z', '#e0a85a', sh('M8 76 Q50 84 92 76 Q92 87 80 87 H20 Q8 87 8 76Z', '#b8803a'))}
<path d="M30 66 v15 M50 69 v15 M70 66 v15" fill="none" stroke="#a8702e" stroke-width="3.5" stroke-linecap="round"/>
${W(28, 42, 4, 8, 30)}`,
];

const breakfast = [
  // 0 pancake stack with syrup and butter
  `${SH}
<ellipse cx="50" cy="80" rx="45" ry="8" fill="#fff" ${S}/>
${[62, 49, 36].map(y => `<rect x="9" y="${y}" width="82" height="15" rx="7.5" fill="#f2b55a" ${S}/>`).join('')}
<path d="M13 42 Q12 33 24 33 H76 Q88 33 87 42 L87 50 Q84 57 81 50 L80 44 H62 L62 62 Q59 69 56 62 L55 44 H34 L34 54 Q31 61 28 54 L27 44 H14Z" fill="#8e4310" ${S}/>
<rect x="37" y="19" width="26" height="15" rx="3" fill="#ffe066" ${S}/>
${W(43, 24, 5, 1.6)}`,

  // 1 croissant
  `${SH}
<path d="M5 74 Q1 58 20 52 Q31 57 33 69 Q18 81 5 74Z" fill="#d9761c" ${S}/>
<path d="M95 74 Q99 58 80 52 Q69 57 67 69 Q82 81 95 74Z" fill="#d9761c" ${S}/>
<ellipse cx="30" cy="54" rx="14" ry="23" fill="#ef8f26" ${S} transform="rotate(-40 30 54)"/>
<ellipse cx="70" cy="54" rx="14" ry="23" fill="#ef8f26" ${S} transform="rotate(40 70 54)"/>
${E(50, 48, 17, 30, '#f9ab3a', '#df861e')}
${W(45, 34, 3, 8, 10)}`,

  // 2 waffle with a strawberry
  `${SH}
<rect x="8" y="14" width="84" height="72" rx="12" fill="#ffcc4d" ${S}/>
${[0, 1, 2].map(r => [0, 1, 2].map(c =>
    `<rect x="${16 + c * 25}" y="${23 + r * 21}" width="18" height="15" rx="3" fill="#d9902c"/>`).join('')).join('')}
<path d="M75 40 Q61 32 63 21 Q65 13 75 17 Q85 13 87 21 Q89 32 75 40Z" fill="#ee2e4a" ${S}/>
<path d="M68 16 L75 10 L82 16 L75 19Z" fill="#4fb83a" ${S3}/>
${W(17, 18, 4, 2, -20)}`,

  // 3 fried egg in a pan
  `${SH}
${stick('M70 70 L89 84', 7, '#9a6232')}
<ellipse cx="44" cy="49" rx="39" ry="36" fill="#3b3b46" ${S}/>
<ellipse cx="44" cy="48" rx="31" ry="28" fill="#2a2a33"/>
<path d="M20 48 Q18 29 36 30 Q48 21 59 32 Q72 35 67 50 Q71 66 54 67 Q44 77 32 66 Q16 63 20 48Z" fill="#fff" ${S}/>
<circle cx="45" cy="48" r="11" fill="#ffaa1a" ${S}/>
${W(41, 44, 3.5, 2.5, -30)}`,

  // 4 bacon strips
  `${SH}
${[['translate(0 -12)', '#e2534a'], ['translate(100 30) scale(-1 1)', '#d4433b']].map(([t, c]) => `<g transform="${t}">
<path d="M6 26 Q20 12 35 26 T64 26 T94 26 L94 48 Q79 34 64 48 T35 48 T6 48Z" fill="${c}" ${S}/>
<path d="M8 37 Q21 23 35 37 T64 37 T92 37" fill="none" stroke="#ffe0cc" stroke-width="6" stroke-linecap="round"/></g>`).join('')}
${W(16, 18, 5, 2, -40)}`,

  // 5 toast with jam
  `${SH}
<path d="M18 87 V42 Q6 38 9 25 Q14 8 34 11 Q50 3 66 11 Q86 8 91 25 Q94 38 82 42 V87Z" fill="#c97a30" ${S}/>
<path d="M25 80 V36 Q16 33 17 26 Q20 17 36 19 Q50 12 64 19 Q80 17 83 26 Q84 33 75 36 V80Z" fill="#fde3a7"/>
<path d="M30 44 Q30 30 46 32 Q60 25 68 36 Q78 48 66 56 Q68 70 55 66 Q48 75 42 66 Q28 68 31 56 Q22 50 30 44Z" fill="#e8233f" ${S}/>
${W(43, 39, 6, 3, -20)}`,

  // 6 sesame bagel
  `${SH}
<path d="M6 50 V57 A44 30 0 0 0 94 57 V50Z" fill="#8e4a18" ${S}/>
<path fill-rule="evenodd" d="M6 50 A44 30 0 1 0 94 50 A44 30 0 1 0 6 50Z M36 49 A14 8 0 1 0 64 49 A14 8 0 1 0 36 49Z" fill="#c8742e" ${S}/>
<path d="M36.5 50 A14 8 0 0 1 63.5 50 Q50 44 36.5 50Z" fill="#6e3612"/>
${dots([[28, 36, -20], [46, 28], [64, 30, 15], [78, 42, 30], [20, 54, -10], [80, 58, 10], [34, 66, 20], [56, 70, -10]], 2, 3.4, '#fff6dc')}
${W(22, 42, 6, 3, -25)}`,

  // 7 yogurt cup with berries
  `${SH}
<path d="M20 40 Q18 26 32 26 Q38 14 50 18 Q62 11 70 22 Q82 22 80 40Z" fill="#fff" ${S}/>
<circle cx="40" cy="29" r="6.5" fill="#3e4fc4" ${S3}/>
<circle cx="61" cy="22" r="7.5" fill="#ee2e4a" ${S3}/>
${F('M20 46 H80 L71 87 H29Z', '#ff7aa8', sh('M67 46 H80 L71 87 H61Z', '#e2558a'))}
<rect x="14" y="35" width="72" height="12" rx="6" fill="#ffe0ec" ${S}/>
${W(29, 56, 2.5, 8, -10)}`,
];

export const SYMBOLS = { burgers, fruit, noodles, breakfast };
