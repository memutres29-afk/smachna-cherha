import { themeForLevel, THEMES } from './themes.js?v=608a5f4707';

// ---- Story: the player inherits grandma's run-down diner; coins renovate it; each upgrade adds +5% coins ----
export const STORY_INTRO = {
  title: 'Бабусина їдальня',
  text: 'Бабуся залишила вам стару сімейну їдальню «Смачна черга». Вивіска згасла, дах тече, але стрічка ще крутиться. Годуйте гостей, заробляйте монети й відновлюйте заклад: кожне оновлення додає +5% до заробітку. Коли їдальня засяє, на вас чекає «Золота ложка» — головна нагорода міста.',
};

export const UPGRADES = [
  { id: 'sign', kind: 'decor', name: 'Нова вивіска', price: 60, story: 'Стару вивіску знято, нова світиться на всю вулицю. Перші перехожі зазирають усередину.' },
  { id: 'lamp', kind: 'decor', name: 'Гірлянда', price: 150, story: 'Вечорами в залі затишне світло. Гості залишаються довше й замовляють більше.' },
  { id: 'flowers', kind: 'decor', name: 'Квіти на вікні', price: 300, story: 'Бабусині гераніі знову цвітуть. Сусіди кажуть, що пахне, як колись.' },
  { id: 'awning', kind: 'decor', name: 'Навіс над входом', price: 500, story: 'Тепер навіть у дощ біля дверей стоїть черга. Про вас пишуть у міській газеті.' },
  { id: 'cat', kind: 'decor', name: 'Кіт-охоронець', price: 750, story: 'Рудий кіт оселився біля каси. Каже «няв» кожному, хто платить без решти.' },
  { id: 'chef', kind: 'decor', name: 'Нова форма шефа', price: 1100, story: 'Шеф у білосніжному кітелі. Кажуть, що в місті про вас уже знає критик.' },
  { id: 'trophy', kind: 'decor', name: 'Золота ложка', price: 1600, story: 'Журі міста вручило вам «Золоту ложку». Їдальня бабусі знову найкраща. Але нові ресторани чекають.' },
  { id: 'gold', kind: 'belt', name: 'Золота стрічка', price: 600, color: '#c98a12' },
  { id: 'checker', kind: 'belt', name: 'Шахівниця', price: 760, color: '#6b4a32' },
  { id: 'berry', kind: 'belt', name: 'Ягідна стрічка', price: 960, color: '#a23b72' },
  { id: 'candy', kind: 'belt', name: 'Льодяник', price: 1200, color: '#d8372b' },
  { id: 'ocean', kind: 'belt', name: 'Морська хвиля', price: 1500, color: '#1f7fb0' },
  { id: 'night', kind: 'belt', name: 'Нічна стрічка', price: 1800, color: '#34457a' },
  { id: 'sakura', kind: 'belt', name: 'Сакура', price: 2200, color: '#d87093' },
  { id: 'ice', kind: 'belt', name: 'Крижана', price: 2700, color: '#6fb1d6' },
  { id: 'lava', kind: 'belt', name: 'Лава', price: 3200, color: '#8e2b16' },
  { id: 'rainbow', kind: 'belt', name: 'Веселка', price: 4400, color: '#7e57c2' },
  { id: 'disco', kind: 'belt', name: 'Диско', price: 6000, color: '#6a2c91' },
  { id: 'friends', kind: 'belt', name: 'Стрічка друзів', price: 0, color: '#1f9e89', exclusive: 'Запросіть 3 друзів' },
  // the star shop: only skill buys these
  { id: 'cosmos', kind: 'belt', name: 'Космічна стрічка', price: 0, stars: 150, color: '#3b2a78' },
  { id: 'dragon', kind: 'star', name: 'Дракончик-кухар', price: 0, stars: 250 },
  { id: 'crown', kind: 'star', name: 'Корона шефа', price: 0, stars: 350 },
  { id: 'threads', kind: 'belt', name: 'Стрічка Threads', price: 0, color: '#111111', exclusive: 'Подарунок гостям із Threads' },
  { id: 'champion', kind: 'belt', name: 'Чемпіонська стрічка', price: 0, color: '#e0a100', exclusive: 'Приз тижневого конкурсу' },
  { id: 'weekly', kind: 'belt', name: 'Стрічка тижня', price: 0, color: '#b5332a', exclusive: 'Пройдіть ресторан тижня' },
];
// Every decor item adds +5% coins on top of its own perk.
export const PERKS = {
  sign: 'Прихожі заходять частіше: +5% монет',
  lamp: 'Подарунок щодня на 25% більший',
  flowers: 'Нагороди за зірки шефа на 25% більші',
  awning: 'Скрині на кожному 5-му рівні дають на 50% більше',
  cat: 'Кіт приносить +5 монет за кожну перемогу на 3 зірки',
  chef: 'Шеф працює швидше: на три зірки дається більше часу',
  trophy: 'Ще +10% монет і відкриває ресторан тижня',
};
// Each belt skin gives its bonus only while it is the selected one.
// coins: win multiplier, stars: extra share of par for three stars, slots: extra belt places, slow: tick length multiplier
export const SKIN_PERKS = {
  gold: { text: '+15% монет за перемогу', coins: 0.15 },
  checker: { text: 'На 15% більше часу на три зірки', stars: 0.15 },
  berry: { text: 'Нагороди за зірки шефа вдвічі більші', album: 2 },
  candy: { text: 'Щоденний подарунок у півтора раза більший', daily: 1.5 },
  ocean: { text: '+2 місця на стрічці', slots: 2 },
  night: { text: '+25% монет за перемогу', coins: 0.25 },
  sakura: { text: 'На 30% більше часу на три зірки і +10% монет', stars: 0.3, coins: 0.1 },
  ice: { text: 'Стрічка на 15% повільніша', slow: 1.15 },
  lava: { text: 'Скрині на 50% щедріші і +20% монет', chest: 1.5, coins: 0.2 },
  rainbow: { text: '+3 місця на стрічці і +25% монет', slots: 3, coins: 0.25 },
  disco: { text: '+50% монет за перемогу', coins: 0.5 },
  friends: { text: '+2 місця на стрічці і +15% монет', slots: 2, coins: 0.15 },
  cosmos: { text: '+2 місця на стрічці і +35% монет', slots: 2, coins: 0.35 },
  threads: { text: '+1 місце на стрічці і +10% монет', slots: 1, coins: 0.1 },
  champion: { text: '+2 місця на стрічці і +30% монет', slots: 2, coins: 0.3 },
  weekly: { text: '+1 місце на стрічці і +30% монет', slots: 1, coins: 0.3 },
};

