import { LOOKS, patternPaths, fxNodes } from './belt-skins.js?v=608a5f4707';
import { pathPoint, toBox, boxHeight } from '../core/shapes.js?v=608a5f4707';
import { getNeeds, isColumnLocked, visibleWindow, hiddenCount } from '../core/sim.js?v=608a5f4707';
import { moodFor } from '../core/mood.js?v=608a5f4707';
import { starTrack } from '../core/stars.js?v=608a5f4707';
import { avatarSvg } from './avatars.js?v=608a5f4707';
import { foodSymbols, foodIcon } from './foods.js?v=608a5f4707';
import { wallFor, floorFor, kitchenPips } from './kitchen.js?v=608a5f4707';

const TRACK_POINTS = 360;

function boxPoint(shape, t) {
  return toBox(shape, pathPoint(shape, t));
}

function pathD(shape, from = 0, to = 1, closed = true) {
  const n = Math.max(2, Math.round(TRACK_POINTS * (to - from)));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const p = boxPoint(shape, from + ((to - from) * i) / n);
    d += (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
  }
  return closed ? d + 'Z' : d;
}

// Person width (in % of the belt box) shrinks as more customers share the belt.
const ICONS_LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3" fill="none" stroke="#fff3d6" stroke-width="3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#ffc531" stroke="#4a2a18" stroke-width="2"/></svg>';
// dishes drawn per column (the rest are a pile with a count): more on tall screens, so there is something to plan with
const shownDishes = () => (globalThis.innerHeight < 600 ? 5 : globalThis.innerHeight < 700 ? 6 : 7);

// running lights set into the outer rim: every other one takes turns
function bulbs(shape, length) {
  const n = Math.max(16, Math.round(length / 170) * 2);
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n, p = boxPoint(shape, t), a = pathPoint(shape, t).angle;
    return `<circle class="bulb${i % 2 ? ' b2' : ''}" cx="${(p.x + Math.sin(a) * 93).toFixed(1)}" cy="${(p.y - Math.cos(a) * 93).toFixed(1)}" r="12"/>`;
  }).join('');
}

// the serving hatch where dishes come out: a post on each side of the track with a lamp on top
function gate(shape) {
  const p = boxPoint(shape, 0), deg = pathPoint(shape, 0).angle * 180 / Math.PI;
  const post = y => `<rect x="-30" y="${y - 24}" width="60" height="48" rx="16" class="gate-post"/><circle cx="0" cy="${y}" r="13" class="gate-lamp"/>`;
  return `<g class="gate" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${deg.toFixed(1)})">${post(-94)}${post(94)}</g>`;
}

export function personWidth(count) { return count <= 3 ? 34 : count <= 5 ? 30 : count <= 6 ? 27 : 25; }
// Distance (% of belt width) from the belt centre-line to the person centre: rim half-width + gap + person half-extent along the normal.
export function outwardOffset(pw, nx, ny) { return 9.5 + 2.5 + Math.abs(nx) * pw * 0.5 + Math.abs(ny) * (pw * 0.55 + 15); }

function side(nx, ny) {
  if (ny < -0.35) return 'top';
  if (ny > 0.35) return 'bottom';
  return nx < 0 ? 'left' : 'right';
}

const SLIDE_MS = 170;
const easeOut = t => 1 - (1 - t) * (1 - t);

