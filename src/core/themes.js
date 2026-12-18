import { mulberry32, shuffle } from './rng.js?v=c5f49f7848';
import { clampLevel } from './level.js?v=c5f49f7848';

export const THEMES = [
  { id: 'sushi', name: 'Суші-бар', foods: ['🍣', '🍙', '🍤', '🍥', '🥢', '🐟', '🥒', '🍱', 'n1', 'n2', 'n3', 'n4'], customers: ['🧔', '👩‍🦰', '👧', '👨‍🍳'], bg: ['#f6dcae', '#e9b878'], belt: '#b9433a' },
  { id: 'pizza', name: 'Піцерія', foods: ['🍕', '🍅', '🧀', '🍄', '🫒', '🌶️', '🥓', '🍝', 'n1', 'n2', 'n3', 'n4'], customers: ['👨', '👵', '🧑‍🍳', '👦'], bg: ['#ffe0b3', '#f4a261'], belt: '#c0392b' },
  { id: 'tacos', name: 'Такерія', foods: ['🌮', '🌯', '🫔', '🥑', '🌽', '🧅', '🫘', '🌶️', 'n1', 'n2', 'n3', 'n4'], customers: ['🤠', '💃', '🧔‍♂️', '👩'], bg: ['#fff1b8', '#f0b429'], belt: '#2a9d8f' },
  { id: 'desserts', name: 'Кондитерська', foods: ['🍰', '🧁', '🍩', '🍪', '🍫', '🍮', '🍦', '🥧', 'n1', 'n2', 'n3', 'n4'], customers: ['👧', '🧒', '👩‍🦳', '🧑'], bg: ['#ffd6e8', '#f7a8c9'], belt: '#a1479a' },
  { id: 'burgers', name: 'Бургерна', foods: ['🍔', '🍟', '🌭', '🥤', '🧆', '🥪', '🍗', '🥗', 'n1', 'n2', 'n3', 'n4'], customers: ['🧢', '👱‍♂️', '👩‍🎤', '👴'], bg: ['#d9e8ff', '#8fb8ee'], belt: '#e63946' },
  { id: 'fruit', name: 'Фруктовий кіоск', foods: ['🍎', '🍌', '🍇', '🍓', '🍊', '🍍', '🥝', '🍉', 'n1', 'n2', 'n3', 'n4'], customers: ['👩‍🌾', '🧓', '👶', '🧑‍🦱'], bg: ['#d8f5c6', '#8ed081'], belt: '#2f7d32' },
  { id: 'noodles', name: 'Рамен-бар', foods: ['🍜', '🍥', '🥟', '🍢', '🥚', '🍲', '🍡', '🥢', 'n1', 'n2', 'n3', 'n4'], customers: ['🧑‍🍳', '👩‍💼', '👨‍🦲', '👩‍🦱'], bg: ['#e4dcff', '#a99be0'], belt: '#5b3f9e' },
  { id: 'breakfast', name: 'Сніданки', foods: ['🥞', '🥐', '🧇', '🍳', '🥓', '🍞', '🥯', '🧈', 'n1', 'n2', 'n3', 'n4'], customers: ['😴', '👨‍💻', '👩‍🏫', '🧑‍🎓'], bg: ['#fff3c4', '#f5d46b'], belt: '#e08e0b' },
];

const orderCache = [];
function orderForCycle(c) {
  for (let i = orderCache.length; i <= c; i++) {
    let order = shuffle(THEMES, mulberry32(i + 1));
    if (i > 0) {
      const prev = orderCache[i - 1];
      if (order[0].id === prev[prev.length - 1].id) {
        order = order.slice();
        [order[0], order[1]] = [order[1], order[0]];
      }
    }
    orderCache.push(order);
  }
  return orderCache[c];
}

function blockOf(n) {
  const m = n - 1;
  const r = m % 27;
  return 3 * Math.floor(m / 27) + (r < 8 ? 0 : r < 17 ? 1 : 2);
}

export function themeForLevel(n) {
  const level = clampLevel(n);
  const b = blockOf(level);
  return orderForCycle(Math.floor(b / THEMES.length))[b % THEMES.length];
}
