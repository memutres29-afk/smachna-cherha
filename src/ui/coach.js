import { STEPS, nextStep } from '../core/tutorial.js?v=2c8eee7b54';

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
    // the helper lesson can be skipped, the first-moves one waits for the player
    box.querySelector('button').hidden = s.until !== 'timeout' && !s.free;
    box.querySelector('button').textContent = s.free ? 'Пропустити' : 'Зрозуміло';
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
  box.querySelector('button').onclick = () => {
    if (!steps[step]?.free) return event('ok');
    destroy(); onDone();
  };
  show();
  return { event, destroy, get free() { return steps[step]?.free || null; } };
}
