// The first-level walkthrough: what each hint says, what it points at and what moves it on.
export const STEPS = [
  { text: 'Гість чекає на страву з бульбашки. Торкніться підсвіченого стовпчика.', target: 'tray', until: 'place' },
  { text: 'Страва їде по стрічці сама. Гість забере її, коли вона проїде повз.', target: null, until: 'serve' },
  { text: 'Місць на стрічці обмаль. Якщо вона переповниться, рівень програно.', target: '.beltcap', until: 'timeout' },
  { text: 'Що швидше нагодуєте всіх, то більше зірок. Смачної гри!', target: '.starmeter', until: 'timeout' },
];
export const nextStep = (step, event) => (event === 'ok' || STEPS[step]?.until === event ? step + 1 : step);
export const needsTutorial = (levelNumber, progress) => levelNumber === 1 && !progress.tutorialDone;
