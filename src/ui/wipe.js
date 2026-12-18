// Dust on the sign: clumps in percent of the sign picture, and which of them a rag at (x, y) reaches.
export function dustSpots() {
  const spots = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 7; col++) {
      // fixed jitter keeps the clumps irregular but the same every time
      const j = ((row * 7 + col) * 37) % 11 - 5;
      spots.push({ x: 14 + col * 12 + j * 0.6, y: 42 + row * 17 + j });
    }
  }
  return spots;
}
// height/width of the picture: distances are measured in percent of its width
export function reached(spots, x, y, radius, ratio) {
  return spots.map((s, i) => (Math.hypot(s.x - x, (s.y - y) * ratio) <= radius ? i : -1)).filter(i => i >= 0);
}
