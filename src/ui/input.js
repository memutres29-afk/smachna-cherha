export function bindInput(root, { onTap, onAction }) {
  const down = e => {
    const tray = e.target.closest('[data-col]');
    if (tray && e.pointerType !== undefined) { e.preventDefault(); onTap(Number(tray.dataset.col)); }
  };
  const click = e => {
    const act = e.target.closest('[data-act]');
    if (act) { onAction(act.dataset.act); return; }
    const tray = e.target.closest('[data-col]');
    if (tray && e.detail === 0) onTap(Number(tray.dataset.col)); // keyboard activation
  };
  root.addEventListener('pointerdown', down);
  root.addEventListener('click', click);
  return () => { root.removeEventListener('pointerdown', down); root.removeEventListener('click', click); };
}
