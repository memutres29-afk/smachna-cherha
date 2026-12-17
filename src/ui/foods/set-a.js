// Food set A: sushi, pizza, tacos, desserts. Flat bold icon style, viewBox 0 0 100 100.
// Each string is the inner markup of one dish: flat colours (no gradients / ids), one darker
// shade region, one white highlight and a bold dark outline, so dishes read at ~36px.
const O = '#4a2a18';
const S = `stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const SH = '<ellipse cx="50" cy="89" rx="32" ry="6" fill="rgba(60,30,10,.25)"/>';
const r1 = n => Math.round(n * 10) / 10;
const hl = (x, y, rx, ry, r = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".85"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;

// ---------- shape paths ----------
const rr = (x, y, w, h, r) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
  `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const ell = (cx, cy, rx, ry = rx) =>
  `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
// closed polyline round an ellipse with a wavy radius
function wavy(cx, cy, rx, ry, n, amp, phase = 0) {
  const pts = [];
  for (let i = 0; i < n * 8; i++) {
    const t = (i / (n * 8)) * Math.PI * 2;
    const k = 1 + amp * Math.cos(t * n + phase);
    pts.push(`${r1(cx + Math.cos(t) * rx * k)} ${r1(cy + Math.sin(t) * ry * k)}`);
  }
  return `M${pts.join(' L')}Z`;
}
// circle with one round bite taken out
function bitten(cx, cy, r, bx, by, br) {
  const pts = [];
  for (let i = 0; i < 96; i++) {
    const t = (i / 96) * Math.PI * 2;
    let x = cx + Math.cos(t) * r, y = cy + Math.sin(t) * r;
    const dx = x - bx, dy = y - by, d = Math.hypot(dx, dy);
    if (d < br) { const k = br / d; x = bx + dx * k; y = by + dy * k; }
    pts.push(`${r1(x)} ${r1(y)}`);
  }
  return `M${pts.join(' L')}Z`;
}
// wavy ribbon (bacon): returns outline path and its centre line
function ribbon(y0, h, amp, per, tilt) {
  const top = [], bot = [], mid = [];
  for (let x = 6; x <= 94; x += 4) {
    const y = y0 + amp * Math.sin((x / per) * Math.PI * 2) + tilt * (x - 50);
    top.push(`${x} ${r1(y)}`); bot.unshift(`${x} ${r1(y + h)}`); mid.push(`${x} ${r1(y + h * 0.5)}`);
  }
  return { d: `M${top.join(' L')} L${bot.join(' L')}Z`, mid: `M${mid.join(' L')}` };
}

// ---------- flat two-tone body ----------
// whole shape in the shade colour, a smaller lit copy shifted up-left, details, then the bold outline
const toon = (d, base, shade, cx, cy, inner = '', s = 0.86, dx = -1, dy = -5, fr = '') => {
  const f = fr ? ` fill-rule="${fr}"` : '';
  return `<path d="${d}" fill="${shade}"${f}/>` +
    `<path d="${d}" fill="${base}"${f} transform="translate(${r1(cx * (1 - s) + dx)} ${r1(cy * (1 - s) + dy)}) scale(${s})"/>` +
    inner + `<path d="${d}" fill="none" ${S}/>`;
};
const flat = (d, fill, st = S) => `<path d="${d}" fill="${fill}" ${st}/>`;
// thick stick (stem) made of outline pass and colour pass
const stick = (d, w, c) =>
  `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 7}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const line = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const RICE = '#fffaf0', RICE_D = '#e6d3b0';
const NORI = '#23382e';

// shared chili pepper (stem end top-left, tip bottom-right); mirror for the other one
const CHILI = 'M12 34 Q12 20 28 18 Q46 18 46 34 Q48 54 66 62 Q80 68 94 64 Q94 82 72 86 Q34 90 18 66 Q8 50 12 34Z';
const chili = (base, shade, cap, mirror) =>
  `<g${mirror ? ' transform="translate(100 0) scale(-1 1)"' : ''}>` +
  toon(CHILI, base, shade, 50, 56, hl(24, 46, 3.5, 9, -15)) +
  flat('M10 32 Q16 16 32 18 Q48 20 46 34 Q38 28 28 32 Q18 36 10 32Z', cap) +
  stick('M30 20 Q28 10 40 5', 4, cap) + '</g>';

