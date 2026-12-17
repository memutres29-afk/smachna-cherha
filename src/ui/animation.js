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
    resetTime() { last = performance.now(); acc = 0; },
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
}
