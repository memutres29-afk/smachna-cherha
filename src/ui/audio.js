// WebAudio blips (no assets). The context is created only after the first user gesture.
export function createAudio(getEnabled) {
  let ctx = null, combo = 0, comboAt = 0;
  const ok = () => getEnabled() && ctx && ctx.state !== 'closed';
  function tone(freq, dur = 0.12, { type = 'sine', vol = 0.12, slide = 0, delay = 0 } = {}) {
    if (!ok()) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  return {
    get context() { return ctx; },
    init() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return;
      try { ctx = new AC(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); } catch { ctx = null; }
    },
    click() { tone(520, 0.05, { type: 'triangle', vol: 0.07 }); },
    tap() { tone(300, 0.04, { type: 'triangle', vol: 0.05 }); },
    place() { tone(440, 0.09, { type: 'triangle', slide: 160, vol: 0.1 }); },
    serve(n = 1) {
      const now = performance.now();
      combo = now - comboAt < 1800 ? Math.min(combo + 1, 7) : 0;
      comboAt = now;
      const f = 523 * Math.pow(2, (combo * 2) / 12);
      tone(f, 0.12, { vol: 0.13 });
      tone(f * 1.5, 0.16, { vol: 0.09, delay: 0.07 });
      if (n > 1) tone(f * 2, 0.2, { vol: 0.08, delay: 0.14 });
    },
    orderDone() { [660, 880, 1100].forEach((f, i) => tone(f, 0.14, { type: 'triangle', vol: 0.11, delay: i * 0.07 })); },
    error() { tone(160, 0.14, { type: 'square', vol: 0.06, slide: -50 }); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, { type: 'triangle', vol: 0.13, delay: i * 0.11 })); },
    lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, { type: 'sawtooth', vol: 0.07, delay: i * 0.16 })); },
  };
}

const VIBRATE = { light: 10, medium: 20, heavy: 40, success: [20, 40, 30], error: [40, 30, 40] };
export function haptic(kind, enabled, win = globalThis.window) {
  if (!enabled || !win) return;
  const hf = win.Telegram && win.Telegram.WebApp && win.Telegram.WebApp.HapticFeedback;
  try {
    if (hf) {
      if (kind === 'success' || kind === 'error') hf.notificationOccurred(kind);
      else hf.impactOccurred(kind);
    } else if (win.navigator && win.navigator.vibrate) win.navigator.vibrate(VIBRATE[kind] || 10);
  } catch { /* haptics are optional */ }
}
