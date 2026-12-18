import { createInitialState, place, advance, rush, setPaused, getNeeds } from '../core/sim.js?v=608a5f4707';
import { clearBelt, shuffleStacks, mulberryShuffle, PRICES } from '../core/boosters.js?v=608a5f4707';
import { findHint } from '../core/hint.js?v=608a5f4707';
import { createCoach } from '../ui/coach.js?v=608a5f4707';
import { starLimits } from '../core/stars.js?v=608a5f4707';
import { isFast, tipValue } from '../core/tips.js?v=608a5f4707';
import { floatText } from '../ui/price.js?v=608a5f4707';
import { kitchenStage } from '../core/meta.js?v=608a5f4707';
import { buildScene } from '../ui/render.js?v=608a5f4707';
import { levelOf } from '../core/meta.js?v=608a5f4707';
import { ICONS } from '../ui/icons.js?v=608a5f4707';
import { createLoop, flyDish, flyToBelt, flyAcross } from '../ui/animation.js?v=608a5f4707';
import { bindInput } from '../ui/input.js?v=608a5f4707';

// options: { wallet: { coins(), spend(n, kind) }, noanim, speed, lesson (coach steps), onLessonDone(), onTutorialWon(), onEnd(state, stats), onEvent(name, data) }
const FLY_MS = 200;
const RUSH_START_MS = 350, RUSH_STEP_MS = 90; // handing out the leftovers once the stacks are empty

