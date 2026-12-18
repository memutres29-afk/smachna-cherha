import { avatarSvg } from '../ui/avatars.js?v=2c8eee7b54';
import { propSvg } from '../ui/menu-art.js?v=2c8eee7b54';
import { wallSvg, floorSvg } from '../ui/scenes.js?v=2c8eee7b54';
import { dustSpots, reached } from '../ui/wipe.js?v=2c8eee7b54';
import { storyArt } from '../ui/story-art.js?v=2c8eee7b54';
import { themeForLevel } from '../core/themes.js?v=2c8eee7b54';
import { createJuice } from '../ui/juice.js?v=2c8eee7b54';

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
    const spots = dustSpots();
    stage.innerHTML = `<div class="wipe"><button class="dusty" aria-label="Стерти пил з вивіски">${propSvg(b.prop, look())}
      ${spots.map((s, i) => `<span class="dirt d${i % 3}" style="left:${s.x}%;top:${s.y}%"></span>`).join('')}<span class="rag"></span></button>
      <div class="cleanbar"><i></i></div><em class="counter">Чисто: 0%</em></div>`;
    const btn = stage.querySelector('.dusty'), dirt = [...btn.querySelectorAll('.dirt')], rag = btn.querySelector('.rag');
    const gone = new Set();
    let down = false, done = false, lastPuff = 0;
    const clean = (list, e) => {
      let fresh = false;
      for (const i of list) if (!gone.has(i)) { gone.add(i); dirt[i].classList.add('off'); fresh = true; }
      if (!fresh || done) return;
      if (e && e.timeStamp - lastPuff > 140) { lastPuff = e.timeStamp; fx.puff(e.clientX, e.clientY); }
      // the last couple of specks come off by themselves, nobody has to hunt for them
      done = gone.size >= spots.length - 2;
      const share = done ? 1 : gone.size / spots.length;
      stage.querySelector('.cleanbar i').style.transform = `scaleX(${share.toFixed(2)})`;
      stage.querySelector('.counter').textContent = done ? 'Чисто!' : `Чисто: ${Math.round(share * 100)}%`;
      if (done) { dirt.forEach(d => d.classList.add('off')); rag.hidden = true; btn.classList.add('clean'); setTimeout(next, 1100); }
    };
    const rub = e => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
      rag.style.left = x + '%'; rag.style.top = y + '%';
      clean(reached(spots, x, y, 13, r.height / r.width), e);
    };
    btn.onpointerdown = e => { down = true; btn.classList.add('rubbing'); btn.setPointerCapture(e.pointerId); rub(e); };
    btn.onpointermove = e => { if (down && !done) rub(e); };
    btn.onpointerup = btn.onpointercancel = () => { down = false; btn.classList.remove('rubbing'); };
    // keyboard: each press wipes a strip
    btn.onclick = e => { if (e.detail === 0) clean(spots.map((_, i) => i).filter(i => !gone.has(i)).slice(0, 7)); };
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