// ---- Levels: a bought item starts at 1 and can be raised to 3. Levels live in `owned` as "lamp:2", "lamp:3". ----
export const MAX_LV = 3;
export const levelOf = (owned, id) => (!(owned || []).includes(id) ? 0 : owned.includes(`${id}:3`) ? 3 : owned.includes(`${id}:2`) ? 2 : 1);

const BELT_GROW = [1, 1.3, 1.6];
const round2 = v => Math.round(v * 100) / 100;
// The belt's bonus at the level the player has raised it to.
export function skinPerk(id, owned = [], lv = levelOf(owned, id) || 1) {
  const base = SKIN_PERKS[id];
  if (!base) return {};
  const f = BELT_GROW[lv - 1], out = { ...base };
  if (base.coins) out.coins = round2(base.coins * f);
  if (base.stars) out.stars = round2(base.stars * f);
  if (base.slots) out.slots = base.slots + lv - 1;
  if (base.slow) out.slow = round2(base.slow + 0.05 * (lv - 1));
  for (const k of ['album', 'daily', 'chest']) if (base[k]) out[k] = round2(1 + (base[k] - 1) * f);
  return out;
}

// What each renovation gives at levels 1, 2, 3.
const DECOR_POWER = {
  sign: [0, 0.03, 0.06], lamp: [1.25, 1.4, 1.6], flowers: [1.25, 1.4, 1.6], awning: [1.5, 1.75, 2],
  cat: [5, 8, 12], chef: [0.2, 0.28, 0.36], trophy: [1.1, 1.15, 1.2],
};
export const decorPower = (owned, id, otherwise = 0) => { const lv = levelOf(owned, id); return lv ? DECOR_POWER[id][lv - 1] : otherwise; };

