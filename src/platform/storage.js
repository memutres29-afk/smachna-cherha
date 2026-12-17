import { MAX_LEVEL } from '../core/level.js';

const KEY = 'foodgame.progress';

export const DEFAULT_PROGRESS = () => ({ currentLevel: 1, maxUnlocked: 1, stars: {}, sound: true, haptics: true, reducedMotion: false });

const validLevel = n => Number.isInteger(n) && n >= 1 && n <= MAX_LEVEL;

export function migrateProgress(raw) {
  const p = DEFAULT_PROGRESS();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return p;
  if (validLevel(raw.currentLevel)) p.currentLevel = raw.currentLevel;
  p.maxUnlocked = validLevel(raw.maxUnlocked) ? Math.max(raw.maxUnlocked, p.currentLevel) : p.currentLevel;
  if (raw.stars && typeof raw.stars === 'object' && !Array.isArray(raw.stars)) {
    for (const [k, v] of Object.entries(raw.stars)) {
      if (validLevel(Number(k)) && String(Number(k)) === k && (v === 1 || v === 2 || v === 3)) p.stars[k] = v;
    }
  }
  for (const k of ['sound', 'haptics', 'reducedMotion']) if (typeof raw[k] === 'boolean') p[k] = raw[k];
  return p;
}

export function createStorage(backend, { timeoutMs = 3000, debounceMs = 500 } = {}) {
  let timer = null, pending = null, loadedOk = false;
  const read = async () => {
    const raw = await Promise.race([
      backend.get(KEY),
      new Promise((_, reject) => setTimeout(() => reject(new Error('storage timeout')), timeoutMs)),
    ]);
    return migrateProgress(JSON.parse(raw));
  };
  const merge = (a, b) => {
    const stars = { ...a.stars };
    for (const [k, v] of Object.entries(b.stars)) stars[k] = Math.max(stars[k] || 0, v);
    return { ...b, currentLevel: Math.max(a.currentLevel, b.currentLevel), maxUnlocked: Math.max(a.maxUnlocked, b.maxUnlocked), stars };
  };
  const write = async progress => {
    try {
      let out = migrateProgress(progress);
      if (!loadedOk) {
        // The first load failed: never overwrite what we could not read. Retry the read and merge, or skip.
        try { out = merge(await read(), out); loadedOk = true; } catch { return; }
      }
      await backend.set(KEY, JSON.stringify(out));
    } catch { /* progress loss is not fatal */ }
  };
  return {
    async load() {
      try { const p = await read(); loadedOk = true; return p; } catch { return DEFAULT_PROGRESS(); }
    },
    save: write,
    saveSoon(progress) {
      pending = progress;
      clearTimeout(timer);
      timer = setTimeout(() => { const p = pending; pending = null; write(p); }, debounceMs);
    },
    async flush() {
      clearTimeout(timer);
      if (pending) { const p = pending; pending = null; await write(p); }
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
