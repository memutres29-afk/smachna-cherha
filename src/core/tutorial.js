// The first-level walkthrough: what each hint says, what it points at and what moves it on.
export const STEPS = [
  { text: 'Гість чекає на страву з бульбашки. Торкніться підсвіченого стовпчика.', target: 'tray', until: 'place' },
  { text: 'Страва їде по стрічці сама. Гість забере її, коли вона проїде повз.', target: null, until: 'serve' },
  { text: 'Місць на стрічці обмаль. Якщо вона переповниться, рівень програно.', target: '.beltcap', until: 'timeout' },
  { text: 'Що швидше нагодуєте всіх, то більше зірок. Смачної гри!', target: '.starmeter', until: 'timeout' },
];
// Then every player tries each helper once for free: `free` names the one the step hands out.
export const HELPER_STEPS = [
  { text: 'У вас є помічники. Натисніть ⚡ і спробуйте «Скасувати хід»: зараз це безкоштовно.', target: '.boost', free: 'undo', until: 'used-undo' },
  { text: 'Тепер ⚡ і «Перемішати»: потрібні страви опиняться зверху. Теж безкоштовно.', target: '.boost', free: 'shuffle', until: 'used-shuffle' },
  { text: 'І останній: ⚡ та «Очистити стрічку», коли на ній тісно. Безкоштовно.', target: '.boost', free: 'clear', until: 'used-clear' },
  { text: 'Готово! Далі помічники коштують монет.', target: '.boost', until: 'timeout' },
];
export const lessonFor = (levelNumber, progress) => [...(needsTutorial(levelNumber, progress) ? STEPS : []), ...(progress.helpersTried ? [] : HELPER_STEPS)];
export const nextStep = (step, event, steps = STEPS) => (event === 'ok' || steps[step]?.until === event ? step + 1 : step);
export const needsTutorial = (levelNumber, progress) => levelNumber === 1 && !progress.tutorialDone;
