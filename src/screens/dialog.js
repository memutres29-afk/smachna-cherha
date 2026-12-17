// Small modal card. buttons: [{ label, act, cls }]. Calls onAction(act) and closes on any button.
export function showDialog(root, { title, html, buttons }, onAction) {
  const host = document.createElement('div');
  host.className = 'overlay dialog';
  host.innerHTML = `<div class="card"><h2>${title}</h2><div class="dlg-body">${html}</div>${buttons.map(b => `<button class="btn ${b.cls || 'ok'}" data-d="${b.act}">${b.label}</button>`).join('')}</div>`;
  host.onclick = e => {
    const b = e.target.closest('[data-d]');
    if (!b) return;
    host.remove();
    if (onAction) onAction(b.dataset.d);
  };
  root.appendChild(host);
  return host;
}
