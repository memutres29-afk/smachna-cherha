// The leaderboards: friends, and everyone (this week's contest and all time).
import { ICONS } from '../ui/icons.js?v=2c8eee7b54';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function showTop(ctx) {
  ctx.root.innerHTML = `<div class="screen top"><header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Найкращі кухарі</h2><span></span></header><div class="scroll"><p class="hint-s">Завантаження…</p></div></div>`;
  const screen = ctx.root.querySelector('.screen'), list = ctx.root.querySelector('.scroll');
  screen.onclick = e => { const g = e.target.closest('[data-go]'); if (g) ctx.go(g.dataset.go); };
  const say = text => { list.textContent = ''; list.append(el('p', 'hint-s', text)); };
  if (!ctx.online) return say('Таблиця доступна, коли гра відкрита в Telegram.');
  const rows = players => players.forEach((r, i) => {
    // names come from other players: set as text, never as HTML
    const row = el('div', `rank${r.me ? ' me' : ''}${i < 3 ? ` p${i + 1}` : ''}`);
    row.append(el('i', '', String(i + 1)), el('b', '', r.name), el('small', '', `рівень ${r.level}`), el('span', '', `★ ${r.stars}`));
    list.append(row);
  });
  const hint = text => list.append(el('p', 'hint-s', text));
  const views = {
    friends(data) {
      rows(data.friends);
      if (data.friends.length > 1) return;
      hint('Тут зʼявляться друзі, які відкриють гру за вашим посиланням.');
      const invite = el('button', 'btn ok', 'Запросити друга');
      invite.dataset.go = 'invite';
      list.append(invite);
    },
    all(data) {
      const prize = el('div', 'prize');
      prize.append(el('b', '', `Конкурс тижня: ${data.prize} монет`), el('span', '', 'і Чемпіонська стрічка тому, хто збере найбільше нових зірок'), el('small', '', `До кінця: ${data.daysLeft} дн.`));
      list.append(prize);
      if (data.last) hint(`Минулий переможець: ${data.last.name} (★ ${data.last.stars})`);
      rows(data.weekly);
      if (!data.weekly.length) hint('Цього тиждня ще ніхто не набрав зірок. Будьте першими!');
      if (data.me && data.me.place && !data.weekly.some(r => r.me)) hint(`Ваше місце: ${data.me.place} (★ ${data.me.weekStars})`);
      list.append(el('h3', '', 'За весь час'));
      rows(data.all);
    },
  };
  ctx.online.top().then(data => {
    if (!screen.isConnected) return;
    const tabs = el('div', 'tabs');
    const open = key => {
      list.textContent = '';
      tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === key)));
      views[key](data);
      list.scrollTop = 0;
    };
    for (const [key, label] of [['all', 'Усі гравці'], ['friends', 'Друзі']]) {
      const b = el('button', '', label);
      b.dataset.tab = key;
      b.onclick = () => open(key);
      tabs.append(b);
    }
    list.before(tabs);
    open('all');
  }).catch(() => screen.isConnected && say('Не вдалося завантажити. Перевірте інтернет.'));
}
