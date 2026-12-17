// DOM "juice" for serving dishes: floating words, rings, stars and a combo counter. All elements remove themselves.
const WORDS = ['Смачно!', 'Ням!', 'Супер!', 'Клас!', 'Вау!', 'Ідеально!'];
const STAR = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 2l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17l-6 3.400 1.300-6.700-5-4.700 6.800-.8z" fill="#ffc531" stroke="#4a2a18" stroke-width="1.600" stroke-linejoin="round"/></svg>';

export function createJuice(host, { enabled = true } = {}) {
  let combo = 0, comboAt = 0, comboEl = null, comboTimer = 0;
  const add = (cls, html, x, y, ms, style = '') => {
    const el = document.createElement('div');
    el.className = 'jx ' + cls;
    el.style.cssText = `left:${x}px;top:${y}px;${style}`;
    el.innerHTML = html;
    host.appendChild(el);
    setTimeout(() => el.remove(), ms);
    return el;
  };
  return {
    // one dish delivered to a customer at rect r; finished = the customer's whole order is complete
    serve(r, finished, bubbleRect) {
      if (!enabled) return;
      const x = r.left + r.width / 2, y = r.top + r.height * 0.3;
      add('ring', '', x, y, 600);
      add('plus', '+1', x, y - 6, 800);
      if (finished) {
        add('word', WORDS[(Math.random() * WORDS.length) | 0], x, y - 22, 1100);
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2 + Math.random() * .6, d = 40 + Math.random() * 34;
          add('star', STAR, x, y, 900, `--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - 20).toFixed(0)}px;--r:${(Math.random() * 360) | 0}deg`);
        }
      }
      const now = performance.now();
      combo = now - comboAt < 1400 ? combo + 1 : 1;
      comboAt = now;
      if (combo >= 3) {
        if (!comboEl) comboEl = add('combo', '', innerWidth / 2, 92, 1e9);
        comboEl.textContent = 'Комбо ×' + combo;
        comboEl.classList.remove('hit'); void comboEl.offsetWidth; comboEl.classList.add('hit');
        clearTimeout(comboTimer);
        comboTimer = setTimeout(() => { if (comboEl) comboEl.remove(); comboEl = null; }, 1500);
      }
    },
    puff(x, y) { if (enabled) add('ring', '', x, y, 600); },
    // purchase fanfare: rings, a shower of stars and a word at (x, y)
    celebrate(x, y, word = 'Новий бонус!') {
      if (!enabled) return;
      add('ring', '', x, y, 600); add('ring', '', x, y, 900, 'animation-delay:.15s');
      add('word', word, x, y - 30, 1200);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, d = 70 + Math.random() * 60;
        add('star', STAR, x, y, 1000, `--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - 30).toFixed(0)}px;--r:${(Math.random() * 540) | 0}deg`);
      }
    },
    destroy() { clearTimeout(comboTimer); if (comboEl) comboEl.remove(); host.querySelectorAll('.jx').forEach(e => e.remove()); },
  };
}
