// Food set B: burgers, fruit, noodles, breakfast. Hand-built SVG, viewBox 0 0 100 100.
// Each string is the inner markup of one dish. Gradient/clip ids are prefixed b-<theme>-<index>-.
const O = '#4a2a18';
const S = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const S2 = `stroke="${O}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const SH = '<ellipse cx="50" cy="88" rx="30" ry="6" fill="rgba(60,30,10,.28)"/>';
const hl = (x, y, rx, ry, r = 0, o = 0.45) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
// light upper-left -> darker lower-right
const lg = (id, a, b, mid = 0.45) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2=".5" y2="1"><stop offset="${mid}" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rg = (id, a, b) =>
  `<radialGradient id="${id}" cx=".35" cy=".3" r=".85"><stop offset=".3" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const defs = (...g) => `<defs>${g.join('')}</defs>`;
// thick stick / bone made of an outline pass and a fill pass
const stick = (d, w, fill) =>
  `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 7}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dots = (pts, r, fill, ry = r) => pts.map(([x, y, a = 0]) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${fill}"${a ? ` transform="rotate(${a} ${x} ${y})"` : ''}/>`).join('');
const D = (t, i, fn) => fn(`b-${t}-${i}-`);
// scalloped (crispy) blob: n points on an ellipse, each edge bulging outwards
const blob = (cx, cy, rx, ry, n, amp, rot = 0) => {
  const pt = (a, k) => `${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
  let d = `M${pt(rot, 1)}`;
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i / n) * Math.PI * 2, a1 = rot + ((i + 1) / n) * Math.PI * 2;
    d += ` Q${pt((a0 + a1) / 2, 1 + amp)} ${pt(a1, i % 2 ? 1 : 0.97)}`;
  }
  return d + 'Z';
};

const burgers = [
  // 0 cheeseburger
  D('burgers', 0, p => `${defs(lg(p + 'bun', '#f9c768', '#d4862f'), lg(p + 'pat', '#8e4e2c', '#5b2e17'))}${SH}
<path d="M14 70 H86 Q86 85 72 85 H28 Q14 85 14 70Z" fill="url(#${p}bun)" ${S}/>
<rect x="10" y="56" width="80" height="16" rx="8" fill="url(#${p}pat)" ${S}/>
<path d="M22 66 h6 M40 68 h5 M58 66 h7 M74 68 h4" stroke="#a8673d" stroke-width="2.5" stroke-linecap="round"/>
<path d="M12 54 H88 L86 60 Q81 60 79 65 Q77 71 73 66 L71 60 H45 Q41 60 39 68 Q37 73 33 67 L30 60 H15Z" fill="#ffc531" ${S}/>
<path d="M8 50 Q14 43 20 50 Q26 43 32 50 Q38 43 44 50 Q50 43 56 50 Q62 43 68 50 Q74 43 80 50 Q86 43 92 50 Q91 57 84 55 Q78 59 72 55 Q66 59 60 55 Q54 59 48 55 Q42 59 36 55 Q30 59 24 55 Q18 59 12 56 Q8 55 8 50Z" fill="#7cc243" ${S}/>
<path d="M12 48 Q10 12 50 11 Q90 12 88 48 Q88 52 84 52 H16 Q12 52 12 48Z" fill="url(#${p}bun)" ${S}/>
${dots([[36, 24, -25], [50, 20], [64, 24, 25], [42, 34, -10], [58, 33, 12], [28, 36, -35], [72, 37, 35]], 2.6, '#fff6dc', 1.5)}
${hl(28, 25, 9, 4.5, -32)}`),

  // 1 fries in red carton
  D('burgers', 1, p => `${defs(lg(p + 'c', '#f4513f', '#c3281f'), lg(p + 'f', '#ffe36e', '#f2b51d'))}${SH}
${[[22, 18, -16], [33, 10, -7], [45, 7, -1], [56, 9, 6], [67, 15, 15], [39, 19, -3], [51, 16, 3]].map(([x, y, r]) =>
    `<rect x="${x}" y="${y}" width="10" height="40" rx="3" fill="url(#${p}f)" ${S} transform="rotate(${r} ${x + 5} ${y + 40})"/>`).join('')}
<path d="M16 40 Q33 51 50 43 Q67 51 84 40 L73 86 H27Z" fill="url(#${p}c)" ${S}/>
<path d="M50 76 Q35 66 39 58 Q44 52 50 59 Q56 52 61 58 Q65 66 50 76Z" fill="#ffd23a" ${S2}/>
${hl(28, 56, 3, 11, -12)}`),

  // 2 hot dog
  D('burgers', 2, p => `${defs(lg(p + 'b', '#f8c873', '#d98b36'), lg(p + 's', '#ec6e46', '#b33a22'))}${SH}
<path d="M13 58 Q10 34 30 35 H70 Q90 34 87 58Z" fill="#dc9848" ${S}/>
<rect x="5" y="38" width="90" height="21" rx="10.5" fill="url(#${p}s)" ${S}/>
<path d="M15 49 Q20.5 42 26 49 T37 49 T48 49 T59 49 T70 49 T81 49" fill="none" stroke="#ffd12e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
${hl(18, 43, 7, 2)}
<path d="M9 54 Q24 63 50 63 Q76 63 91 54 Q93 81 70 81 H30 Q7 81 9 54Z" fill="url(#${p}b)" ${S}/>
${hl(24, 68, 10, 3, -5)}`),

  // 3 soda cup with straw
  D('burgers', 3, p => `${defs(lg(p + 'c', '#5ec6f4', '#2b7fc4'))}${SH}
${stick('M56 30 L62 9 L75 6', 5.5, '#ff5f7e')}
<path d="M25 31 Q27 19 50 19 Q73 19 75 31Z" fill="#fdfdfd" ${S}/>
<rect x="19" y="28" width="62" height="10" rx="5" fill="#eef1f4" ${S}/>
<path d="M23 38 H77 L69 86 H31Z" fill="url(#${p}c)" ${S}/>
<path d="M27 53 Q38 46 50 53 Q62 60 73.5 53 L71.8 64 Q62 71 50 64 Q38 57 29 64Z" fill="#fff" opacity=".92"/>
<circle cx="50" cy="59" r="3" fill="#ff5f7e"/>
${hl(31, 47, 3, 9, -8)}`),

  // 4 chicken nuggets with ketchup
  D('burgers', 4, p => `${defs(lg(p + 'n', '#f8c65a', '#cf8424'))}${SH}
<path d="M58 38 H92 L87 64 H63Z" fill="#fff4dc" ${S}/>
<ellipse cx="75" cy="38" rx="17" ry="5.5" fill="#e23b2c" ${S}/>
${hl(70, 37, 5, 1.6)}
<path d="${blob(33, 47, 22, 20, 13, 0.14, 0.3)}" fill="url(#${p}n)" ${S}/>
<path d="${blob(58, 66, 23, 17, 13, 0.14, 1.1)}" fill="url(#${p}n)" ${S}/>
${dots([[22, 40], [34, 34], [44, 42], [26, 54], [38, 56], [48, 62], [56, 60], [68, 58], [62, 72], [74, 68], [50, 74], [44, 68]], 1.9, '#b8661a')}
${hl(25, 38, 7, 4, -30)}${hl(50, 58, 6, 3, -15)}`),

  // 5 triangle sandwich
  D('burgers', 5, p => `${defs(`<clipPath id="${p}k"><path d="M50 19 L83 77 H17Z"/></clipPath>`)}${SH}
<path d="M50 8 L91 80 Q92 85 86 85 H14 Q8 85 9 80Z" fill="#d38b3e" ${S}/>
<path d="M22 40 Q12 38 14 46 Q8 50 16 54 L30 50Z M78 40 Q88 38 86 46 Q92 50 84 54 L70 50Z" fill="#7cc243" ${S}/>
<path d="M50 8 L91 80 Q92 85 86 85 H14 Q8 85 9 80Z" fill="#d38b3e" ${S}/>
<path d="M50 19 L83 77 H17Z" fill="#fff3d6"/>
<g clip-path="url(#${p}k)">
<path d="M0 38 Q6 31 12 38 T24 38 T36 38 T48 38 T60 38 T72 38 T84 38 T96 38 V48 H0Z" fill="#7cc243" ${S2}/>
<rect x="0" y="47" width="100" height="9" fill="#ee4637" ${S2}/>
<rect x="0" y="56" width="100" height="6" fill="#ffc93a" ${S2}/>
<rect x="0" y="62" width="100" height="8" fill="#f7a1a5" ${S2}/>
</g>
<path d="M50 19 L83 77 H17Z" fill="none" ${S2}/>
${hl(40, 51, 5, 1.6, 0, 0.45)}${hl(36, 33, 2, 6, 30, 0.5)}`),

  // 6 fried chicken drumstick
  D('burgers', 6, p => `${defs(lg(p + 'm', '#ea8d3c', '#a3441a'))}${SH}
<g fill="${O}"><circle cx="82" cy="70" r="9"/><circle cx="71" cy="81" r="9"/></g>
${stick('M52 52 L75 75', 9, '#fff3dc')}
<g fill="#fff3dc"><circle cx="82" cy="70" r="5.5"/><circle cx="71" cy="81" r="5.5"/></g>
${hl(80, 68, 2, 1.5)}
<path d="M10 34 Q12 10 38 8 Q62 8 68 32 Q70 47 62 58 L58 62 Q49 66 40 61 Q18 54 10 34Z" fill="url(#${p}m)" ${S}/>
<path d="M22 24 q4 -4 8 0 M42 18 q4 -4 8 0 M52 34 q4 -4 8 0 M30 40 q4 -4 8 0 M46 50 q4 -4 8 0 M20 36 q3 -3 6 0" fill="none" stroke="#9c4418" stroke-width="2.5" stroke-linecap="round"/>
${hl(26, 21, 9, 5, -30)}`),

  // 7 salad bowl
  D('burgers', 7, p => `${defs(lg(p + 'b', '#fffaf0', '#e0d2b6'), lg(p + 'l', '#93d651', '#4c962a'))}${SH}
<path d="M12 52 Q8 38 20 35 Q20 21 35 22 Q42 10 55 16 Q68 10 73 23 Q88 23 85 37 Q94 44 88 52Z" fill="url(#${p}l)" ${S}/>
<path d="M30 30 Q36 34 38 42 M58 22 Q60 30 56 36 M74 32 Q70 38 72 44" fill="none" stroke="#c8f08a" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="35" cy="42" r="7.5" fill="#ef4136" ${S2}/>${hl(33, 40, 2.5, 1.8)}
<circle cx="64" cy="35" r="6.5" fill="#ef4136" ${S2}/>${hl(62, 33, 2, 1.5)}
<circle cx="50" cy="45" r="7" fill="#dff3b0" stroke="#3f8a2a" stroke-width="2.5"/><circle cx="50" cy="45" r="2.5" fill="#a5d66a"/>
${dots([[44, 32], [24, 46], [72, 46], [78, 42]], 2.6, '#ffd23a')}
<path d="M8 50 H92 Q90 84 50 86 Q10 84 8 50Z" fill="url(#${p}b)" ${S}/>
<path d="M11 59 Q50 69 89 59" fill="none" stroke="#3fb6b0" stroke-width="4.5"/>
${hl(20, 66, 3.5, 7, -25)}`),
];

const fruit = [
  // 0 apple
  D('fruit', 0, p => `${defs(rg(p + 'a', '#ff5d4c', '#bd1f1c'))}${SH}
${stick('M50 30 Q50 18 55 10', 3.5, '#8a5a2b')}
<path d="M55 18 Q66 5 82 11 Q74 26 55 18Z" fill="#6cc04a" ${S}/>
<path d="M58 17 Q68 13 77 12" fill="none" stroke="#3f8a2a" stroke-width="2" stroke-linecap="round"/>
<path d="M50 30 Q36 20 22 28 Q7 38 11 58 Q16 81 34 86 Q42 88 50 84 Q58 88 66 86 Q84 81 89 58 Q93 38 78 28 Q64 20 50 30Z" fill="url(#${p}a)" ${S}/>
${hl(28, 45, 6.5, 12, 20)}${hl(33, 64, 2.2, 3.2, 20)}`),

  // 1 banana (pair)
  D('fruit', 1, p => `${defs(lg(p + 'y', '#ffe552', '#e3a40e', 0.4), lg(p + 'z', '#f7d23c', '#cf8f0a', 0.4))}${SH}
<g transform="translate(22 22) rotate(-16) scale(.88) translate(-22 -22)"><path d="M18 26 Q16 80 62 80 Q82 80 92 60 Q80 66 60 64 Q34 58 29 24Z" fill="url(#${p}z)" ${S}/></g>
<path d="M18 26 Q16 82 62 82 Q83 82 93 61 Q80 67 60 65 Q33 59 29 24Z" fill="url(#${p}y)" ${S}/>
<path d="M90 63 L95 60 L92 56Z" fill="#5a3a1a" ${S2}/>
<path d="M17 27 L15 12 Q22 7 28 11 L30 25Z" fill="#9a7a35" ${S}/>
<path d="M25 34 Q30 72 66 76" fill="none" stroke="#d89a10" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
<path d="M33 34 Q38 56 58 60" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>
${dots([[30, 64], [44, 74], [70, 76]], 1.3, '#a8701a')}`),

  // 2 grape bunch
  D('fruit', 2, p => {
    const g = [[23, 29], [41, 28], [59, 28], [77, 29], [32, 45], [50, 45], [68, 45], [41, 61], [59, 61], [50, 76]];
    return `${defs(rg(p + 'g', '#b46ae0', '#5a2783'))}${SH}
${stick('M50 22 Q50 12 56 6', 3.5, '#8a5a2b')}
<path d="M54 13 Q64 2 80 6 Q76 20 56 16Z" fill="#6cc04a" ${S}/>
${g.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10.5" fill="url(#${p}g)" ${S}/>${hl(x - 3.5, y - 4, 3, 2, -30, 0.55)}`).join('')}`;
  }),

  // 3 strawberry
  D('fruit', 3, p => `${defs(rg(p + 's', '#ff5a6c', '#c41c3a'))}${SH}
<path d="M50 87 Q22 73 14 46 Q11 27 30 24 Q41 22 50 28 Q59 22 70 24 Q89 27 86 46 Q78 73 50 87Z" fill="url(#${p}s)" ${S}/>
${dots([[30, 38, -20], [44, 36], [58, 36], [72, 38, 20], [24, 52, -20], [38, 50], [52, 50], [66, 50], [78, 52, 20], [32, 64, -15], [46, 64], [60, 64], [70, 64, 15], [42, 76], [56, 76]], 1.6, '#ffe27a', 2.5)}
<path d="M50 25 Q40 16 26 24 Q36 30 33 39 Q43 34 50 41 Q57 34 67 39 Q64 30 74 24 Q60 16 50 25Z" fill="#5cb83a" ${S}/>
${stick('M50 24 Q50 14 55 8', 3.5, '#5cb83a')}
${hl(28, 48, 4.5, 9, 25)}`),

  // 4 orange with leaf
  D('fruit', 4, p => `${defs(rg(p + 'o', '#ffb23a', '#e2690a'))}${SH}
<circle cx="50" cy="55" r="33" fill="url(#${p}o)" ${S}/>
${dots([[40, 40], [58, 36], [68, 48], [52, 52], [36, 58], [62, 66], [48, 72], [74, 62], [28, 48]], 1.3, '#d85f08')}
<circle cx="50" cy="23" r="3.5" fill="#6b8a2a" ${S2}/>
<path d="M52 22 Q62 6 80 10 Q74 28 52 22Z" fill="#5cb83a" ${S}/>
<path d="M55 21 Q65 14 76 12" fill="none" stroke="#3f8a2a" stroke-width="2" stroke-linecap="round"/>
${hl(35, 42, 6, 10, 30)}`),

  // 5 pineapple
  D('fruit', 5, p => `${defs(lg(p + 'p', '#ffd650', '#dc951a'), `<clipPath id="${p}k"><ellipse cx="50" cy="63" rx="24" ry="25"/></clipPath>`)}${SH}
<path d="M44 42 Q28 36 16 28 Q32 24 48 38Z" fill="#3f9a2e" ${S}/>
<path d="M56 42 Q72 36 84 28 Q68 24 52 38Z" fill="#3f9a2e" ${S}/>
<path d="M45 42 Q32 26 26 10 Q42 18 52 38Z" fill="#5cb83a" ${S}/>
<path d="M55 42 Q68 26 74 10 Q58 18 48 38Z" fill="#5cb83a" ${S}/>
<path d="M45 42 Q42 20 50 4 Q58 20 55 42Z" fill="#6ccc44" ${S}/>
<ellipse cx="50" cy="63" rx="24" ry="25" fill="url(#${p}p)" ${S}/>
<g clip-path="url(#${p}k)" stroke="#b8740f" stroke-width="2.5" fill="none">
<path d="M10 50 L60 100 M10 34 L70 94 M18 26 L80 88 M30 22 L86 78 M42 18 L90 66 M90 50 L40 100 M90 34 L30 94 M82 26 L20 88 M70 22 L14 78 M58 18 L10 66"/>
</g>
<ellipse cx="50" cy="63" rx="24" ry="25" fill="none" ${S}/>
${hl(38, 52, 4, 9, 15)}`),

  // 6 kiwi (whole + half)
  D('fruit', 6, p => {
    const seeds = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return [+(42 + Math.cos(a) * 13).toFixed(1), +(58 + Math.sin(a) * 13).toFixed(1), +((a * 180) / Math.PI + 90).toFixed(0)];
    });
    return `${defs(rg(p + 'k', '#a5de52', '#5c9f28'), lg(p + 's', '#a87a48', '#6e4a26'))}${SH}
<ellipse cx="67" cy="54" rx="23" ry="28" fill="url(#${p}s)" ${S}/>
<path d="M60 36 l2 -3 M72 40 l2 -3 M78 56 l2 -3 M66 66 l2 -3 M80 70 l2 -3 M70 30 l2 -3" stroke="#4e3218" stroke-width="2" stroke-linecap="round"/>
${hl(60, 38, 4, 7, 20, 0.3)}
<circle cx="42" cy="58" r="28" fill="#8a6a3a" ${S}/>
<circle cx="42" cy="58" r="23.5" fill="url(#${p}k)"/>
<circle cx="42" cy="58" r="8" fill="#f6f2c8"/>
${dots(seeds, 1.5, '#2a1a10', 3)}
${hl(32, 46, 6, 3.5, -35, 0.4)}`;
  }),

  // 7 watermelon slice
  D('fruit', 7, p => `${defs(lg(p + 'g', '#5cc246', '#2c8429'), rg(p + 'r', '#ff6266', '#df2b3a'))}${SH}
<path d="M7 32 H93 Q93 85 50 85 Q7 85 7 32Z" fill="url(#${p}g)" ${S}/>
<path d="M22 66 Q26 74 34 78 M50 80 V84 M78 66 Q74 74 66 78" fill="none" stroke="#2a6e22" stroke-width="2.5" stroke-linecap="round"/>
<path d="M13 32 H87 Q86 77 50 77 Q14 77 13 32Z" fill="#f2fadf"/>
<path d="M16 32 H84 Q83 72 50 72 Q17 72 16 32Z" fill="url(#${p}r)"/>
<path d="M7 32 H93" fill="none" ${S}/>
${dots([[32, 42, -15], [50, 41], [68, 42, 15], [40, 54, -10], [60, 54, 10], [50, 63]], 1.9, '#3a2418', 3.2)}
<path d="M22 37 H78" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>`),
];