export function createGame(root, level, theme, options = {}) {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const noanim = Boolean(options.noanim) || reduced;
  const speed = options.speed || 1;
  const scene = buildScene(root, level, theme, { noanim, stage: kitchenStage(options.owned || []), beltColor: options.beltColor, skin: options.skin, beltLevel: levelOf(options.owned || [], options.skin), gold: (options.owned || []).includes('chef'), crown: (options.owned || []).includes('crown') });
  let coach = null;
  const emit = (name, data) => { coach?.event(name); if (options.onEvent) options.onEvent(name, data); };
  const stats = { undos: 0, hints: 0, servedByItem: {}, tips: 0 };
  const arrived = new Map(), tipped = new Set(); // guest id -> tick they sat down

  const limits = level.solution ? starLimits(level.solution.length, options.owned, options.skin) : null;
  let state = createInitialState(level);
  let history = [];
  let fresh = new Map();
  let ended = false;
  let rushTimer = 0;

  const loop = createLoop({
    getTickMs: () => level.tickMs / speed,
    isRunning: () => state.status === 'playing' && !rushTimer && !mustHelp(),
    onTick() {
      const prev = state;
      state = advance(state);
      fresh = new Map();
      changed(prev);
    },
    onFrame(frac) { scene.drawDishes(state, noanim ? 0 : frac, fresh); },
  });

  function servedBy(prev, next) {
    const out = [];
    next.customers.forEach((c, k) => {
      const p = prev.customers[k];
      if (c.orderIndex !== p.orderIndex || c.remaining !== p.remaining || c.second?.remaining !== p.second?.remaining) out.push(k);
    });
    return out;
  }

  // The dish a customer just took: it came along the belt (advance) or straight from a stack (place).
  function servedDish(prev, next, slot) {
    if (next.tick !== prev.tick) return prev.belt[(slot - 1 + prev.belt.length) % prev.belt.length] ?? null;
    for (let c = 0; c < prev.stacks.length; c++) {
      if (prev.stacks[c].length !== next.stacks[c].length) return prev.stacks[c][prev.stacks[c].length - 1];
    }
    return null;
  }

  // In the helper lesson the helper has to be tried: the belt waits and only ⚡ answers.
  // clearing is only worth watching with a few dishes on the belt
  const mustHelp = () => Boolean(coach?.free) && state.status === 'playing' && usable(coach.free) && (coach.free !== 'clear' || state.belt.filter(x => x !== null).length >= 3);
  function lessonSync() {
    if (!coach) return scene.root.classList.remove('must-help');
    const ready = mustHelp();
    scene.root.classList.toggle('must-help', ready);
    if (coach.free) coach.need(ready ? '' : coach.free === 'clear' ? 'Покладіть кілька страв на стрічку, а тоді очистимо її.' : 'Покладіть страву на стрічку, а тоді спробуємо «Скасувати хід».');
  }

  // Makes the work of a helper visible: what moved, from where to where, and one line saying what changed.
  const slotRect = slot => {
    const p = scene.slotPx(slot), w = scene.wrap.getBoundingClientRect();
    return { left: w.left + p.x - p.size / 2, top: w.top + p.y - p.size / 2, width: p.size, height: p.size };
  };
  const flash = el => { el?.classList.remove('boosted'); void el?.offsetWidth; el?.classList.add('boosted'); setTimeout(() => el?.classList.remove('boosted'), 1500); };
  const tray = col => scene.root.querySelectorAll('.tray')[col];
  function showHelper(kind, prev) {
    if (kind === 'clear') {
      const loose = prev.belt.map((dish, slot) => ({ dish, slot })).filter(x => x.dish !== null);
      const cols = state.stacks.map((s, i) => i).filter(i => state.stacks[i].length > prev.stacks[i].length);
      if (!noanim) loose.forEach((x, k) => flyAcross(scene.foodIcon(x.dish), slotRect(x.slot), scene.trayTopRect(cols[k % cols.length]), { delay: k * 60 }));
      cols.forEach(c => flash(tray(c)));
      flash(scene.root.querySelector('.beltcap'));
      toast(`Стрічку очищено, страв повернулось у стопки: ${loose.length}`);
    } else if (kind === 'shuffle') {
      const trays = [...scene.root.querySelectorAll('.tray')], mid = trays[2].getBoundingClientRect();
      if (!noanim) trays.forEach((t, i) => t.querySelectorAll('.sd').forEach((d, j) => {
        const dx = mid.left - t.getBoundingClientRect().left;
        d.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.9}px, ${(j % 3 - 1) * 14}px) rotate(${(i - 2) * 25}deg)`, offset: 0.45 }, { transform: 'none' }],
          { duration: 700, delay: j * 30, easing: 'cubic-bezier(.45,.05,.3,1)' });
      }));
      const wanted = new Set(state.customers.flatMap(c => getNeeds(c).map(n => n.item)));
      trays.forEach((t, i) => { if (wanted.has(state.stacks[i].at(-1))) flash(t); });
      toast('Перемішано: потрібні страви тепер зверху');
    } else {
      const col = state.stacks.findIndex((s, i) => s.length > prev.stacks[i].length);
      if (col < 0) return toast('Хід скасовано');
      const dish = state.stacks[col].at(-1), slot = prev.belt.indexOf(dish);
      if (!noanim) flyAcross(scene.foodIcon(dish), slotRect(slot < 0 ? level.entranceSlot : slot), scene.trayTopRect(col));
      flash(tray(col));
      toast('Хід скасовано: страва повернулась у стопку');
    }
  }

  // A guest who leaves (or has everything) after quick service tips, once.
  function collectTips(prev) {
    state.customers.forEach(c => { if (!arrived.has(c.id)) arrived.set(c.id, state.tick); });
    prev.customers.forEach((c, k) => {
      const now = state.customers[k];
      const fed = now.id !== c.id || !getNeeds(now).length;
      if (!fed || tipped.has(c.id) || !getNeeds(c).length) return;
      tipped.add(c.id);
      const dishes = level.customers[c.id].orders.reduce((a, o) => a + o.quantity + (o.extra ? o.extra.quantity : 0), 0);
      if (!isFast(dishes, level.activeCount, (state.tick - (arrived.get(c.id) || 0)) * level.tickMs)) return;
      stats.tips++;
      const el = scene.customerEl(k);
      if (el) floatText(el.querySelector('.person'), `+${tipValue(level.number)} чайові`);
    });
  }

  function changed(prev) {
    collectTips(prev);
    const pulses = servedBy(prev, state);
    for (const k of pulses) {
      const slot = prev.customers[k].pickupSlot;
      const dish = servedDish(prev, state, slot);
      if (dish === null) continue;
      stats.servedByItem[dish] = (stats.servedByItem[dish] || 0) + 1;
      if (!noanim) flyDish(scene, scene.foodIcon(dish), slot, k);
    }
    scene.updateCustomers(state, pulses);
    scene.updateStacks(state);
    scene.updateProgress(state);
    scene.updateBelt(state);
    scene.updateTimer(state);
    scene.updateStars(state, limits);
    if (pulses.length) emit('serve', { count: pulses.length, pulses, state, prev });
    if (state.status === 'won' || state.status === 'lost') finish();
    else if (!rushTimer && state.status === 'playing' && state.stacks.every(st => st.length === 0)) {
      rushTimer = setTimeout(rushStep, RUSH_START_MS);
      toast('Роздаємо все!');
    }
  }

  // Stacks are empty: send the remaining belt dishes to customers one after another instead of waiting for the belt.
  function rushStep() {
    if (ended) return;
    if (state.status !== 'playing') { rushTimer = setTimeout(rushStep, RUSH_STEP_MS); return; } // paused
    const prev = state;
    state = rush(state);
    if (state === prev) { rushTimer = 0; loop.resetTime(); return; }
    fresh = new Map();
    const pulses = servedBy(prev, state);
    for (const k of pulses) {
      const need = getNeeds(prev.customers[k]).find(n => prev.belt.includes(n.item)); // the same choice rush() made
      if (!need) continue;
      stats.servedByItem[need.item] = (stats.servedByItem[need.item] || 0) + 1;
      if (!noanim) flyDish(scene, scene.foodIcon(need.item), prev.belt.indexOf(need.item), k);
    }
    rushTimer = setTimeout(rushStep, noanim ? 30 : RUSH_STEP_MS);
    scene.updateCustomers(state, pulses);
    scene.updateProgress(state);
    scene.updateBelt(state);
    if (pulses.length) emit('serve', { count: pulses.length, pulses, state, prev });
    if (state.status === 'won') finish();
  }

  function finish() {
    if (ended) return;
    ended = true;
    if (coach) { coach.destroy(); coach = null; if (state.status === 'won') options.onTutorialWon?.(); }
    loop.stop();
    scene.drawDishes(state, 0, new Map());
    emit(state.status, state);
    if (options.onEnd) options.onEnd(state, { ...stats });
  }

  function tap(col) {
    if (state.status !== 'playing' || mustHelp()) return;
    const prev = state;
    const next = place(state, col);
    if (next === state) { scene.shakeTray(col); emit('refused', { col }); return; }
    history.push({ state: prev, served: { ...stats.servedByItem } });
    if (history.length > 40) history.shift();
    const fromRect = noanim ? null : scene.trayTopRect(col);
    state = next;
    const n = next.belt.length, ent = level.entranceSlot;
    const pushed = [];
    for (let d = 0; d < n && prev.belt[(ent + d) % n] !== null; d++) pushed.push((ent + d + 1) % n);
    if (!noanim && pushed.length) scene.pushDishes(pushed, next.tick);
    // aim at where the dish will be when it lands: the belt keeps moving during the flight
    const landing = ent + loop.frac + FLY_MS / (level.tickMs / speed);
    if (fromRect && flyToBelt(scene, scene.foodIcon(next.belt[ent]), fromRect, landing, FLY_MS)) scene.hideDish(ent, next.tick, FLY_MS);
    else fresh.set(ent, loop.frac);
    emit('place', { col });
    changed(prev);
    lessonSync();
  }

  function undo() {
    if (!history.length || state.status === 'won') return;
    const { state: snap, served } = history.pop();
    // the star clock keeps running: undo takes back the move, not the time
    state = { ...snap, tick: state.tick, status: 'playing', lostReason: null, remainingMs: state.remainingMs, placementUsedThisTick: false };
    stats.servedByItem = served;
    fresh = new Map();
    ended = false;
    stats.undos++;
    scene.overlayRoot.innerHTML = '';
    changed(snap);
    loop.start();
  }

  function hint() {
    if (state.status !== 'playing') return;
    stats.hints++;
    const h = findHint(state);
    if (!h) toast('Підказок немає');
    else if (h.type === 'wait') toast('Зачекай: страва вже їде до клієнта');
    else scene.highlightTray(h.col);
  }

  const usable = kind => {
    if (kind === 'undo') return history.length > 0;
    if (kind === 'clear') return state.belt.some(x => x !== null);
    return state.stacks.flat().length > 1;
  };

  function openBoosters() {
    if (state.status !== 'playing' || rushTimer || !options.wallet) return;
    state = setPaused(state, true);
    const coins = options.wallet.coins();
    const free = coach?.free; // in the lesson only the helper being taught can be picked, and it costs nothing
    const item = (kind, title, text) => {
      const gift = free === kind, poor = !free && coins < PRICES[kind];
      const off = free ? !gift || !usable(kind) : poor || !usable(kind);
      return `<button class="btn glass booster${poor ? ' short' : ''}${gift ? ' coach-on' : ''}" data-act="use-${kind}" ${off ? 'disabled' : ''}><span><b>${title}</b><small>${text}</small></span><em${poor ? ' class="poor"' : ''}>${gift ? 'Безкоштовно' : ICONS.coin + PRICES[kind]}</em></button>`;
    };
    const note = free && !usable(free) ? 'Спершу покладіть страву на стрічку.' : `У вас ${ICONS.coin} ${coins}`;
    scene.overlayRoot.innerHTML = `<div class="overlay"><div class="card boosters"><h2>Помічники</h2><p>${note}</p>
      ${item('undo', 'Скасувати хід', 'Повернути останню страву')}
      ${item('shuffle', 'Перемішати', 'Потрібні страви опиняться зверху')}
      ${item('clear', 'Очистити стрічку', 'Страви повернуться під стовпчики')}
      ${free && usable(free) ? '' : '<button class="btn ok" data-act="resume">Грати далі</button>'}</div></div>`;
  }

  // Applies a paid helper; coins are taken only when it actually changed something.
  function use(kind) {
    const gift = coach?.free === kind;
    if (!options.wallet || !usable(kind) || (!gift && options.wallet.coins() < PRICES[kind])) return;
    if (state.status === 'paused') state = setPaused(state, false);
    const prev = state;
    if (kind === 'undo') undo();
    else {
      const next = kind === 'clear' ? clearBelt(state) : shuffleStacks(state, mulberryShuffle(level.seed + state.tick));
      if (next === state) return;
      state = next;
      history = []; // earlier snapshots would undo the helper for free
      fresh = new Map();
      const revived = ended;
      ended = false;
      scene.overlayRoot.innerHTML = '';
      changed(prev);
      if (revived) loop.start();
    }
    if (!gift) options.wallet.spend(PRICES[kind], kind);
    scene.overlayRoot.innerHTML = '';
    loop.resetTime();
    emit(`used-${kind}`, {});
    showHelper(kind, prev);
    // the next helper waits until this one has been seen
    if (coach) { scene.root.classList.remove('must-help'); setTimeout(lessonSync, noanim ? 0 : 1600); }
  }

  function toast(text) {
    const el = document.createElement('div');
    el.className = coach ? 'toast low' : 'toast'; // under the lesson's card, not over it
    el.textContent = text;
    scene.root.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }

  function pause() {
    if (state.status !== 'playing') return;
    state = setPaused(state, true);
    scene.overlayRoot.innerHTML = `<div class="overlay"><div class="card"><h2>Пауза</h2><button class="btn ok" data-act="resume">Продовжити</button><button class="btn glass" data-act="again">Спочатку</button>${level.weekly ? '' : '<button class="btn glass" data-act="map">Рівні</button>'}<button class="btn glass" data-act="menu">Головне меню</button></div></div>`;
  }

  function resume() {
    if (state.status !== 'paused') return;
    state = setPaused(state, false);
    scene.overlayRoot.innerHTML = '';
    loop.resetTime();
  }

  const unbind = bindInput(root, {
    onTap: tap,
    onAction(a) {
      if (a === 'pause') pause();
      else if (a === 'resume') resume();
      else if (a === 'boost') openBoosters();
      else if (a.startsWith('use-')) use(a.slice(4));
      else if (options.onAction) options.onAction(a);
    },
  });

  const onVisibility = () => { if (document.visibilityState === 'visible') loop.resetTime(); else if (state.status === 'playing') pause(); };
  document.addEventListener('visibilitychange', onVisibility);

  changed(state);
  loop.start();
  if (level.special && level.special !== 'none' && !level.weekly) {
    toast(level.special === 'rush' ? 'Година пік: стрічка швидша, монети ×2' : 'Вередливі гості: великі замовлення, монети ×2');
  }
  if (options.lesson?.length) {
    coach = createCoach(scene.root, {
      steps: options.lesson,
      bestColumn: () => findHint(state)?.col ?? 0,
      onDone: () => { coach = null; scene.root.classList.remove('must-help'); options.onLessonDone?.(); },
    });
    lessonSync();
  }

  return {
    get state() { return state; },
    pause, resume, undo, hint, tap,
    get canUndo() { return history.length > 0; },
    destroy() {
      ended = true;
      coach?.destroy();
      clearTimeout(rushTimer);
      loop.stop();
      unbind();
      document.removeEventListener('visibilitychange', onVisibility);
      scene.destroy();
    },
    scene,
  };
}
