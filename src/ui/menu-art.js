// Small drawn props that appear in the menu hero as the diner is renovated (one per decor upgrade).
const O = 'stroke="#4a2a18" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const PROPS = {
  lamp: `<g fill="#ffd54f" ${O}><path d="M0 18 Q100 52 200 18 T400 18" fill="none" stroke-width="2.5"/>${[30, 80, 130, 180, 230, 280, 330, 380].map((x, i) => `<circle class="tw" cx="${x}" cy="${i % 2 ? 40 : 32}" r="6"/>`).join('')}</g>`,
  flowers: `<g class="plant" transform="translate(96 176)"><path d="M0 40h46l-5 30H5z" fill="#c8693a" ${O}/><path d="M23 40V10M23 28c-12-2-16-12-14-18M23 22c10-2 16-10 14-16" stroke="#3c7a33" stroke-width="3.500" fill="none" stroke-linecap="round"/><circle cx="9" cy="8" r="7" fill="#ff6f91" ${O}/><circle cx="23" cy="4" r="7.500" fill="#ffd54f" ${O}/><circle cx="37" cy="6" r="7" fill="#ff8a65" ${O}/></g>`,
  awning: `<g ${O}>${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 50} 0h50v22a25 18 0 01-50 0z" fill="${i % 2 ? '#fff4dc' : '#e8574a'}"/>`).join('')}</g>`,
  cat: `<g transform="translate(222 196)"><g class="cat"><ellipse cx="34" cy="54" rx="30" ry="22" fill="#e9922f" ${O}/><circle cx="34" cy="26" r="18" fill="#e9922f" ${O}/><path d="M19 14l-3-12 11 7zM49 14l3-12-11 7z" fill="#e9922f" ${O}/><circle cx="28" cy="25" r="2.500" fill="#4a2a18"/><circle cx="40" cy="25" r="2.500" fill="#4a2a18"/><path d="M31 32q3 3 6 0" fill="none" stroke="#4a2a18" stroke-width="2.500"/></g><path class="tail" d="M62 58c14 2 16-14 8-18" fill="none" stroke="#e9922f" stroke-width="7" stroke-linecap="round"/></g>`,
  chef: `<g transform="translate(160 232)"><path d="M0 20c-8 2-8-14 4-14 2-8 18-8 20 0 12 0 12 16 4 14v18H0z" fill="#fff" ${O}/><rect x="0" y="32" width="28" height="6" fill="#ffd54f" stroke="#4a2a18" stroke-width="2"/></g>`,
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
    <circle cx="121" cy="40" r="3" fill="#6b6b6b"/></g>
    <text x="284" y="92" font-size="19" font-weight="900" fill="#6d5a43" transform="rotate(38 284 86)">${esc([...name][2] || 'а')}</text>
    <path d="M112 40q18 2 22-12M112 52q30 0 36-26M122 31q4 10 14 12" stroke="#fff" stroke-opacity=".8" stroke-width="1.500" fill="none"/>`,
  name => `${ropes}<g ${O}><rect x="112" y="28" width="176" height="50" rx="10" fill="#c98a4b"/><rect x="120" y="35" width="160" height="36" rx="6" fill="#f7e2b8"/></g>${words(name, 61, '#5a3218')}`,
  name => `${ropes}<g ${O}><path d="M104 34L200 8l96 26z" fill="#e8574a"/><rect x="110" y="32" width="180" height="50" rx="12" fill="#ffc531"/><rect x="117" y="39" width="166" height="36" rx="8" fill="#b5332a"/><circle cx="200" cy="23" r="6" fill="#ffd54f"/></g>${words(name, 65, '#fff4dc', '#4a2a18')}`,
  name => `${ropes}<g ${O}><rect x="102" y="24" width="196" height="64" rx="20" fill="#8e2b6d"/><rect x="118" y="38" width="164" height="36" rx="10" fill="#c0392b"/>
    <path d="M180 26c-12-3-10-20 5-18 4-11 26-11 30 0 15-2 17 15 5 18z" fill="#fff"/></g>
    <g fill="#ffe680" stroke="#4a2a18" stroke-width="1.500">${bulbs.map(x => `<circle class="tw" cx="${x}" cy="31" r="4.500"/><circle class="tw" cx="${x}" cy="81" r="4.500"/>`).join('')}</g>${words(name, 64, '#fff4dc', '#4a2a18')}`,
  name => `${ropes}<g ${O}><path d="M112 30h176l10 26-10 28H112l-10-28z" fill="#e8a400"/><rect x="118" y="38" width="164" height="38" rx="8" fill="#ffd54f"/>
    <ellipse cx="200" cy="15" rx="11" ry="14" fill="#ffc531"/><path d="M197 28h6v12h-6z" fill="#ffc531"/></g>
    <rect class="signglow" x="124" y="42" width="152" height="12" rx="6" fill="#fff" opacity=".45"/>
    <path d="M168 14l3 7 7 1-5 5 1 7-6-4M232 14l-3 7-7 1 5 5-1 7 6-4" fill="#fff4c2" stroke="#4a2a18" stroke-width="1.500"/>
    ${laurel(104)}${laurel(296)}${words(name, 65, '#5a3218', '#fff4c2')}`,
];
const signArt = (owned, name) => { const k = signStage(owned); return `<g class="sign-${k}">${SIGNS[k](name)}</g>`; };

export function decorSvg(owned, { sign = true, name = 'Смачна черга' } = {}) {
  const has = id => owned.includes(id);
  const order = ['awning', 'lamp', 'sign', 'trophy', 'flowers', 'cat', 'chef'];
  return `<svg class="decor" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${order.filter(id => (id === 'sign' ? sign : has(id))).map(id => (id === 'sign' ? signArt(owned, name) : PROPS[id])).join('')}</svg>`;
}

const BOX = { sign: [96, 0, 208, 96], lamp: [0, 8, 400, 52], flowers: [84, 160, 70, 100], awning: [0, 0, 400, 46], cat: [212, 176, 110, 100], chef: [150, 214, 60, 70], trophy: [246, 108, 80, 76] };
const CLOSE = { lamp: [55, 14, 100, 40], awning: [0, -12, 100, 60] };
export function propSvg(id, { owned = [], name = 'Смачна черга', thumb = false } = {}) {
  // long thin props are shown as a close-up in small pictures
  const b = (thumb && CLOSE[id]) || BOX[id];
  return b ? `<svg class="prop prop-${id}" viewBox="${b.join(' ')}" aria-hidden="true">${id === 'sign' ? signArt(owned, name) : PROPS[id]}</svg>` : '';
}
