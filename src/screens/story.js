import { avatarSvg } from '../ui/avatars.js';
import { propSvg } from '../ui/menu-art.js';
import { wallSvg, floorSvg } from '../ui/scenes.js';
import { storyArt } from '../ui/story-art.js';
import { themeForLevel } from '../core/themes.js';
import { createJuice } from '../ui/juice.js';

const WHO = { myron: { name: 'Пан Мирон', seed: 11 } };

// Plays a list of beats full-screen; calls onDone(results) when finished. Tap the dialogue to advance.
export function playStory(ctx, beats, onDone) {
  const theme = themeForLevel(ctx.progress.currentLevel);
  const host = document.createElement('div');
  host.className = 'story';
  host.innerHTML = `<div class="st-bg"><div class="st-wall">${wallSvg(theme.id)}</div><div class="st-floor">${floorSvg(theme.id)}</div></div>
    <div class="st-stage"></div>
    <div class="st-panel"><div class="st-who"></div><div class="st-box"><b class="st-name"></b><p class="st-text"></p><i class="st-next">Торкніться, щоб продовжити</i></div></div>
    <button class="st-skip">Пропустити</button>`;
  ctx.root.appendChild(host);
  const fx = createJuice(document.body);
  const $ = s => host.querySelector(s);
  const stage = $('.st-stage'), panel = $('.st-panel'), textEl = $('.st-text'), nameEl = $('.st-name'), whoEl = $('.st-who'), nextEl = $('.st-next');
  const results = {};
  let i = -1, typing = null, canAdvance = false, closed = false;

  const scene = b => storyArt(b.art || 'diner', { themeId: theme.id, owned: ctx.progress.owned || [], name: results.dinerName || ctx.progress.dinerName || 'Смачна черга', perk: b.perk });
  const look = () => ({ owned: ctx.progress.owned || [], name: results.dinerName || ctx.progress.dinerName || 'Смачна черга' });
  const stopTyping = () => { if (typing) { clearInterval(typing.timer); textEl.textContent = typing.full; typing = null; } };
  function say(text, who) {
    const c = WHO[who];
    panel.hidden = false;
    whoEl.innerHTML = c ? avatarSvg(c.seed, 'customer') : '';
    whoEl.classList.toggle('gone', !c);
    nameEl.textContent = c ? c.name : '';
    nextEl.style.visibility = 'hidden';
    textEl.textContent = '';
    let n = 0;
    typing = { full: text, timer: setInterval(() => {
      n += 1; textEl.textContent = text.slice(0, n);
      if (n >= text.length) { clearInterval(typing.timer); typing = null; nextEl.style.visibility = 'visible'; }
    }, 22) };
    canAdvance = true;
  }
  function finish() {
    if (closed) return; closed = true;
    stopTyping(); fx.destroy(); host.remove();
    if (onDone) onDone(results);
  }
  function next() {
    stopTyping();
    stage.innerHTML = ''; canAdvance = false;
    i += 1;
    if (i >= beats.length) return finish();
    const b = beats[i];
    host.dataset.beat = b.t;
    if (b.t === 'say') { stage.appendChild(scene(b)); say(b.text, b.who); }
    else if (b.t === 'letter') beatLetter(b);
    else if (b.t === 'tap') beatTap(b);
    else if (b.t === 'choice') beatChoice(b);
    else if (b.t === 'install') beatInstall(b);
    else next();
  }
  function beatLetter(b) {
    panel.hidden = true;
    stage.innerHTML = `<button class="envelope"><span class="flap"></span><span class="body"></span><em>Лист від бабусі</em></button>`;
    const env = stage.firstChild;
    env.onclick = () => {
      env.onclick = null;
      env.classList.add('open');
      setTimeout(() => {
        stage.innerHTML = `<div class="paper"><p></p><i class="st-next">Торкніться, щоб закрити</i></div>`;
        const p = stage.querySelector('p'); let n = 0;
        const t = setInterval(() => { n += 2; p.textContent = b.text.slice(0, n); if (n >= b.text.length) { clearInterval(t); canAdvance = true; } }, 24);
        stage.firstChild.onclick = () => { if (n < b.text.length) { clearInterval(t); p.textContent = b.text; n = 1e9; canAdvance = true; } else next(); };
      }, 650);
    };
  }
  function beatTap(b) {
    say(b.text, b.who); canAdvance = false;
    stage.innerHTML = `<button class="dusty">${propSvg(b.prop, look())}<span class="dust"></span><em class="counter"></em></button>`;
    const btn = stage.firstChild, dust = btn.querySelector('.dust'), cnt = btn.querySelector('.counter');
    let hits = 0;
    cnt.textContent = `0/${b.need}`;
    btn.onclick = e => {
      if (hits >= b.need) return;
      hits += 1;
      dust.style.opacity = String(1 - hits / b.need);
      cnt.textContent = `${hits}/${b.need}`;
      btn.classList.remove('wipe'); void btn.offsetWidth; btn.classList.add('wipe');
      fx.puff(e.clientX, e.clientY);
      if (hits >= b.need) { btn.classList.add('clean'); setTimeout(next, 900); }
    };
  }
  function beatChoice(b) {
    say(b.text, b.who); canAdvance = false;
    stage.innerHTML = `<div class="choices">${b.options.map((o, k) => `<button class="btn ok" data-k="${k}">${o.label}</button>`).join('')}</div>`;
    stage.firstChild.prepend(scene({ art: 'name' }));
    stage.onclick = e => {
      const btn = e.target.closest('[data-k]'); if (!btn) return;
      stage.onclick = null;
      results[b.key] = b.options[btn.dataset.k].value;
      btn.classList.add('picked');
      const r = btn.getBoundingClientRect(); fx.celebrate(r.left + r.width / 2, r.top, 'Обрано!');
      setTimeout(next, 700);
    };
  }
  function beatInstall(b) {
    panel.hidden = true;
    stage.innerHTML = `<div class="install">${propSvg(b.id, look())}<button class="btn ok big">Встановити</button></div>`;
    const wrap = stage.firstChild, btn = wrap.querySelector('button');
    btn.onclick = () => {
      btn.onclick = null; btn.hidden = true;
      wrap.classList.add('placed');
      const r = wrap.querySelector('svg').getBoundingClientRect();
      fx.celebrate(r.left + r.width / 2, r.top + r.height / 2, 'Готово!');
      setTimeout(next, 1100);
    };
  }

  host.onclick = e => {
    if (e.target.closest('.st-skip')) { results.skipped = true; return finish(); }
    if (typing) { stopTyping(); nextEl.style.visibility = 'visible'; return; }
    if (canAdvance && (e.target.closest('.st-panel') || e.target.closest('.paper'))) next();
  };
  next();
}