const noodles = [
  // 0 ramen bowl
  D('noodles', 0, p => `${defs(lg(p + 'b', '#ea4b3c', '#a62317'))}${SH}
<path d="M30 26 Q24 20 30 14 Q36 8 30 4 M50 22 Q44 16 50 10 Q56 4 50 2" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>
<rect x="61" y="14" width="17" height="30" rx="2" fill="#2d4a38" ${S} transform="rotate(14 69 29)"/>
<ellipse cx="50" cy="46" rx="42" ry="12" fill="#f4b452" ${S}/>
<path d="M14 47 Q20 41 26 47 T38 47 M56 53 Q62 47 68 53 T80 51" fill="none" stroke="#ffe39a" stroke-width="3.5" stroke-linecap="round"/>
<circle cx="35" cy="42" r="9" fill="#f6b9a2" ${S2}/><circle cx="35" cy="42" r="4" fill="none" stroke="#c76b55" stroke-width="2"/>
<ellipse cx="60" cy="44" rx="11" ry="7.5" fill="#fff8ec" ${S2}/><ellipse cx="60" cy="44" rx="5.5" ry="3.8" fill="#ff9a1c"/>
${[[22, 50], [47, 51], [74, 45], [46, 39]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="none" stroke="#5cb83a" stroke-width="2"/>`).join('')}
<rect x="34" y="80" width="32" height="7" rx="3" fill="#a62317" ${S}/>
<path d="M8 46 Q50 70 92 46 Q90 81 64 85 H36 Q10 81 8 46Z" fill="url(#${p}b)" ${S}/>
<path d="M17 65 Q50 79 83 65" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 5" opacity=".85"/>
${hl(19, 60, 3, 7, -30)}`),

  // 1 yakisoba plate with chopsticks
  D('noodles', 1, p => `${defs(lg(p + 'n', '#dc8f3e', '#a3561d'))}${SH}
