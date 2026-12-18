import { generateLevel } from './core/generator.js?v=608a5f4707';
import { tipValue } from './core/tips.js?v=608a5f4707';
import { isAssisted, recordLoss, clearLosses } from './core/assist.js?v=608a5f4707';
import { themeForLevel } from './core/themes.js?v=608a5f4707';
import { clampLevel, MAX_LEVEL } from './core/level.js?v=608a5f4707';
import { starsFor, recordWin } from './core/stars.js?v=608a5f4707';
import { createStorage, DEFAULT_PROGRESS } from './platform/storage.js?v=608a5f4707';
import { getTelegram, pickBackend } from './platform/telegram.js?v=608a5f4707';
import { createGame } from './screens/game.js?v=608a5f4707';
import { lessonFor } from './core/tutorial.js?v=608a5f4707';
import { PRICES } from './core/boosters.js?v=608a5f4707';
import { weeklyLevel, weeklyDone, recordWeekly, ROUNDS } from './core/weekly.js?v=608a5f4707';
import { THEMES } from './core/themes.js?v=608a5f4707';
import { showBoot } from './screens/boot.js?v=608a5f4707';
import { showMenu } from './screens/menu.js?v=608a5f4707';
import { showLevelMap } from './screens/level-map.js?v=608a5f4707';
import { showHowTo } from './screens/how-to-play.js?v=608a5f4707';
import { showSettings } from './screens/settings.js?v=608a5f4707';
import { showWin } from './screens/win.js?v=608a5f4707';
import { showLose } from './screens/lose.js?v=608a5f4707';
import { createJuice } from './ui/juice.js?v=608a5f4707';
import { showAlbum } from './screens/album.js?v=608a5f4707';
import { showShop } from './screens/shop.js?v=608a5f4707';
import { showInvite } from './screens/invite.js?v=608a5f4707';
import { createOnline } from './platform/online.js?v=608a5f4707';
import { showDialog } from './screens/dialog.js?v=608a5f4707';
import { showTop } from './screens/top.js?v=608a5f4707';
import { REF } from './core/referral.js?v=608a5f4707';
import { ICONS } from './ui/icons.js?v=608a5f4707';
import { newUid } from './core/referral.js?v=608a5f4707';
import { winCoins, chestCoins, recordServed, chefStars, nextThemeTeaser, upgradeById, applySkin, REPLAY_PART } from './core/meta.js?v=608a5f4707';
import { createAudio, haptic } from './ui/audio.js?v=608a5f4707';
import { createMusic } from './ui/music.js?v=608a5f4707';
import { createEffects } from './ui/effects.js?v=608a5f4707';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const noanim = params.get('noanim') === '1';
const speed = Number(params.get('speed')) > 0 ? Number(params.get('speed')) : 1;
if (noanim) document.body.classList.add('noanim');

const storage = createStorage(pickBackend());
let online = null;
const audio = createAudio(() => ctx.progress.sound);
const music = createMusic(() => audio.context, () => ctx.progress.music);
let fx = null;
const hap = kind => haptic(kind, ctx.progress.haptics);
function effects() {
  const off = noanim || ctx.progress.reducedMotion;
  if (!fx) {
    const c = document.createElement('canvas');
    c.className = 'fx';
    document.body.appendChild(c);
    fx = createEffects(c, { noanim: off, onIdle: dropEffects });
  }
  return fx;
}
function dropEffects() { if (fx) { fx.destroy(); fx = null; } }
document.addEventListener('pointerdown', () => { audio.init(); music.sync(); }, { passive: true });
document.addEventListener('click', () => music.sync());
document.addEventListener('click', e => { if (e.target.closest('.btn, .icon-btn, .lv')) audio.click(); });
let game = null;

