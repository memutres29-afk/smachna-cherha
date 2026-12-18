import { STEPS, nextStep } from '../core/tutorial.js?v=a3e101af84';

const READ_MS = 5000;

// Shows the steps over the board without blocking it. bestColumn() picks the stack worth tapping.
export function createCoach(root, { steps = STEPS, bestColumn, onDone }) {
  let step = 0, timer = 0, dead = false;
  const box = document.createElement('div');
  box.className = 'coach';
  box.setAttribute('role', 'status');
  box.innerHTML = '<p></p><button type="button">Зрозуміло</button>';
  root.appendChild(box);
  const unmark = () => root.querySelectorAll('.coach-on').forEach(el => el.classList.remove('coach-on'));

  function show() {
    clearTimeout(timer); unmark();
    const s = steps[step];
    if (!s) { destroy(); onDone(); return; }
    box.querySelector('p').textContent = s.text;
    // only the reading steps need a button; the others wait for the player to act
    // only the reading steps have a button: the others, helpers included, have to be done
    box.querySelector('button').hidden = s.until !== 'timeout';
    const target = s.target === 'tray' ? root.querySelectorAll('.tray')[bestColumn()] : s.target && root.querySelector(s.target);
    if (target) target.classList.add('coach-on');
    if (s.until === 'timeout') timer = setTimeout(() => event('timeout'), READ_MS);
  }
  function event(name) {
    if (dead) return;
    const n = nextStep(step, name, steps);
    if (n !== step) { step = n; show(); }
  }
  function destroy() { dead = true; clearTimeout(timer); unmark(); box.remove(); }
  box.querySelector('button').onclick = () => event('ok');
  // while a helper cannot be tried yet (nothing on the belt), say what to do first and point at a stack
  function need(text) {
    const s = steps[step];
    if (dead || !s?.free) return;
    const want = text || s.text;
    if (box.querySelector('p').textContent === want) return;
    box.querySelector('p').textContent = want;
    unmark();
    const target = root.querySelector(text ? '.tray:not(.empty):not(.locked)' : s.target);
    if (target) target.classList.add('coach-on');
  }
  show();
  return { event, destroy, need, get free() { return steps[step]?.free || null; } };
}