<ellipse cx="50" cy="70" rx="45" ry="15" fill="#f4f8fa" ${S}/>
<ellipse cx="50" cy="69" rx="36" ry="10" fill="#d6e6ee"/>
${stick('M58 44 L84 8', 3, '#e8c08a')}${stick('M64 46 L92 14', 3, '#e8c08a')}
<path d="M15 70 Q12 52 28 42 Q38 27 56 29 Q75 30 81 46 Q89 58 85 70 Q50 81 15 70Z" fill="url(#${p}n)" ${S}/>
<path d="M20 66 Q30 56 40 64 T60 62 T82 64 M20 58 Q32 46 44 56 T66 54 T82 56 M24 50 Q36 38 48 48 T74 46 M30 42 Q42 32 54 42 T76 40 M40 34 Q50 28 62 34" fill="none" stroke="#f7c27a" stroke-width="3" stroke-linecap="round"/>
${[[36, 46, 20], [58, 52, -30], [46, 64, 10]].map(([x, y, a]) => `<rect x="${x}" y="${y}" width="9" height="3.5" rx="1.5" fill="#ff6f91" transform="rotate(${a} ${x} ${y})"/>`).join('')}
${dots([[30, 58], [52, 42], [68, 58], [42, 54], [60, 36], [74, 52]], 1.8, '#3e9a2e')}
${hl(26, 50, 4, 8, -35, 0.35)}`),

  // 2 gyoza dumpling
  D('noodles', 2, p => `${defs(lg(p + 'd', '#fff6de', '#eccf98', 0.35))}${SH}
