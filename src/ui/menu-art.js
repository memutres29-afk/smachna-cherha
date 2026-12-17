// Small drawn props that appear in the menu hero as the diner is renovated (one per decor upgrade).
const O = 'stroke="#4a2a18" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const PROPS = {
  sign: `<g transform="translate(135 26)"><rect x="0" y="0" width="130" height="34" rx="8" fill="#c0392b" ${O}/><rect class="signglow" x="8" y="8" width="114" height="18" rx="5" fill="#ffd54f"/><circle cx="24" cy="17" r="5" fill="#c0392b"/><circle cx="106" cy="17" r="5" fill="#c0392b"/><path d="M50 17h30" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/></g>`,
  lamp: `<g fill="#ffd54f" ${O}><path d="M0 18 Q100 52 200 18 T400 18" fill="none" stroke-width="2.5"/>${[30, 80, 130, 180, 230, 280, 330, 380].map((x, i) => `<circle class="tw" cx="${x}" cy="${i % 2 ? 40 : 32}" r="6"/>`).join('')}</g>`,
  flowers: `<g class="plant" transform="translate(76 176)"><path d="M0 40h46l-5 30H5z" fill="#c8693a" ${O}/><path d="M23 40V10M23 28c-12-2-16-12-14-18M23 22c10-2 16-10 14-16" stroke="#3c7a33" stroke-width="3.500" fill="none" stroke-linecap="round"/><circle cx="9" cy="8" r="7" fill="#ff6f91" ${O}/><circle cx="23" cy="4" r="7.500" fill="#ffd54f" ${O}/><circle cx="37" cy="6" r="7" fill="#ff8a65" ${O}/></g>`,
  awning: `<g ${O}>${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 50} 0h50v22a25 18 0 01-50 0z" fill="${i % 2 ? '#fff4dc' : '#e8574a'}"/>`).join('')}</g>`,
  cat: `<g transform="translate(236 196)"><g class="cat"><ellipse cx="34" cy="54" rx="30" ry="22" fill="#e9922f" ${O}/><circle cx="34" cy="26" r="18" fill="#e9922f" ${O}/><path d="M19 14l-3-12 11 7zM49 14l3-12-11 7z" fill="#e9922f" ${O}/><circle cx="28" cy="25" r="2.500" fill="#4a2a18"/><circle cx="40" cy="25" r="2.500" fill="#4a2a18"/><path d="M31 32q3 3 6 0" fill="none" stroke="#4a2a18" stroke-width="2.500"/></g><path class="tail" d="M62 58c14 2 16-14 8-18" fill="none" stroke="#e9922f" stroke-width="7" stroke-linecap="round"/></g>`,
  chef: `<g transform="translate(160 232)"><path d="M0 20c-8 2-8-14 4-14 2-8 18-8 20 0 12 0 12 16 4 14v18H0z" fill="#fff" ${O}/><rect x="0" y="32" width="28" height="6" fill="#ffd54f" stroke="#4a2a18" stroke-width="2"/></g>`,
  trophy: `<g transform="translate(76 20)"><path d="M10 4h30v18a15 15 0 01-30 0z" fill="#ffc531" ${O}/><path d="M10 8H0c0 12 6 16 12 16M40 8h10c0 12-6 16-12 16" fill="none" ${O}/><rect x="20" y="36" width="10" height="10" fill="#e8a400" ${O}/><rect x="12" y="46" width="26" height="8" rx="3" fill="#c98a12" ${O}/></g>`,
};
export function decorSvg(owned) {
  const has = id => owned.includes(id);
  const order = ['awning', 'lamp', 'sign', 'trophy', 'flowers', 'cat', 'chef'];
  return `<svg class="decor" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${order.filter(has).map(id => PROPS[id]).join('')}</svg>`;
}

const BOX = { sign: [120, 14, 160, 60], lamp: [0, 8, 400, 52], flowers: [64, 160, 70, 100], awning: [0, 0, 400, 46], cat: [226, 176, 110, 100], chef: [150, 214, 60, 70], trophy: [64, 8, 80, 76] };
export function propSvg(id) {
  const b = BOX[id];
  return b ? `<svg class="prop" viewBox="${b.join(' ')}" aria-hidden="true">${PROPS[id]}</svg>` : '';
}