// ======================= SUSHI =======================
const sushi = [
  // 0 salmon nigiri: orange slab with white stripes over a rice block
  SH + toon(rr(9, 50, 82, 36, 16), RICE, RICE_D, 50, 68) +
    toon('M4 58 Q4 30 38 24 Q76 16 96 42 Q100 58 84 58 Q50 54 24 66 Q4 70 4 58Z', '#ff7a45', '#e2532a', 50, 44,
      line('M22 36 Q30 48 24 62', '#ffd9c2', 5) + line('M44 28 Q54 40 48 56', '#ffd9c2', 5) + line('M68 26 Q78 36 74 52', '#ffd9c2', 5)) +
    hl(14, 50, 3, 6, 30),

  // 1 maki roll: dark nori cylinder, white rice top with salmon + cucumber centre
  SH + toon('M6 36 V66 A44 20 0 0 0 94 66 V36Z', '#2f5a47', NORI, 50, 60) +
    flat(ell(50, 36, 44, 20), '#2f5a47') +
    flat(ell(50, 36, 34, 14), RICE, S3) +
    flat(ell(46, 36, 12, 7), '#ff7a45', S3) + flat(ell(60, 37, 6, 5), '#7fd04b', S3) +
    hl(16, 56, 3, 8),

  // 2 shrimp nigiri: white-and-red striped shrimp with a big red tail fan
  SH + toon(rr(10, 54, 76, 32, 15), RICE, RICE_D, 48, 70) +
    flat('M70 46 L78 12 Q90 10 96 22 Q100 34 92 44 Q98 54 88 60 L72 58Z', '#ff3d2e') +
    toon('M4 62 Q2 42 24 38 L72 34 Q84 34 84 48 Q84 62 70 62 L24 68 Q6 72 4 62Z', '#fff4ec', '#ffd0bb', 44, 52,
      line('M26 40 Q32 52 27 66', '#ff5a36', 7) + line('M44 38 Q50 50 46 64', '#ff5a36', 7) + line('M62 36 Q68 48 64 62', '#ff5a36', 7)) +
    hl(12, 50, 2.5, 5, 20),

  // 3 onigiri: big white rice triangle, black nori wrap
  SH + toon('M50 6 Q60 6 66 16 L92 64 Q100 84 80 86 L20 86 Q0 84 8 64 L34 16 Q40 6 50 6Z', RICE, RICE_D, 50, 50,
    flat('M32 60 H68 V88 H32Z', NORI) + `<circle cx="40" cy="40" r="2.6" fill="${O}"/><circle cx="60" cy="40" r="2.6" fill="${O}"/>`) +
    hl(36, 26, 3.5, 8, 30),

  // 4 tamago nigiri: thick yellow omelette block with nori belt
  SH + toon(rr(12, 54, 76, 32, 15), RICE, RICE_D, 50, 70) +
    toon(rr(5, 20, 90, 38, 10), '#ffd43b', '#f2a81d', 50, 39) +
    flat(rr(39, 16, 22, 72, 4), NORI) +
    hl(20, 30, 8, 3.5),

  // 5 fish: blue body, pale belly, big eye, forked tail
  SH + toon('M6 54 Q26 20 62 28 Q76 32 82 42 L96 24 Q90 54 96 84 L82 66 Q76 76 62 80 Q26 88 6 54Z', '#3fa2e6', '#2577bd', 50, 54,
    flat('M12 60 Q34 80 64 74 Q76 70 82 64 Q60 70 40 66 Q22 64 12 60Z', '#bfe8ff', 'stroke="none"') +
    flat('M34 30 Q46 10 64 28Z', '#2577bd', S3) + line('M38 40 Q44 54 38 68', O, 4)) +
    `<circle cx="22" cy="48" r="7" fill="#fff" ${S3}/><circle cx="23" cy="48" r="3.4" fill="${O}"/>` +
    hl(50, 38, 7, 3, -10),

  // 6 cucumber roll: top view, bright green rim, white rice, green centre
  SH + toon(ell(50, 48, 40), '#4cbb4a', '#2e8f35', 50, 48,
    flat(ell(50, 48, 29), RICE, S3) + flat(ell(50, 48, 13), '#9fe05f', S3) + flat(ell(50, 48, 5), '#e4f8c2', 'stroke="none"')) +
    hl(26, 24, 4, 8, 45),

  // 7 bento box: red lacquer box with rice, salmon and greens
  SH + toon(rr(5, 14, 90, 74, 11), '#e3413a', '#b42820', 50, 51,
    flat(rr(13, 22, 38, 58, 5), RICE, S3) + flat(rr(56, 22, 31, 27, 5), '#ff7a45', S3) +
    flat(rr(56, 53, 31, 27, 5), '#5cbf45', S3) + `<circle cx="32" cy="51" r="7" fill="#d62a4a" ${S3}/>`) +
    hl(14, 17, 5, 2),
];