<path d="M7 70 Q7 46 19 38 Q21 29 30 30 Q34 22 42 25 Q48 18 55 23 Q63 20 67 27 Q76 27 79 34 Q93 44 93 70 Q50 80 7 70Z" fill="url(#${p}d)" ${S}/>
<path d="M9 66 Q50 76 91 66 L93 70 Q50 82 7 70Z" fill="#d38b3c"/>
<path d="M7 70 Q50 80 93 70" fill="none" ${S}/>
<path d="M30 31 Q33 40 30 50 M42 26 Q44 36 42 46 M55 24 Q56 35 56 45 M67 28 Q66 38 68 48 M79 35 Q76 44 78 54" fill="none" stroke="#c9a36a" stroke-width="2.5" stroke-linecap="round"/>
${hl(22, 50, 4, 9, 25, 0.5)}`),

  // 3 oden skewer: konnyaku, naruto, fried tofu
  D('noodles', 3, p => `${defs(lg(p + 't', '#eeb064', '#b8702a'), lg(p + 'k', '#b0a8c2', '#7c7392'))}${SH}
${stick('M50 4 V88', 4.5, '#e2b574')}
<path d="M24 33 L50 8 L76 33Z" fill="url(#${p}k)" ${S}/>
${dots([[42, 24], [58, 25], [50, 29], [36, 30], [64, 30], [50, 18]], 1.4, '#5a5070')}
<circle cx="50" cy="52" r="19" fill="#fffaf2" ${S}/>
<path d="M50 52 m-2 0 a2 2 0 1 1 4 0 a5 5 0 1 1 -10 0 a8 8 0 1 1 16 0 a11 11 0 1 1 -22 0 a14 14 0 1 1 28 0" fill="none" stroke="#ff5a8c" stroke-width="3" stroke-linecap="round"/>
<rect x="24" y="70" width="52" height="16" rx="5" fill="url(#${p}t)" ${S}/>
<path d="M32 76 h5 M50 79 h6 M64 75 h4" stroke="#9a5a1e" stroke-width="2.2" stroke-linecap="round"/>
${hl(40, 41, 5, 3, -30, 0.6)}${hl(38, 24, 2, 5, 45, 0.4)}`),

  // 4 soft-boiled egg halves
  D('noodles', 4, p => `${defs(rg(p + 'y', '#ffbe3a', '#ff7400'))}${SH}