const pct = v => Math.round(v * 100);
const places = n => `${n} ${n === 1 ? 'місце' : n < 5 ? 'місця' : 'місць'}`;
export function perkText(id, lv = 1) {
  const v = DECOR_POWER[id] && DECOR_POWER[id][lv - 1];
  if (id === 'sign') return `Прихожі заходять частіше: +${5 + pct(v)}% монет`;
  if (id === 'lamp') return `Подарунок щодня на ${pct(v - 1)}% більший`;
  if (id === 'flowers') return `Нагороди за зірки шефа на ${pct(v - 1)}% більші`;
  if (id === 'awning') return `Скрині на кожному 5-му рівні дають на ${pct(v - 1)}% більше`;
  if (id === 'cat') return `Кіт приносить +${v} монет за кожну перемогу на 3 зірки`;
  if (id === 'chef') return `Шеф працює швидше: на ${pct(v)}% більше часу на три зірки`;
  if (id === 'trophy') return `Ще +${pct(v - 1)}% монет і відкриває ресторан тижня`;
  const s = skinPerk(id, [], lv), parts = [];
  if (s.slots) parts.push(`+${places(s.slots)} на стрічці`);
  if (s.slow) parts.push(`стрічка на ${pct(s.slow - 1)}% повільніша`);
  if (s.stars) parts.push(`на ${pct(s.stars)}% більше часу на три зірки`);
  if (s.chest) parts.push(`скрині на ${pct(s.chest - 1)}% щедріші`);
  const times = v => (v === 2 ? 'вдвічі' : v === 3 ? 'втричі' : `у ${String(v).replace('.', ',')} раза`);
  if (s.album) parts.push(`нагороди за зірки шефа ${times(s.album)} більші`);
  if (s.daily) parts.push(`щоденний подарунок ${times(s.daily)} більший`);
  if (s.coins) parts.push(`+${pct(s.coins)}% монет за перемогу`);
  const text = parts.join(' і ');
  return text ? text[0].toUpperCase() + text.slice(1) : '';
}

// Level 2 costs one and a half times the item, level 3 two and a half; gift belts are priced as mid-range.
export function upgradePrice(id, toLevel) {
  const u = upgradeById(id);
  return u ? Math.round(((u.price || 600) * (toLevel === 2 ? 1.5 : 2.5)) / 10) * 10 : 0;
}
export function upgradePerk(p, id) {
  const lv = levelOf(p.owned, id);
  if (!lv || !upgradeById(id) || upgradeById(id).kind === 'star') return { ok: false, reason: 'unknown', progress: p };
  if (lv >= MAX_LV) return { ok: false, reason: 'max', progress: p };
  const price = upgradePrice(id, lv + 1);
  if (p.coins < price) return { ok: false, reason: 'coins', progress: p };
  return { ok: true, level: lv + 1, progress: { ...p, coins: p.coins - price, owned: [...p.owned, `${id}:${lv + 1}`] } };
}

// The level as played with a given belt: a longer or slower conveyor. Returns the same object when nothing changes.
export function applySkin(level, skin, owned = []) {
  const { slots = 0, slow = 1 } = skinPerk(skin, owned);
  if (!slots && slow === 1) return level;
  const tickMs = Math.round(level.tickMs * slow);
  return {
    ...level, tickMs, slotCount: level.slotCount + slots,
    timeLimitMs: level.timeLimitMs ? Math.ceil((level.timeLimitMs / level.tickMs) * tickMs) : level.timeLimitMs,
  };
}

export const hasPerk = (owned, id) => (owned || []).includes(id);
export const DINER_NAMES = ['Смачна черга', 'Бабусин куточок', 'Золота ложка'];
export const SKINS = UPGRADES.filter(u => u.kind === 'belt');
export const DECOR = UPGRADES.filter(u => u.kind === 'decor');
export const upgradeById = id => UPGRADES.find(u => u.id === id) || null;
export const decorOwned = owned => (owned || []).filter(id => DECOR.some(d => d.id === id));

// How the diner looks: 0 run-down, then a step up every two repairs, 4 when everything is restored.
export const kitchenStage = owned => { const n = decorOwned(owned).length; return n >= DECOR.length ? 4 : Math.ceil(n / 2); };

export const KITCHEN_NAMES = ['занедбаний', 'прибраний', 'затишний', 'гарний', 'розкішний'];

// ---- Coins ----
// Coins are deliberately scarce; replaying a cleared level pays 30% so it cannot be farmed. Each friend adds +5% (max 5).
export const FRIEND_PCT = 0.05, FRIEND_CAP = 5, REPLAY_PART = 0.3;
export const friendBonusPct = friends => Math.round(Math.min(FRIEND_CAP, friends || 0) * FRIEND_PCT * 100);
export function winCoins(level, stars, owned = [], { friends = 0, replay = false, skin = 'default', special = false, mastery = 0 } = {}) {
  // every level is worth more than the last; two stars add a quarter, three add a half
  const base = Math.round((15 + 3 * Math.min(level, 200)) * (1 + 0.25 * (stars - 1)));
  const mult = (1 + 0.05 * decorOwned(owned).length + decorPower(owned, 'sign') + friendBonusPct(friends) / 100 + mastery / 100 + (hasPerk(owned, 'dragon') ? 0.1 : 0) + (skinPerk(skin, owned).coins || 0)) * decorPower(owned, 'trophy', 1);
  const full = (Math.round(base * mult) + (stars === 3 ? decorPower(owned, 'cat') : 0)) * (special ? 2 : 1);
  return replay ? Math.max(1, Math.round(full * REPLAY_PART)) : full;
}
export function chestCoins(level, owned = [], skin = 'default') {
  const base = level % 5 === 0 ? Math.min(900, 40 + 6 * level) : 0;
  return Math.round(base * decorPower(owned, 'awning', 1) * (skinPerk(skin, owned).chest || 1));
}