// ======================= PIZZA =======================
const pizza = [
  // 0 pepperoni slice
  SH + toon('M50 88 L5 24 Q50 2 95 24Z', '#ffd23f', '#f0a91c', 50, 40,
    flat('M5 24 Q50 2 95 24 L88 36 Q50 16 12 36Z', '#e39a45') +
    `<circle cx="36" cy="44" r="9" fill="#e0342b" ${S3}/><circle cx="64" cy="44" r="9" fill="#e0342b" ${S3}/><circle cx="50" cy="66" r="7.5" fill="#e0342b" ${S3}/>`) +
    hl(30, 17, 7, 2.5, -14),

  // 1 tomato: round red with green star calyx
  SH + toon(ell(50, 55, 42, 33), '#ee3b2f', '#c0231a', 50, 55) +
    flat('M50 30 L36 32 L42 24 L30 18 L45 18 L50 8 L55 18 L70 18 L58 24 L64 32Z', '#43a83a', S3) +
    hl(28, 44, 5, 9, 35),

  // 2 cheese wedge: yellow wedge with holes
  SH + flat('M5 48 L70 10 L95 40Z', '#ffe27a') +
    toon('M5 48 L95 40 L95 78 L5 87Z', '#ffc928', '#eba51b', 50, 63,
      `<circle cx="28" cy="66" r="8" fill="#e29512"/><circle cx="62" cy="58" r="5.5" fill="#e29512"/><circle cx="80" cy="70" r="4.5" fill="#e29512"/>`) +
    `<ellipse cx="60" cy="31" rx="7" ry="3.5" fill="#f0b524"/>` +
    hl(40, 33, 8, 2.5, -24),

  // 3 mushroom: cream dome cap with brown spots, white stem
  SH + toon('M36 56 Q30 86 40 87 H60 Q70 86 64 56Z', RICE, RICE_D, 50, 72) +
    toon('M4 56 Q4 12 50 10 Q96 12 96 56 Q96 64 86 64 H14 Q4 64 4 56Z', '#f4dcb8', '#d6b282', 50, 38,
      `<ellipse cx="34" cy="30" rx="7" ry="5" fill="#c08a55"/><ellipse cx="66" cy="28" rx="6" ry="4.5" fill="#c08a55"/><ellipse cx="52" cy="46" rx="5" ry="4" fill="#c08a55"/>`) +
    hl(20, 38, 3.5, 8, 30),

  // 4 olives: pile of three dark olives with pitted ends, two olive leaves
  SH + flat('M50 26 Q56 6 76 4 Q74 24 50 26Z', '#5aa83a', S3) + flat('M50 26 Q66 14 90 22 Q74 36 50 26Z', '#3f8f2e', S3) +
    (() => {
      const olive = (cx, cy, rot) => `<g transform="rotate(${rot} ${cx} ${cy})">` +
        toon(ell(cx, cy, 23, 16), '#5a4484', '#392a58', cx, cy, flat(ell(cx + 14, cy - 1, 5, 6), '#1e1530', S3), 0.86, -1, -3) +
        hl(cx - 10, cy - 7, 6, 2.5) + `</g>`;
      return olive(40, 40, -12) + olive(28, 68, 6) + olive(70, 64, -8);
    })(),

  // 5 green chili pepper
  SH + chili('#45b53a', '#2b8a2a', '#2c6e2a', false),

  // 6 bacon strips: two wavy red-and-cream ribbons
  SH + (() => {
    const strip = (y0, tilt) => {
      const r = ribbon(y0, 26, 5, 44, tilt);
      return `<path d="${r.d}" fill="#c9372c"/>` +
        `<path d="${r.d}" fill="#ec5a4a" transform="translate(0 -5)"/>` +
        line(r.mid, '#ffd9c4', 6) + `<path d="${r.d}" fill="none" ${S}/>`;
    };
    return strip(14, -0.12) + strip(50, -0.12);
  })() + hl(16, 22, 5, 2, -8),

  // 7 spaghetti plate: white plate, yellow noodle mound, red sauce, meatballs
  SH + flat(ell(50, 68, 46, 19), '#ffffff') + line('M14 72 Q50 92 86 72', '#9fcfe8', 5) +
    toon('M14 66 Q10 38 32 30 Q50 16 68 28 Q90 36 86 66 Q50 78 14 66Z', '#ffd45c', '#eeb02e', 50, 52,
      line('M22 58 Q34 44 48 60 Q60 72 74 56', '#d99a1f', 4)) +
    flat('M28 36 Q38 22 54 24 Q72 26 70 40 Q56 48 40 46 Q26 46 28 36Z', '#d8342c') +
    `<circle cx="42" cy="36" r="7" fill="#8a4325" ${S3}/><circle cx="60" cy="34" r="7" fill="#8a4325" ${S3}/>` +
    hl(30, 52, 3, 6, 30),
];