const ctx = {
  root, tg: getTelegram(), progress: DEFAULT_PROGRESS(),
  go: (name, p) => showScreen(name, p),
  today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  setProgress(p) { ctx.progress = p; storage.saveSoon(p); },
  // tells the server what the player did (no-op outside Telegram)
  act(action) { if (online) online.push(action); },
  update(patch) {
    ctx.progress = { ...ctx.progress, ...patch };
    storage.saveSoon(ctx.progress);
    document.body.classList.toggle('noanim', noanim || ctx.progress.reducedMotion);
    music.sync();
  },
  // a new player id, so an invite link works again after a reset
  reset() { ctx.progress = { ...DEFAULT_PROGRESS(), uid: newUid() }; storage.saveSoon(ctx.progress); },
};

let juiceInst = null;
const juice = () => juiceInst || (juiceInst = createJuice(document.body));
function leaveGame() { if (juiceInst) { juiceInst.destroy(); juiceInst = null; } dropEffects(); if (game) { game.destroy(); game = null; } }

function showScreen(name, p = {}) {
  leaveGame();
  if (name !== 'boot' && name !== 'weekly') music.play(themeForLevel(clampLevel((name === 'game' && p.level) || ctx.progress.currentLevel)).id);
  window.scrollTo(0, 0);
  if (name === 'boot') showBoot(ctx);
  else if (name === 'menu') showMenu(ctx);
  else if (name === 'levels') showLevelMap(ctx);
  else if (name === 'howto') showHowTo(ctx);
  else if (name === 'album') showAlbum(ctx);
  else if (name === 'top') showTop(ctx);
  else if (name === 'shop') showShop(ctx);
  else if (name === 'invite') showInvite(ctx);
  else if (name === 'settings') showSettings(ctx);
  else if (name === 'game') startGame(p.level || ctx.progress.currentLevel);
  else if (name === 'weekly') startGame(0, { weekly: true });
}

