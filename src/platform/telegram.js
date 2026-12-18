import { localBackend } from './storage.js?v=85f687a556';

export function getTelegram(win = globalThis.window) {
  return (win && win.Telegram && win.Telegram.WebApp) || null;
}

// CloudStorage accepts keys of A-Z a-z 0-9 _ - only (our key has a dot) and values of at most 4096 characters.
const CHUNK = 4000;
const cloudKey = key => key.replace(/[^A-Za-z0-9_-]/g, '_');

export function telegramBackend(webApp) {
  const cs = webApp.CloudStorage;
  const getItem = key => new Promise((resolve, reject) => {
    cs.getItem(key, (err, value) => (err ? reject(new Error(String(err))) : resolve(value === '' || value == null ? null : value)));
  });
  const setItem = (key, value) => new Promise((resolve, reject) => {
    cs.setItem(key, value, err => (err ? reject(new Error(String(err))) : resolve()));
  });
  return {
    async get(name) {
      const key = cloudKey(name), head = await getItem(key);
      const split = /^chunks:(\d+)$/.exec(head || '');
      if (!split) return head;
      const parts = [];
      for (let i = 1; i <= Number(split[1]); i++) parts.push(await getItem(`${key}_${i}`));
      return parts.join('');
    },
    async set(name, value) {
      const key = cloudKey(name);
      if (value.length <= CHUNK) return setItem(key, value);
      const count = Math.ceil(value.length / CHUNK);
      for (let i = 1; i <= count; i++) await setItem(`${key}_${i}`, value.slice((i - 1) * CHUNK, i * CHUNK));
      return setItem(key, `chunks:${count}`);
    },
  };
}

// The phone's storage is shared by every Telegram account signed in on it, so each account gets its own key.
const accountBackend = (base, id) => ({
  get: key => base.get(`${key}:${id}`),
  set: (key, value) => base.set(`${key}:${id}`, value),
});

export function pickBackend(win = globalThis.window) {
  const tg = getTelegram(win);
  const cloudOk = tg && tg.CloudStorage && (typeof tg.isVersionAtLeast !== 'function' || tg.isVersionAtLeast('6.9'));
  // the device copy is kept as well, so progress survives a cloud that is down or slow
  const id = tg && tg.initData && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id;
  const device = localBackend(win);
  // `shared` is the copy older versions wrote for whoever was signed in; it is trusted only for its own player
  if (tg && tg.initData && cloudOk) return { ...telegramBackend(tg), local: id ? accountBackend(device, id) : device, shared: id ? device : undefined };
  return id ? accountBackend(device, id) : device;
}
