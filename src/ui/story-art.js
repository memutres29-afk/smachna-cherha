// Illustration shown above the dialogue: the diner as it looks now, plus whatever is being talked about.
import { wallSvg, floorSvg } from './scenes.js';
import { decorSvg, propSvg } from './menu-art.js';
import { avatarSvg } from './avatars.js';

const O = 'stroke="#4a2a18" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const art = (vb, body) => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const KEYS = art('0 0 120 100', `<circle cx="34" cy="30" r="20" fill="none" stroke="#4a2a18" stroke-width="12"/><circle cx="34" cy="30" r="20" fill="none" stroke="#ffc531" stroke-width="5"/>
  <g fill="#ffc531" ${O}><path d="M46 44l44 36 10-2 2-10-8-1-1-8-9-1-2-9-26-18z"/><path d="M28 50l-4 40 7 7 7-7-4-5 5-5-5-5 4-25z"/></g>`);
const CRATE = art('0 0 120 100', `<g ${O}><path d="M14 34h92v58H14z" fill="#d79a54"/><path d="M8 22h104v16H8z" fill="#e8b06a"/><path d="M14 54h92M14 74h92" fill="none"/><path d="M52 22h16v70H52z" fill="#e8574a"/><path d="M60 22C44 2 28 14 44 22M60 22c16-20 32-8 16 0" fill="#e8574a"/></g>`);
const WEBS = art('0 0 400 300', `<g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2"><path d="M0 0l90 70M0 0l45 88M0 0l100 28M18 35q14-6 22-24M36 70q28-10 44-48"/><path d="M400 0l-90 70M400 0l-45 88M400 0l-100 28M382 35q-14-6-22-24M364 70q-28-10-44-48"/></g>`);

// kind: diner (default) | dusty | keys | delivery | perk | name | friends
export function storyArt(kind, { themeId, owned, name, perk }) {
  const front = {
    keys: `<div class="sc-item">${KEYS}</div>`,
    delivery: `<div class="sc-item">${CRATE}</div>`,
    name: `<div class="sc-board">${propSvg('sign')}<b></b></div>`,
    perk: `<div class="sc-perk"><i>★</i><b></b></div>`,
    friends: `<div class="sc-queue">${[3, 8, 21].map(s => avatarSvg(s, 'customer')).join('')}</div>`,
  }[kind] || '';
  const el = document.createElement('div');
  el.className = 'scene' + (kind === 'dusty' ? ' dusty-room' : '');
  el.innerHTML = `<div class="sc-wall">${wallSvg(themeId)}</div><div class="sc-floor">${floorSvg(themeId)}</div>
    ${decorSvg(owned.filter(id => id !== 'chef'))}
    <div class="sc-chef">${avatarSvg(1, 'chef')}</div>
    ${kind === 'dusty' ? WEBS : ''}${front}`;
  if (kind === 'name') el.querySelector('.sc-board b').textContent = name;
  if (kind === 'perk') el.querySelector('.sc-perk b').textContent = perk;
  return el;
}
