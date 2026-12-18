// A guest who was fed quickly leaves a tip when they go. Cosmetic to the rules: it only adds coins on a win.
const SECONDS_PER_DISH = 0.9, HEAD_START_MS = 8000;

// Fair to a busy table: the more guests share the belt, the longer each may be kept.
export const isFast = (dishes, guests, stayMs) => stayMs <= HEAD_START_MS + dishes * guests * SECONDS_PER_DISH * 1000;
export const tipValue = level => Math.min(40, 3 + Math.floor(level / 4));
// more guests than a level can have cannot have tipped (the server checks against this)
export const mostGuests = totalDishes => Math.ceil(totalDishes / 18) + 8;