// ---- Daily reward: 7-day streak ----
export const DAILY_REWARDS = [30, 45, 60, 75, 90, 120, 240];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const dayNumber = s => Math.floor(Date.parse(s + 'T00:00:00Z') / 86400000);
export function dailyStatus(p, today) {
  if (!DATE.test(today) || Number.isNaN(dayNumber(today))) return { canClaim: false, nextDay: p.streak.day + 1, reward: 0 };
  if (p.streak.last === today) return { canClaim: false, nextDay: p.streak.day, reward: 0 };
  const continues = p.streak.last && dayNumber(today) - dayNumber(p.streak.last) === 1 && p.streak.day < DAILY_REWARDS.length;
  const day = continues ? p.streak.day + 1 : 1;
  return { canClaim: true, nextDay: day, reward: Math.round(DAILY_REWARDS[day - 1] * decorPower(p.owned, 'lamp', 1) * (skinPerk(p.skin, p.owned).daily || 1)) };
}
export function claimDaily(p, today) {
  const s = dailyStatus(p, today);
  if (!s.canClaim) return { reward: 0, progress: p };
  return { reward: s.reward, progress: { ...p, coins: p.coins + s.reward, streak: { last: today, day: s.nextDay } } };
}

// ---- Grandma's recipe book: serving a restaurant's dishes earns up to three chef stars for it ----
// Each star is claimed by hand, pays coins once and adds +1% to every win for good.
export const CHEF_STARS = [{ at: 150, coins: 120 }, { at: 600, coins: 300 }, { at: 1500, coins: 600 }];
export const recordServed = (p, themeId, counts) => {
  const served = { ...p.served };
  for (const [idx, n] of Object.entries(counts || {})) if (n > 0) served[`${themeId}:${idx}`] = (served[`${themeId}:${idx}`] || 0) + n;
  return { ...p, served };
};
export const servedIn = (p, themeId) => Object.entries(p.served || {}).reduce((sum, [k, n]) => (k.startsWith(`${themeId}:`) ? sum + n : sum), 0);
export const chefStars = p => Object.values(p.mastery || {}).reduce((a, b) => a + b, 0);
export const starReady = (p, themeId) => {
  const have = (p.mastery || {})[themeId] || 0;
  return have < CHEF_STARS.length && servedIn(p, themeId) >= CHEF_STARS[have].at;
};
export function claimStar(p, themeId) {
  if (!THEMES.some(t => t.id === themeId) || !starReady(p, themeId)) return { ok: false, reward: 0, progress: p };
  const have = (p.mastery || {})[themeId] || 0;
  const reward = Math.round(CHEF_STARS[have].coins * decorPower(p.owned, 'flowers', 1) * (skinPerk(p.skin, p.owned).album || 1));
  return { ok: true, reward, stars: have + 1, progress: { ...p, coins: p.coins + reward, mastery: { ...p.mastery, [themeId]: have + 1 } } };
}

// ---- Shop ----
// special links: opening the game with ?startapp=<key> gives this once per account
export const PROMOS = { threads: { skin: 'threads', coins: 100 } };
export const STAR_SHOP = UPGRADES.filter(u => u.stars);
export const STAR_PERKS = { dragon: 'Дракончик гріє страви: +10% монет за кожну перемогу', crown: 'На 15% більше часу на три зірки' };
// Stars are never taken off the record: buying only uses up part of what has been earned.
export const starsLeft = p => Object.values(p.stars || {}).reduce((a, b) => a + b, 0) - STAR_SHOP.reduce((a, u) => a + (p.owned.includes(u.id) ? u.stars : 0), 0);

export function buySkin(p, id) {
  const u = upgradeById(id);
  if (!u) return { ok: false, reason: 'unknown', progress: p };
  if (p.owned.includes(id)) return { ok: false, reason: 'owned', progress: p };
  if (u.exclusive) return { ok: false, reason: 'exclusive', progress: p };
  if (u.stars) return starsLeft(p) >= u.stars ? { ok: true, progress: { ...p, owned: [...p.owned, id] } } : { ok: false, reason: 'stars', progress: p };
  if (p.coins < u.price) return { ok: false, reason: 'coins', progress: p };
  return { ok: true, progress: { ...p, coins: p.coins - u.price, owned: [...p.owned, id] } };
}
export function equipSkin(p, id) {
  const u = upgradeById(id);
  if (id === 'default') return { ...p, skin: 'default' };
  if (!u || u.kind !== 'belt' || !p.owned.includes(id)) return p;
  return { ...p, skin: id };
}