// ======================= TACOS =======================
const tacos = [
  // 0 taco: golden half-moon shell with lettuce and tomato on top (tilted)
  SH + `<g transform="rotate(-10 50 62)">` + flat('M4 54 Q8 34 20 42 Q28 26 40 36 Q50 22 60 34 Q72 22 80 38 Q92 32 96 54Z', '#5cc13c') +
    `<circle cx="32" cy="40" r="7" fill="#e3342b" ${S3}/><circle cx="66" cy="36" r="7" fill="#e3342b" ${S3}/>` +
    toon('M4 52 H96 Q96 88 50 88 Q4 88 4 52Z', '#fbbf33', '#e3912a', 50, 68,
      `<circle cx="30" cy="70" r="2.6" fill="#d9821f"/><circle cx="50" cy="76" r="2.6" fill="#d9821f"/><circle cx="70" cy="68" r="2.6" fill="#d9821f"/>`) +
    hl(14, 62, 3, 6, 20) + `</g>`,

  // 1 burrito: tortilla roll half wrapped in foil, filling at the open end
  SH + `<g transform="rotate(-32 50 50)">` +
    toon(rr(4, 30, 92, 42, 21), '#f8dca0', '#e2b46a', 50, 51,
      flat('M4 51 Q4 30 25 30 H50 L44 37 L52 44 L44 51 L52 58 L44 65 L50 72 H25 Q4 72 4 51Z', '#cfd9e2') +
      line('M14 42 L30 40 M14 58 L32 60', '#9fb0bf', 3.5) +
      line('M64 33 Q70 51 64 69', O, 4)) +
    flat(ell(87, 51, 8, 17), RICE, S3) + `<circle cx="86" cy="45" r="3" fill="#7a3a22"/><circle cx="88" cy="56" r="3" fill="#5cbf45"/>` +
    `</g>` + hl(22, 44, 3, 6, -30),

  // 2 quesadilla: golden tortilla half-moon cut into three wedges, yellow cheese in the gaps
  SH + flat('M10 82 A40 40 0 0 1 90 82Z', '#ffe03d', S3) +
    (() => {
      const cx = 50, cy = 84, R = 46;
      const wedge = (a0, a1) => {
        const am = ((a0 + a1) / 2) * Math.PI / 180, ox = Math.cos(am) * 3, oy = -Math.sin(am) * 3;
        const p = a => [r1(cx + ox + Math.cos(a * Math.PI / 180) * R), r1(cy + oy - Math.sin(a * Math.PI / 180) * R)];
        const [x0, y0] = p(a0), [x1, y1] = p(a1);
        const d = `M${r1(cx + ox)} ${r1(cy + oy)} L${x0} ${y0} A${R} ${R} 0 0 0 ${x1} ${y1}Z`;
        const g = a => { const [gx, gy] = [r1(cx + ox + Math.cos(a * Math.PI / 180) * R * 0.62), r1(cy + oy - Math.sin(a * Math.PI / 180) * R * 0.62)];
          return `M${r1(gx - 6)} ${r1(gy + 3)} L${r1(gx + 6)} ${r1(gy - 3)}`; };
        return toon(d, '#f6c25c', '#dd953a', r1(cx + ox + Math.cos(am) * R * 0.5), r1(cy + oy - Math.sin(am) * R * 0.5),
          line(g((a0 * 2 + a1) / 3) + ' ' + g((a0 + a1 * 2) / 3), '#b5651f', 4), 0.84, 0, -3);
      };
      return wedge(0, 58) + wedge(62, 118) + wedge(122, 180);
    })() + hl(28, 50, 3, 6, -40),

  // 3 avocado half: dark green skin, light green flesh, brown pit
  SH + flat('M50 5 Q70 5 74 30 Q94 48 88 70 Q80 88 50 88 Q20 88 12 70 Q6 48 26 30 Q30 5 50 5Z', '#2f6e2a') +
    toon('M50 13 Q64 13 67 34 Q85 50 80 68 Q74 81 50 81 Q26 81 20 68 Q15 50 33 34 Q36 13 50 13Z', '#cfe877', '#a9cf55', 50, 50, '', 0.9, 0, -3) +
    toon(ell(50, 60, 15), '#9a5328', '#6e3516', 50, 60, '', 0.84, -1, -3) +
    hl(45, 55, 3.5, 2.5, -30),

  // 4 corn cob: yellow cob with kernel rows, green husks
  SH + toon('M30 40 Q32 4 50 4 Q68 4 70 40 Q70 70 50 76 Q30 70 30 40Z', '#ffd23f', '#eea81a', 50, 40,
      line('M43 10 Q40 40 43 72 M57 10 Q60 40 57 72 M31 28 H69 M30 44 H70 M32 60 H68', '#d98d12', 3.5)) +
    flat('M50 88 Q16 84 10 50 Q12 40 18 42 Q30 72 50 74Z', '#5aaf3a') +
    flat('M50 88 Q84 84 90 50 Q88 40 82 42 Q70 72 50 74Z', '#3f8f2e') +
    hl(38, 20, 3, 7, 10),

  // 5 onion: purple bulb with lighter stripes and green sprouts
  SH + stick('M50 16 Q46 6 38 4', 4, '#5aaf3a') + stick('M50 16 Q56 6 64 6', 4, '#5aaf3a') +
    toon('M50 14 Q58 28 72 34 Q94 46 88 68 Q82 88 50 88 Q18 88 12 68 Q6 46 28 34 Q42 28 50 14Z', '#b155cf', '#83329f', 50, 58,
      line('M38 38 Q24 60 40 84', '#e0b3f0', 4) + line('M62 38 Q76 60 60 84', '#e0b3f0', 4)) +
    hl(24, 54, 3.5, 8, 15),

  // 6 beans bowl: teal bowl with white zigzag, red-brown bean mound
  SH + flat('M8 52 Q10 26 50 24 Q90 26 92 52Z', '#8b3a2a') +
    `<g fill="#b95a3e" ${S3}>` +
    `<ellipse cx="30" cy="42" rx="7" ry="4.5" transform="rotate(-20 30 42)"/><ellipse cx="50" cy="34" rx="7" ry="4.5" transform="rotate(10 50 34)"/>` +
    `<ellipse cx="68" cy="42" rx="7" ry="4.5" transform="rotate(25 68 42)"/><ellipse cx="46" cy="46" rx="7" ry="4.5"/></g>` +
    flat('M66 30 Q74 18 86 22 Q80 34 66 30Z', '#4cb33c', S3) +
    toon('M4 50 H96 Q94 86 50 87 Q6 86 4 50Z', '#2fb0a4', '#1d8379', 50, 66,
      line('M16 62 L24 70 L32 62 L40 70 L48 62 L56 70 L64 62 L72 70 L80 62', '#fff', 4.5)) +
    hl(14, 60, 3, 2),

  // 7 red chili pepper (mirrored)
  SH + chili('#ec3a2c', '#bd2219', '#3c9a35', true),
];

