// One canvas, one rAF loop that runs only while particles exist.
export function createEffects(canvas, { noanim = false, onIdle = null } = {}) {
  const ctx = canvas.getContext('2d');
  let parts = [], raf = 0, last = 0, dpr = 1;
  const COLORS = ['#ffc531', '#ff7043', '#4caf50', '#42a5f5', '#ec407a', '#ffffff'];

  function resize() {
    dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    parts = parts.filter(p => (p.life -= dt) > 0);
    for (const p of parts) {
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.fillStyle = p.c;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(loop);
    else { raf = 0; ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight); if (onIdle) onIdle(); }
  }
  function add(list) {
    if (noanim || !list.length) return;
    if (!raf) { resize(); last = performance.now(); raf = requestAnimationFrame(loop); }
    parts.push(...list);
    if (parts.length > 220) parts.splice(0, parts.length - 220);
  }
  return {
    get count() { return parts.length; },
    burst(x, y, color) {
      add(Array.from({ length: 14 }, () => {
        const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 140;
        return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 380, r: 0, vr: (Math.random() - 0.5) * 12, s: 5 + Math.random() * 4, life: 0.6 + Math.random() * 0.3, c: color || COLORS[(Math.random() * COLORS.length) | 0] };
      }));
    },
    confetti() {
      const w = canvas.clientWidth || 360;
      add(Array.from({ length: 70 }, () => ({ x: Math.random() * w, y: -10 - Math.random() * 120, vx: (Math.random() - 0.5) * 90, vy: 60 + Math.random() * 140, g: 140, r: 0, vr: (Math.random() - 0.5) * 10, s: 7 + Math.random() * 6, life: 2.2 + Math.random() * 1.2, c: COLORS[(Math.random() * COLORS.length) | 0] })));
    },
    destroy() { cancelAnimationFrame(raf); raf = 0; parts = []; canvas.remove(); },
  };
}
