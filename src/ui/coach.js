import { STEPS, nextStep } from '../core/tutorial.js?v=a057dbf329';

const READ_MS = 5000;

// Shows the steps over the board without blocking it. bestColumn() picks the stack worth tapping.
export function createCoach(root, { bestColumn, onDone }) {
  let step = 0, timer = 0, dead = false;
  const box = document.createElement('div');
  box.className = 'coach';
  box.setAttribute('role', 'status');
  box.innerHTML = '<p></p><button type="button">Зрозуміло</button>';
  root.appendChild(box);
  const unmark = () => root.querySelectorAll('.coach-on').forEach(el => el.classList.remove('coach-on'));

  function show() {
    clearTimeout(timer); unmark();
    const s = STEPS[step];
    if (!s) { destroy(); onDone(); return; }
    box.querySelector('p').textContent = s.text;
    // only the reading steps need a button; the others wait for the player to act
    box.querySelector('button').hidden = s.until !== 'timeout';
    const target = s.target === 'tray' ? root.querySelectorAll('.tray')[bestColumn()] : s.target && root.querySelector(s.target);
    if (target) target.classList.add('coach-on');
    if (s.until === 'timeout') timer = setTimeout(() => event('timeout'), READ_MS);
  }
  function event(name) {
    if (dead) return;
    const n = nextStep(step, name);
    if (n !== step) { step = n; show(); }
  }
  function destroy() { dead = true; clearTimeout(timer); unmark(); box.remove(); }
  box.querySelector('button').onclick = () => event('ok');
  show();
  return { event, destroy };
}
