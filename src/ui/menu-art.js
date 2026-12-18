// Small drawn props that appear in the menu hero as the diner is renovated (one per decor upgrade).
const O = 'stroke="#4a2a18" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
// a bulb hangs from the wire at (x, y) by its little socket
const bulb = (x, y, r) => `<g class="tw" fill="#ffd54f"><rect x="${x - r / 2}" y="${y - 1}" width="${r}" height="${r * 0.8}" rx="1.500" fill="#4a2a18" stroke="none"/><circle cx="${x}" cy="${y + r * 1.500}" r="${r}"/></g>`;
// height of the main screen's two-swag wire at x
const sag = x => { const t = (x % 200) / 200; return Math.round((18 + 68 * t * (1 - t)) * 10) / 10; };

const PROPS = {
  lamp: `<g ${O}><path d="M0 18Q100 52 200 18Q300 52 400 18" fill="none" stroke-width="2.5"/>${[30, 80, 130, 180, 230, 280, 330, 380].map(x => bulb(x, sag(x), 6)).join('')}</g>`,
  flowers: `<g class="plant" transform="translate(96 176)"><path d="M0 40h46l-5 30H5z" fill="#c8693a" ${O}/><path d="M23 40V10M23 28c-12-2-16-12-14-18M23 22c10-2 16-10 14-16" stroke="#3c7a33" stroke-width="3.500" fill="none" stroke-linecap="round"/><circle cx="9" cy="8" r="7" fill="#ff6f91" ${O}/><circle cx="23" cy="4" r="7.500" fill="#ffd54f" ${O}/><circle cx="37" cy="6" r="7" fill="#ff8a65" ${O}/></g>`,
  awning: `<g ${O}>${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 50} 0h50v7a25 10 0 01-50 0z" fill="${i % 2 ? '#fff4dc' : '#e8574a'}"/>`).join('')}</g>`,
  cat: `<g transform="translate(222 196)"><ellipse cx="36" cy="77" rx="34" ry="5" fill="#3c1e0a" opacity=".2"/>
    <g class="tail"><path d="M56 70c22 4 30-14 20-30" fill="none" stroke="#4a2a18" stroke-width="15" stroke-linecap="round"/><path d="M56 70c22 4 30-14 20-30" fill="none" stroke="#f29a38" stroke-width="9" stroke-linecap="round"/><path d="M77 41q-2-4-4-5" stroke="#fff4dc" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M76 66l-7-5M82 55l-8-2" stroke="#c96f1c" stroke-width="3.5" stroke-linecap="round" fill="none"/></g>
    <g class="cat"><path d="M36 30c-20 0-28 24-28 34 0 10 10 12 28 12s28-2 28-12c0-10-8-34-28-34z" fill="#f29a38" ${O}/>
    <path d="M36 44c-10 0-14 14-13 22 1 6 6 8 13 8s12-2 13-8c1-8-3-22-13-22z" fill="#fff4dc"/>
    <path d="M12 56q7 0 10 3M11 65q7-1 10 2M60 56q-7 0-10 3M61 65q-7-1-10 2" stroke="#c96f1c" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <g fill="#fff4dc" ${O}><ellipse cx="26" cy="73" rx="8" ry="6"/><ellipse cx="46" cy="73" rx="8" ry="6"/></g>
    <path d="M12 16L9-8l18 10q9-3 18 0L63-8l-3 24q5 8 3 17C58 46 47 48 36 48S14 46 9 33q-2-9 3-17z" fill="#f29a38" ${O}/>
    <path d="M14-1l2 10 7-5zM58-1l-2 10-7-5z" fill="#ff9fb0"/>
    <path d="M36 3v9M28 5l2 7M44 5l-2 7" stroke="#c96f1c" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <ellipse cx="36" cy="37" rx="14" ry="10" fill="#fff4dc"/>
    <g fill="#4a2a18"><ellipse cx="24" cy="24" rx="5.5" ry="6.5"/><ellipse cx="48" cy="24" rx="5.5" ry="6.5"/></g>
    <g fill="#fff"><circle cx="26" cy="21.5" r="2.3"/><circle cx="50" cy="21.5" r="2.3"/><circle cx="22.5" cy="27" r="1.1"/><circle cx="46.5" cy="27" r="1.1"/></g>
    <g fill="#ff9fb0" opacity=".75"><ellipse cx="15" cy="34" rx="4.5" ry="2.8"/><ellipse cx="57" cy="34" rx="4.5" ry="2.8"/></g>
    <path d="M32.5 31.5h7L36 35.5z" fill="#e8607a" stroke="#4a2a18" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M36 35.5q-1 5-6 3.5M36 35.5q1 5 6 3.5" fill="none" stroke="#4a2a18" stroke-width="2" stroke-linecap="round"/>
    <path d="M16 36L0 33M16 40L2 43M56 36l16-3M56 40l14 3" stroke="#4a2a18" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M17 45q19 9 38 0" fill="none" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>
    <circle cx="36" cy="53" r="5.5" fill="#ffd54f" stroke="#4a2a18" stroke-width="2"/><path d="M36 53v4" stroke="#4a2a18" stroke-width="2"/></g></g>`,
  chef: `<g transform="translate(160 232)"><path d="M0 20c-8 2-8-14 4-14 2-8 18-8 20 0 12 0 12 16 4 14v18H0z" fill="#fff" ${O}/><rect x="0" y="32" width="28" height="6" fill="#ffd54f" stroke="#4a2a18" stroke-width="2"/></g>`,
  dragon: `<g ${O}><ellipse cx="50" cy="92" rx="30" ry="5" fill="#3c1e0a" opacity=".2" stroke="none"/><path d="M68 76q26 6 22-20l-10 6q2 8-14 6z" fill="#4fb86a"/><path d="M28 48C8 34 6 52 12 58q6-5 10 2q4-4 10 2zM72 48c20-14 22 4 16 10q-6-5-10 2q-4-4-10 2z" fill="#ffb347"/><path d="M50 40c-18 0-24 22-24 32c0 12 10 18 24 18s24-6 24-18c0-10-6-32-24-32z" fill="#5ecb78"/><path d="M50 56c-9 0-13 12-12 21q2 9 12 9t12-9c1-9-3-21-12-21z" fill="#fff0c2"/><path d="M34 16l-6-13 14 8zM66 16l6-13-14 8z" fill="#ffd34d"/><ellipse cx="50" cy="30" rx="25" ry="21" fill="#5ecb78"/><ellipse cx="50" cy="39" rx="15" ry="9" fill="#8fe0a0"/><g fill="#4a2a18" stroke="none"><ellipse cx="39" cy="27" rx="4.5" ry="5.5"/><ellipse cx="61" cy="27" rx="4.5" ry="5.5"/><circle cx="45" cy="37" r="1.6"/><circle cx="55" cy="37" r="1.6"/></g><g fill="#fff" stroke="none"><circle cx="40.5" cy="25" r="1.8"/><circle cx="62.5" cy="25" r="1.8"/></g><path d="M42 43q8 6 16 0" fill="none"/><g fill="#5ecb78"><ellipse cx="38" cy="88" rx="9" ry="6"/><ellipse cx="62" cy="88" rx="9" ry="6"/></g></g>`,
  trophy: `<g transform="translate(258 118)"><rect x="-6" y="54" width="62" height="7" rx="3" fill="#a8703b" stroke="#4a2a18" stroke-width="3"/><path d="M10 4h30v18a15 15 0 01-30 0z" fill="#ffc531" ${O}/><path d="M10 8H0c0 12 6 16 12 16M40 8h10c0 12-6 16-12 16" fill="none" ${O}/><rect x="20" y="36" width="10" height="10" fill="#e8a400" ${O}/><rect x="12" y="46" width="26" height="8" rx="3" fill="#c98a12" ${O}/></g>`,
};
// The shop sign tells how far the renovation got: 0 broken, then four better and better ones.
export function signStage(owned) {
  const n = ['sign', 'lamp', 'flowers', 'awning', 'cat', 'chef', 'trophy'].filter(id => owned.includes(id)).length;
  if (!owned.includes('sign')) return 0;
  if (owned.includes('trophy')) return 4;
  return n >= 5 ? 3 : n >= 3 ? 2 : 1;
}

const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// lettering centred on the board, squeezed only when the name is long
const words = (name, y, fill, stroke = 'none') => `<text x="200" y="${y}" text-anchor="middle" font-size="21" font-weight="900" fill="${fill}" stroke="${stroke}" stroke-width="3" paint-order="stroke"${name.length > 12 ? ' textLength="150" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(name)}</text>`;
const ropes = `<path d="M138 0v30M262 0v30" stroke="#8a6a44" stroke-width="4" fill="none"/>`;
const bulbs = [112, 134, 156, 178, 200, 222, 244, 266, 288];
const laurel = x => `<g fill="#3c9a4a" stroke="#4a2a18" stroke-width="2">${[0, 1, 2, 3].map(i => `<ellipse cx="${x + (i % 2 ? 4 : -4)}" cy="${40 + i * 11}" rx="5" ry="9" transform="rotate(${(i % 2 ? 35 : -35)} ${x + (i % 2 ? 4 : -4)} ${40 + i * 11})"/>`).join('')}</g>`;
const SIGNS = [
  name => `<path d="M138 0l6 34M262 0l-3 14M270 26l3 12" stroke="#6d5a43" stroke-width="3.500" fill="none"/>
    <g transform="rotate(-9 200 56)"><path d="M112 32H276l-9 12 14 6-12 9 8 19H112l6-16-7-9z" fill="#a08a6c" ${O}/>
    <path d="M112 47h60M196 64h68M150 32l8 14-7 8 9 11M236 32l-6 13 9 6" stroke="#5d4a36" stroke-width="2" fill="none"/>
    <g opacity=".75">${words([...name].map((c, i) => (i % 5 === 2 ? ' ' : c)).join(''), 61, '#4d3b29')}</g>
    <circle cx="121" cy="40" r="3" fill="#6b6b6b"/></g>`,
  name => `${ropes}<g ${O}><rect x="112" y="28" width="176" height="50" rx="10" fill="#c98a4b"/><rect x="120" y="35" width="160" height="36" rx="6" fill="#f7e2b8"/></g>${words(name, 61, '#5a3218')}`,
  name => `${ropes}<g ${O}><path d="M104 34L200 8l96 26z" fill="#e8574a"/><rect x="110" y="32" width="180" height="50" rx="12" fill="#ffc531"/><rect x="117" y="39" width="166" height="36" rx="8" fill="#b5332a"/><circle cx="200" cy="23" r="6" fill="#ffd54f"/></g>${words(name, 65, '#fff4dc', '#4a2a18')}`,
  name => `${ropes}<g ${O}><rect x="102" y="24" width="196" height="64" rx="20" fill="#8e2b6d"/><rect x="118" y="38" width="164" height="36" rx="10" fill="#c0392b"/>
    <path d="M180 26c-12-3-10-20 5-18 4-11 26-11 30 0 15-2 17 15 5 18z" fill="#fff"/></g>
    <g fill="#ffe680" stroke="#4a2a18" stroke-width="1.500">${bulbs.map(x => `<circle class="tw" cx="${x}" cy="31" r="4.500"/><circle class="tw" cx="${x}" cy="81" r="4.500"/>`).join('')}</g>${words(name, 64, '#fff4dc', '#4a2a18')}`,
  name => `${ropes}<g ${O}><path d="M112 30h176l10 26-10 28H112l-10-28z" fill="#e8a400"/><rect x="118" y="38" width="164" height="38" rx="8" fill="#ffd54f"/>
    <ellipse cx="200" cy="15" rx="11" ry="14" fill="#ffc531"/><path d="M197 28h6v12h-6z" fill="#ffc531"/></g>
    <rect class="signglow" x="124" y="42" width="152" height="12" rx="6" fill="#fff" opacity=".45"/>
    <path d="M170.0 8.0L172.6 14.4L179.5 14.9L174.2 19.4L175.9 26.1L170.0 22.4L164.1 26.1L165.8 19.4L160.5 14.9L167.4 14.4ZM230.0 8.0L232.6 14.4L239.5 14.9L234.2 19.4L235.9 26.1L230.0 22.4L224.1 26.1L225.8 19.4L220.5 14.9L227.4 14.4Z" fill="#fff4c2" stroke="#4a2a18" stroke-width="1.800" stroke-linejoin="round"/>
    ${laurel(104)}${laurel(296)}${words(name, 65, '#5a3218', '#fff4c2')}`,
];
const signArt = (owned, name) => { const k = signStage(owned); return `<g class="sign-${k}">${SIGNS[k](name)}</g>`; };

// The main screen is taller than the drawing: wall things hang from the top edge, floor things stand on the bottom one.
const PLACE = { flowers: 'translate(-72 32)', cat: 'translate(268 240) scale(.62) translate(-222 -196)', trophy: 'translate(348 186) scale(.6) translate(-258 -118)', dragon: 'translate(72 236) scale(.6)' };
function splitDecor(owned) {
  const has = id => owned.includes(id);
  const top = ['awning', 'lamp'].filter(has).map(id => PROPS[id]).join('');
  // the cup stands on a little table like the guests'; the pot casts a shadow
  const plinth = (has('trophy') ? '<g fill="#6b4423"><path d="M350 228h6v62h-6zM378 228h6v62h-6z"/></g><rect x="340" y="218" width="54" height="11" rx="4" fill="#b27a43" stroke="#4a2a18" stroke-width="3"/>' : '') +
    (has('flowers') ? '<ellipse cx="44" cy="290" rx="34" ry="7" fill="#4a2a18" opacity=".25"/>' : '');
  const floor = plinth + ['trophy', 'flowers', 'cat', 'dragon'].filter(has).map(id => `<g transform="${PLACE[id]}">${PROPS[id]}</g>`).join('');
  return `<svg class="decor decor-top" viewBox="0 0 400 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${top}</svg>
    <svg class="decor" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${floor}</svg>`;
}

export function decorSvg(owned, { sign = true, name = 'Смачна черга', split = false } = {}) {
  if (split) return splitDecor(owned);
  const has = id => owned.includes(id);
  const order = ['awning', 'lamp', 'sign', 'trophy', 'flowers', 'cat', 'chef'];
  return `<svg class="decor" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${order.filter(id => (id === 'sign' ? sign : has(id))).map(id => (id === 'sign' ? signArt(owned, name) : PROPS[id])).join('')}</svg>`;
}

const BOX = { sign: [96, 0, 208, 96], lamp: [0, 8, 400, 52], flowers: [84, 160, 70, 100], awning: [0, 0, 400, 46], cat: [214, 180, 100, 100], chef: [150, 214, 60, 70], trophy: [246, 108, 80, 76], dragon: [0, 0, 100, 100] };
// long thin props get their own whole drawing for small pictures: a crop of them looks broken
const THUMB = {
  lamp: `<g ${O}><path d="M8 26Q50 74 92 26" fill="none" stroke-width="3"/><g fill="#8d5a2c"><circle cx="8" cy="26" r="4"/><circle cx="92" cy="26" r="4"/></g>${[[20, 37.5], [40, 48.6], [60, 48.6], [80, 37.5]].map(([x, y]) => bulb(x, y, 8)).join('')}</g>`,
  awning: `<g ${O}>${[0, 1, 2, 3].map(i => `<path d="M${10 + i * 20} 30h20v28a10 10 0 01-20 0z" fill="${i % 2 ? '#fff4dc' : '#e8574a'}"/>`).join('')}<rect x="6" y="22" width="88" height="10" rx="4" fill="#8d5a2c"/></g>`,
};
export function propSvg(id, { owned = [], name = 'Смачна черга', thumb = false } = {}) {
  const small = thumb && THUMB[id];
  const b = small ? [0, 0, 100, 100] : BOX[id];
  return b ? `<svg class="prop prop-${id}" viewBox="${b.join(' ')}" aria-hidden="true">${small || (id === 'sign' ? signArt(owned, name) : PROPS[id])}</svg>` : '';
}
