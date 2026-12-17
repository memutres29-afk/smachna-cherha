// Food set A2: four extra dishes per theme for sushi, pizza, tacos, desserts.
// Same flat bold icon style as set-a.js, viewBox 0 0 100 100: flat colours (no gradients / ids),
// one darker shade region, one white highlight and a bold dark outline, so dishes read at ~36px.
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
// open spiral polyline (lollipop, cinnamon roll)
function spiral(cx, cy, rMax, turns, phase = 0, sy = 1, r0 = 0) {
  const pts = [], T = turns * Math.PI * 2;
  for (let t = 0; t <= T + 1e-6; t += 0.2) {
    const r = r0 + (rMax - r0) * (t / T);
    pts.push(`${r1(cx + Math.cos(t + phase) * r)} ${r1(cy + Math.sin(t + phase) * r * sy)}`);
  }
  return `M${pts.join(' L')}`;
}
// rounded square sampled as a polygon, with one round bite pushed out of it
function bittenRect(x0, y0, x1, y1, rad, bx, by, br) {
  const pts = [], cs = [[x1 - rad, y0 + rad, -90], [x1 - rad, y1 - rad, 0], [x0 + rad, y1 - rad, 90], [x0 + rad, y0 + rad, 180]];
  const raw = [];
  for (const [cx, cy, a0] of cs) {
    for (let i = 0; i <= 6; i++) { const a = (a0 + i * 15) * Math.PI / 180; raw.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); }
  }
  // densify the straight edges so the bite can carve them
  for (let i = 0; i < raw.length; i++) {
    const [ax, ay] = raw[i], [qx, qy] = raw[(i + 1) % raw.length];
    const n = Math.max(1, Math.round(Math.hypot(qx - ax, qy - ay) / 3));
    for (let k = 0; k < n; k++) {
      let x = ax + (qx - ax) * k / n, y = ay + (qy - ay) * k / n;
      const dx = x - bx, dy = y - by, d = Math.hypot(dx, dy);
      if (d < br) { const s = br / d; x = bx + dx * s; y = by + dy * s; }
      pts.push(`${r1(x)} ${r1(y)}`);
    }
  }
  return `M${pts.join(' L')}Z`;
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
const stick = (d, w, c) =>
  `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 7}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const line = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dots = (pts, r, c) => `<g fill="${c}">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;

const RICE = '#fffaf0', RICE_D = '#e6d3b0';
const NORI = '#23382e';

