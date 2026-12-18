// The link to the game server (Telegram only). Actions are queued on the phone and sent in order, so play goes on
// without a connection; the server's answer is the truth about coins and purchases.
export const API = 'https://smachna-bot.vysota-pro.workers.dev';
const MAX_QUEUE = 500, BATCH = 50, RETRY_MS = 20000, SOON_MS = 600;

export function createOnline({ initData, userId, getProgress, onState, url = API, fetchFn = (...a) => fetch(...a), storage = globalThis.localStorage, now = () => Date.now() }) {
  const key = `foodgame.queue:${userId}`;
  let queue = [], busy = false, timer = null, serial = 0;
  try { queue = JSON.parse(storage.getItem(key)) || []; } catch { queue = []; }
  const keep = () => { try { storage.setItem(key, JSON.stringify(queue)); } catch { /* full or private mode */ } };
  const later = ms => { clearTimeout(timer); timer = setTimeout(flush, ms); };

  async function flush() {
    clearTimeout(timer);
    if (busy) return;
    busy = true;
    const sent = queue.slice(0, BATCH);
    try {
      const r = await fetchFn(`${url}/api/sync`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData, progress: getProgress(), actions: sent }) });
      if (!r.ok) throw new Error(`sync ${r.status}`);
      const data = await r.json();
      const done = new Set(sent.map(a => a.id));
      queue = queue.filter(a => !done.has(a.id));
      keep();
      // with actions still waiting, the phone is ahead of the server: apply only a complete answer
      if (queue.length) later(0); else onState(data.state, data);
    } catch { later(RETRY_MS); }
    busy = false;
  }

  return {
    push(action) {
      queue.push({ ...action, id: `${now().toString(36)}-${(serial++).toString(36)}-${Math.random().toString(36).slice(2, 7)}` });
      if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE);
      keep();
      later(SOON_MS);
    },
    flush,
    async top() {
      const r = await fetchFn(`${url}/api/top`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initData }) });
      if (!r.ok) throw new Error(`top ${r.status}`);
      return r.json();
    },
    stop() { clearTimeout(timer); },
    pending: () => queue.length,
  };
}
