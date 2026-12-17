import { mulberry32 } from '../core/rng.js';

const SKIN = ['#f7d6b8', '#ecbd94', '#d99b6c', '#b87648', '#8c5732', '#fbe3cd'];
const HAIR = ['#2a1a10', '#4a2c17', '#7a4a22', '#c98b3d', '#e2bf64', '#a8321f', '#6f6f78', '#1c1c2e'];
const SHIRT = ['#e0523f', '#3f9480', '#4b7bdc', '#e2a82a', '#8d5eb8', '#2f84a6', '#dc6a8c', '#5f9440'];
const pick = (arr, r) => arr[Math.floor(r() * arr.length)];

function hairBack(style, c) {
  if (style === 1) return `<path d="M22 44 C20 20 38 10 50 10 C62 10 80 20 78 44 L80 84 L66 84 L66 50 L34 50 L34 84 L20 84 Z" fill="${c}"/>`;
  if (style === 2) return `<circle cx="50" cy="11" r="12" fill="${c}"/>`;
  return '';
}

function hairFront(style, c) {
  if (style === 0) return `<path d="M24 46 C22 22 38 14 50 14 C64 14 78 22 76 46 C70 34 60 30 50 30 C40 30 30 34 24 46Z" fill="${c}"/>`;
  if (style === 1) return `<path d="M24 46 C24 24 38 16 50 16 C62 16 76 24 76 46 C66 34 58 28 50 28 C40 28 32 34 24 46Z" fill="${c}"/>`;
  if (style === 2) return `<path d="M26 44 C26 24 38 18 50 18 C62 18 74 24 74 44 C66 34 58 31 50 31 C42 31 34 34 26 44Z" fill="${c}"/>`;
  if (style === 3) return [28, 38, 50, 62, 72].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 22 : 26}" r="11" fill="${c}"/>`).join('');
  return '';
}

function customerSvg(r) {
  const skin = pick(SKIN, r), hair = pick(HAIR, r), shirt = pick(SHIRT, r);
  const style = Math.floor(r() * 5);
  const glasses = r() < 0.25;
  const beard = style === 4 && r() < 0.7;
  return `<svg class="avatar guest" viewBox="0 0 100 110" aria-hidden="true">
    ${hairBack(style, hair)}
    <path d="M10 110 C10 80 28 72 50 72 C72 72 90 80 90 110Z" fill="${shirt}"/>
    <path d="M40 72 L50 86 L60 72Z" fill="#fff" opacity=".9"/>
    <rect x="43" y="64" width="14" height="12" rx="5" fill="${skin}"/>
    <circle cx="24" cy="52" r="6" fill="${skin}"/><circle cx="76" cy="52" r="6" fill="${skin}"/>
    <circle cx="50" cy="48" r="27" fill="${skin}"/>
    ${beard ? `<path d="M26 56 C28 80 72 80 74 56 C66 66 34 66 26 56Z" fill="${hair}"/>` : ''}
    ${hairFront(style, hair)}
    <ellipse cx="39" cy="50" rx="3.4" ry="4" fill="#2a1a10"/><ellipse cx="61" cy="50" rx="3.4" ry="4" fill="#2a1a10"/>
    <circle cx="40" cy="48.6" r="1.1" fill="#fff"/><circle cx="62" cy="48.6" r="1.1" fill="#fff"/>
    <circle cx="31" cy="60" r="4.5" fill="#ff8a7a" opacity=".35"/><circle cx="69" cy="60" r="4.5" fill="#ff8a7a" opacity=".35"/>
    ${glasses ? '<g fill="none" stroke="#2a1a10" stroke-width="2.2"><circle cx="39" cy="50" r="8"/><circle cx="61" cy="50" r="8"/><path d="M47 50 H53"/></g>' : ''}
    <path class="mouth-n" d="M42 62 Q50 67 58 62" fill="none" stroke="#7a2e22" stroke-width="2.6" stroke-linecap="round"/>
    <g class="mouth-h"><path d="M39 60 Q50 76 61 60Z" fill="#7a2e22"/><path d="M44 68 Q50 72 56 68 Q50 66 44 68Z" fill="#e8706a"/></g>
  </svg>`;
}

function chefSvg(r) {
  const skin = pick(SKIN, r);
  const mustache = r() < 0.7;
  return `<svg class="avatar chef" viewBox="0 0 100 110" aria-hidden="true">
    <path d="M8 110 C8 80 26 72 50 72 C74 72 92 80 92 110Z" fill="#fbfbf8"/>
    <path d="M36 72 L50 90 L64 72 L58 70 L50 80 L42 70Z" fill="#d83a2e"/>
    <circle cx="38" cy="96" r="2.4" fill="#cfcfc6"/><circle cx="62" cy="96" r="2.4" fill="#cfcfc6"/>
    <rect x="43" y="62" width="14" height="12" rx="5" fill="${skin}"/>
    <circle cx="25" cy="50" r="6" fill="${skin}"/><circle cx="75" cy="50" r="6" fill="${skin}"/>
    <circle cx="50" cy="48" r="26" fill="${skin}"/>
    <g fill="#fff" stroke="#e5e2d8" stroke-width="1.5"><circle cx="34" cy="16" r="13"/><circle cx="50" cy="10" r="15"/><circle cx="66" cy="16" r="13"/><rect x="28" y="20" width="44" height="14" rx="4"/></g>
    <ellipse cx="40" cy="50" rx="3.2" ry="3.8" fill="#2a1a10"/><ellipse cx="60" cy="50" rx="3.2" ry="3.8" fill="#2a1a10"/>
    <circle cx="32" cy="58" r="4.5" fill="#ff8a7a" opacity=".35"/><circle cx="68" cy="58" r="4.5" fill="#ff8a7a" opacity=".35"/>
    ${mustache ? '<path d="M36 61 C40 56 48 58 50 61 C52 58 60 56 64 61 C60 65 52 63 50 62 C48 63 40 65 36 61Z" fill="#3a2414"/>' : ''}
    <path d="M42 68 Q50 73 58 68" fill="none" stroke="#7a2e22" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`;
}

// role: 'customer' | 'chef'. The same seed always draws the same person.
export function avatarSvg(seed, role = 'customer') {
  const r = mulberry32(((seed >>> 0) * 9301 + 49297) >>> 0);
  return role === 'chef' ? chefSvg(r) : customerSvg(r);
}
