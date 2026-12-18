// One short looping tune per restaurant, written as note names so it can be read and edited.
// melody: one token per eighth note; bass: one token per half bar. "-" holds, "." rests.
export const TUNES = {
  // koto-like, the Japanese in scale
  sushi: { bpm: 84, lead: 'triangle', melody: `
    A4 . B4 C5 E5 - . .   F5 E5 C5 B4 A4 - . .   E5 . F5 E5 C5 - B4 .   A4 B4 C5 B4 A4 - - .
    E5 - F5 A5 F5 E5 C5 .  B4 C5 E5 - . . . .    C5 B4 A4 . F4 A4 B4 .  A4 - - - . . . .`,
  bass: 'A2 E3 F2 E3 A2 E3 F2 E3 A2 F2 E3 A2 F2 E3 A2 E3' },
  // tarantella
  pizza: { bpm: 132, lead: 'triangle', melody: `
    E5 A5 G#5 A5 E5 C5 A4 .   D5 F5 E5 D5 C5 E5 B4 .   E5 A5 G#5 A5 E5 C5 A4 .   B4 C5 D5 B4 A4 - . .
    C5 C5 E5 E5 G5 - E5 .     F5 F5 D5 D5 B4 - G4 .    C5 E5 A5 E5 D5 F5 E5 D5   C5 B4 A4 G#4 A4 - . .`,
  bass: 'A2 E3 D3 E3 A2 E3 E3 A2 C3 G2 D3 G2 A2 D3 E3 A2' },
  // mariachi bounce
  tacos: { bpm: 120, lead: 'square', melody: `
    D5 B4 D5 G5 - . D5 .   E5 D5 C5 A4 D5 - . .   D5 B4 D5 G5 - . B5 .   A5 G5 F#5 A5 G5 - . .
    B4 C5 D5 . D5 . E5 D5  C5 . A4 . F#4 - . .    B4 C5 D5 . G5 . F#5 E5  D5 C5 A4 F#4 G4 - . .`,
  bass: 'G2 D3 C3 D3 G2 D3 D3 G2 G2 D3 D3 A2 G2 C3 D3 G2' },
  // music box
  desserts: { bpm: 96, lead: 'sine', melody: `
    E6 . G5 . C6 - . .   D6 . G5 . B5 - . .   C6 B5 A5 . E5 . A5 .   G5 - - . . . . .
    A5 . C6 . F6 E6 D6 . G5 . B5 . E6 D6 C6 . F5 . A5 . D6 C6 B5 .   C6 - - - . . . .`,
  bass: 'C3 G3 G2 D3 A2 E3 C3 G3 F2 C3 E2 B2 D3 G2 C3 G3' },
  // jukebox rock'n'roll
  burgers: { bpm: 138, lead: 'square', melody: `
    C5 E5 G5 A5 A#5 A5 G5 E5   C5 . C5 D#5 E5 - . .   F5 A5 C6 D6 D#6 D6 C6 A5   G5 E5 C5 . C5 - . .
    G5 . G5 F5 D5 . D5 .       F5 . F5 D#5 C5 . C5 .  E5 G5 C5 E5 G5 A5 G5 E5    C5 - . G4 C5 - . .`,
  bass: 'C3 G2 C3 G2 F2 C3 C3 G2 G2 D3 F2 C3 C3 E3 C3 C3' },
  // calypso
  fruit: { bpm: 108, lead: 'triangle', melody: `
    A5 . C6 A5 . F5 G5 .   A5 . A#5 . G5 - . .    G5 . A#5 G5 . E5 F5 .   G5 . A5 . F5 - . .
    C5 F5 . A5 . C6 . A5   D6 . C6 A#5 . A5 G5 .  A5 . F5 D5 . G5 E5 .    F5 - . C5 F5 - . .`,
  bass: 'F2 C3 F2 C3 C3 G2 C3 F2 F2 A2 A#2 C3 D3 C3 F2 F2' },
  // pentatonic, calm
  noodles: { bpm: 92, lead: 'sine', melody: `
    D5 - E5 F#5 A5 - . .   B5 A5 F#5 E5 D5 - . .   F#5 - A5 B5 D6 - B5 .   A5 - - - . . . .
    D6 - B5 A5 F#5 - E5 .  D5 E5 F#5 A5 E5 - . .   B4 D5 E5 . F#5 E5 D5 .  D5 - - - . . . .`,
  bass: 'D3 A2 B2 D3 D3 B2 A2 E3 B2 F#3 D3 A2 G2 A2 D3 D3' },
  // easy morning
  breakfast: { bpm: 100, lead: 'triangle', melody: `
    G4 B4 D5 - E5 D5 B4 .   C5 - E5 - D5 - . .   B4 D5 G5 - F#5 E5 D5 .   E5 D5 B4 A4 G4 - . .
    E5 . E5 G5 - E5 D5 .    C5 . C5 E5 - C5 B4 . A4 B4 C5 . D5 . F#5 .   G5 - - . . . . .`,
  bass: 'G2 D3 C3 D3 G2 B2 C3 G2 C3 G2 A2 E3 A2 D3 G2 D3' },
};

const SEMITONE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

// Returns notes as {at, len, freq}, with `at` and `len` counted in tokens.
export function parseLine(line) {
  const notes = [];
  let open = null;
  line.trim().split(/\s+/).forEach((token, at) => {
    if (token === '-') { if (open) open.len += 1; return; }
    open = null;
    if (token === '.') return;
    const m = /^([A-G]#?)([1-7])$/.exec(token);
    if (!m) throw new Error(`bad note "${token}"`);
    const midi = SEMITONE[m[1]] + 12 * (Number(m[2]) + 1);
    open = { at, len: 1, freq: 440 * 2 ** ((midi - 69) / 12) };
    notes.push(open);
  });
  return notes;
}
