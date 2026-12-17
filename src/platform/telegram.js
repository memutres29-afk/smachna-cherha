import { localBackend } from './storage.js';

export function getTelegram(win = globalThis.window) {
  return (win && win.Telegram && win.Telegram.WebApp) || null;
}

export function telegramBackend(webApp) {
  const cs = webApp.CloudStorage;
  return {
    get: key => new Promise((resolve, reject) => {
      cs.getItem(key, (err, value) => (err ? reject(new Error(String(err))) : resolve(value === '' || value == null ? null : value)));
    }),
    set: (key, value) => new Promise((resolve, reject) => {
      cs.setItem(key, value, err => (err ? reject(new Error(String(err))) : resolve()));
    }),
  };
}

export function pickBackend(win = globalThis.window) {
  const tg = getTelegram(win);
  const cloudOk = tg && tg.CloudStorage && (typeof tg.isVersionAtLeast !== 'function' || tg.isVersionAtLeast('6.9'));
  if (tg && tg.initData && cloudOk) return telegramBackend(tg);
  return localBackend(win);
}
