// Invites are counted by the game server: a friend opens your Telegram link, and when they reach level `atLevel`
// you are both paid, with nothing to send back.
export const REF = {
  atLevel: 3,
  inviteeBonus: 100,
  perFriend: 250,
  milestones: { 3: { coins: 400, skin: 'friends' }, 5: { coins: 1000 } },
};

export function newUid(rand = Math.random) {
  let s = '';
  while (s.length < 6) s += Math.floor(rand() * 36).toString(36);
  return s;
}

export const shareLink = (uid, base = 'https://t.me/game_sushi_bot/play') => `${base}?startapp=ref_${uid}`;
// for a public post: the newcomer also gets the Threads gift
export const threadsLink = uid => shareLink(uid).replace('=ref_', '=threads_');
