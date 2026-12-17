// Food set A: sushi, pizza, tacos, desserts. Hand-built SVG, viewBox 0 0 100 100.
// Each string is the inner markup of one dish. Gradient / clip ids are prefixed a-<theme>-<index>-.
const O = '#4a2a18';
const S = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const S2 = `stroke="${O}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const SH = '<ellipse cx="50" cy="88" rx="30" ry="6" fill="rgba(60,30,10,.28)"/>';
const hl = (x, y, rx, ry, r = 0, o = 0.45) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
const dot = (x, y, r = 2.4, o = 0.7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o}"/>`;
// diagonal two-tone gradient: light upper-left, darker lower-right
const lg = (id, a, b, x2 = 0.55, y2 = 1, mid = 0.5) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="${mid - 0.12}" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const defs = (...g) => `<defs>${g.join('')}</defs>`;
const r1 = n => Math.round(n * 10) / 10;

// closed smooth-ish polygon around an ellipse with a wavy radius
function wavy(cx, cy, rx, ry, n, amp, phase = 0) {
  const pts = [];
  for (let i = 0; i < n * 6; i++) {
    const t = (i / (n * 6)) * Math.PI * 2;
    const k = 1 + amp * Math.cos(t * n + phase);
    pts.push(`${r1(cx + Math.cos(t) * rx * k)} ${r1(cy + Math.sin(t) * ry * k)}`);
  }
  return `M${pts.join(' L')}Z`;
}
// cookie outline: wobbly circle with a bite taken out (points inside bite circles are pushed to their rim)
function bitten(cx, cy, r, bites) {
  const pts = [];
  const N = 120;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const k = 1 + 0.03 * Math.cos(t * 7) + 0.02 * Math.sin(t * 11);
    let x = cx + Math.cos(t) * r * k, y = cy + Math.sin(t) * r * k;
    for (const [bx, by, br] of bites) {
      const dx = x - bx, dy = y - by, d = Math.hypot(dx, dy);
      if (d < br) {
        // move the point onto the bite rim, towards the cookie centre
        const ux = cx - bx, uy = cy - by, ul = Math.hypot(ux, uy);
        const ang = Math.atan2(dy, dx), base = Math.atan2(uy / ul, ux / ul);
        let da = ang - base; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const a2 = base + da * 0.95;
        x = bx + Math.cos(a2) * br; y = by + Math.sin(a2) * br;
      }
    }
    pts.push(`${r1(x)} ${r1(y)}`);
  }
  return `M${pts.join(' L')}Z`;
}
const sprinkles = (list, w = 3.2) =>
  list.map(([x, y, a, c]) => {
    const dx = r1(Math.cos(a) * 3), dy = r1(Math.sin(a) * 3);
    return `<line x1="${r1(x - dx)}" y1="${r1(y - dy)}" x2="${r1(x + dx)}" y2="${r1(y + dy)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  }).join('');

// ---------- shared parts ----------
const RICE_BLOCK = (p, y = 50, h = 32) =>
  `<rect x="15" y="${y}" width="70" height="${h}" rx="${h / 2 - 1}" fill="url(#${p}rice)" ${S}/>` +
  `<path d="M24 ${y + h - 6} Q50 ${y + h + 1} 76 ${y + h - 6}" fill="none" stroke="#e2d2ae" stroke-width="2.5" stroke-linecap="round"/>` +
  `<path d="M26 ${y + 14} q3 -2 6 0 M44 ${y + 20} q3 -2 6 0 M62 ${y + 15} q3 -2 6 0 M34 ${y + 24} q3 -2 6 0 M56 ${y + 25} q3 -2 6 0" fill="none" stroke="#dccaa3" stroke-width="2" stroke-linecap="round"/>`;
const RICE_G = p => lg(`${p}rice`, '#fffdf5', '#eadbb8', 0.3, 1);

// ======================= SUSHI =======================
const sushi = [];

// 0 salmon nigiri
sushi[0] = (p => SH + defs(RICE_G(p), lg(`${p}g1`, '#ffb07a', '#ef5f30')) +
  RICE_BLOCK(p, 52, 30) +
  `<path d="M8 60 Q8 36 36 31 Q66 25 88 40 Q97 52 88 60 Q50 70 8 60Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M20 56 Q26 42 42 36 M38 60 Q46 44 62 36 M58 61 Q66 50 80 44" fill="none" stroke="#fff1e4" stroke-width="4.5" stroke-linecap="round" opacity=".9"/>` +
  hl(28, 41, 9, 3.5, -20) + dot(18, 50, 2));

// 1 maki roll (tall cylinder, dark nori, tuna + cucumber + egg filling)
sushi[1] = (p => SH + defs(lg(`${p}g1`, '#3d5e4a', '#16271e', 1, 0.2)) +
  `<path d="M17 40 V72 Q17 86 50 86 Q83 86 83 72 V40Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M70 50 V78 M60 52 V82" stroke="#0e1a14" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>` +
  `<rect x="23" y="50" width="6" height="26" rx="3" fill="#fff" opacity=".25"/>` +
  `<ellipse cx="50" cy="40" rx="33" ry="16" fill="#2a4536" ${S}/>` +
  `<ellipse cx="50" cy="40" rx="27" ry="12" fill="#fffbf2"/>` +
  `<path d="M30 38 q2 -2 4 0 M66 36 q2 -2 4 0 M38 48 q2 -2 4 0 M60 47 q2 -2 4 0 M44 31 q2 -2 4 0" fill="none" stroke="#dccaa3" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M38 41 Q38 33 47 33 Q55 32 57 38 Q58 46 48 47 Q39 47 38 41Z" fill="#e8384f" ${S2}/>` +
  `<rect x="55" y="36" width="10" height="8" rx="2" fill="#86cf4f" ${S2}/>` +
  `<rect x="44" y="42" width="9" height="6" rx="2" fill="#ffd23f" ${S2}/>` +
  hl(42, 36, 3.5, 1.8, -10, 0.6));

// 2 shrimp (ebi) nigiri
sushi[2] = (p => SH + defs(RICE_G(p), lg(`${p}g1`, '#fff6f0', '#ffd2bf'),
  `<clipPath id="${p}c"><path d="M12 62 Q8 44 26 40 Q52 34 74 38 L74 62 Q46 70 12 62Z"/></clipPath>`) +
  RICE_BLOCK(p, 54, 28) +
  `<path d="M70 44 L84 14 Q96 16 96 28 Q99 38 94 44 Q98 54 90 62 L72 60Z" fill="#ff4a30" ${S}/>` +
  `<path d="M76 50 L90 26 M78 52 L94 40 M78 56 L92 56" stroke="#b8241a" stroke-width="2.2" stroke-linecap="round"/>` +
  `<path d="M12 62 Q8 44 26 40 Q52 34 74 38 L74 62 Q46 70 12 62Z" fill="url(#${p}g1)"/>` +
  `<g clip-path="url(#${p}c)" fill="#ff6a3e"><path d="M22 34 Q17 50 22 68 L28 68 Q23 50 28 34Z"/><path d="M37 32 Q32 50 37 70 L43 70 Q38 50 43 32Z"/><path d="M52 32 Q47 50 52 70 L58 70 Q53 50 58 32Z"/><path d="M66 32 Q61 50 66 70 L72 70 Q67 50 72 32Z"/></g>` +
  `<path d="M12 62 Q8 44 26 40 Q52 34 74 38 L74 62 Q46 70 12 62Z" fill="none" ${S}/>` +
  hl(18, 49, 3, 6, 20, 0.55));

// 3 onigiri (rice triangle with nori)
sushi[3] = (p => SH + defs(lg(`${p}g1`, '#ffffff', '#e8d9b6', 0.4, 1)) +
  `<path d="M50 10 Q60 10 69 26 L87 60 Q95 82 74 84 H26 Q5 82 13 60 L31 26 Q40 10 50 10Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M34 44 q3 -2 6 0 M58 36 q3 -2 6 0 M66 54 q3 -2 6 0 M24 62 q3 -2 6 0 M47 28 q3 -2 6 0" fill="none" stroke="#d9c69c" stroke-width="2.2" stroke-linecap="round"/>` +
  `<path d="M31 58 Q50 54 69 58 L70 84 H30Z" fill="#20382b" ${S}/>` +
  `<path d="M36 64 Q50 61 64 64" fill="none" stroke="#4c6e5a" stroke-width="2.5" stroke-linecap="round"/>` +
  `<circle cx="50" cy="40" r="6" fill="#ff6f8e" ${S2}/>` + dot(48, 38, 1.6) +
  `<ellipse cx="40" cy="22" rx="1.4" ry="2.4" fill="${O}" transform="rotate(30 40 22)"/><ellipse cx="60" cy="24" rx="1.4" ry="2.4" fill="${O}" transform="rotate(-30 60 24)"/><ellipse cx="54" cy="17" rx="1.4" ry="2.4" fill="${O}"/>` +
  hl(34, 34, 5, 11, 30));

// 4 tamago (egg) nigiri with nori belt
sushi[4] = (p => SH + defs(RICE_G(p), lg(`${p}g1`, '#ffe680', '#f5ac1f')) +
  RICE_BLOCK(p, 56, 28) +
  `<rect x="10" y="28" width="80" height="32" rx="9" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M16 39 H84 M16 49 H84" stroke="#e79a1c" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>` +
  `<path d="M14 32 Q50 26 86 32" fill="none" stroke="#c97a18" stroke-width="3" stroke-linecap="round" opacity=".6"/>` +
  `<rect x="40" y="25" width="20" height="60" rx="4" fill="#20382b" ${S}/>` +
  `<path d="M44 32 V78" stroke="#4c6e5a" stroke-width="2.5" stroke-linecap="round"/>` +
  hl(25, 36, 9, 3, -6));

// 5 fish (whole, blue)
sushi[5] = (p => SH + defs(lg(`${p}g1`, '#7fd3f7', '#2b7cc4')) +
  `<path d="M74 52 L94 30 Q90 52 94 74Z" fill="#2f80c6" ${S}/>` +
  `<path d="M40 32 Q48 14 66 26 L62 34Z" fill="#2f80c6" ${S}/>` +
  `<path d="M8 52 Q24 26 54 28 Q76 30 80 52 Q76 74 54 76 Q24 78 8 52Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M18 60 Q36 74 62 70 Q48 76 30 72 Q20 68 18 60Z" fill="#d7f2ff"/>` +
  `<path d="M36 38 Q44 52 36 66" fill="none" ${S}/>` +
  `<path d="M50 44 q4 4 0 8 M60 40 q4 4 0 8 M60 54 q4 4 0 8 M50 58 q4 4 0 8 M69 47 q4 4 0 8" fill="none" stroke="#1f5f99" stroke-width="2.2" stroke-linecap="round"/>` +
  `<path d="M46 66 Q52 74 60 68 L52 64Z" fill="#2f80c6" ${S2}/>` +
  `<circle cx="24" cy="47" r="6.5" fill="#fff" ${S2}/><circle cx="25" cy="48" r="3.2" fill="${O}"/>` + dot(23.5, 46, 1.3, 1) +
  `<path d="M13 57 Q17 60 21 58" fill="none" ${S2}/>` +
  hl(40, 34, 10, 3.5, -10));

// 6 cucumber-wrapped roll (squat, green)
sushi[6] = (p => SH + defs(lg(`${p}g1`, '#5fb645', '#2c7a2c', 1, 0.3)) +
  `<path d="M15 50 V64 A35 22 0 0 0 85 64 V50Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M24 66 Q30 76 40 80" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".3"/>` +
  `<ellipse cx="50" cy="50" rx="35" ry="22" fill="#3f9b3a" ${S}/>` +
  `<ellipse cx="50" cy="50" rx="30" ry="18" fill="#c8ef8e"/>` +
  `<ellipse cx="50" cy="50" rx="23" ry="13.5" fill="#fffbf2"/>` +
  `<path d="M33 48 q2 -2 4 0 M62 46 q2 -2 4 0 M40 58 q2 -2 4 0 M58 57 q2 -2 4 0 M46 41 q2 -2 4 0" fill="none" stroke="#dccaa3" stroke-width="2" stroke-linecap="round"/>` +
  `<ellipse cx="50" cy="50" rx="10" ry="6" fill="#ff7a54" ${S2}/>` +
  `<ellipse cx="54" cy="49" rx="3.4" ry="2" fill="#ffd8c6"/>` +
  `<path d="M24 46 L28 44 M72 44 L76 46 M30 60 L26 58 M70 60 L74 58 M50 34 L50 31" stroke="#8fcf5c" stroke-width="2" stroke-linecap="round"/>` +
  hl(30, 40, 7, 3, -25, 0.55));

// 7 bento box (red lacquer box, top view)
sushi[7] = (p => SH + defs(lg(`${p}g1`, '#f2564a', '#b81f2a')) +
  `<rect x="8" y="30" width="84" height="54" rx="10" fill="#8e1a22" ${S}/>` +
  `<rect x="8" y="16" width="84" height="60" rx="10" fill="url(#${p}g1)" ${S}/>` +
  `<rect x="15" y="23" width="70" height="46" rx="5" fill="#2b1712" ${S2}/>` +
  `<rect x="18" y="26" width="31" height="40" rx="4" fill="#fffbf2"/>` +
  `<path d="M24 34 q2 -2 4 0 M38 38 q2 -2 4 0 M26 56 q2 -2 4 0 M40 58 q2 -2 4 0" fill="none" stroke="#dccaa3" stroke-width="2" stroke-linecap="round"/>` +
  `<circle cx="33" cy="46" r="6" fill="#e8384f" ${S2}/>` + dot(31, 44, 1.6, 0.8) +
  `<rect x="52" y="26" width="30" height="19" rx="4" fill="#ff9a5c"/>` +
  `<path d="M57 42 Q60 32 68 28 M67 43 Q70 34 78 30" fill="none" stroke="#fff1e4" stroke-width="2.6" stroke-linecap="round"/>` +
  `<rect x="52" y="48" width="14" height="18" rx="3" fill="#ffd23f"/><path d="M52 55 H66" stroke="#e79a1c" stroke-width="2"/>` +
  `<circle cx="74" cy="53" r="5" fill="#4caf3e"/><circle cx="79" cy="58" r="4.5" fill="#3f9b3a"/><circle cx="72" cy="60" r="4.5" fill="#5cc24a"/>` +
  `<path d="M74 66 V60" stroke="#8fcf5c" stroke-width="3" stroke-linecap="round"/>` +
  hl(22, 19.5, 10, 2, 0, 0.5));

// ======================= PIZZA =======================
const pizza = [];

// 0 pepperoni slice
pizza[0] = (p => SH + defs(lg(`${p}g1`, '#ffe07a', '#f4a41f'), lg(`${p}g2`, '#eaa25a', '#b0602a', 0.2, 1)) +
  `<path d="M50 88 L13 28 Q50 10 87 28Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M27 52 Q25 64 29 67 Q34 66 33 56Z" fill="#f6b52c" ${S2}/>` +
  `<path d="M10 26 Q50 4 90 26 Q93 35 85 38 Q50 20 15 38 Q7 35 10 26Z" fill="url(#${p}g2)" ${S}/>` +
  `<path d="M24 26 q3 -1.5 6 0 M46 19 q3 -1.5 6 0 M68 24 q3 -1.5 6 0" fill="none" stroke="#f3c48a" stroke-width="2.2" stroke-linecap="round"/>` +
  [[38, 46, 8], [62, 44, 8], [50, 64, 7], [50, 32, 5]].map(([x, y, r]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#d93a2b" ${S2}/><circle cx="${x - 2}" cy="${y + 1}" r="1.4" fill="#9b2016"/><circle cx="${x + 2.5}" cy="${y - 1}" r="1.2" fill="#9b2016"/>${dot(x - r / 3, y - r / 3, r / 4, 0.55)}`).join('') +
  `<path d="M56 54 Q62 50 64 56 Q58 60 56 54Z" fill="#43a047" stroke="#2e6b2a" stroke-width="1.5"/>` +
  hl(30, 40, 4, 8, -30, 0.4));

// 1 tomato
pizza[1] = (p => SH + defs(lg(`${p}g1`, '#ff7a5c', '#cf2222')) +
  `<path d="M50 24 Q74 20 83 42 Q90 66 72 79 Q50 92 28 79 Q10 66 17 42 Q26 20 50 24Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M50 28 Q46 44 50 56" fill="none" stroke="#b81c1c" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>` +
  `<path d="M50 28 Q40 30 30 24 Q40 19 45 23 Q42 13 50 11 Q58 13 55 23 Q60 19 70 24 Q60 30 50 28Z" fill="#4caf50" ${S}/>` +
  `<path d="M50 18 Q51 10 57 7" fill="none" stroke="#2e7d32" stroke-width="4" stroke-linecap="round"/>` +
  hl(32, 44, 7, 12, 25, 0.5) + dot(38, 32, 2.6, 0.75));

// 2 cheese wedge with holes
pizza[2] = (p => SH + defs(lg(`${p}g1`, '#ffd848', '#f0a20e', 0.3, 1),
  `<clipPath id="${p}c"><path d="M10 50 L90 40 L90 78 L10 84Z"/></clipPath>`) +
  `<path d="M10 50 L90 40 L90 78 L10 84Z" fill="url(#${p}g1)" ${S}/>` +
  `<g clip-path="url(#${p}c)">` +
  `<ellipse cx="30" cy="64" rx="7" ry="6" fill="#d98a0a"/><ellipse cx="31" cy="65" rx="5" ry="4" fill="#c27508"/>` +
  `<ellipse cx="58" cy="70" rx="5" ry="4.5" fill="#d98a0a"/>` +
  `<ellipse cx="74" cy="56" rx="6" ry="5" fill="#d98a0a"/><ellipse cx="75" cy="57" rx="4" ry="3.4" fill="#c27508"/>` +
  `<ellipse cx="90" cy="68" rx="6" ry="6" fill="#d98a0a"/><ellipse cx="46" cy="54" rx="3" ry="2.6" fill="#d98a0a"/></g>` +
  `<path d="M10 50 L90 40 L90 78 L10 84Z" fill="none" ${S}/>` +
  `<path d="M10 50 L60 16 L90 40Z" fill="#ffeb8a" ${S}/>` +
  `<ellipse cx="54" cy="30" rx="6" ry="3" fill="#f5c430"/><ellipse cx="38" cy="38" rx="4" ry="2" fill="#f5c430"/><ellipse cx="70" cy="38" rx="3.4" ry="1.7" fill="#f5c430"/>` +
  hl(46, 26, 8, 2.4, -33, 0.6));

// 3 mushroom
pizza[3] = (p => SH + defs(lg(`${p}g1`, '#d9874a', '#8a3d1c'), lg(`${p}g2`, '#fff7e8', '#e6cfa6', 1, 0.2)) +
  `<path d="M37 54 Q36 74 31 84 Q50 91 69 84 Q64 74 63 54Z" fill="url(#${p}g2)" ${S}/>` +
  `<path d="M14 52 Q50 66 86 52 Q50 74 14 52Z" fill="#f1d9b5" ${S2}/>` +
  `<path d="M11 52 Q12 18 50 15 Q88 18 89 52 Q50 64 11 52Z" fill="url(#${p}g1)" ${S}/>` +
  `<ellipse cx="34" cy="32" rx="5" ry="3.5" fill="#f2d0a4" opacity=".9"/><ellipse cx="62" cy="27" rx="4" ry="3" fill="#f2d0a4" opacity=".9"/><ellipse cx="72" cy="42" rx="5" ry="3.4" fill="#f2d0a4" opacity=".9"/><ellipse cx="48" cy="44" rx="3.4" ry="2.4" fill="#f2d0a4" opacity=".9"/>` +
  hl(28, 28, 9, 4, -30, 0.45));

// 4 olives (three dark purple olives + leaves)
pizza[4] = (p => {
  const ol = (x, y, rot) =>
    `<g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="17" ry="13.5" fill="url(#${p}g1)" ${S}/>` +
    `<ellipse cx="${x + 5}" cy="${y}" rx="5" ry="4.2" fill="#e0453a" ${S2}/>` +
    `<ellipse cx="${x - 7}" cy="${y - 6}" rx="5" ry="2.2" fill="#fff" opacity=".45"/></g>`;
  return SH + defs(lg(`${p}g1`, '#8a5a9c', '#3a1f45')) +
    `<path d="M50 34 Q60 12 80 12 Q72 30 50 34Z" fill="#7cb342" ${S2}/><path d="M50 34 Q34 14 18 18 Q28 34 50 34Z" fill="#8fc955" ${S2}/>` +
    `<path d="M52 32 Q64 22 74 16 M48 32 Q36 24 26 20" stroke="#4e7d2a" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
    ol(32, 66, -18) + ol(68, 66, 18) + ol(50, 46, 0);
})('a-pizza-4-');

// 5 green jalapeno pepper
pizza[5] = (p => SH + defs(lg(`${p}g1`, '#86d65a', '#2e8a2e')) +
  `<path d="M28 30 Q38 22 50 30 Q72 44 82 66 Q88 82 76 84 Q62 82 46 66 Q28 50 24 40 Q22 34 28 30Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M34 40 Q48 56 66 72" fill="none" stroke="#2a7a2a" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>` +
  `<path d="M22 38 Q16 30 24 24 Q34 20 40 28 Q34 32 30 38Z" fill="#3c7a26" ${S}/>` +
  `<path d="M26 24 Q22 14 30 8" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M26 24 Q22 14 30 8" fill="none" stroke="#5d9a35" stroke-width="3.6" stroke-linecap="round"/>` +
  hl(48, 40, 11, 3.4, 38, 0.55) + dot(70, 60, 2, 0.5));

// 6 bacon strips
pizza[6] = (p => {
  const strip = dy =>
    `<path d="M10 ${36 + dy} Q24 ${22 + dy} 38 ${33 + dy} Q52 ${44 + dy} 66 ${31 + dy} Q80 ${20 + dy} 92 ${30 + dy} L92 ${46 + dy} Q80 ${36 + dy} 66 ${47 + dy} Q52 ${60 + dy} 38 ${49 + dy} Q24 ${38 + dy} 10 ${52 + dy}Z" fill="url(#${p}g1)" ${S}/>` +
    `<path d="M11 ${44 + dy} Q24 ${30 + dy} 38 ${41 + dy} Q52 ${52 + dy} 66 ${39 + dy} Q80 ${28 + dy} 91 ${38 + dy}" fill="none" stroke="#ffe0cc" stroke-width="4.5" stroke-linecap="round"/>` +
    `<path d="M14 ${39 + dy} Q24 ${29 + dy} 34 ${35 + dy}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>`;
  return SH + defs(lg(`${p}g1`, '#e0603f', '#9c2f22', 0.3, 1)) + strip(-14) + strip(18);
})('a-pizza-6-');

// 7 spaghetti plate with meatballs
pizza[7] = (p => SH + defs(lg(`${p}g1`, '#ffe28a', '#efae38')) +
  `<ellipse cx="50" cy="66" rx="44" ry="20" fill="#e9f3fb" ${S}/>` +
  `<ellipse cx="50" cy="68" rx="32" ry="12" fill="#cfe3f2"/>` +
  `<path d="M18 64 Q14 30 50 24 Q86 30 82 64 Q50 78 18 64Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M24 58 Q34 40 46 56 Q56 70 66 50 Q72 40 78 56 M28 46 Q40 30 52 44 M54 34 Q66 30 74 44 M30 66 Q44 58 56 68" fill="none" stroke="#e39a22" stroke-width="2.6" stroke-linecap="round"/>` +
  `<path d="M28 40 Q34 26 50 27 Q68 26 72 40 Q64 50 50 46 Q36 50 28 40Z" fill="#e0402e" ${S2}/>` +
  `<circle cx="42" cy="38" r="8" fill="#8c4a26" ${S2}/><circle cx="59" cy="36" r="7.5" fill="#8c4a26" ${S2}/>` +
  dot(39.5, 35.5, 2.2, 0.55) + dot(57, 33.5, 2, 0.55) +
  `<path d="M48 28 Q52 20 58 22 Q56 30 48 28Z" fill="#43a047" stroke="#2e6b2a" stroke-width="1.6"/>` +
  hl(26, 50, 4, 8, 20, 0.45));

// ======================= TACOS =======================
const tacos = [];

// 0 taco (side view, fillings on top)
tacos[0] = (p => SH + defs(lg(`${p}g1`, '#ffd36a', '#e08a22')) +
  `<path d="M12 54 Q12 40 22 42 Q24 30 34 36 Q38 26 48 34 Q54 24 62 34 Q70 26 74 38 Q86 34 88 54Z" fill="#7ccf4a" ${S}/>` +
  `<circle cx="30" cy="42" r="6" fill="#e8402e" ${S2}/><circle cx="66" cy="40" r="6" fill="#e8402e" ${S2}/>` +
  `<path d="M40 46 Q42 38 50 40 Q58 38 58 46Z" fill="#8a4524" ${S2}/>` +
  `<path d="M44 36 L48 44 M54 34 L52 42 M36 40 L40 46 M72 44 L76 40" stroke="#ffd23f" stroke-width="3.2" stroke-linecap="round"/>` +
  `<path d="M8 50 Q50 44 92 50 Q90 88 50 88 Q10 88 8 50Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M16 55 Q50 50 84 55" fill="none" stroke="#fff0b0" stroke-width="3" stroke-linecap="round" opacity=".8"/>` +
  `<circle cx="30" cy="68" r="2.4" fill="#cf7d1e"/><circle cx="56" cy="76" r="2.2" fill="#cf7d1e"/><circle cx="70" cy="64" r="2.6" fill="#cf7d1e"/><circle cx="44" cy="64" r="1.8" fill="#cf7d1e"/>` +
  hl(24, 64, 5, 8, 30, 0.4));

// 1 burrito (diagonal, half in foil)
tacos[1] = (p => SH + defs(lg(`${p}g1`, '#fbe9bd', '#ddb06c', 0.2, 1), lg(`${p}g2`, '#f2f6fa', '#9aa7b8', 0.3, 1)) +
  `<g transform="rotate(-28 50 52)">` +
  `<path d="M16 36 Q50 31 84 36 Q93 52 84 68 Q50 73 16 68Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M32 37 Q38 52 32 67 M46 36 Q50 46 46 54" fill="none" stroke="#cfa15c" stroke-width="2.6" stroke-linecap="round"/>` +
  `<ellipse cx="40" cy="62" rx="2.6" ry="1.6" fill="#d39a52"/><ellipse cx="52" cy="44" rx="2.2" ry="1.4" fill="#d39a52"/>` +
  `<path d="M56 33 Q72 31 85 35 Q94 52 85 70 Q72 73 56 71 L61 64 L55 58 L61 52 L55 46 L61 40Z" fill="url(#${p}g2)" ${S}/>` +
  `<path d="M68 38 L72 46 L67 54 M76 50 L80 60" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>` +
  `<path d="M70 62 L76 66" stroke="#7d8a9c" stroke-width="2" stroke-linecap="round"/>` +
  `<ellipse cx="17" cy="52" rx="9" ry="16" fill="#fff3d6" ${S}/>` +
  `<ellipse cx="17" cy="52" rx="5.6" ry="11.5" fill="#8a4524"/>` +
  `<circle cx="16" cy="46" r="2.2" fill="#fffbf2"/><circle cx="19" cy="52" r="2.2" fill="#7ccf4a"/><circle cx="15" cy="57" r="2.2" fill="#e8402e"/><circle cx="18" cy="61" r="1.8" fill="#ffd23f"/>` +
  `<path d="M28 41 Q50 37 60 38" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>` +
  `</g>`);

// 2 quesadilla (two toasted wedges, oozing cheese)
tacos[2] = (p => {
  const L = 'M46 80 H8 A38 58 0 0 1 46 22Z', R = 'M54 80 V22 A38 58 0 0 1 92 80Z';
  const grill = (id) => `<g clip-path="url(#${id})" stroke="#a8561a" stroke-width="3.6" stroke-linecap="round" opacity=".8">` +
    `<path d="M-4 60 L40 16 M4 76 L56 24 M24 84 L76 32 M44 92 L96 40 M64 96 L104 56"/></g>`;
  const spots = `<circle cx="22" cy="44" r="2" fill="#b8651e"/><circle cx="34" cy="66" r="1.8" fill="#b8651e"/><circle cx="72" cy="40" r="2" fill="#b8651e"/><circle cx="80" cy="66" r="1.8" fill="#b8651e"/>`;
  return SH + defs(lg(`${p}g1`, '#f6bd62', '#c06a26'),
    `<clipPath id="${p}cl"><path d="${L}"/></clipPath><clipPath id="${p}cr"><path d="${R}"/></clipPath>`) +
    `<path d="M44 30 Q50 24 56 30 V78 Q50 84 44 78Z" fill="#ffb21e" ${S2}/>` +
    `<path d="M47 40 L47 46 M53 56 L53 62" stroke="#e8402e" stroke-width="3" stroke-linecap="round"/><path d="M48 66 V70" stroke="#5cbf3e" stroke-width="3" stroke-linecap="round"/>` +
    `<g transform="rotate(-5 46 80)"><path d="${L}" fill="url(#${p}g1)" ${S}/>${grill(`${p}cl`)}<path d="${L}" fill="none" ${S}/></g>` +
    `<g transform="rotate(5 54 80)"><path d="${R}" fill="url(#${p}g1)" ${S}/>${grill(`${p}cr`)}<path d="${R}" fill="none" ${S}/></g>` +
    spots +
    `<path d="M10 80 H90 Q90 86 84 84 Q80 90 74 85 Q68 88 62 84 Q56 90 50 85 Q44 90 38 84 Q32 89 26 84 Q20 88 16 84 Q10 86 10 80Z" fill="#ffb21e" ${S2}/>` +
    `<path d="M20 80 H40 M60 80 H80" stroke="#ffe07a" stroke-width="2.4" stroke-linecap="round"/>` +
    hl(24, 40, 4, 9, 30, 0.5);
})('a-tacos-2-');

// 3 avocado half with pit
tacos[3] = (p => {
  const d = 'M50 8 Q66 8 70 28 Q73 40 82 52 Q92 76 70 86 Q50 93 30 86 Q8 76 18 52 Q27 40 30 28 Q34 8 50 8Z';
  return SH + defs(lg(`${p}g1`, '#e6f59a', '#a5cf4e'), lg(`${p}g2`, '#b2703c', '#5e2f14')) +
    `<path d="${d}" fill="#2f5a22" ${S}/>` +
    `<path d="${d}" fill="#c6e078" transform="translate(50 52) scale(.86) translate(-50 -52)"/>` +
    `<path d="${d}" fill="url(#${p}g1)" transform="translate(50 54) scale(.78) translate(-50 -54)"/>` +
    `<circle cx="50" cy="60" r="15" fill="url(#${p}g2)" ${S}/>` +
    hl(44, 54, 5, 3.5, -30, 0.55) +
    hl(40, 28, 4, 9, 18, 0.5);
})('a-tacos-3-');

// 4 corn cob in husk
tacos[4] = (p => {
  const rows = [];
  for (let y = 18; y <= 74; y += 8) for (let x = 38; x <= 62; x += 8) {
    const ox = (y / 8) % 2 ? 4 : 0;
    rows.push(`<rect x="${x + ox - 3.4}" y="${y - 3.4}" width="6.8" height="6.8" rx="3" fill="#ffe46a" stroke="#e2a21a" stroke-width="1.6"/>`);
  }
  return SH + defs(lg(`${p}g1`, '#ffe25e', '#f2ac22'), lg(`${p}g2`, '#9be064', '#3f8e2e'),
    `<clipPath id="${p}c"><path d="M50 8 Q68 10 67 40 Q66 70 50 80 Q34 70 33 40 Q32 10 50 8Z"/></clipPath>`) +
    `<g transform="rotate(16 50 50)">` +
    `<path d="M50 8 Q68 10 67 40 Q66 70 50 80 Q34 70 33 40 Q32 10 50 8Z" fill="url(#${p}g1)"/>` +
    `<g clip-path="url(#${p}c)">${rows.join('')}</g>` +
    `<path d="M50 8 Q68 10 67 40 Q66 70 50 80 Q34 70 33 40 Q32 10 50 8Z" fill="none" ${S}/>` +
    hl(42, 28, 3, 9, 0, 0.55) +
    `<path d="M50 88 Q18 84 18 40 Q30 58 44 64 Q46 76 50 88Z" fill="url(#${p}g2)" ${S}/>` +
    `<path d="M50 88 Q82 84 84 44 Q70 60 56 64 Q54 76 50 88Z" fill="url(#${p}g2)" ${S}/>` +
    `<path d="M50 88 Q38 76 40 62 M50 88 Q62 76 62 62" fill="none" stroke="#2f6e22" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M24 52 Q28 66 40 74" fill="none" stroke="#c8f09a" stroke-width="2.4" stroke-linecap="round"/>` +
    `</g>`;
})('a-tacos-4-');

// 5 red onion
tacos[5] = (p => SH + defs(lg(`${p}g1`, '#c76cc0', '#6e2470')) +
  `<path d="M50 22 Q58 32 72 40 Q90 52 82 72 Q72 88 50 88 Q28 88 18 72 Q10 52 28 40 Q42 32 50 22Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M49 26 Q30 46 38 86 M51 26 Q70 46 62 86 M50 26 V86" fill="none" stroke="#e7b0e2" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>` +
  `<path d="M50 24 Q47 14 50 6" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M50 24 Q47 14 50 6" fill="none" stroke="#a5559f" stroke-width="3.6" stroke-linecap="round"/>` +
  `<path d="M50 10 Q58 4 64 8 Q58 14 50 12Z" fill="#7cc24a" ${S2}/>` +
  `<path d="M44 88 L42 92 M50 88 V93 M56 88 L58 92" stroke="#c9a77a" stroke-width="2.2" stroke-linecap="round"/>` +
  hl(31, 52, 6, 12, 25, 0.45));

// 6 beans bowl (painted teal bowl)
tacos[6] = (p => {
  const beans = [[30, 44, -20], [40, 38, 15], [50, 43, -5], [60, 37, 25], [68, 45, -30], [44, 48, 40], [56, 49, 0], [36, 46, 60]]
    .map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.4" fill="#a24a28" stroke="#5a2412" stroke-width="1.6" transform="rotate(${a} ${x} ${y})"/><ellipse cx="${x - 1.2}" cy="${y - 1}" rx="1.8" ry="0.9" fill="#fff" opacity=".55" transform="rotate(${a} ${x} ${y})"/>`).join('');
  return SH + defs(lg(`${p}g1`, '#4fd0c6', '#1d7a78')) +
    `<path d="M10 50 Q12 86 50 86 Q88 86 90 50Z" fill="url(#${p}g1)" ${S}/>` +
    `<path d="M18 64 L24 70 L30 64 L36 70 L42 64 L48 70 L54 64 L60 70 L66 64 L72 70 L78 64 L84 68" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<circle cx="30" cy="77" r="2.2" fill="#fff4dc"/><circle cx="50" cy="79" r="2.2" fill="#fff4dc"/><circle cx="70" cy="77" r="2.2" fill="#fff4dc"/>` +
    `<ellipse cx="50" cy="50" rx="40" ry="11" fill="#2aa29c" ${S}/>` +
    `<path d="M16 50 Q20 32 50 30 Q80 32 84 50 Q50 58 16 50Z" fill="#6e2c18" ${S2}/>` +
    beans +
    `<path d="M64 30 Q70 24 76 28 Q70 34 64 30Z M70 32 Q78 32 80 38 Q72 38 70 32Z" fill="#5cbf3e" stroke="#2e6b2a" stroke-width="1.5"/>` +
    hl(22, 62, 4, 8, 20, 0.4);
})('a-tacos-6-');

// 7 red chili pepper (long, curved)
tacos[7] = (p => SH + defs(lg(`${p}g1`, '#ff6a4a', '#b8151d')) +
  `<path d="M58 22 Q70 24 72 36 Q74 56 60 72 Q46 86 24 84 Q14 82 20 78 Q36 74 46 60 Q56 46 54 32 Q54 24 58 22Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M64 34 Q64 54 52 68" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".45"/>` +
  `<path d="M52 28 Q52 18 62 18 Q72 18 74 28 Q66 24 60 30 Q56 26 52 28Z" fill="#4caf3e" ${S}/>` +
  `<path d="M62 18 Q62 10 70 6" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M62 18 Q62 10 70 6" fill="none" stroke="#5fae3a" stroke-width="3.6" stroke-linecap="round"/>` +
  dot(66, 40, 2.2, 0.6));

// ======================= DESSERTS =======================
const desserts = [];

// 0 strawberry cake slice (tall wedge, pink layers, strawberry on top)
desserts[0] = (p => SH + defs(lg(`${p}g1`, '#ffe9b8', '#f3c27a', 0.2, 1)) +
  `<path d="M12 50 L88 38 L88 74 L12 86Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M12 59 L88 47 L88 54 L12 66Z" fill="#ff8fb2"/><path d="M12 72 L88 60 L88 66 L12 78Z" fill="#ff8fb2"/>` +
  `<circle cx="30" cy="63" r="2.4" fill="#e8384f"/><circle cx="60" cy="57" r="2.4" fill="#e8384f"/><circle cx="46" cy="72" r="2.2" fill="#e8384f"/>` +
  `<path d="M12 50 L88 38 L88 74 L12 86Z" fill="none" ${S}/>` +
  `<path d="M12 50 L56 22 L88 38Z" fill="#ffc2d4" ${S}/>` +
  `<path d="M14 50 L88 38 L88 44 Q80 48 78 43 Q72 50 66 45 Q60 52 54 47 Q48 54 42 49 Q34 56 30 51 Q22 58 18 53 Q14 56 14 50Z" fill="#ffc2d4" ${S2}/>` +
  `<path d="M54 26 Q64 26 64 34 Q62 46 54 48 Q46 46 44 34 Q44 26 54 26Z" fill="#e8384f" ${S}/>` +
  `<path d="M46 26 Q50 20 54 24 Q58 18 62 26 Q54 30 46 26Z" fill="#4caf3e" ${S2}/>` +
  `<circle cx="50" cy="34" r="0.9" fill="#ffe28a"/><circle cx="56" cy="38" r="0.9" fill="#ffe28a"/><circle cx="52" cy="42" r="0.9" fill="#ffe28a"/><circle cx="58" cy="32" r="0.9" fill="#ffe28a"/>` +
  hl(50, 31, 2, 4, 10, 0.6) +
  hl(30, 40, 8, 2.4, -33, 0.6));

// 1 cupcake (lilac swirl, teal wrapper, cherry)
desserts[1] = (p => SH + defs(lg(`${p}g1`, '#d9b2f4', '#9a5fd0'), lg(`${p}g2`, '#5fd0d4', '#25858f', 1, 0.2)) +
  `<path d="M24 54 H76 L68 87 H32Z" fill="url(#${p}g2)" ${S}/>` +
  `<path d="M36 58 L39 86 M50 58 V86 M64 58 L61 86" stroke="#1e6c74" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>` +
  `<path d="M18 58 Q10 46 24 41 Q20 28 36 26 Q38 14 52 16 Q66 14 66 26 Q82 28 76 41 Q90 46 82 58 Q50 66 18 58Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M24 48 Q50 56 76 48 M34 33 Q50 40 66 33" fill="none" stroke="#8a4fc0" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>` +
  sprinkles([[30, 50, 0.6, '#ffd23f'], [44, 46, -0.4, '#4fd0c6'], [60, 50, 1.2, '#ff6f8e'], [70, 45, 0.2, '#fff'], [40, 30, 1.0, '#ff6f8e'], [58, 28, -0.8, '#ffd23f']]) +
  `<path d="M52 12 Q54 4 62 2" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>` +
  `<circle cx="51" cy="15" r="7" fill="#e8243a" ${S2}/>` + dot(48.5, 12.5, 2, 0.8) +
  hl(30, 40, 6, 3, -20, 0.5));

// 2 glazed donut with sprinkles
desserts[2] = (p => {
  const ring = `M12 52 a38 33 0 1 0 76 0 a38 33 0 1 0 -76 0Z M39 50 a11 8.5 0 1 1 22 0 a11 8.5 0 1 1 -22 0Z`;
  const glaze = wavy(50, 50, 33, 28, 9, 0.07, 0.6) + ` M36.5 50 a13.5 10.5 0 1 1 27 0 a13.5 10.5 0 1 1 -27 0Z`;
  return SH + defs(lg(`${p}g1`, '#f6c27c', '#c97a34'), lg(`${p}g2`, '#ffb6d2', '#f0609a')) +
    `<path d="${ring}" fill="url(#${p}g1)" fill-rule="evenodd" ${S}/>` +
    `<path d="${glaze}" fill="url(#${p}g2)" fill-rule="evenodd" ${S2}/>` +
    sprinkles([[26, 40, 0.5, '#fff'], [34, 28, -0.6, '#ffd23f'], [50, 26, 0.2, '#4fd0c6'], [66, 30, 1.1, '#fff'], [74, 44, -0.3, '#ffd23f'], [70, 60, 0.8, '#4fd0c6'], [56, 68, -0.9, '#ffd23f'], [40, 68, 0.3, '#fff'], [26, 58, 1.3, '#4fd0c6'], [60, 40, 1.4, '#7a4fd0']]) +
    hl(28, 34, 7, 3, -35, 0.55);
})('a-desserts-2-');

// 3 chocolate-chip cookie with a bite
desserts[3] = (p => SH + defs(lg(`${p}g1`, '#f0c07a', '#c27e38')) +
  `<path d="${bitten(50, 52, 36, [[80, 22, 14], [90, 38, 12]])}" fill="url(#${p}g1)" ${S}/>` +
  [[34, 36, 5], [56, 30, 4.4], [64, 52, 5.4], [40, 60, 5], [26, 54, 3.6], [52, 72, 4], [70, 70, 3.6], [48, 46, 3.4]]
    .map(([x, y, r]) => `<path d="M${x - r} ${y + 1} Q${x - r} ${y - r} ${x} ${y - r} Q${x + r} ${y - r} ${x + r} ${y + 1} Q${x} ${y + r} ${x - r} ${y + 1}Z" fill="#5a2c16"/>${dot(x - r / 3, y - r / 2.5, r / 4, 0.5)}`).join('') +
  `<circle cx="46" cy="22" r="1.6" fill="#a8652a"/><circle cx="70" cy="38" r="1.4" fill="#a8652a"/><circle cx="30" cy="70" r="1.6" fill="#a8652a"/><circle cx="60" cy="62" r="1.2" fill="#a8652a"/>` +
  hl(30, 30, 8, 3.4, -40, 0.45));

// 4 chocolate bar in red wrapper with foil
desserts[4] = (p => {
  const seg = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const x = 29 + c * 22, y = 11 + r * 15;
    seg.push(`<rect x="${x}" y="${y}" width="19" height="12" rx="2.5" fill="#7d4024" stroke="#3a180a" stroke-width="2"/><path d="M${x + 3} ${y + 3} H${x + 14}" stroke="#b06a40" stroke-width="2" stroke-linecap="round"/>`);
  }
  return SH + defs(lg(`${p}g1`, '#6a3420', '#3e1c10'), lg(`${p}g2`, '#ff5a48', '#b81f26')) +
    `<g transform="rotate(-12 50 50)">` +
    `<rect x="26" y="8" width="48" height="56" rx="5" fill="url(#${p}g1)" ${S}/>` + seg.join('') +
    `<path d="M22 56 L27 50 L32 56 L37 49 L42 56 L47 50 L52 56 L57 49 L62 56 L67 50 L72 56 L78 51 V64 H22Z" fill="#e3e9ef" ${S2}/>` +
    `<path d="M30 58 L34 54 M52 58 L56 54" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` +
    `<rect x="20" y="58" width="60" height="30" rx="4" fill="url(#${p}g2)" ${S}/>` +
    `<rect x="20" y="64" width="60" height="5" fill="#ffd23f"/><rect x="20" y="80" width="60" height="3" fill="#ffd23f"/>` +
    `<path d="M50 77 Q44 72 46 69 Q48 67 50 70 Q52 67 54 69 Q56 72 50 77Z" fill="#fff"/>` +
    `<rect x="20" y="58" width="60" height="30" rx="4" fill="none" ${S}/>` +
    hl(30, 18, 2, 6, 0, 0.35) + `</g>`;
})('a-desserts-4-');

// 5 flan / caramel pudding on a plate
desserts[5] = (p => SH + defs(lg(`${p}g1`, '#ffe07a', '#f0a228'), lg(`${p}g2`, '#a2511e', '#5e2a0e')) +
  `<ellipse cx="50" cy="78" rx="42" ry="11" fill="#9fd4f2" ${S}/>` +
  `<ellipse cx="50" cy="78" rx="34" ry="7" fill="#b8e2f7"/>` +
  `<ellipse cx="50" cy="78" rx="26" ry="5" fill="#8a3e14" opacity=".9"/>` +
  `<path d="M22 76 Q20 52 30 34 Q50 26 70 34 Q80 52 78 76 Q50 84 22 76Z" fill="url(#${p}g1)" ${S}/>` +
  `<path d="M29 36 Q29 46 32 50 Q36 52 36 42 Q40 50 44 47 Q46 40 50 40 Q54 52 58 48 Q60 42 64 46 Q68 52 70 44 Q72 38 71 35 Q50 26 29 36Z" fill="url(#${p}g2)" ${S2}/>` +
  `<ellipse cx="50" cy="34" rx="21" ry="7" fill="url(#${p}g2)" ${S}/>` +
  hl(43, 32, 7, 2, -5, 0.5) + hl(30, 60, 3.4, 9, 8, 0.45) +
  `<path d="M60 26 Q64 18 72 20 Q70 28 60 26Z" fill="#5cbf3e" stroke="#2e6b2a" stroke-width="1.6"/>`);

// 6 ice-cream cone (mint scoop, chocolate chips, cherry)
desserts[6] = (p => SH + defs(lg(`${p}g1`, '#f6c477', '#c98636'), lg(`${p}g2`, '#b6f0d4', '#4fbf92'),
  `<clipPath id="${p}c"><path d="M28 50 L50 90 L72 50Z"/></clipPath>`) +
  `<path d="M28 50 L50 90 L72 50Z" fill="url(#${p}g1)"/>` +
  `<g clip-path="url(#${p}c)" stroke="#a5652a" stroke-width="2.2"><path d="M20 50 L60 96 M34 48 L74 94 M48 48 L88 94 M80 50 L40 96 M66 48 L26 94 M52 48 L12 94"/></g>` +
  `<path d="M28 50 L50 90 L72 50Z" fill="none" ${S}/>` +
  `<path d="M22 50 Q14 42 22 32 Q24 12 50 12 Q76 12 78 32 Q86 42 78 50 Q72 58 66 52 Q60 62 52 54 Q44 62 38 53 Q30 60 22 50Z" fill="url(#${p}g2)" ${S}/>` +
  `<path d="M34 28 l3 1.6 M58 24 l2 2.6 M66 38 l-2.6 1.6 M42 42 l3 -1 M50 32 l1 2.8 M28 40 l2.8 1" stroke="#4a2414" stroke-width="3" stroke-linecap="round"/>` +
  `<path d="M52 12 Q52 2 60 0" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>` +
  `<circle cx="51" cy="12" r="6.5" fill="#e8243a" ${S2}/>` + dot(48.6, 9.8, 1.8, 0.8) +
  hl(32, 26, 6, 3, -30, 0.55));

// 7 cherry pie slice (flat wedge, lattice)
desserts[7] = (p => {
  const top = 'M14 72 L46 18 Q78 20 90 54Z';
  return SH + defs(lg(`${p}g1`, '#ffd385', '#d08a36'), `<clipPath id="${p}c"><path d="${top}"/></clipPath>`) +
    `<path d="M14 72 L90 54 L90 66 L14 84Z" fill="#f3c27a" ${S}/>` +
    `<path d="M14 76 L90 58 L90 62 L14 80Z" fill="#c8202e"/>` +
    `<path d="M14 72 L90 54 L90 66 L14 84Z" fill="none" ${S}/>` +
    `<path d="${top}" fill="#c8202e" ${S}/>` +
    `<g clip-path="url(#${p}c)"><circle cx="44" cy="44" r="4" fill="#ff5466"/><circle cx="62" cy="54" r="3.6" fill="#ff5466"/><circle cx="34" cy="60" r="3.4" fill="#ff5466"/><circle cx="58" cy="36" r="3.4" fill="#ff5466"/>` +
    `<g fill="url(#${p}g1)" stroke="${O}" stroke-width="2.4"><path d="M24 74 L56 12 L64 14 L32 76Z"/><path d="M42 72 L70 18 L78 22 L50 74Z"/><path d="M60 70 L80 32 L88 38 L68 72Z"/>` +
    `<path d="M6 46 L96 30 L97 37 L7 53Z"/><path d="M6 62 L96 46 L97 53 L7 69Z"/></g></g>` +
    `<path d="${top}" fill="none" ${S}/>` +
    `<path d="M46 18 Q78 20 90 54" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round"/>` +
    `<path d="M46 18 Q78 20 90 54" fill="none" stroke="#e9a24e" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M46 18 Q78 20 90 54" fill="none" stroke="#ffd385" stroke-width="3" stroke-linecap="round" transform="translate(-1 -1.5)"/>` +
    (() => {
      let s = '';
      for (let i = 1; i < 8; i++) {
        const t = i / 8, u = 1 - t;
        const x = u * u * 46 + 2 * u * t * 78 + t * t * 90, y = u * u * 18 + 2 * u * t * 20 + t * t * 54;
        const dx = 2 * u * (78 - 46) + 2 * t * (90 - 78), dy = 2 * u * (20 - 18) + 2 * t * (54 - 20);
        const l = Math.hypot(dx, dy), nx = -dy / l * 4, ny = dx / l * 4;
        s += `M${r1(x - nx)} ${r1(y - ny)} L${r1(x + nx)} ${r1(y + ny)} `;
      }
      return `<path d="${s}" stroke="#b86a26" stroke-width="2" stroke-linecap="round"/>`;
    })() +
    hl(56, 22, 7, 2, 8, 0.5);
})('a-desserts-7-');

// apply prefixes for the factories written as (p => ...) without immediate call
const build = (arr, theme) => arr.map((f, i) => (typeof f === 'function' ? f(`a-${theme}-${i}-`) : f));

export const SYMBOLS = {
  sushi: build(sushi, 'sushi'),
  pizza: build(pizza, 'pizza'),
  tacos: build(tacos, 'tacos'),
  desserts: build(desserts, 'desserts'),
};