${[[32, 56, -12], [68, 56, 12]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">
<ellipse cx="${x}" cy="${y}" rx="21" ry="27" fill="#f0c27c" ${S}/>
<ellipse cx="${x}" cy="${y + 1}" rx="16.5" ry="22" fill="#fffaf0"/>
<circle cx="${x}" cy="${y + 3}" r="11" fill="url(#${p}y)" ${S2}/>
${hl(x - 3, y, 3.5, 2.5, -30, 0.6)}${hl(x - 9, y - 14, 3, 6, 15, 0.5)}</g>`).join('')}`),

  // 5 curry rice bowl
  D('noodles', 5, p => `${defs(lg(p + 'b', '#5b90e2', '#2b56a4'), lg(p + 'c', '#e88f2c', '#b5561a'))}${SH}
<ellipse cx="50" cy="47" rx="42" ry="12" fill="#2a4f8f" ${S}/>
<path d="M44 52 Q44 36 64 34 Q84 33 89 49Z" fill="url(#${p}c)" ${S}/>
<path d="M11 50 Q10 22 34 20 Q54 20 58 50Z" fill="#fffdf6" ${S}/>
<path d="M24 32 l3 -1 M36 28 l3 1 M44 36 l3 -1 M30 42 l3 1 M20 44 l3 -1 M48 46 l2 -2" stroke="#d8ccb2" stroke-width="2" stroke-linecap="round"/>
<rect x="62" y="38" width="8" height="7" rx="1.5" fill="#ff7a2a" ${S2} transform="rotate(-15 66 41)"/>
<rect x="74" y="40" width="8" height="7" rx="1.5" fill="#ffd36a" ${S2} transform="rotate(12 78 43)"/>
<circle cx="56" cy="44" r="2.8" fill="#6cbf3c" ${S2}/>
${hl(24, 28, 6, 3, -25, 0.6)}
<rect x="34" y="80" width="32" height="7" rx="3" fill="#2b56a4" ${S}/>
<path d="M8 47 Q50 71 92 47 Q90 81 64 85 H36 Q10 81 8 47Z" fill="url(#${p}b)" ${S}/>
${dots([[22, 66], [36, 72], [50, 74], [64, 72], [78, 66]], 2.4, '#fff')}
${hl(18, 60, 3, 7, -30)}`),

  // 6 tanghulu (candied strawberries on a stick)
  D('noodles', 6, p => `${defs(rg(p + 'r', '#ff5466', '#b0122a'))}${SH}
${stick('M20 88 L82 6', 4, '#e2b574')}
${[[34, 70, 13], [46, 53, 12.5], [58, 37, 12], [69, 22, 11]].map(([x, y, r]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${p}r)" ${S}/>${hl(x - 4, y - 4, r * 0.35, r * 0.22, -40, 0.7)}<circle cx="${x + 5}" cy="${y + 4}" r="1.5" fill="#fff" opacity=".7"/>`).join('')}
<path d="M71 11 l3 -5 M64 12 l-2 -5" stroke="#5cb83a" stroke-width="3" stroke-linecap="round"/>`),

  // 7 steamed bao in bamboo steamer
  D('noodles', 7, p => `${defs(lg(p + 'w', '#ffffff', '#e6ddd0', 0.4), lg(p + 'k', '#e6b86c', '#b07c36'))}${SH}