// ======================= DESSERTS =======================
const desserts = [
  // 0 strawberry cake slice: sponge + cream layers, white frosting, strawberry on top
  SH + flat('M5 46 L74 50 L95 32 L34 26Z', '#ffffff') +
    flat('M74 50 L95 32 L95 70 L74 87Z', '#f3e6d8') +
    toon('M5 46 L74 50 L74 87 L5 80Z', '#ffd77a', '#f0b043', 40, 66,
      flat('M5 60 L74 65 L74 73 L5 68Z', '#fff', 'stroke="none"') + line('M5 60 L74 65 M5 68 L74 73', O, 3)) +
    flat('M54 24 Q62 14 70 20 Q78 14 84 24 Q86 38 69 48 Q52 38 54 24Z', '#ea2f3c') +
    flat('M60 18 L69 10 L78 18 L69 22Z', '#45a83a', S3) +
    `<circle cx="64" cy="30" r="1.8" fill="#ffe27a"/><circle cx="74" cy="30" r="1.8" fill="#ffe27a"/><circle cx="69" cy="38" r="1.8" fill="#ffe27a"/>` +
    hl(18, 52, 5, 2, 4),

  // 1 cupcake: purple swirl frosting, blue pleated wrapper, red cherry
  SH + toon('M16 54 H84 L74 88 H26Z', '#4fc0ea', '#2a95c4', 50, 70, line('M38 56 L40 86 M50 56 V86 M62 56 L60 86', '#2a86b3', 4)) +
    toon('M10 56 Q4 40 20 38 Q16 22 34 22 Q40 10 56 14 Q72 16 70 26 Q88 26 84 40 Q96 50 86 58 Q50 64 10 56Z', '#bb7ee6', '#9159c4', 50, 40,
      line('M22 44 Q50 52 76 42 M34 30 Q50 34 64 28', '#9159c4', 4)) +
    stick('M54 14 Q56 6 62 4', 2.5, '#6b3a1e') + `<circle cx="50" cy="15" r="8" fill="#e3263a" ${S}/>` +
    hl(22, 46, 3, 5, 30),

  // 2 glazed donut: tan dough ring, pink glaze, sprinkles
  SH + toon(`${ell(50, 50, 40, 37)} ${ell(50, 50, 13, 11)}`, '#eaa85a', '#c67f35', 50, 50, '', 0.9, 0, -3, 'evenodd') +
    `<path d="${wavy(50, 47, 34, 30, 7, 0.07)} ${ell(50, 48, 16, 14)}" fill="#ff78ac" fill-rule="evenodd" ${S3}/>` +
    line('M28 34 L34 30 M66 28 L72 32 M74 52 L78 58 M30 58 L34 64', '#fff', 5) +
    line('M48 24 L54 24 M58 66 L64 64 M22 46 L24 40', '#3fc1ff', 5) +
    hl(30, 26, 6, 3, -30),

  // 3 cookie: golden round with a bite and dark chocolate chips
  SH + toon(bitten(50, 48, 41, 90, 18, 16), '#eab668', '#c98b3e', 50, 48,
    `<g fill="#5a2f1c"><path d="M28 34 l7 -3 l3 6 l-6 4Z"/><path d="M54 30 l7 1 l-1 7 l-7 -1Z"/><path d="M36 60 l8 -1 l1 7 l-8 2Z"/><path d="M62 52 l7 2 l-2 7 l-7 -2Z"/><path d="M22 50 l5 1 l-1 5 l-5 -1Z"/></g>`) +
    hl(24, 24, 3, 7, 45),

  // 4 chocolate bar: brown segmented bar half in a red wrapper
  SH + `<g transform="rotate(-18 50 48)">` +
    toon(rr(22, 4, 56, 80, 6), '#7a4122', '#57291a', 50, 44,
      `<g fill="#94562f"><rect x="29" y="11" width="18" height="14" rx="3"/><rect x="53" y="11" width="18" height="14" rx="3"/><rect x="29" y="31" width="18" height="14" rx="3"/><rect x="53" y="31" width="18" height="14" rx="3"/></g>` +
      flat('M18 54 L26 48 L34 54 L42 48 L50 54 L58 48 L66 54 L74 48 L82 54 V84 Q82 88 78 88 H22 Q18 88 18 84Z', '#e3322b') +
      flat(rr(18, 64, 64, 10, 0), '#ffd23f', S3)) +
    `</g>` + hl(30, 16, 2.5, 5, -18),

  // 5 flan: yellow custard on a blue plate with caramel top and drips
  SH + flat(ell(50, 80, 46, 9), '#bfe3f5') +
    toon('M16 78 L28 28 Q50 20 72 28 L84 78 Q50 88 16 78Z', '#ffcb45', '#efa22a', 50, 55,
      flat('M28 28 Q50 20 72 28 L74 38 Q70 46 66 38 Q60 48 54 38 Q48 50 42 38 Q36 46 32 38 L26 38Z', '#a24e1c', 'stroke="none"')) +
    hl(28, 56, 3, 9, 12),

  // 6 ice-cream cone: mint scoop with chocolate chips over a waffle cone
  SH + toon('M26 46 H74 L52 88 Q50 90 48 88Z', '#eaa858', '#cc8236', 50, 60,
    line('M34 54 L60 74 M48 50 L66 64 M66 54 L42 74 M52 50 L36 62', '#b46a28', 3.5)) +
    toon('M18 48 Q10 40 18 30 Q18 6 50 6 Q82 6 82 30 Q90 40 82 48 Q74 56 66 50 Q58 58 50 50 Q42 58 34 50 Q26 56 18 48Z', '#7ee2b8', '#45bf8f', 50, 30,
      `<g fill="#5a2f1c"><circle cx="36" cy="24" r="3"/><circle cx="58" cy="18" r="3"/><circle cx="64" cy="36" r="3"/><circle cx="42" cy="40" r="3"/></g>`) +
    hl(28, 20, 3, 7, 30),

  // 7 cherry pie slice: red filling under a golden lattice, thick crust edge
  SH + flat('M5 48 L84 80 L84 88 L5 58Z', '#c41e2c') +
    toon('M5 48 L80 8 Q96 44 84 80Z', '#e3283a', '#b11724', 56, 46,
      stick('M40 32 L40 62 M64 20 L64 72', 6, '#ffcf6b') + stick('M22 40 L86 40 M32 58 L86 58', 6, '#ffcf6b')) +
    flat('M78 6 Q100 44 86 84 L74 76 Q86 44 68 14Z', '#eca94c') +
    hl(26, 37, 5, 2.2, -28),
];

export const SYMBOLS = { sushi, pizza, tacos, desserts };
