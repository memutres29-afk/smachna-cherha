// Plays the restaurant tunes with Web Audio. Quiet on purpose: it sits under the game sounds.
import { TUNES, parseLine } from '../core/tunes.js?v=630a90eef0';

const AHEAD = 0.4, EVERY_MS = 120; // notes are queued slightly ahead so a busy frame cannot stutter them

export function createMusic(getContext, getEnabled) {
  let id = null, song = null, timer = 0, step = 0, nextAt = 0, out = null;

  function load(themeId) {
    const t = TUNES[themeId] || TUNES.sushi;
    const at = notes => notes.reduce((m, n) => m.set(n.at, n), new Map());
    return { lead: t.lead, stepSec: 30 / t.bpm, length: t.melody.trim().split(/\s+/).length, melody: at(parseLine(t.melody)), bass: at(parseLine(t.bass)) };
  }
  function note(ctx, freq, start, dur, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(out);
    o.start(start); o.stop(start + dur + 0.02);
  }
  function pump() {
    const ctx = getContext();
    if (!ctx || ctx.state !== 'running' || !song || document.hidden) return;
    if (!out || out.context !== ctx) { out = ctx.createGain(); out.connect(ctx.destination); }
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.08;
    while (nextAt < ctx.currentTime + AHEAD) {
      const i = step % song.length, m = song.melody.get(i), b = i % 4 === 0 && song.bass.get(i / 4);
      // square waves sound much louder than the others at the same level
      if (m) note(ctx, m.freq, nextAt, m.len * song.stepSec * 1.3, song.lead, song.lead === 'square' ? 0.018 : 0.045);
      if (b) note(ctx, b.freq, nextAt, b.len * song.stepSec * 3.2, 'sine', 0.07);
      step += 1;
      nextAt += song.stepSec;
    }
  }
  function silence() {
    clearInterval(timer); timer = 0;
    if (out) { out.disconnect(); out = null; } // drops the notes already queued
  }
  function sync() {
    if (!getEnabled() || !song) return silence();
    if (!timer) timer = setInterval(pump, EVERY_MS);
    pump();
  }
  return {
    play(themeId) {
      if (themeId !== id) { silence(); id = themeId; song = load(themeId); step = 0; nextAt = 0; }
      sync();
    },
    sync,
  };
}
