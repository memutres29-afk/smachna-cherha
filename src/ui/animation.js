// Fixed-step loop: `onTick` runs once per tickMs (at most 3 catch-up ticks per frame),
// `onFrame(frac)` runs every animation frame with the progress between two ticks.
export function createLoop({ getTickMs, onTick, onFrame, isRunning }) {
  let raf = 0, last = 0, acc = 0, active = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(250, Math.max(0, now - last));
    last = now;
    const tickMs = getTickMs();
    if (isRunning()) {
      acc += dt;
      let n = 0;
      while (acc >= tickMs && n < 3) {
        acc -= tickMs;
        onTick();
        n++;
        if (!isRunning()) break;
      }
      if (acc >= tickMs) acc = 0; // never replay a long stall
    }
    onFrame(Math.min(0.999, acc / tickMs));
  }
  return {
    start() { if (active) return; active = true; last = performance.now(); raf = requestAnimationFrame(frame); },
    stop() { active = false; cancelAnimationFrame(raf); },
    // after a pause the belt carries on from where it stood, without stepping back
    resetTime() { last = performance.now(); },
    get frac() { return acc / getTickMs(); },
    get running() { return active; },
  };
}

// A dish flying from the belt to the customer who took it.
export function flyDish(scene, emoji, fromSlot, customerIndex) {
  const wrap = scene.wrap;
  const target = scene.customerEl(customerIndex)?.querySelector('.person');
  if (!wrap || !target || typeof Element.prototype.animate !== 'function') return;
  const from = scene.slotToPercent(fromSlot);
  const el = document.createElement('div');
  el.className = 'flyer';
  el.innerHTML = emoji;
  el.style.left = from.x + '%';
  el.style.top = from.y + '%';
  wrap.appendChild(el);
  const a = el.getBoundingClientRect(), b = target.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = el.animate([
    { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
    { transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${dy * 0.55 - 14}px)) scale(1.25)`, opacity: 1, offset: 0.5 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.3)`, opacity: 0 },
  ], { duration: 460, easing: 'cubic-bezier(.34,1.2,.64,1)' });
  anim.onfinish = () => el.remove();
  setTimeout(() => el.remove(), 700); // a stalled animation must not leave the dish hanging on screen
}

// A dish flying from the top of a stack onto its belt slot. Resolves after `ms`.
export function flyToBelt(scene, iconHtml, fromRect, slot, ms = 200) {
  const wrap = scene.wrap;
  if (!wrap || typeof Element.prototype.animate !== 'function') return false;
  const w = wrap.getBoundingClientRect(), to = scene.slotPx(slot);
  const el = document.createElement('div');
  el.className = 'flyer belt-flyer';
  el.style.width = el.style.height = to.size + 'px';
  el.style.left = to.x + 'px';
  el.style.top = to.y + 'px';
  el.innerHTML = iconHtml;
  wrap.appendChild(el);
  const dx = fromRect.left + fromRect.width / 2 - (w.left + to.x), dy = fromRect.top + fromRect.height / 2 - (w.top + to.y);
  const k = Math.max(0.3, fromRect.width / to.size);
  const a = el.animate([
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${k})`, opacity: 1 },
    { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${dy * 0.45 - 40}px)) scale(${(k + 1) / 2 + 0.1})`, opacity: 1, offset: 0.55 },
    { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
  ], { duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)' });
  a.onfinish = () => el.remove();
  setTimeout(() => el.remove(), ms + 150);
  return true;
}

// A dish carried by a helper from one place on the screen to another, slowly enough to be followed.
export function flyAcross(iconHtml, from, to, { delay = 0, ms = 620 } = {}) {
  if (typeof Element.prototype.animate !== 'function') return;
  const size = Math.max(36, Math.min(to.width, from.width) || 44);
  const el = document.createElement('div');
  el.className = 'flyer carry';
  el.style.cssText = `position:fixed;left:${from.left + from.width / 2}px;top:${from.top + from.height / 2}px;width:${size}px;height:${size}px;z-index:40;opacity:0`;
  el.innerHTML = iconHtml;
  document.body.appendChild(el);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const at = (x, y, s) => `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${s})`;
  el.animate([
    { transform: at(0, 0, 1), opacity: 1 },
    { transform: at(dx / 2, dy / 2 - 70, 1.6), opacity: 1, offset: 0.5 },
    { transform: at(dx, dy, 1), opacity: 1 },
  ], { duration: ms, delay, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' }).onfinish = () => el.remove();
  setTimeout(() => el.remove(), delay + ms + 300);
}
