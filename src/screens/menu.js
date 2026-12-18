import { foodSymbols, foodIcon } from '../ui/foods.js?v=85f687a556';
import { ICONS } from '../ui/icons.js?v=85f687a556';
import { avatarSvg } from '../ui/avatars.js?v=85f687a556';
import { wallFor, kitchenPips } from '../ui/kitchen.js?v=85f687a556';
import { decorSvg, propSvg } from '../ui/menu-art.js?v=85f687a556';
import { themeForLevel } from '../core/themes.js?v=85f687a556';
import { dailyStatus, claimDaily, nextThemeTeaser, DECOR, STORY_INTRO } from '../core/meta.js?v=85f687a556';
import { showDialog } from './dialog.js?v=85f687a556';
import { floatText } from '../ui/price.js?v=85f687a556';
import { REF } from '../core/referral.js?v=85f687a556';
import { FRIEND_PCT, levelOf, upgradePrice, MAX_LV, starReady, kitchenStage, KITCHEN_NAMES, THEMES as BOOK } from '../core/meta.js?v=85f687a556';
import { weekInfo, weeklyDone, ROUNDS, REWARD } from '../core/weekly.js?v=85f687a556';
import { THEMES } from '../core/themes.js?v=85f687a556';
import { playStory } from './story.js?v=85f687a556';
import { introBeats, friendBeats, levelsWord } from '../core/meta.js?v=85f687a556';

const PHRASES = {
  chef: ['Гості вже чекають!', 'Соус сьогодні вдався 👌', 'Я не товстий, я дегустую', 'Стрічку змастив, поїхали!', 'Бабуся б пишалася'],
  cat: ['Мяу!', 'Мрр… ще рибки', 'Я тут директор', 'Погладь і заплати', 'Мяу? Монетку?'],
};

