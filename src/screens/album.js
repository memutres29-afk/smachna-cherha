import { ICONS } from '../ui/icons.js?v=b3f86fa60e';
import { foodSymbols, foodIcon } from '../ui/foods.js?v=b3f86fa60e';
import { THEMES, tierOf, firstLevelOfTheme, TIER_AT } from '../core/meta.js?v=b3f86fa60e';

export function showAlbum(ctx) {
  const p = ctx.progress;
  const themes = [...THEMES].sort((a, b) => firstLevelOfTheme(a.id) - firstLevelOfTheme(b.id));
  let found = 0, total = 0;
  const defs = themes.map(t => foodSymbols(t.id, `${t.id}-`)).join('');
  const sections = themes.map(t => {
    const first = firstLevelOfTheme(t.id), open = first <= p.maxUnlocked;
    const cells = Array.from({ length: 12 }, (_, i) => {
      const n = p.served[`${t.id}:${i}`] || 0, tier = tierOf(n);
      total++; if (n) found++;
      return `<div class="cell${n ? '' : ' unk'}">${foodIcon(i, `${t.id}-`)}<span class="pips">${[1, 2, 3, 4].map(k => `<i class="${tier >= k ? 'on' : ''}"></i>`).join('')}</span><small>${n ? n : '?'}</small></div>`;
    }).join('');
    return `<h3>${open ? t.name : 'Новий ресторан'}</h3>${open ? '' : `<div class="lockrow">${ICONS.lock} Відкриється на рівні ${first}</div>`}<div class="agrid${open ? '' : ' closed'}">${cells}</div>`;
  }).join('');
  ctx.root.innerHTML = `<div class="screen album"><svg width="0" height="0" style="position:absolute"><defs>${defs}</defs></svg>
    <header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Альбом страв</h2><div class="coin-badge">${found}/${total}</div></header>
    <p class="hint">Подавайте страви, щоб відкрити їх. Нагороди за ${TIER_AT.join(', ')} порцій кожної.</p>
    <div class="scroll">${sections}</div></div>`;
  ctx.root.querySelector('.screen').onclick = e => { const g = e.target.closest('[data-go]'); if (g) ctx.go(g.dataset.go); };
}