<path d="M38 14 Q34 9 38 4 M62 14 Q58 9 62 4" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>
<ellipse cx="50" cy="60" rx="41" ry="9" fill="#9a6a2c" ${S}/>
<path d="M17 63 Q14 36 38 26 Q44 18 50 17 Q56 18 62 26 Q86 36 83 63Z" fill="url(#${p}w)" ${S}/>
<path d="M50 20 Q44 27 36 29 M50 20 Q47 29 44 34 M50 20 Q53 29 56 34 M50 20 Q56 27 64 29" fill="none" stroke="#c9bba8" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="50" cy="20" r="3" fill="#ff6f7a" ${S2}/>
${hl(32, 40, 5, 9, 30, 0.6)}
<path d="M9 60 Q50 74 91 60 V77 Q91 86 80 86 H20 Q9 86 9 77Z" fill="url(#${p}k)" ${S}/>
<path d="M12 72 Q50 84 88 72 M30 70 v12 M50 72 v12 M70 70 v12" fill="none" stroke="#8a5a22" stroke-width="2.2" stroke-linecap="round"/>`),
];

const breakfast = [
  // 0 pancake stack with syrup and butter
  D('breakfast', 0, p => `${defs(lg(p + 'c', '#f8be5c', '#d2812a'), lg(p + 's', '#b8601e', '#7e3a10'))}${SH}
