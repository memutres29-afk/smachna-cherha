import { ICONS } from './icons.js?v=e606d0d689';

// A price label. Without enough coins it turns red and says how many are missing.
export function priceTag(price, coins, attrs, label = '') {
  const poor = coins < price;
  return `<button class="tag${poor ? ' poor' : ''}" ${attrs}${poor ? ` data-short="${price - coins}"` : ''}><span>${label}${ICONS.coin}${price}</span>${poor ? `<small>ще ${price - coins}</small>` : ''}</button>`;
}

// A short phrase floating up from an element.
export function floatText(anchor, text, bad = false) {
  const r = anchor.getBoundingClientRect(), el = document.createElement('div');
  el.className = `floaty${bad ? ' bad' : ''}`;
  el.textContent = text;
  el.style.top = `${r.top}px`;
  document.body.appendChild(el);
  const half = el.offsetWidth / 2;
  el.style.left = `${Math.max(half + 6, Math.min(innerWidth - half - 6, r.left + r.width / 2))}px`;
  setTimeout(() => el.remove(), 1400);
}

export function refuse(button, missing, unit = '🪙') {
  button.classList.remove('shake'); void button.offsetWidth; button.classList.add('shake');
  floatText(button, `Не вистачає ${missing} ${unit}`, true);
  if (navigator.vibrate) navigator.vibrate(30);
}
