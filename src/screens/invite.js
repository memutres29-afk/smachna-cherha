import { ICONS } from '../ui/icons.js?v=978679149b';
import { REF, shareLink, threadsLink } from '../core/referral.js?v=978679149b';
import { friendBonusPct, FRIEND_PCT, FRIEND_CAP } from '../core/meta.js?v=978679149b';

const GAME_IN_TELEGRAM = 'https://t.me/game_sushi_bot/play';
const STEPS = [[1, 'Друг №1', `+${REF.perFriend} і +5%`], [3, '3 друзі', `+${REF.milestones[3].coins} і стрічка`], [5, '5 друзів', `+${REF.milestones[5].coins}`]];

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through */ }
  const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* ignore */ }
  ta.remove(); return ok;
}

export function showInvite(ctx, note = '') {
  const p = ctx.progress, n = p.friends.length;
  const link = shareLink(p.uid);
  const nodes = STEPS.map(([at, label, prize]) => `<div class="mile${n >= at ? ' on' : ''}"><i>${n >= at ? '✓' : at}</i><b>${label}</b><small>${prize}</small></div>`).join('');
  // invites are counted by the server, which only knows Telegram players
  const send = ctx.online
    ? `<h3>Надішліть посилання другові</h3>
      <div class="up"><div class="up-t"><small class="linkbox">${link}</small></div></div>
      <div class="two"><button class="btn ok" data-share>Поділитися</button><button class="btn glass" data-copy="${link}">Копіювати</button></div>
      <button class="btn glass" data-copy="${threadsLink(p.uid)}">Копіювати посилання для Threads</button>
      <p class="hint-s">Нічого пересилати назад не треба: монети обом нараховуються самі. За посиланням для Threads гості ще й отримують стрічку Threads.</p><p class="note">${note}</p>`
    : `<p class="hint-s">Запрошення з бонусом працюють у грі всередині Telegram.</p><a class="btn ok" href="${GAME_IN_TELEGRAM}" target="_blank" rel="noopener">Відкрити в Telegram</a>`;
  ctx.root.innerHTML = `<div class="screen invite"><header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Запросити друзів</h2><div class="coin-badge">${ICONS.coin}<b>${p.coins}</b></div></header>
    <div class="scroll">
      <div class="goal"><b>Друзів у їдальні: ${n}</b><p class="mini">Коли друг за вашим посиланням дійде до ${REF.atLevel} рівня, він отримає ${REF.inviteeBonus} монет, а ви ${REF.perFriend} монет і назавжди +${FRIEND_PCT * 100}% монет за кожну перемогу (до ${FRIEND_CAP} друзів).</p><p class="mini"><b>Ваш бонус зараз: +${friendBonusPct(n)}%</b></p>
        <div class="miles">${nodes}</div></div>
      ${send}
    </div></div>`;
  const scr = ctx.root.querySelector('.screen');
  scr.onclick = async e => {
    const g = e.target.closest('[data-go]'); if (g) return ctx.go(g.dataset.go);
    const c = e.target.closest('[data-copy]');
    if (c) { const ok = await copy(c.dataset.copy); const t = c.textContent; c.textContent = ok ? 'Скопійовано' : 'Не вдалося'; setTimeout(() => { c.textContent = t; }, 1400); return; }
    if (e.target.closest('[data-share]')) {
      const text = `Заходь у мою їдальню! Дійди до ${REF.atLevel} рівня й отримай ${REF.inviteeBonus} монет.`;
      if (ctx.tg && ctx.tg.openTelegramLink) ctx.tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`);
      else if (navigator.share) navigator.share({ title: 'Смачна черга', text, url: link }).catch(() => {});
      else { await copy(link); showInvite(ctx, 'Посилання скопійовано, надішліть його другові.'); }
    }
  };
}