let gen = 0;
function startGame(n, { weekly = false } = {}) {
  leaveGame();
  const mine = ++gen;
  const round = weekly ? Math.min(ROUNDS - 1, weeklyDone(ctx.progress, ctx.today())) : 0;
  const level = applySkin(weekly ? weeklyLevel(ctx.today(), round) : generateLevel(clampLevel(n), { ease: isAssisted(ctx.progress, clampLevel(n)) }), ctx.progress.skin, ctx.progress.owned);
  const theme = THEMES.find(t => t.id === level.themeId);
  music.play(level.themeId);
  const started = Date.now();
  let lost = false;
  ctx.act({ type: 'start', level: level.number });
  // what the server needs to pay a win by its own count
  const won = (stars, stats) => ctx.act({ type: 'win', level: level.number, stars, ms: Date.now() - started, served: stats.servedByItem, tips: stats.tips, theme: level.themeId, weekly });
  window.__level = level; // for QA tools
  game = createGame(root, level, theme, {
    noanim: noanim || ctx.progress.reducedMotion, speed,
    beltColor: (upgradeById(ctx.progress.skin) || {}).color,
    owned: ctx.progress.owned,
    skin: ctx.progress.skin,
    lesson: weekly ? [] : lessonFor(level.number, ctx.progress),
    wallet: { coins: () => ctx.progress.coins, spend: (n, kind) => { ctx.update({ coins: ctx.progress.coins - n }); ctx.act({ type: 'booster', kind }); } },
    onLessonDone: () => ctx.update({ tutorialDone: true, helpersTried: true }),
    // won before the lesson was over: the first moves are learnt, the helpers are offered again next time
    onTutorialWon: () => ctx.update({ tutorialDone: true }),
    onEnd(state, stats) {
      if (mine !== gen) return;
      const host = game.scene.overlayRoot;
      if (state.status === 'won' && weekly) {
        const stars = starsFor({ ticks: state.tick, par: level.solution.length, owned: ctx.progress.owned, skin: ctx.progress.skin });
        const coins = winCoins(level.number, stars, ctx.progress.owned, { friends: ctx.progress.friends.length, skin: ctx.progress.skin, mastery: chefStars(ctx.progress) });
        const tips = stats.tips * tipValue(level.number);
        const week = recordWeekly({ ...ctx.progress, coins: ctx.progress.coins + coins + tips }, ctx.today());
        ctx.progress = recordServed(week.progress, level.themeId, stats.servedByItem);
        storage.save(ctx.progress);
        won(stars, stats);
        const last = week.done >= ROUNDS;
        showWin(host, { level: level.number, stars, coins, chest: week.reward, title: `Раунд ${week.done} з ${ROUNDS} пройдено!`, tips,
          weekly: { last, note: week.reward ? `Нагорода тижня вже в сумі${week.newBelt ? ', а ще ваша «Стрічка тижня»' : ''}!` : `До нагороди ще ${ROUNDS - week.done}` } });
      } else if (state.status === 'won') {
        const stars = starsFor({ ticks: state.tick, par: level.solution ? level.solution.length : 0, owned: ctx.progress.owned, skin: ctx.progress.skin });
        const firstClear = !ctx.progress.stars[level.number];
        let p = clearLosses(recordWin(ctx.progress, level.number, stars), level.number);
        const coins = winCoins(level.number, stars, p.owned, { friends: p.friends.length, replay: !firstClear, skin: p.skin, mastery: chefStars(p), special: level.special !== 'none' });
        const chest = firstClear ? chestCoins(level.number, p.owned, p.skin) : 0;
        const tips = Math.round(stats.tips * tipValue(level.number) * (firstClear ? 1 : REPLAY_PART));
        p = { ...p, coins: p.coins + coins + chest + tips };
        ctx.progress = recordServed(p, level.themeId, stats.servedByItem);
        storage.save(ctx.progress);
        won(stars, stats);
        showWin(host, { level: level.number, stars, replay: !firstClear, coins, chest, tips, teaser: nextThemeTeaser(level.number) });
      } else {
        ctx.act({ type: 'lose', level: level.number, reason: state.lostReason });
        // one loss per attempt, even if it is revived and lost again
        if (!weekly && !lost) { ctx.progress = recordLoss(ctx.progress, level.number); storage.save(ctx.progress); }
        lost = true;
        showLose(host, { reason: state.lostReason, revive: state.lostReason === 'deadlock' ? { price: PRICES.clear, coins: ctx.progress.coins } : null, mapLabel: weekly ? 'Меню' : 'Рівні',
          note: !weekly && isAssisted(ctx.progress, level.number) ? 'Наступна спроба буде легшою: стрічка повільніша на 20%, а місць на ній більше.' : '' });
      }
    },
    onEvent(name, data) {
      if (mine !== gen) return;
      if (name === 'place') { audio.place(); hap('light'); }
      else if (name === 'refused') { audio.error(); hap('error'); }
      else if (name === 'serve') {
        audio.serve(data.count); hap('medium');
        if (!noanim && !ctx.progress.reducedMotion) for (const k of data.pulses) {
          const r = game.scene.customerEl(k).getBoundingClientRect();
          effects().burst(r.left + r.width / 2, r.top + r.height / 3);
          const c = data.state.customers[k], finished = !c.orders[c.orderIndex] || c.id !== data.prev.customers[k].id;
          juice().serve(r, finished);
          const pl = game.scene.root.querySelectorAll('.plate')[k];
          if (pl) { pl.classList.remove('flash'); void pl.getBoundingClientRect(); pl.classList.add('flash'); }
        }
        const pr = game.scene.root.querySelector('.progress');
        if (pr) { pr.classList.remove('bump'); void pr.offsetWidth; pr.classList.add('bump'); }
        if (data.pulses.some(k => !data.state.customers[k].orders[data.state.customers[k].orderIndex])) audio.orderDone();
      }
      else if (name === 'won') { audio.win(); hap('success'); if (!noanim && !ctx.progress.reducedMotion) effects().confetti(); }
      else if (name === 'lost') { audio.lose(); hap('error'); }
    },
    onAction(a) {
      if (mine !== gen) return;
      if (a === 'next') {
        if (!weekly) startGame(Math.min(MAX_LEVEL, level.number + 1));
        else if (weeklyDone(ctx.progress, ctx.today()) >= ROUNDS) showScreen('menu');
        else startGame(0, { weekly: true });
      } else if (a === 'again') startGame(level.number, { weekly });
      else if (a === 'map') showScreen(weekly ? 'menu' : 'levels');
      else if (a === 'menu' || a === 'shop') showScreen(a);
    },
  });
  window.__game = game;
}