// Ukrainian plural for "рівень": 1 рівень, 2-4 рівні, 5+ рівнів (11-14 are "рівнів").
export function levelsWord(n) {
  const d = n % 10, h = n % 100;
  if (d === 1 && h !== 11) return 'рівень';
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? 'рівні' : 'рівнів';
}

// ---- Teasers: first level where a theme appears ----
const firstCache = {};
export function firstLevelOfTheme(id) {
  if (id in firstCache) return firstCache[id];
  for (let n = 1; n <= 3000; n++) if (themeForLevel(n).id === id) return (firstCache[id] = n);
  return (firstCache[id] = null);
}
export function nextThemeTeaser(level) {
  const cur = themeForLevel(level).id;
  for (let n = level + 1; n <= level + 40; n++) { const t = themeForLevel(n); if (t.id !== cur) return { theme: t, level: n, left: n - level }; }
  return null;
}
export { THEMES };

// ---- Interactive story ----
// beats: say | letter | tap | install  (played by screens/story.js)
const MYRON = 'myron';
export function introBeats() {
  return [
    { t: 'say', who: MYRON, art: 'keys', text: 'Добрий день! Я пан Мирон, сусід вашої бабусі. Вона просила передати вам ключі.' },
    { t: 'say', who: MYRON, art: 'dusty', text: 'Їдальня «Смачна черга» тепер ваша. Правда, вона трохи запилена…' },
    { t: 'letter', text: 'Рідний мій! Стрічка ще крутиться, а гості завжди голодні. Годуй їх, заробляй монети й ремонтуй нашу їдальню. Коли вона засяє, місто вручить тобі «Золоту ложку». Бабуся Галя' },
    { t: 'tap', who: MYRON, text: 'Спершу протріть вивіску, бо під пилом і назви не видно. Водіть по ній пальцем!', prop: 'sign' },
    { t: 'say', who: MYRON, text: 'Бачите, вивіска ледь тримається. Монети підуть на ремонт, а нова коштує лише 40. Успіхів!' },
  ];
}
const INSTALL_LINES = {
  sign: 'Майстри привезли нову вивіску. Піднімаємо її?',
  lamp: 'Електрик приніс гірлянду для затишних вечорів.',
  flowers: 'Сусідка Ліда принесла бабусині гераніі. Ставимо на вікно?',
  awning: 'Привезли яскравий навіс. Закріпимо його над входом?',
  cat: 'Біля дверей нявкає рудий кіт. Здається, він хоче тут жити.',
  chef: 'Кравчиня пошила для шефа новий кітель. Одягаємо?',
  trophy: 'Журі міста вже на порозі з «Золотою ложкою»!',
};
export function upgradeBeats(id, ownedDecorAfter, hasSign = false) {
  const u = upgradeById(id);
  const beats = [
    { t: 'say', who: MYRON, art: 'delivery', text: INSTALL_LINES[id] || `Привезли: ${u.name}.` },
    { t: 'install', id },
    { t: 'say', who: MYRON, text: u.story },
    { t: 'say', who: MYRON, art: 'perk', perk: PERKS[id], text: 'Новий бонус: ' + PERKS[id] + '.' },
  ];
  if (hasSign && id !== 'sign' && (ownedDecorAfter === 3 || ownedDecorAfter === 5 || id === 'trophy')) beats.push({ t: 'say', who: MYRON, text: 'А ще майстри оновили вашу вивіску. Тепер вона ще гарніша!' });
  if (ownedDecorAfter === 3) beats.push({ t: 'letter', text: 'Рідний мій! Сусіди розповідають, що їдальня знову пахне пирогами. Я пишаюся тобою. Ще трохи, і дах перестане текти. Бабуся Галя' });
  if (ownedDecorAfter === DECOR.length) beats.push({ t: 'letter', text: 'Золота ложка! Я знала, що ти зможеш. Але місто велике, а ресторанів у ньому багато. Готуй нові рецепти! Бабуся Галя' });
  return beats;
}
export function friendBeats(count) {
  return [
    { t: 'say', who: MYRON, art: 'friends', text: count === 1 ? 'Ваш друг уже куштує страви в їдальні! Така реклама коштує дорожче за вивіску.' : `Уже ${count} друзів у вашій їдальні. Черга біля дверей росте!` },
  ];
}
