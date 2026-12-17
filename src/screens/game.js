import { createInitialState, place, advance, setPaused } from '../core/sim.js';
import { findHint } from '../core/hint.js';
import { buildScene } from '../ui/render.js';
import { createLoop, flyDish, flyToBelt } from '../ui/animation.js';
import { bindInput } from '../ui/input.js';

// options: { noanim, speed, onEnd(state, stats), onEvent(name, data) }
const FLY_MS = 200;

export function createGame(root, level, theme, options = {}) {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const noanim = Boolean(options.noanim) || reduced;
  const speed = options.speed || 1;
  const scene = buildScene(root, level, theme, { beltColor: options.beltColor });
  const emit = (name, data) => options.onEvent && options.onEvent(name, data);
  const stats = { undos: 0, hints: 0, servedByItem: {} };

  let state = createInitialState(level);
  let history = [];
  let fresh = new Map();
  let ended = false;

  const loop = createLoop({
    getTickMs: () => level.tickMs / speed,
    isRunning: () => state.status === 'playing',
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
      if (c.orderIndex !== p.orderIndex || c.remaining !== p.remaining) out.push(k);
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

  function changed(prev) {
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
    if (pulses.length) emit('serve', { count: pulses.length, pulses, state, prev });
    if (state.status === 'won' || state.status === 'lost') finish();
  }

  function finish() {
    if (ended) return;
    ended = true;
    loop.stop();
    scene.drawDishes(state, 0, new Map());
    emit(state.status, state);
    if (options.onEnd) options.onEnd(state, { ...stats });
  }

  function tap(col) {
    if (state.status !== 'playing') return;
    const prev = state;
    const next = place(state, col);
    if (next === state) { scene.shakeTray(col); emit('refused', { col }); return; }
    history.push(prev);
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
  }

  function undo() {
    if (!history.length || state.status === 'won') return;
    const snap = history.pop();
    state = { ...snap, status: 'playing', lostReason: null, remainingMs: state.remainingMs, placementUsedThisTick: false };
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

  function toast(text) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    scene.root.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }

  function pause() {
    if (state.status !== 'playing') return;
    state = setPaused(state, true);
    scene.overlayRoot.innerHTML = `<div class="overlay"><div class="card"><h2>Пауза</h2><button class="btn ok" data-act="resume">▶ Продовжити</button><button class="btn glass" data-act="again">Спочатку</button><button class="btn glass" data-act="map">Рівні</button></div></div>`;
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
      else if (options.onAction) options.onAction(a);
    },
  });

  const onVisibility = () => { if (document.visibilityState === 'visible') loop.resetTime(); else if (state.status === 'playing') pause(); };
  document.addEventListener('visibilitychange', onVisibility);

  changed(state);
  loop.start();

  return {
    get state() { return state; },
    pause, resume, undo, hint, tap,
    get canUndo() { return history.length > 0; },
    destroy() {
      loop.stop();
      unbind();
      document.removeEventListener('visibilitychange', onVisibility);
      scene.destroy();
    },
    scene,
  };
}