export function showMenu(ctx) {
  const p = ctx.progress, lvl = p.currentLevel, theme = themeForLevel(lvl), stage = kitchenStage(p.owned);
  const daily = dailyStatus(p, ctx.today());
  const teaser = nextThemeTeaser(lvl);
  const stars = Object.values(p.stars).reduce((a, b) => a + b, 0);
  const affordable = DECOR.some(u => {
    const lv = levelOf(p.owned, u.id);
    return lv < MAX_LV && p.coins >= (lv ? upgradePrice(u.id, lv + 1) : u.price);
  });
  const owned = DECOR.filter(u => p.owned.includes(u.id)).length;
  // the Golden Spoon turns the teaser into the restaurant of the week
  const week = weekInfo(ctx.today()), done = weeklyDone(p, ctx.today());
  const weekName = THEMES.find(t => t.id === week.themeId).name;
  const banner = !p.owned.includes('trophy')
    ? `<div class="teaser">Зараз: <b>${theme.name}</b>${teaser ? `<span>Наступний ресторан, ${teaser.theme.name}, через ${teaser.left} ${levelsWord(teaser.left)}</span>` : ''}</div>`
    : `<button class="teaser weekly" data-go="weekly" ${done >= ROUNDS ? 'disabled' : ''}>Ресторан тижня: <b>${weekName}</b><span>${done >= ROUNDS ? `Пройдено. Новий через ${week.daysLeft} дн.` : `Раунд ${done + 1} з ${ROUNDS}, нагорода ${REWARD} монет, ще ${week.daysLeft} дн.`}</span></button>`;
  ctx.root.innerHTML = `<div class="screen menu2" data-stage="${stage}" style="--wall-a:${theme.bg[0]};--wall-b:${theme.bg[1]}">
    <div class="m-top"><div class="coin-badge">${ICONS.coin}<b>${p.coins}</b></div>${ctx.online ? '\n      <button class="leaders" data-go="top">🏆 Лідери</button>' : ''}
      <button class="icon-btn" data-go="settings" aria-label="Налаштування">${ICONS.gear}</button></div>
    <div class="m-hero">
      <div class="m-wall">${wallFor(theme, stage)}</div><div class="m-rug"></div>
      ${decorSvg(p.owned.filter(id => id !== 'chef'), { sign: false, split: true })}
      <button class="pet chef-pet" data-pet="chef" aria-label="Шеф"></button>${p.owned.includes('cat') ? '<button class="pet cat-pet" data-pet="cat" aria-label="Кіт"></button>' : ''}
      <div class="m-title">${propSvg('sign', { owned: p.owned, name: p.dinerName || 'Смачна черга' })}<h1>${p.dinerName || 'Смачна черга'}</h1><p>${kitchenPips(stage)} Заклад ${KITCHEN_NAMES[stage]} · ${owned} з ${DECOR.length}</p></div>
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${foodSymbols(theme.id, 'menu-')}</defs></svg>
      <div class="m-chef">${avatarSvg(7, 'chef', { gold: p.owned.includes('chef'), crown: p.owned.includes('crown') })}<span class="toss">${foodIcon(0, 'menu-')}</span></div>
    </div>
    ${banner}
    <div class="m-panel">
      <button class="btn ok big" data-go="game">${ICONS.play}<span>Грати · рівень ${lvl}</span></button>
      <button class="btn gold invite-cta" data-go="invite">${ICONS.gift}<span><b>Запросити друга</b><small>+${REF.perFriend} монет і +${FRIEND_PCT * 100}% назавжди</small></span></button>
      <div class="m-row">
        <button class="tile" data-go="levels">${ICONS.levels}<span>Рівні</span></button>
        <button class="tile${BOOK.some(t => starReady(p, t.id)) ? ' alert' : ''}" data-go="album">${ICONS.book}<span>Рецепти</span></button>
        <button class="tile${affordable ? ' alert' : ''}" data-go="shop">${ICONS.hammer}<span>Ремонт</span></button>
        <button class="tile${daily.canClaim ? ' alert' : ''}" data-daily>${ICONS.gift}<span>Подарунок</span></button>
      </div>
      <div class="m-foot"><button class="link" data-go="howto">${ICONS.help} Як грати</button><span>${ICONS.star} ${stars}</span></div>
    </div></div>`;
  ctx.root.querySelector('.screen').onclick = e => {
    const pet = e.target.closest('[data-pet]');
    if (pet) {
      const lines = PHRASES[pet.dataset.pet];
      return floatText(pet, lines[Math.floor(Math.random() * lines.length)]);
    }
    if (e.target.closest('[data-daily]')) return openDaily(ctx);
    const b = e.target.closest('[data-go]');
    if (b) ctx.go(b.dataset.go, b.dataset.go === 'game' ? { level: lvl } : undefined);
  };
  if (!p.storySeen) {
    playStory(ctx, introBeats(), res => {
      ctx.update({ storySeen: true, ...(res.dinerName ? { dinerName: res.dinerName } : {}) });
      showMenu(ctx);
    });
  } else if (ctx.pendingInvite) {
    ctx.pendingInvite = null;
    showDialog(ctx.root, { title: 'Вас запросили!', html: `<p>Друг покликав вас у свою їдальню. Дійдіть до ${REF.atLevel} рівня, і ви обидва отримаєте монети: ви ${REF.inviteeBonus}, друг ${REF.perFriend}.</p>`, buttons: [{ label: 'Уперед!', act: 'ok' }] });
  } else if (daily.canClaim) setTimeout(() => openDaily(ctx), 350);
}

export function openDaily(ctx) {
  const today = ctx.today(), st = dailyStatus(ctx.progress, today);
  if (!st.canClaim) {
    return showDialog(ctx.root, { title: 'Подарунок вже забрано', html: `<p>Повертайтесь завтра: серія ${ctx.progress.streak.day} з 7 днів.</p>`, buttons: [{ label: 'Добре', act: 'ok' }] });
  }
  showDialog(ctx.root, { title: `День ${st.nextDay} з 7`, html: `<span class="giftbox">${ICONS.gift}</span><p class="big-n">${ICONS.coin} +${st.reward}</p><p>Заходьте щодня: на 7-й день подарунок найбільший. Якщо пропустити день, серія почнеться заново.</p>`,
    buttons: [{ label: 'Забрати', act: 'claim' }] }, () => {
    const r = claimDaily(ctx.progress, today);
    ctx.setProgress(r.progress);
    ctx.act({ type: 'daily', day: today });
    ctx.go('menu');
  });
}
