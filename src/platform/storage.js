import { MAX_LEVEL } from '../core/level.js';

const KEY = 'foodgame.progress';
const DEFAULT = () => ({ currentLevel: 1 });

export function createStorage(backend, { timeoutMs = 3000 } = {}) {
  return {
    async load() {
      try {
        const raw = await Promise.race([
          backend.get(KEY),
          new Promise((_, reject) => setTimeout(() => reject(new Error('storage timeout')), timeoutMs)),
        ]);
        const data = JSON.parse(raw);
        const lvl = data && data.currentLevel;
        if (Number.isInteger(lvl) && lvl >= 1 && lvl <= MAX_LEVEL) return { currentLevel: lvl };
      } catch { /* fall through to default */ }
      return DEFAULT();
    },
    async save(progress) {
      try {
        await backend.set(KEY, JSON.stringify({ currentLevel: progress.currentLevel }));
      } catch { /* progress loss is not fatal */ }
    },
  };
}

export function localBackend(win = globalThis.window) {
  const ls = () => (win && win.localStorage) || null;
  return {
    async get(key) { const l = ls(); return l ? l.getItem(key) : null; },
    async set(key, value) { const l = ls(); if (l) l.setItem(key, value); },
  };
}
