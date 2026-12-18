import { MAX_LEVEL } from '../core/level.js?v=85f687a556';
import { UPGRADES, DINER_NAMES } from '../core/meta.js?v=85f687a556';

const KEY = 'foodgame.progress';

export const DEFAULT_PROGRESS = () => ({
  currentLevel: 1, maxUnlocked: 1, stars: {}, mastery: {}, sound: true, music: true, haptics: true, reducedMotion: false,
  coins: 0, served: {}, streak: { last: null, day: 0 }, skin: 'default', owned: ['default'], storySeen: false, tutorialDone: false, helpersTried: false,
  uid: '', fails: {}, refBy: null, friends: [], dinerName: '', seen: [], savedAt: 0, weekly: { id: 0, done: 0 },
});

const validLevel = n => Number.isInteger(n) && n >= 1 && n <= MAX_LEVEL;

export function migrateProgress(raw) {
  const p = DEFAULT_PROGRESS();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return p;
  if (Number.isFinite(raw.savedAt) && raw.savedAt > 0) p.savedAt = raw.savedAt;
  if (validLevel(raw.currentLevel)) p.currentLevel = raw.currentLevel;
  p.maxUnlocked = validLevel(raw.maxUnlocked) ? Math.max(raw.maxUnlocked, p.currentLevel) : p.currentLevel;
  if (raw.stars && typeof raw.stars === 'object' && !Array.isArray(raw.stars)) {
    for (const [k, v] of Object.entries(raw.stars)) {
      if (validLevel(Number(k)) && String(Number(k)) === k && (v === 1 || v === 2 || v === 3)) p.stars[k] = v;
    }
  }
  if (raw.fails && typeof raw.fails === 'object' && !Array.isArray(raw.fails)) {
    for (const [k, v] of Object.entries(raw.fails)) if (validLevel(Number(k)) && Number.isInteger(v) && v > 0) p.fails[k] = Math.min(99, v);
  }
  for (const k of ['sound', 'music', 'haptics', 'reducedMotion', 'storySeen', 'tutorialDone', 'helpersTried']) if (typeof raw[k] === 'boolean') p[k] = raw[k];
  if (Number.isFinite(raw.coins) && raw.coins > 0) p.coins = Math.min(1e9, Math.floor(raw.coins));
  if (raw.served && typeof raw.served === 'object' && !Array.isArray(raw.served)) {
    for (const [k, v] of Object.entries(raw.served)) if (/^[a-z]+:\d{1,2}$/.test(k) && Number.isFinite(v) && v > 0) p.served[k] = Math.min(1e9, Math.floor(v));
  }
  if (raw.mastery && typeof raw.mastery === 'object' && !Array.isArray(raw.mastery)) {
    for (const [k, v] of Object.entries(raw.mastery)) if (/^[a-z]+$/.test(k) && (v === 1 || v === 2 || v === 3)) p.mastery[k] = v;
  }
  const wk = raw.weekly;
  if (wk && Number.isInteger(wk.id) && wk.id > 0 && Number.isInteger(wk.done) && wk.done >= 0 && wk.done <= 5) p.weekly = { id: wk.id, done: wk.done };
  const st = raw.streak;
  if (st && typeof st.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(st.last) && Number.isInteger(st.day) && st.day >= 1 && st.day <= 7) p.streak = { last: st.last, day: st.day };
  if (Array.isArray(raw.owned)) for (const id of raw.owned) if (typeof id === 'string' && UPGRADES.some(u => u.id === id.replace(/:[23]$/, '')) && !p.owned.includes(id)) p.owned.push(id);
  const ID = /^[a-z0-9]{6}$/;
  if (typeof raw.uid === 'string' && ID.test(raw.uid)) p.uid = raw.uid;
  if (typeof raw.refBy === 'string' && ID.test(raw.refBy)) p.refBy = raw.refBy;
  if (Array.isArray(raw.friends)) for (const f of raw.friends) if (typeof f === 'string' && ID.test(f) && !p.friends.includes(f) && p.friends.length < 500) p.friends.push(f);
  if (typeof raw.dinerName === 'string' && DINER_NAMES.includes(raw.dinerName)) p.dinerName = raw.dinerName;
  if (Array.isArray(raw.seen)) for (const k of raw.seen) if (typeof k === 'string' && /^[a-z0-9:_-]{1,24}$/.test(k) && !p.seen.includes(k) && p.seen.length < 40) p.seen.push(k);
  if (typeof raw.skin === 'string' && p.owned.includes(raw.skin) && UPGRADES.some(u => u.id === raw.skin && u.kind === 'belt')) p.skin = raw.skin;
  return p;
}

export function createStorage(backend, { timeoutMs = 3000, debounceMs = 500 } = {}) {
  let timer = null, pending = null, loadedOk = false, deviceAt = 0;
  // Optional second copy on the device (Telegram: cloud + localStorage). The newer copy wins.
  const readDevice = async () => {
    try {
      const raw = backend.local && await backend.local.get(KEY);
      return raw ? migrateProgress(JSON.parse(raw)) : null;
    } catch { return null; }
  };
  const readShared = async uid => {
    try {
      const raw = uid && backend.shared && await backend.shared.get(KEY);
      const p = raw ? migrateProgress(JSON.parse(raw)) : null;
      return p && p.uid === uid ? p : null;
    } catch { return null; }
  };
  const writeDevice = async p => { try { if (backend.local) await backend.local.set(KEY, JSON.stringify(p)); } catch { /* full or private mode */ } };
  const stamp = progress => ({ ...migrateProgress(progress), savedAt: Date.now() });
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
    const served = { ...a.served };
    for (const [k, v] of Object.entries(b.served)) served[k] = Math.max(served[k] || 0, v);
    const mastery = { ...a.mastery };
    for (const [k, v] of Object.entries(b.mastery)) mastery[k] = Math.max(mastery[k] || 0, v);
    return { ...b, mastery, currentLevel: Math.max(a.currentLevel, b.currentLevel), maxUnlocked: Math.max(a.maxUnlocked, b.maxUnlocked), stars, served,
      coins: Math.max(a.coins, b.coins), owned: [...new Set([...a.owned, ...b.owned])],
      friends: [...new Set([...a.friends, ...b.friends])], seen: [...new Set([...a.seen, ...b.seen])],
      uid: b.uid || a.uid, refBy: b.refBy || a.refBy, dinerName: b.dinerName || a.dinerName };
  };
  const write = async progress => {
    try {
      let out = stamp(progress);
      await writeDevice(out);
      if (!loadedOk) {
        // The first load failed: never overwrite what we could not read. Retry the read and merge, or skip.
        try {
          const remote = await read();
          if (!deviceAt || remote.savedAt > deviceAt) out = merge(remote, out);
          loadedOk = true;
        } catch { return; }
      }
      await backend.set(KEY, JSON.stringify(out));
    } catch { /* progress loss is not fatal */ }
  };
  return {
    async load() {
      const device = await readDevice();
      try {
        const remote = await read();
        loadedOk = true;
        const own = device || await readShared(remote.uid);
        return own && own.savedAt > remote.savedAt ? own : remote;
      } catch {
        if (!device) return DEFAULT_PROGRESS();
        deviceAt = device.savedAt;
        return device;
      }
    },
    save: write,
    saveSoon(progress) {
      pending = progress;
      writeDevice(stamp(progress)); // at once: the app may be closed before the debounce fires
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