<ellipse cx="50" cy="79" rx="44" ry="9" fill="#fff8ee" ${S}/>
${[64, 53, 42, 31].map(y => `<rect x="12" y="${y}" width="76" height="14" rx="7" fill="url(#${p}c)" ${S}/>`).join('')}
<path d="M15 37 Q14 30 24 30 H76 Q86 30 85 37 L85 47 Q82 54 79 47 L78 39 H62 L62 58 Q59 65 56 58 L55 39 H33 L33 49 Q30 56 27 49 L26 39 H18Z" fill="url(#${p}s)" ${S2}/>
<path d="M40 22 H60 Q62 22 62 24 V32 Q62 34 60 34 H40 Q38 34 38 32 V24 Q38 22 40 22Z" fill="#ffe27a" ${S}/>
<path d="M41 25 H52" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
${hl(22, 34, 4, 1.5, 0, 0.5)}${hl(20, 60, 5, 1.6, 0, 0.35)}${hl(20, 71, 5, 1.6, 0, 0.35)}`),

  // 1 croissant
  D('breakfast', 1, p => `${defs(lg(p + 'c', '#f8b54e', '#c4641a'))}${SH}
<path d="M6 68 Q4 55 20 49 Q29 53 31 64 Q19 75 6 68Z" fill="url(#${p}c)" ${S}/>
<path d="M94 68 Q96 55 80 49 Q71 53 69 64 Q81 75 94 68Z" fill="url(#${p}c)" ${S}/>
<ellipse cx="31" cy="53" rx="13" ry="19" fill="url(#${p}c)" ${S} transform="rotate(-38 31 53)"/>
<ellipse cx="69" cy="53" rx="13" ry="19" fill="url(#${p}c)" ${S} transform="rotate(38 69 53)"/>
<ellipse cx="50" cy="47" rx="16" ry="25" fill="url(#${p}c)" ${S}/>
<path d="M42 32 Q50 28 56 32 M26 44 Q30 40 36 42 M64 42 Q70 40 74 44" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>
${hl(44, 40, 3.5, 7, 10, 0.4)}`),

  // 2 waffle with berries and cream
  D('breakfast', 2, p => {
    const sq = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) sq.push(`<rect x="${18 + c * 17}" y="${31 + r * 16}" width="13" height="12" rx="2.5" fill="#d58a2a"/>`);
    return `${defs(lg(p + 'w', '#fad26e', '#d9902c'))}${SH}
<rect x="11" y="24" width="78" height="61" rx="11" fill="url(#${p}w)" ${S}/>
${sq.join('')}
<path d="M54 36 Q50 24 60 22 Q62 12 72 15 Q82 13 82 23 Q90 27 84 36Z" fill="#fffaf2" ${S}/>
<path d="M30 36 Q20 30 24 24 Q28 20 32 25 Q36 20 40 24 Q44 30 30 36Z" fill="#ef3b4a" ${S2}/>
<path d="M70 50 Q60 44 64 38 Q68 34 72 39 Q76 34 80 38 Q84 44 70 50Z" fill="#ef3b4a" ${S2}/>
<circle cx="47" cy="30" r="5" fill="#4a56c8" ${S2}/><circle cx="54" cy="45" r="5" fill="#4a56c8" ${S2}/>
${hl(45.5, 28.5, 1.6, 1.2, 0, 0.7)}${hl(52.5, 43.5, 1.6, 1.2, 0, 0.7)}${hl(62, 22, 3, 2, -20, 0.7)}
${hl(18, 30, 3, 1.5, -30, 0.5)}`;
  }),

  // 3 fried egg in pan
  D('breakfast', 3, p => `${defs(rg(p + 'p', '#5e5e6c', '#25252c'), rg(p + 'y', '#ffd23a', '#ff9200'))}${SH}