export function buildScene(root, level, theme, opts = {}) {
  const { shape, slotCount } = level;
  const h = boxHeight(shape);
  const viewH = 1000 * h;
  const length = (() => {
    let sum = 0, prev = boxPoint(shape, 0);
    for (let i = 1; i <= 240; i++) { const p = boxPoint(shape, i / 240); sum += Math.hypot(p.x - prev.x, p.y - prev.y); prev = p; }
    return sum;
  })();
  const spacing = length / slotCount;
  const dishSize = Math.max(128, Math.min(184, spacing * 1.55)); // in belt units (the track is 164 wide): readable first, a little overlap is fine
  const d = pathD(shape);
  const look = LOOKS[opts.skin] || null;

  const act = level.customers.slice(0, Number.isInteger(level.activeCount) ? level.activeCount : level.customers.length);
  const plates = act.map(c => {
    const p = boxPoint(shape, c.pickupSlot / slotCount);
    return `<circle class="plate" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(dishSize * 0.6).toFixed(1)}"/>`;
  }).join('');
  // Dishes are separate HTML boxes moved with transform, so the belt under them is not repainted for every step.
  const dishes = Array.from({ length: slotCount }, () => `<div class="dish" style="width:${(dishSize / 10).toFixed(3)}%"><svg viewBox="0 0 64 64"><use width="64" height="64"/></svg></div>`).join('');

  const pw = personWidth(act.length);
  const customers = act.map((c, k) => {
    const t = c.pickupSlot / slotCount;
    const p = pathPoint(shape, t), b = toBox(shape, p);
    const nx = Math.sin(p.angle), ny = -Math.cos(p.angle);
    return `<div class="customer" data-k="${k}" data-side="${side(nx, ny)}" style="left:${(b.x / 10).toFixed(2)}%;top:${((b.y / viewH) * 100).toFixed(2)}%;--nx:${nx.toFixed(3)};--ny:${ny.toFixed(3)};--off:${outwardOffset(pw, nx, ny).toFixed(2)}cqw">
      <div class="bubble"><span class="bubble-dish"></span><span class="bubble-qty"></span><span class="bubble-two" hidden><span class="bubble-dish"></span><span class="bubble-qty"></span></span></div>
      <div class="person">${avatarSvg(level.seed + k * 977, 'customer')}</div>
    </div>`;
  }).join('');

  const trays = Array.from({ length: 5 }, (_, i) => `<button class="tray" data-col="${i}" aria-label="Стопка ${i + 1}">
      <div class="items"></div><div class="lock" hidden></div><span class="pile" aria-hidden="true"></span><span class="hidden-count"></span></button>`).join('');

  root.innerHTML = `
  <div class="game" data-belt="${opts.beltLevel || 0}" data-shape="${shape}" data-modifier="${level.modifier}" style="--pw:${pw}cqw">
    <div class="hud">
      <button class="icon-btn" data-act="pause" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z" fill="#f4ead3" stroke="#4a2a18" stroke-width="2" stroke-linejoin="round"/></svg></button>
      <div class="level-chip"><span class="lc-name"><b>${level.weekly ? `Тиждень · ${level.weekly}/5` : `Рівень ${level.number}`}</b>${kitchenPips(opts.stage)}<small>${level.assisted ? 'Полегшена спроба' : level.special === 'rush' ? 'Година пік' : level.special === 'picky' ? 'Вередливі гості' : theme.name}</small></span>
        <span class="starmeter" hidden><span class="sm-stars"><i>★</i><i>★</i><i>★</i></span><span class="sm-time"></span><span class="sm-bar"><i></i><b></b><b></b></span></span></div>
      <div class="timer" hidden>0:00</div>
    </div>
    <div class="restaurant" data-stage="${opts.stage}">
      <div class="wall">${wallFor(theme, opts.stage)}</div>
      <div class="floor">${floorFor(theme, opts.stage)}</div>
      <div class="belt-wrap" style="aspect-ratio:1000/${viewH.toFixed(0)}">
        <svg class="belt base" viewBox="0 0 1000 ${viewH.toFixed(0)}" aria-hidden="true">
          <path class="belt-shadow" d="${d}" transform="translate(0 30)"/>
          <path class="belt-side" d="${d}" transform="translate(0 20)"/>
          <path class="belt-rim" d="${d}"/>
          <path class="belt-shine" d="${d}"/>
          <path class="belt-rim in" d="${d}"/>
          <path class="belt-chrome" d="${d}"/>
          <path class="belt-track" d="${d}"/>
          <path class="belt-sheen" d="${d}"/>
        </svg>
        <svg class="belt live" viewBox="0 0 1000 ${viewH.toFixed(0)}" aria-hidden="true">
          <defs>${foodSymbols(theme.id)}</defs>
          ${look ? patternPaths(look, d, length) : `<path class="belt-lights" d="${d}" stroke-dasharray="6 ${(spacing - 6).toFixed(1)}"/>`}
          ${look ? '' : `<path class="belt-ridge" d="${d}" stroke-dasharray="6 ${(spacing - 6).toFixed(1)}"/>`}
          ${look && look.glow ? `<path class="belt-glow" d="${d}" style="stroke:${look.glow}"/>` : ''}
          ${plates}
          <g class="bulbs">${bulbs(shape, length)}</g>
        </svg>
        <div class="dishes" aria-hidden="true">${dishes}</div>
        <svg class="belt top" viewBox="0 0 1000 ${viewH.toFixed(0)}" aria-hidden="true">
          ${look ? `<g class="belt-fx">${fxNodes(look, t => boxPoint(shape, t))}</g>` : ''}
          ${gate(shape)}
        </svg>
        <div class="chef">${avatarSvg(level.seed, 'chef', { gold: opts.gold, crown: opts.crown })}</div>
        <div class="customers">${customers}</div>
      </div>
    </div>
    <div class="statusrow">
      <div class="progress" role="progressbar"><i></i><b>0/${level.totalDishes}</b></div>
      <div class="beltcap" title="Місць на конвеєрі"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="9" ry="5.500" fill="none" stroke="currentColor" stroke-width="3"/></svg><b>0/${slotCount}</b><span class="capbar"><i></i></span></div>
      <button class="boost" data-act="boost" aria-label="Помічники"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 10-13h-7z" fill="#ffd54f" stroke="#4a2a18" stroke-width="2" stroke-linejoin="round"/></svg></button>
    </div>
    <div class="stacks">${trays}</div>
    <div class="overlay-root"></div>
  </div>`;

  const game = root.querySelector('.game');
  game.style.setProperty('--wall-a', theme.bg[0]);
  game.style.setProperty('--wall-b', theme.bg[1]);
  game.style.setProperty('--belt', opts.beltColor || theme.belt);
  if (look) game.style.setProperty('--track', look.track);

  const q = sel => root.querySelector(sel);
  const dishEls = [...root.querySelectorAll('.dish')];
  const dishUses = dishEls.map(el => el.querySelector('use'));
  let boxW = 0; // belt box width in px, read in layout()
  const slides = [];
  const shown = new Array(slotCount).fill(undefined);
  const custEls = [...root.querySelectorAll('.customer')];
  const trayEls = [...root.querySelectorAll('.tray')];
  const trayKey = new Array(5).fill('');
  const lights = q('.belt-lights'), ridges = q('.belt-ridge');
  const patterns = [...root.querySelectorAll('.belt-pat')].map(el => ({ el, period: Number(el.dataset.period), ph: Number(el.dataset.ph) }));
  const wrap = q('.belt-wrap');
  const restaurant = q('.restaurant');
  const progress = q('.progress');
  const beltCap = q('.beltcap');
  let capKey = -1;
  const timer = q('.timer');
  const meter = q('.starmeter');
  let meterKey = '';
  const foods = theme.foods;
  const hiddenSlots = [];

  const plateEls = [...root.querySelectorAll('.plate')];
  function place(k, slot, id) {
    const t = slot / slotCount, p = pathPoint(shape, t), b = toBox(shape, p);
    const nx = Math.sin(p.angle), ny = -Math.cos(p.angle), el = custEls[k];
    el.dataset.side = side(nx, ny);
    el.style.left = (b.x / 10).toFixed(2) + '%';
    el.style.top = ((b.y / viewH) * 100).toFixed(2) + '%';
    el.style.setProperty('--nx', nx.toFixed(3));
    el.style.setProperty('--ny', ny.toFixed(3));
    el.style.setProperty('--off', outwardOffset(pw, nx, ny).toFixed(2) + 'cqw');
    el.querySelector('.person').innerHTML = avatarSvg(level.seed + id * 977, 'customer');
    const pl = plateEls[k], q = boxPoint(shape, t);
    pl.setAttribute('cx', q.x.toFixed(1));
    pl.setAttribute('cy', q.y.toFixed(1));
    keepInside(el);
  }

  // A guest beside the belt can reach past the screen or under the HUD: slide them back by --dx/--dy.
  // Measured from layout sizes, so the arriving/leaving animations don't disturb it.
  function keepInside(el) {
    // offsets, not screen rectangles: an entrance animation on an ancestor must not count
    const size = wrap.offsetWidth;
    if (!size) return;
    // How far out the guest stands comes from its real size: on small screens bubbles and figures are bigger than
    // any estimate, and an estimate put them on top of the belt. 0.1 is the belt's half width, rim included.
    const nx = Number(el.style.getPropertyValue('--nx')), ny = Number(el.style.getPropertyValue('--ny'));
    const bubble = el.querySelector('.bubble'), person = el.querySelector('.person');
    const halfW = Math.max(person.offsetWidth * 1.34, bubble.offsetWidth) / 2, halfH = el.offsetHeight / 2;
    const off = size * 0.1 + 3 + Math.abs(nx) * halfW + Math.abs(ny) * halfH;
    el.style.setProperty('--off', off.toFixed(1) + 'px');
    const x = wrap.offsetLeft + parseFloat(el.style.left) / 100 * size + nx * off;
    const y = wrap.offsetTop + parseFloat(el.style.top) / 100 * wrap.offsetHeight + ny * off;
    const nudge = (at, half, lo, hi) => (at - half < lo ? lo - (at - half) : at + half > hi ? hi - (at + half) : 0);
    el.style.setProperty('--dx', nudge(x, halfW, 3, restaurant.clientWidth - 3).toFixed(1) + 'px');
    el.style.setProperty('--dy', nudge(y, halfH, 2, restaurant.clientHeight - 6).toFixed(1) + 'px');
    el.style.zIndex = Math.max(1, Math.round(y));
  }

  function layout() {
    const w = restaurant.clientWidth, hh = restaurant.clientHeight;
    const sideRoom = shape === 'ring' ? 0.66 : shape === 'roundedRect' ? 0.6 : 0.58;
    // a guest standing left or right of the belt needs this much room on each side (share of belt width)
    const reach = 0.12 + pw * 0.011;
    // on short screens leave more air above and below, so guests and bubbles stay clear of the HUD
    let W = Math.max(130, Math.min(w * Math.min(sideRoom, 1 / (1 + 2 * reach)), hh / (h + (hh < 380 ? 1.55 : 1.35)), 420));
    // Guests keep a readable size; when one above or below has no room and would be pushed onto the belt,
    // the belt gives way instead.
    const onBelt = el => ['x', 'y'].some(a => Number(el.style.getPropertyValue('--n' + a)) * parseFloat(el.style.getPropertyValue('--d' + a)) < -5);
    for (let i = 0; i < 8; i++) {
      game.style.setProperty('--belt-w', W.toFixed(0) + 'px');
      custEls.forEach(keepInside);
      if (W <= 108 || !custEls.some(onBelt)) break;
      W *= 0.94;
    }
    boxW = wrap.offsetWidth;
    // guests are sized from the belt box: under "fewer animations" their new size lands a frame later
    requestAnimationFrame(() => requestAnimationFrame(() => custEls.forEach(keepInside)));
  }
  // small life signs, stepped from one timer: endless animations inside SVG would repaint it on every frame
  const bulbGroup = q('.bulbs');
  let beat = 0;
  const idle = opts.noanim ? 0 : setInterval(() => {
    bulbGroup.classList.toggle('tock');
    if (++beat % 5) return;
    const faces = root.querySelectorAll('.game .avatar');
    const face = faces[Math.floor(Math.random() * faces.length)];
    if (face) { face.classList.add('blinking'); setTimeout(() => face.classList.remove('blinking'), 130); }
  }, 600);
  layout();
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(layout) : null;
  // the belt too: under "fewer animations" its new width lands a frame after it is set, and guests must be re-fitted then
  if (ro) { ro.observe(restaurant); ro.observe(wrap); }

  return {
    root: game, wrap, layout,
    foods, foodIcon,
    destroy() { if (ro) ro.disconnect(); clearInterval(idle); },

    updateCustomers(state, pulses = []) {
      const paint = (el, c) => {
        const [need, other] = getNeeds(c);
        el.querySelector('.bubble-dish').innerHTML = need ? foodIcon(need.item) : '✓';
        el.querySelector('.bubble-qty').textContent = need ? '×' + need.remaining : '';
        const two = el.querySelector('.bubble-two');
        two.hidden = !other;
        if (other) { two.firstElementChild.innerHTML = foodIcon(other.item); two.lastElementChild.textContent = '×' + other.remaining; }
        el.querySelector('.bubble').classList.toggle('two', Boolean(other));
        el.classList.toggle('done', !need);
        // the mood: glad when a wanted dish rides past, bored and then sad when nothing has come for a while
        const got = `${need && need.remaining}:${other && other.remaining}`;
        if (el._got !== got) { el._got = got; el._since = state.tick; }
        const wants = [need, other].some(o => o && state.belt.includes(o.item));
        const mood = moodFor({ idleMs: (state.tick - el._since) * level.tickMs, wanted: wants });
        if (el.dataset.mood !== mood) el.dataset.mood = mood;
        // the bubble changes size with its content; re-fit only then
        const shape = `${need && need.item}:${need && need.remaining}:${other && other.item}:${other && other.remaining}`;
        if (el._fit !== shape) { el._fit = shape; keepInside(el); }
      };
      state.customers.forEach((c, k) => {
        const el = custEls[k];
        el._cust = c;
        if (el._id === undefined) el._id = c.id;
        if (c.id !== el._id) {
          // the served customer shows "done" for a moment, leaves, and the next one arrives elsewhere
          const id = c.id, slot = c.pickupSlot;
          el._id = id;
          el.classList.add('leaving');
          el.querySelector('.bubble-dish').innerHTML = '✓';
          el.querySelector('.bubble-qty').textContent = '';
          el.querySelector('.bubble-two').hidden = true;
          el.querySelector('.bubble').classList.remove('two');
          el.classList.add('done');
          clearTimeout(el._swap);
          el._swap = setTimeout(() => {
            place(k, el._cust.pickupSlot, el._cust.id);
            el.classList.remove('leaving');
            el.classList.add('arriving');
            paint(el, el._cust);
            setTimeout(() => el.classList.remove('arriving'), 600);
          }, 650);
        } else if (!el.classList.contains('leaving')) paint(el, c);
        if (pulses.includes(k)) {
          el.classList.remove('happy'); void el.offsetWidth; el.classList.add('happy');
          clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('happy'), 900);
        }
      });
    },

    updateStacks(state) {
      const shown = shownDishes();
      q('.stacks').style.setProperty('--shown', shown);
      const hidden = state.level.modifier === 'hidden';
      state.stacks.forEach((stack, col) => {
        const locked = isColumnLocked(state, col);
        // everything drawn is in the key: a shuffle keeps heights and may keep tops
        const key = shown + ':' + stack.length + ':' + visibleWindow(stack, shown).join() + ':' + locked;
        if (trayKey[col] === key) return;
        trayKey[col] = key;
        const tray = trayEls[col];
        const win = visibleWindow(stack, shown).slice().reverse();
        tray.querySelector('.items').innerHTML = win.map((it, i) =>
          `<div class="sd${i === 0 ? ' top' : ''}" style="z-index:${20 - i}">${hidden && i > 0 ? `<span class="q">${i === 1 ? '?' : ''}</span>` : foodIcon(it)}</div>`).join('');
        const hc = hiddenCount(stack, shown);
        tray.querySelector('.pile').innerHTML = '<i></i>'.repeat(Math.min(5, Math.ceil(hc / 8)));
        tray.querySelector('.hidden-count').textContent = hc > 0 ? '+' + hc : (stack.length === 0 ? 'пусто' : '');
        tray.classList.toggle('empty', stack.length === 0);
        tray.classList.toggle('locked', locked);
        const lock = tray.querySelector('.lock');
        lock.hidden = !locked;
        if (locked) lock.innerHTML = `<b>${ICONS_LOCK}</b><small>ще ${state.level.unlockAfter - state.served}</small>`;
      });
    },

    updateBelt(state) {
      let used = 0;
      for (let i = 0; i < slotCount; i++) if (state.belt[i] !== null) used++;
      if (used === capKey) return;
      capKey = used;
      beltCap.querySelector('b').textContent = `${used}/${slotCount}`;
      beltCap.querySelector('.capbar i').style.transform = `scaleX(${(used / slotCount).toFixed(3)})`;
      beltCap.classList.toggle('warn', used >= slotCount * 0.7 && used < slotCount);
      beltCap.classList.toggle('full', used >= slotCount);
    },

    updateProgress(state) {
      const pct = (state.served / state.level.totalDishes) * 100;
      progress.querySelector('i').style.transform = `scaleX(${(pct / 100).toFixed(4)})`;
      progress.querySelector('b').textContent = `${state.served}/${state.level.totalDishes}`;
      progress.setAttribute('aria-valuenow', String(state.served));
      progress.setAttribute('aria-valuemax', String(state.level.totalDishes));
    },

    // limits = { three, two } in ticks: which star rating a win right now would give, and how long it lasts.
    updateStars(state, limits) {
      if (!limits) return;
      const stars = state.tick <= limits.three ? 3 : state.tick <= limits.two ? 2 : 1;
      const to = stars === 3 ? limits.three : limits.two;
      const left = stars === 1 ? 0 : Math.ceil(((to - state.tick) * level.tickMs) / 1000);
      const track = starTrack(limits, state.tick);
      meter.hidden = false;
      meter.querySelector('.sm-bar i').style.transform = `scaleX(${track.fill.toFixed(3)})`;
      meter.querySelectorAll('.sm-bar b').forEach((el, i) => { el.style.left = `${(track.marks[i] * 100).toFixed(1)}%`; });
      const key = stars + ':' + left;
      if (key === meterKey) return;
      meterKey = key;
      meter.dataset.stars = stars;
      meter.querySelectorAll('.sm-stars i').forEach((el, i) => el.classList.toggle('on', i < stars));
      meter.querySelector('.sm-time').textContent = stars === 1 ? 'фінішуйте' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      meter.setAttribute('aria-label', stars === 1 ? 'Зараз одна зірка' : `Зараз ${stars} зірки, ще ${left} секунд`);
    },

    updateTimer(state) {
      if (state.remainingMs === null) { timer.hidden = true; return; }
      timer.hidden = false;
      const s = Math.max(0, Math.ceil(state.remainingMs / 1000));
      timer.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      timer.classList.toggle('low', s <= 10);
    },

    // frac in [0,1): progress between two ticks. fresh: Map(slot -> fraction at placement).
    // Dishes pushed ahead by a new one entering at the belt start slide forward one slot instead of jumping.
    pushDishes(slots, tick) { const t0 = performance.now(); for (const slot0 of slots) slides.push({ slot0, tick0: tick, t0 }); },
    drawDishes(state, frac, fresh) {
      const belt = state.belt;
      const nowMs = performance.now();
      while (slides.length && slides[0].t0 < nowMs - SLIDE_MS) slides.shift();
      if (hiddenSlots.length && hiddenSlots[0].until < performance.now() - 50) hiddenSlots.shift();
      if (!boxW) boxW = wrap.offsetWidth;
      const unit = boxW / 1000;
      for (let i = 0; i < slotCount; i++) {
        const it = belt[i], el = dishEls[i];
        if (it === null) { if (shown[i] !== null) { el.style.visibility = 'hidden'; shown[i] = null; } continue; }
        if (hiddenSlots.length && hiddenSlots.some(h => (h.slot0 + state.tick - h.tick0) % slotCount === i && performance.now() < h.until)) {
          el.style.visibility = 'hidden'; shown[i] = undefined; continue;
        }
        if (shown[i] !== it) { dishUses[i].setAttribute('href', '#f' + it); el.style.visibility = 'visible'; shown[i] = it; }
        let f = frac;
        for (const q of slides) if ((q.slot0 + state.tick - q.tick0) % slotCount === i) f -= 1 - easeOut(Math.min(1, (nowMs - q.t0) / SLIDE_MS));
        const f0 = fresh.get(i);
        if (f0 !== undefined) f = Math.min(1, Math.max(0, (frac - f0) / Math.max(0.15, 1 - f0)));
        const p = boxPoint(shape, (i + f) / slotCount);
        el.style.transform = `translate3d(${((p.x - dishSize / 2) * unit).toFixed(2)}px,${((p.y - dishSize / 2 - 4) * unit).toFixed(2)}px,0)`;
      }
      if (lights) lights.style.strokeDashoffset = (-frac * spacing).toFixed(1);
      if (ridges) ridges.style.strokeDashoffset = (-frac * spacing - 7).toFixed(1);
      const travelled = (state.tick + frac) * spacing;
      for (const p of patterns) p.el.style.strokeDashoffset = (p.ph - (travelled % p.period)).toFixed(1);
    },

    // Geometry helpers for the tray -> belt flight (coordinates relative to the belt box, in px).
    // `slot` may be fractional: the dish keeps moving while it flies, so we aim where it will be on arrival.
    slotPx(slot) {
      const t = (((slot / slotCount) % 1) + 1) % 1;
      const b = boxPoint(shape, t), r = wrap.getBoundingClientRect();
      return { x: (b.x / 1000) * r.width, y: ((b.y - 4) / viewH) * r.height, size: (dishSize / 1000) * r.width };
    },
    trayTopRect(col) {
      const t = trayEls[col];
      const el = t.querySelector('.sd.top .fi') || t.querySelector('.items') || t;
      return el.getBoundingClientRect();
    },
    // The belt dish stays hidden while its flyer is in the air; it is tracked as the belt moves.
    hideDish(slot0, tick0, ms) { hiddenSlots.push({ slot0, tick0, until: performance.now() + ms }); },

    slotToPercent(slot) {
      const b = boxPoint(shape, slot / slotCount);
      return { x: b.x / 10, y: (b.y / viewH) * 100 };
    },

    shakeTray(col) {
      const t = trayEls[col];
      if (!t) return;
      t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake');
    },

    highlightTray(col, ms = 1500) {
      const t = trayEls[col];
      if (!t) return;
      t.classList.add('hint');
      setTimeout(() => t.classList.remove('hint'), ms);
    },

    customerEl: k => custEls[k],
    overlayRoot: q('.overlay-root'),
  };
}