// ======================= SUSHI =======================
const sushi = [
  // 0 tuna hosomaki: two thin nori rolls, white rice ring, deep red tuna square
  SH + (() => {
    const piece = (cx, cy, rx, ry, h) =>
      toon(`M${cx - rx} ${cy} V${cy + h} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + h} V${cy}Z`, '#2f4a3e', '#1b2b24', cx, cy + h * 0.6) +
      flat(ell(cx, cy, rx, ry), '#2f4a3e') +
      flat(ell(cx, cy, rx - 6, ry - 4), RICE, S3) +
      flat(rr(cx - 9, cy - 5.5, 18, 11, 3), '#e3264a', S3) +
      hl(cx - rx + 6, cy + h * 0.55, 2.5, 7);
    return piece(32, 24, 26, 13, 30) + piece(68, 46, 26, 13, 28);
  })(),

  // 1 California uramaki: lying roll, orange roe coat, white rice ring with sesame, colourful centre
  SH + toon('M40 14 H64 A30 36 0 0 1 64 86 H40Z', '#ff8a3d', '#e0602a', 66, 50,
    dots([[72, 26], [80, 36], [74, 48], [84, 56], [76, 68], [70, 78], [86, 44]], 2.4, '#ffc08a')) +
  flat(ell(40, 50, 32, 36), '#ff8a3d') +
  dots([[18, 34], [14, 52], [20, 70], [34, 82], [52, 80], [64, 64], [66, 44], [58, 22], [40, 18], [26, 22]], 2.2, '#ffc08a') +
  flat(ell(40, 50, 24, 28), RICE, S3) +
  `<g fill="${O}">` + [[26, 38, 30], [24, 58, -20], [34, 72, 10], [50, 70, -40], [56, 50, 80], [50, 30, 20], [36, 28, -30]]
    .map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.3" transform="rotate(${a} ${x} ${y})"/>`).join('') + '</g>' +
  flat(ell(40, 50, 12, 14), NORI, S3) +
  `<circle cx="36" cy="46" r="4.5" fill="#ff5d52"/><circle cx="45" cy="52" r="4" fill="#b8e06a"/><circle cx="36" cy="56" r="3.4" fill="#4caf50"/>` +
  hl(22, 30, 3, 6, 30),

  // 2 miso soup: indigo bowl with white wave, ochre soup, tofu cubes and green onion rings
  SH + flat(rr(34, 76, 32, 11, 4), '#2b468a') +
  toon('M4 44 Q6 84 44 84 H56 Q94 84 96 44Z', '#3f66c0', '#2b468a', 50, 60,
    line('M14 62 Q22 56 30 62 Q38 68 46 62 Q54 56 62 62 Q70 68 78 62 Q84 58 88 60', '#fff', 4)) +
  flat(ell(50, 44, 46, 13), '#3f66c0') +
  flat(ell(50, 45, 39, 9), '#d9a045', S3) +
  `<g fill="#fffaf0" ${S3}><rect x="24" y="38" width="10" height="8" rx="1.5" transform="rotate(-12 29 42)"/>` +
  `<rect x="54" y="42" width="10" height="8" rx="1.5" transform="rotate(10 59 46)"/><rect x="66" y="37" width="9" height="7" rx="1.5"/></g>` +
  `<g fill="#c8f08a" stroke="#3d9a32" stroke-width="2.5"><circle cx="44" cy="41" r="3.2"/><circle cx="40" cy="49" r="3.2"/><circle cx="78" cy="46" r="3"/></g>` +
  hl(14, 58, 3, 7, 15),

  // 3 edamame: three bumpy lime pods, beans bulging, salt flakes
  SH + (() => {
    const POD = 'M-36 2 Q-38 -12 -24 -13 Q-17 -19 -10 -12 Q-2 -19 6 -12 Q14 -19 22 -12 Q34 -14 37 -4 Q40 6 28 10 Q16 15 4 12 Q-8 15 -20 12 Q-36 14 -36 2Z';
    const pod = (x, y, a, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">` +
      toon(POD, '#a6d84b', '#6fa52c', 0, 0,
        `<g fill="#cdee7e"><ellipse cx="-17" cy="-2" rx="6" ry="7"/><ellipse cx="0" cy="-2" rx="6" ry="7"/><ellipse cx="17" cy="-2" rx="6" ry="7"/></g>` +
        line('M-8.5 -9 Q-10 0 -8 9 M8.5 -9 Q7 0 9 9', '#6fa52c', 3)) +
      `</g>`;
    return pod(31, 32, 58, 0.9) + pod(69, 32, -58, 0.9) + pod(50, 70, 0, 1.08);
  })() +
  `<g fill="#fff"><rect x="24" y="22" width="3" height="3"/><rect x="72" y="40" width="3" height="3"/><rect x="40" y="64" width="3" height="3"/><rect x="62" y="70" width="2.5" height="2.5"/></g>` +
  hl(18, 68, 2.5, 5, -10),
];

// ======================= PIZZA =======================
const pizza = [
  // 0 garlic bread: toast slice with buttery top and herbs, white garlic bulb in front
  SH + `<g transform="rotate(-8 44 48)">` +
    toon('M12 84 V42 Q2 38 4 24 Q8 8 28 10 Q38 4 46 8 Q56 4 66 10 Q84 8 86 24 Q88 38 78 42 V84Z', '#d28a3c', '#a9612a', 45, 46,
      flat('M20 78 V40 Q12 36 12 26 Q16 16 30 18 Q38 12 46 16 Q54 12 62 18 Q76 16 78 26 Q78 36 70 40 V78Z', '#ffd65e', S3) +
      line('M28 32 l4 3 M50 28 l3 -3 M60 44 l4 2 M32 56 l-3 3 M54 64 l4 -2 M40 44 l2 4', '#3f9a2e', 4)) + `</g>` +
  toon('M78 52 Q74 58 66 62 Q56 68 58 78 Q60 88 78 88 Q96 88 97 76 Q98 66 88 62 Q80 58 78 52Z', '#fbf4ea', '#dccbb5', 78, 74,
    line('M78 62 Q70 72 74 86 M78 62 Q86 72 84 86', '#c9a5d8', 3.5)) +
  hl(16, 30, 3, 6, 20),

  // 1 lasagna: cube slice with pasta / sauce stripes, melted cheese top and basil
  SH + flat('M70 38 L92 18 V66 L70 86Z', '#b52a22') +
    `<g fill="#e3a334">` + [[44, 52], [61, 69]].map(([a, b]) => `<path d="M70 ${a} L92 ${a - 20} V${b - 20} L70 ${b}Z"/>`).join('') + `</g>` +
    `<path d="M70 38 L92 18 V66 L70 86Z" fill="none" ${S}/>` +
  toon('M8 38 H70 V86 H8Z', '#e0362c', '#b52a22', 39, 62,
    flat('M8 44 Q24 40 40 45 Q56 50 70 44 V52 Q56 57 40 53 Q24 48 8 52Z', '#ffd166', 'stroke="none"') +
    flat('M8 61 Q24 57 40 62 Q56 67 70 61 V69 Q56 74 40 70 Q24 65 8 69Z', '#ffd166', 'stroke="none"') +
    line('M8 52 Q24 48 40 53 Q56 57 70 52 M8 69 Q24 65 40 70 Q56 74 70 69', '#9e231c', 3)) +
  flat('M8 38 L30 18 H92 L70 38Z', '#ffc93c') +
  flat('M8 38 H70 V44 Q66 52 62 44 Q56 48 52 42 Q44 52 40 42 Q32 48 28 42 Q20 52 16 42 Q12 46 8 44Z', '#ffc93c') +
  `<g fill="#d98b2a"><ellipse cx="40" cy="27" rx="5" ry="2.5"/><ellipse cx="74" cy="24" rx="4" ry="2"/><ellipse cx="60" cy="33" rx="3.5" ry="1.8"/></g>` +
  flat('M48 28 Q54 18 66 20 Q60 30 48 28Z', '#3fa83a', S3) +
  hl(16, 58, 2.5, 6),

  // 2 calzone: golden half-moon, crimped fork edge, toasted spots, sauce peeking out of a vent
  SH + `<g transform="rotate(-8 50 56)">` +
    toon('M4 72 Q4 16 50 14 Q96 16 96 72 Q50 84 4 72Z', '#f2b85c', '#d08a34', 50, 50,
      flat('M11 68 Q12 24 50 22 Q88 24 89 68', 'none', `stroke="#c97b2e" stroke-width="4" stroke-linecap="round"`) +
      line('M8 56 L16 54 M10 40 L18 42 M18 26 L24 32 M32 16 L34 24 M50 13 V21 M68 16 L66 24 M82 26 L76 32 M90 40 L82 42 M92 56 L84 54', O, 3.5) +
      `<ellipse cx="38" cy="48" rx="7" ry="4" fill="#c46a26"/><ellipse cx="68" cy="58" rx="6" ry="3.5" fill="#c46a26"/>` +
      flat('M48 56 Q56 50 64 56 Q56 62 48 56Z', '#e0342b', S3)) +
    hl(22, 52, 3, 7, 10) + `</g>`,

  // 3 salami: maroon log with fat specks and cut end, two round slices in front
  SH + `<g transform="rotate(-18 56 36)">` +
    toon(rr(14, 16, 80, 40, 20), '#b02a3e', '#7c1a2a', 54, 36,
      dots([[28, 28], [40, 40], [52, 26], [62, 44], [36, 50]], 2, '#f6cfc6') + line('M26 18 V54', '#f3e2c4', 4)) +
    flat(ell(80, 36, 12, 19), '#ea6a78', S3) + dots([[78, 28], [84, 38], [77, 44]], 1.8, '#fff') + `</g>` +
  (() => {
    const slice = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b02a3e" ${S}/>` +
      `<circle cx="${x}" cy="${y}" r="${r - 4}" fill="#ea6a78"/>` +
      dots([[x - 4, y - 4], [x + 5, y - 2], [x - 1, y + 5], [x + 4, y + 6]], 1.8, '#fff');
    return slice(28, 68, 18) + slice(64, 72, 15);
  })() +
  hl(22, 26, 5, 2.5, -18),
];

// ======================= TACOS =======================
const tacos = [
  // 0 nachos: white plate, pile of yellow chips, orange melted cheese, jalapeno rings
  SH + flat(ell(50, 70, 46, 17), '#fff8ee') + line('M12 74 Q50 92 88 74', '#c8b8a2', 3.5) +
  flat('M8 66 L30 28 L46 66Z', '#f2ae2c') + flat('M54 64 L80 26 L92 66Z', '#f2ae2c') +
  flat('M26 70 L50 12 L72 66Z', '#ffd04a') +
  flat('M14 78 L36 50 L56 80Z', '#ffd04a') + flat('M46 80 L70 50 L88 78Z', '#ffd04a') +
  flat('M22 52 Q32 42 46 48 Q58 40 72 46 Q82 46 82 56 Q78 64 72 58 Q66 70 60 60 Q52 72 46 60 Q38 68 32 58 Q22 62 22 52Z', '#ff9a1a', S3) +
  `<g ${S3}><circle cx="38" cy="50" r="6.5" fill="#4caf3a"/><circle cx="64" cy="50" r="6" fill="#4caf3a"/></g>` +
  `<g fill="#c8ee8a"><circle cx="38" cy="50" r="3"/><circle cx="64" cy="50" r="2.8"/></g>` +
  `<circle cx="52" cy="40" r="3.2" fill="#e3342b"/>` +
  hl(46, 28, 2, 6, 22),

  // 1 churros: two crossed ridged sticks, chocolate-dipped tips, sugar sparkles
  SH + (() => {
    // chocolate-dipped end always points up
    const churro = (a, flip) => `<g transform="rotate(${a} 50 50)${flip ? ' translate(100 0) scale(-1 1)' : ''}">` +
      toon(rr(6, 40, 88, 20, 10), '#e29c48', '#b8702c', 50, 50,
        flat('M66 40 H84 A10 10 0 0 1 84 60 H66 Q62 55 66 50 Q62 45 66 40Z', '#5a2f1c', 'stroke="none"') +
        line('M12 46 H60 M12 54 H60', '#a35f22', 3) +
        dots([[18, 50], [30, 44], [42, 51], [54, 45], [26, 56], [50, 56]], 2, '#fff'), 0.86, 0, -2) +
      `</g>`;
    return churro(38, true) + churro(-38, false);
  })() +
  hl(28, 28, 2, 6, -52),

  // 2 guacamole: grey stone molcajete on legs, green mound with tomato and onion, chip stuck in
  SH + `<g fill="#62656d" ${S}><rect x="18" y="74" width="14" height="13" rx="4"/><rect x="68" y="74" width="14" height="13" rx="4"/></g>` +
  flat('M62 34 L84 4 L96 32Z', '#ffcf45') + line('M70 26 l4 -2 M84 16 l2 4', '#e8a020', 3) +
  toon('M4 46 Q6 82 50 82 Q94 82 96 46Z', '#9a9ca4', '#6f727a', 50, 62,
    dots([[20, 58], [34, 70], [60, 66], [78, 56], [48, 58], [70, 74]], 2, '#5c5e66')) +
  flat('M8 46 Q8 32 26 30 Q34 18 50 22 Q64 16 76 28 Q92 32 92 46Z', '#8fd14f') +
  `<g fill="#e3342b" ${S3}><rect x="28" y="32" width="7" height="7" rx="1.5"/><rect x="56" y="34" width="7" height="7" rx="1.5"/></g>` +
  `<g fill="#fff"><rect x="44" y="28" width="5" height="5" rx="1"/><rect x="70" y="38" width="4.5" height="4.5" rx="1"/><rect x="18" y="40" width="4.5" height="4.5" rx="1"/></g>` +
  flat('M40 38 Q44 32 50 36 Q46 42 40 38Z', '#2e7d32', 'stroke="none"') +
  hl(12, 58, 3, 7, 15),

  // 3 tamale: opened straw corn husk (ribbed, tied tail), ridged masa log, cut end shows red filling
  SH + `<g transform="rotate(-10 50 56)">` +
    toon('M2 58 Q4 28 30 24 L62 26 Q80 28 88 44 L98 38 L95 58 L98 78 L88 72 Q80 88 62 88 L30 90 Q4 86 2 58Z', '#ecd58e', '#c9a85a', 48, 57,
      line('M8 46 Q14 32 30 30 M8 70 Q14 84 30 84 M66 32 Q80 36 84 48 M66 82 Q80 78 84 68', '#b38f48', 3)) +
    flat('M86 44 L92 42 L92 74 L86 72Z', '#b38f48', S3) +
    toon(rr(14, 38, 66, 36, 18), '#ffe07a', '#f0b83a', 47, 56,
      line('M40 46 H70 M38 56 H74 M40 66 H70', '#e8a92e', 3.5)) +
    flat(ell(24, 56, 11, 18), '#fff0b0', S3) + flat(ell(24, 56, 6, 11), '#cf3d2a', S3) +
    hl(44, 42, 7, 2) + `</g>`,
];

// ======================= DESSERTS =======================
const desserts = [
  // 0 macaron: two pastel blue shells with ruffled feet and a cream filling
  SH + toon('M8 62 Q8 58 50 58 Q92 58 92 62 Q94 84 50 85 Q6 84 8 62Z', '#8fd3f4', '#5fb2df', 50, 72, '', 0.9, 0, -2) +
  flat(rr(9, 54, 82, 9, 3), '#c4ebfc', S3) + line('M18 56 V61 M28 56 V61 M38 56 V61 M48 56 V61 M58 56 V61 M68 56 V61 M78 56 V61', '#5fb2df', 2.5) +
  flat('M7 50 Q50 44 93 50 Q96 56 90 58 Q50 52 10 58 Q4 56 7 50Z', '#fff6e8') +
  flat(rr(8, 40, 84, 10, 3), '#c4ebfc', S3) + line('M18 42 V48 M28 42 V48 M38 42 V48 M48 42 V48 M58 42 V48 M68 42 V48 M78 42 V48', '#5fb2df', 2.5) +
  toon('M6 40 Q6 10 50 10 Q94 10 94 40 Q94 44 50 44 Q6 44 6 40Z', '#8fd3f4', '#5fb2df', 50, 30, '', 0.88, 0, -3) +
  hl(28, 22, 9, 3.5, -12),

  // 1 cinnamon roll: thick spiral bun, cinnamon swirl, white icing drizzle
  SH + toon('M6 46 V60 Q6 84 50 86 Q94 84 94 60 V46Z', '#d98a45', '#b0652a', 50, 68,
    line('M20 62 Q30 78 50 80', '#9a4f1e', 3.5)) +
  flat(ell(50, 44, 44, 28), '#f0b266') +
  line(spiral(50, 44, 38, 2.4, 0.3, 0.64, 2), '#8a4119', 6) +
  stick('M22 34 L38 56 L48 26 L62 58 L74 30', 3, '#fff') +
  stick('M62 58 V66', 3, '#fff') + stick('M38 56 V64', 3, '#fff') +
  hl(16, 60, 2.5, 6, 10),

  // 2 brownie: fudgy slab with a bite, crackly top, walnut half
  SH + `<g transform="rotate(-6 50 50)">` +
    flat(bittenRect(10, 20, 90, 84, 8, 92, 18, 17), '#4a2316') +
    toon(bittenRect(10, 12, 90, 72, 8, 92, 10, 17), '#8a4a2a', '#6a3420', 50, 42,
      line('M20 30 L30 36 L26 46 M44 22 L52 30 L48 40 M30 60 L40 54 M64 54 L72 62 L80 56', '#a8653a', 3)) +
    toon('M40 40 Q38 28 50 28 Q62 28 60 40 Q62 52 50 52 Q38 52 40 40Z', '#e2b37a', '#bd8a4e', 50, 40,
      line('M50 30 V50 M44 34 Q48 40 44 46 M56 34 Q52 40 56 46', '#9a6634', 2.5), 0.88, 0, -2) +
    hl(20, 22, 5, 2) + `</g>`,

  // 3 swirl lollipop: big pink disc with white and blue spiral stripes, white stick, green bow
  SH + stick('M50 64 V86', 5, '#fff') +
  `<circle cx="50" cy="36" r="33" fill="#ff5c9a" ${S}/>` +
  line(spiral(50, 36, 30, 2.6, 0, 1, 1), '#fff', 7) +
  line(spiral(50, 36, 30, 2.6, Math.PI, 1, 1), '#58c8ff', 7) +
  `<circle cx="50" cy="36" r="33" fill="none" ${S}/>` +
  flat('M50 74 L38 68 Q34 74 38 80Z', '#5cbf45', S3) + flat('M50 74 L62 68 Q66 74 62 80Z', '#5cbf45', S3) +
  `<circle cx="50" cy="74" r="3.5" fill="#3f9a2e" ${S3}/>` +
  hl(32, 18, 6, 3, -35),
];

export const SYMBOLS = { sushi, pizza, tacos, desserts };