${stick('M70 70 L90 86', 6, '#9a6232')}
<ellipse cx="44" cy="51" rx="38" ry="34" fill="#3b3b46" ${S}/>
<ellipse cx="44" cy="50" rx="31" ry="27" fill="url(#${p}p)"/>
<path d="M22 50 Q20 32 37 32 Q48 24 58 34 Q71 37 66 52 Q70 67 54 68 Q44 77 33 67 Q18 64 22 50Z" fill="#fffdf8" ${S2}/>
<circle cx="45" cy="50" r="10.5" fill="url(#${p}y)" ${S2}/>
${hl(41, 46, 3.5, 2.5, -30, 0.7)}${hl(30, 40, 4, 2, -30, 0.5)}${hl(18, 34, 3, 7, 35, 0.25)}`),

  // 4 bacon strips
  D('breakfast', 4, p => {
    const strip = `<path d="M7 28 Q21 14 35 28 T63 28 T93 28 L93 46 Q79 32 65 46 T37 46 T7 46Z" fill="url(#${p}b)" ${S}/>
<path d="M8 37 Q22 23 36 37 T64 37 T92 37" fill="none" stroke="#ffd2b8" stroke-width="4.5" stroke-linecap="round"/>
<path d="M9 31.5 Q22 18 35 31.5 T63 31.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/>`;
    return `${defs(lg(p + 'b', '#ec6a5c', '#b02f28'))}${SH}
<g transform="translate(0 -4)">${strip}</g>
<g transform="translate(100 28) scale(-1 1)">${strip}</g>`;
  }),

  // 5 toast with jam
  D('breakfast', 5, p => `${defs(lg(p + 'c', '#dea052', '#a8641e'), rg(p + 'j', '#f2364a', '#a80e28'))}${SH}
<path d="M19 86 V41 Q8 37 11 25 Q16 10 35 13 Q50 5 65 13 Q84 10 89 25 Q92 37 81 41 V86Z" fill="url(#${p}c)" ${S}/>
<path d="M26 80 V36 Q17 33 19 26 Q23 18 37 20 Q50 13 63 20 Q77 18 81 26 Q83 33 74 36 V80Z" fill="#fde4ab"/>
<path d="M30 42 Q31 29 46 31 Q60 25 68 35 Q77 47 66 55 Q68 68 56 65 Q50 74 43 65 Q29 67 32 55 Q23 49 30 42Z" fill="url(#${p}j)" ${S2}/>
${hl(42, 38, 6, 3, -20, 0.6)}${hl(58, 58, 2, 1.5, 0, 0.5)}
${hl(20, 26, 3, 6, 30, 0.35)}`),

  // 6 sesame bagel
  D('breakfast', 6, p => `${defs(rg(p + 'g', '#eeac58', '#ad6020'))}${SH}
<path d="M10 54 V61 A40 28 0 0 0 90 61 V54 A40 29 0 0 1 10 54Z" fill="#a65a1e" ${S}/>
<path fill-rule="evenodd" d="M10 54 A40 29 0 1 0 90 54 A40 29 0 1 0 10 54Z M35 52 A15 9 0 1 0 65 52 A15 9 0 1 0 35 52Z" fill="url(#${p}g)" ${S}/>
<path d="M35.5 53 A15 9 0 0 1 64.5 53 Q50 47 35.5 53Z" fill="#8a4a18"/>
${dots([[28, 40, -20], [42, 34], [58, 33, 15], [72, 40, 30], [22, 54, -10], [78, 55, 10], [32, 66, 20], [50, 70], [68, 66, -20], [84, 48, 20], [16, 48, -20]], 1.4, '#fff6dc', 2.6)}
${hl(26, 46, 7, 3.5, -25, 0.45)}`),

  // 7 yogurt cup with berries
  D('breakfast', 7, p => `${defs(lg(p + 'c', '#a7d0ff', '#5a8ee0'))}${SH}
<path d="M22 38 Q19 24 33 24 Q39 14 51 18 Q62 11 70 21 Q82 21 79 38Z" fill="#fffdf8" ${S}/>
${dots([[30, 30], [44, 24], [62, 27], [70, 32]], 2.2, '#d8a050', 1.6)}
<circle cx="40" cy="31" r="5.5" fill="#4a56c8" ${S2}/>
<circle cx="60" cy="22" r="6" fill="#ef3b4a" ${S2}/>
${dots([[58, 20], [62, 21], [60, 24]], 0.9, '#ffc0c8')}
<circle cx="52" cy="33" r="4.5" fill="#4a56c8" ${S2}/>
<rect x="17" y="35" width="66" height="10" rx="5" fill="#d8e9ff" ${S}/>
<path d="M22 45 H78 L70 82 Q69 86 64 86 H36 Q31 86 30 82Z" fill="url(#${p}c)" ${S}/>
<path d="M50 72 Q38 64 41 57 Q45 52 50 58 Q55 52 59 57 Q62 64 50 72Z" fill="#fff" opacity=".9"/>
${hl(28, 54, 2.5, 8, -10, 0.5)}`),
];

export const SYMBOLS = { burgers, fruit, noodles, breakfast };
