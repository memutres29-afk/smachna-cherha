// The diner gets nicer with repairs (kitchenStage 0..4): run-down, clean, the themed wall, the themed floor, festive.
import { wallSvg, floorSvg } from './scenes.js?v=af251941f7';
import { KITCHEN_NAMES } from '../core/meta.js?v=af251941f7';

// four marks, one per step the diner has climbed
export const kitchenPips = stage => `<span class="kpips" role="img" aria-label="Заклад ${KITCHEN_NAMES[stage]}, ${stage} з 4">${[1, 2, 3, 4].map(i => `<i${i <= stage ? ' class="on"' : ''}></i>`).join('')}</span>`;

const INK = '#4a2a18';
const art = (cls, box, par, body) => `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="${par}" aria-hidden="true">${body}</svg>`;
// bricks showing through a ragged hole in the plaster, so they are part of the wall
const hole = (x, y) => `<g transform="translate(${x} ${y})"><path d="M2 8L18 0L40 6L62 2L76 16L70 30L78 44L56 48L36 42L16 50L6 36L-4 30Z" fill="#8a4a33" stroke="#6f5f49" stroke-width="3" stroke-linejoin="round"/>
  <path d="M8 10h24v10H8zM36 10h24v10H36zM6 24h14v10H6zM24 24h24v10H24zM52 24h16v10H52zM16 38h22v7H16zM42 38h18v7H42z" fill="#b5694a"/></g>`;
const web = (x, y, sx) => `<g transform="translate(${x} ${y}) scale(${sx} 1)" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6">
  <path d="M0 0L62 6M0 0L46 36M0 0L10 58M17 2Q19 11 3 16M34 3Q34 21 7 33M52 5Q50 32 9 50"/></g>`;

// bare plaster: peeled brick, cracks, cobwebs and one bulb on a wire
const shabbyWall = () => art('wall-art', '0 0 400 240', 'xMidYMax slice',
  `<rect width="400" height="240" fill="#b9ab93"/>
  <g fill="#a9997f"><ellipse cx="96" cy="70" rx="62" ry="34"/><ellipse cx="318" cy="150" rx="54" ry="40"/><ellipse cx="190" cy="196" rx="44" ry="18"/></g>
  ${hole(250, 34)}${hole(70, 150)}
  <path d="M150 0L162 34L148 58L166 92L158 116M250 240L236 204L252 182L240 154M400 96L372 108L362 132" fill="none" stroke="#6f5f49" stroke-width="3" stroke-linejoin="round"/>
  <path d="M82 0V74" stroke="${INK}" stroke-width="2.5"/><circle cx="82" cy="86" r="11" fill="#ffe9a8" stroke="${INK}" stroke-width="3"/><rect x="76" y="70" width="12" height="9" fill="#7a6a58" stroke="${INK}" stroke-width="2.5"/>
  <rect y="214" width="400" height="26" fill="#8d7a60"/><path d="M0 214H400" stroke="#5f4f3c" stroke-width="4"/>${web(0, 0, 1)}${web(400, 0, -1)}`);

// freshly painted: one shelf with jars and a lamp, nothing else yet
const cleanWall = theme => art('wall-art', '0 0 400 240', 'xMidYMax slice',
  `<rect width="400" height="240" fill="${theme.bg[0]}"/>
  <path d="M84 0V56" stroke="${INK}" stroke-width="2.5"/><path d="M62 78q22 -40 44 0z" fill="#e2513f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="84" cy="80" r="6" fill="#ffe9a8" stroke="${INK}" stroke-width="2"/>
  <g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="236" y="188" width="86" height="9" rx="3" fill="#8a5a34"/><rect x="248" y="164" width="20" height="24" rx="6" fill="#cfeaf0"/><rect x="276" y="170" width="18" height="18" rx="5" fill="#f4d28a"/><rect x="300" y="160" width="16" height="28" rx="5" fill="#f7a8c9"/></g>
  <rect y="196" width="400" height="44" fill="${theme.bg[1]}"/><path d="M0 196H400" stroke="${INK}" stroke-width="4"/>`);

const planks = (base, seam, extra) => art('floor-art', '0 0 400 300', 'xMidYMid slice',
  `<rect width="400" height="300" fill="${base}"/><path d="M0 50H400M0 100H400M0 150H400M0 200H400M0 250H400M90 0V50M270 50V100M160 100V150M330 150V200M60 200V250M230 250V300" stroke="${seam}" stroke-width="3" fill="none"/>${extra}`);
const STAINS = '<g fill="#3f2c18" opacity=".28"><ellipse cx="70" cy="80" rx="26" ry="14"/><ellipse cx="322" cy="176" rx="34" ry="17"/><ellipse cx="190" cy="258" rx="20" ry="9"/></g>' +
  '<path d="M300 40l18 22l-10 16M110 180l-20 26l14 20" fill="none" stroke="#4a3520" stroke-width="3"/>';

export function wallFor(theme, stage) {
  if (stage <= 0) return shabbyWall();
  if (stage === 1) return cleanWall(theme);
  return wallSvg(theme.id);
}

export function floorFor(theme, stage) {
  if (stage <= 0) return planks('#8f7554', '#5f4a32', STAINS);
  if (stage <= 2) return planks('#c8905a', '#8a5a34', '');
  return floorSvg(theme.id);
}
