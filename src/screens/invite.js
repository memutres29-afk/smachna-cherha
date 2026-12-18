import { ICONS } from '../ui/icons.js?v=4274c4f073';
import { REF, makeFriendCode, redeemFriendCode, shareLink } from '../core/referral.js?v=4274c4f073';
import { playStory } from './story.js?v=4274c4f073';
import { friendBeats, friendBonusPct, FRIEND_PCT, FRIEND_CAP } from '../core/meta.js?v=4274c4f073';
import { createJuice } from '../ui/juice.js?v=4274c4f073';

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
  const thanks = p.refBy ? makeFriendCode(p.refBy, p.uid) : '';
  const nodes = STEPS.map(([at, label, prize]) => `<div class="mile${n >= at ? ' on' : ''}"><i>${n >= at ? '✓' : at}</i><b>${label}</b><small>${prize}</small></div>`).join('');
  ctx.root.innerHTML = `<div class="screen invite"><header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Запросити друзів</h2><div class="coin-badge">${ICONS.coin}<b>${p.coins}</b></div></header>
    <div class="scroll">
      <div class="goal"><b>Друзів у їдальні: ${n}</b><p class="mini">Друг отримає ${REF.inviteeBonus} монет за вхід за вашим посиланням. ${ctx.online ? 'Коли друг пройде 3 рівні' : 'Коли він передасть вам код подяки'}, ви отримаєте ${REF.perFriend} монет і назавжди +${FRIEND_PCT * 100}% монет за кожну перемогу (до ${FRIEND_CAP} друзів).</p><p class="mini"><b>Ваш бонус зараз: +${friendBonusPct(n)}%</b></p>
        <div class="miles">${nodes}</div></div>
      <h3>1. Надішліть посилання</h3>
      <div class="up"><div class="up-t"><small class="linkbox">${link}</small></div></div>
      <div class="two"><button class="btn ok" data-share>Поділитися</button><button class="btn glass" data-copy="${link}">Копіювати</button></div>
      ${ctx.online ? '<p class="hint-s">Друг відкриває посилання й проходить 3 рівні, а монети та бонус нараховуються вам самі.</p>' : `      <h3>2. Введіть код від друга</h3>
      <div class="up codeform"><input class="code" maxlength="11" placeholder="XXXXXX-XXXX" autocapitalize="characters" autocomplete="off" aria-label="Код друга"><button class="btn ok price" data-redeem>Прийняти</button></div>
      <p class="note">${note}</p>
      ${thanks ? `<h3>Ваш код подяки</h3><div class="up"><div class="up-t"><b class="bigcode">${thanks}</b><small>Надішліть цей код другові, який вас запросив. Він отримає нагороду.</small></div><button class="btn glass price" data-copy="${thanks}">Копіювати</button></div>` : ''}`}
    </div></div>`;
  const scr = ctx.root.querySelector('.screen');
  scr.onclick = async e => {
    const g = e.target.closest('[data-go]'); if (g) return ctx.go(g.dataset.go);
    const c = e.target.closest('[data-copy]');
    if (c) { const ok = await copy(c.dataset.copy); const t = c.textContent; c.textContent = ok ? 'Скопійовано' : 'Не вдалося'; setTimeout(() => { c.textContent = t; }, 1400); return; }
    if (e.target.closest('[data-share]')) {
      const text = `Заходь у мою їдальню: годуй гостей на стрічці та отримай ${REF.inviteeBonus} монет!`;
      if (ctx.tg && ctx.tg.openTelegramLink) ctx.tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`);
      else if (navigator.share) navigator.share({ title: 'Смачна черга', text, url: link }).catch(() => {});
      else { await copy(link); showInvite(ctx, 'Посилання скопійовано, надішліть його другові.'); }
      return;
    }
    if (e.target.closest('[data-redeem]')) {
      const r = redeemFriendCode(ctx.progress, scr.querySelector('.code').value);
      if (!r.ok) return showInvite(ctx, r.reason === 'used' ? 'Цей код уже використано.' : 'Код не підходить. Перевірте, чи він призначений саме вам.');
      ctx.setProgress(r.progress);
      showInvite(ctx, `Друга додано! +${r.reward} монет${r.milestone ? ` і бонус за ${r.milestone.count} друзів` : ''}.`);
      const fx = createJuice(document.body); fx.celebrate(innerWidth / 2, innerHeight / 3, 'Новий друг!');
      setTimeout(() => playStory(ctx, friendBeats(r.progress.friends.length), () => showInvite(ctx, 'Друга додано!')), 900);
    }
  };
}