// Screens that show coins or purchases are redrawn when the server's figures arrive.
const REDRAW = ['menu', 'shop', 'album'];
const reward = (title, coins, text) => setTimeout(() => showDialog(ctx.root, { title, html: `<p class="big-n">${ICONS.coin} +${coins}</p><p>${text}</p>`, buttons: [{ label: 'Дякую!', act: 'ok' }] }), 400);
function onServerState(state, data) {
  const changed = Object.entries(state).some(([k, v]) => JSON.stringify(ctx.progress[k]) !== JSON.stringify(v));
  if (data.welcomed) ctx.pendingInvite = true;
  const joined = (state.friends || []).length - ctx.progress.friends.length;
  if (data.promo) reward('Подарунок із Threads!', data.promo.coins, `Стрічка з логотипом Threads уже на конвеєрі.`);
  if (data.reward) reward('Бонус за запрошення!', data.reward, `Ви дійшли до ${REF.atLevel} рівня. Ваш друг теж отримав нагороду.`);
  else if (joined > 0) reward('Друг приєднався!', joined * REF.perFriend, `Ваш друг дійшов до ${REF.atLevel} рівня. Монети за нього вже на рахунку.`);
  if (data.prize) setTimeout(() => showDialog(ctx.root, { title: 'Ви переможець тижня! 🏆', html: '<p>1000 монет і Чемпіонська стрічка вже ваші. Стрічку можна обрати в «Ремонті».</p>', buttons: [{ label: 'Ура!', act: 'ok' }] }), 400);
  if (!changed && !data.welcomed) return;
  ctx.progress = { ...ctx.progress, ...state };
  storage.saveSoon(ctx.progress);
  const on = REDRAW.find(name => ctx.root.querySelector(`.screen.${name === 'menu' ? 'menu2' : name}`));
  if (on && !ctx.root.querySelector('.overlay')) showScreen(on);
}
function connect() {
  const tg = ctx.tg, user = tg && tg.initData && tg.initDataUnsafe && tg.initDataUnsafe.user;
  if (!user) return;
  online = ctx.online = createOnline({ initData: tg.initData, userId: user.id, getProgress: () => ctx.progress, onState: onServerState });
  online.flush();
  const seen = new Set();
  const report = msg => { const text = String(msg).slice(0, 120); if (!seen.has(text) && seen.size < 5) { seen.add(text); online.push({ type: 'error', msg: text }); } };
  addEventListener('error', e => report(`${e.message} @${(e.filename || '').split('/').pop()}:${e.lineno}`));
  addEventListener('unhandledrejection', e => report(e.reason && e.reason.message || e.reason));
}

async function init() {
  showScreen('boot');
  const [p] = await Promise.all([storage.load(), new Promise(r => setTimeout(r, 450))]);
  ctx.progress = p;
  if (!ctx.progress.uid) ctx.progress = { ...ctx.progress, uid: newUid() };
  connect();
  storage.saveSoon(ctx.progress);
  document.body.classList.toggle('noanim', noanim || p.reducedMotion);
  const q = Number(params.get('level'));
  if (Number.isInteger(q) && q >= 1 && q <= MAX_LEVEL) showScreen('game', { level: q });
  else showScreen(['album', 'shop', 'levels', 'invite', 'howto', 'settings', 'top'].includes(params.get('screen')) ? params.get('screen') : 'menu');
}

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') storage.flush(); });
addEventListener('pagehide', () => { storage.flush(); if (online) online.flush(); });
init();

// Offline copy for the browser and home-screen app. Telegram's web views stay without a worker: an earlier one
// broke loading there on iOS. Local development (http) has none either, unless asked with ?sw=1.
if ('serviceWorker' in navigator) {
  const inTelegram = Boolean(ctx.tg && ctx.tg.initData);
  if (!inTelegram && (location.protocol === 'https:' || params.get('sw') === '1')) navigator.serviceWorker.register('sw.js').catch(() => {});
  else navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
}
