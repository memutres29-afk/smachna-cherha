// Referral without a server. A friend opens your link (?ref=<your id>) and gets a welcome bonus; the game then shows
// them a friend code that only you can redeem (it is signed with your id). Redeeming pays you and counts towards milestones.
const ID = /^[a-z0-9]{6}$/;
const SALT = 'smachna-cherha';
export const REF = {
  inviteeBonus: 100,
  perFriend: 100,
  milestones: { 3: { coins: 250, skin: 'friends' }, 5: { coins: 500 } },
};

export function newUid(rand = Math.random) {
  let s = '';
  while (s.length < 6) s += Math.floor(rand() * 36).toString(36);
  return s;
}

function hash4(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(36).toUpperCase().padStart(4, '0').slice(-4);
}

export const makeFriendCode = (inviterId, inviteeId) => `${inviteeId.toUpperCase()}-${hash4(`${inviterId}:${inviteeId}:${SALT}`)}`;

export function applyInvite(p, refId) {
  if (typeof refId !== 'string' || !ID.test(refId)) return { ok: false, reason: 'bad', progress: p };
  if (p.refBy) return { ok: false, reason: 'already', progress: p };
  if (refId === p.uid) return { ok: false, reason: 'self', progress: p };
  return { ok: true, progress: { ...p, refBy: refId, coins: p.coins + REF.inviteeBonus }, bonus: REF.inviteeBonus };
}

export function redeemFriendCode(p, raw) {
  const m = /^([A-Z0-9]{6})-([A-Z0-9]{4})$/.exec(String(raw || '').trim().toUpperCase());
  if (!m || !p.uid) return { ok: false, reason: 'bad', progress: p };
  const invitee = m[1].toLowerCase();
  if (invitee === p.uid || makeFriendCode(p.uid, invitee) !== `${m[1]}-${m[2]}`) return { ok: false, reason: 'bad', progress: p };
  if (p.friends.includes(invitee)) return { ok: false, reason: 'used', progress: p };
  const friends = [...p.friends, invitee];
  let coins = p.coins + REF.perFriend, owned = p.owned, milestone = null;
  const ms = REF.milestones[friends.length];
  if (ms) {
    milestone = { count: friends.length, ...ms };
    coins += ms.coins;
    if (ms.skin && !owned.includes(ms.skin)) owned = [...owned, ms.skin];
  }
  return { ok: true, reward: REF.perFriend, milestone, progress: { ...p, friends, coins, owned } };
}

export function parseRefParam(search, startParam) {
  const fromUrl = new URLSearchParams(search || '').get('ref');
  const cand = fromUrl || (String(startParam || '').startsWith('ref_') ? String(startParam).slice(4) : '');
  return ID.test(cand) ? cand : null;
}

export const shareLink = (uid, base = 'https://memutres29-afk.github.io/smachna-cherha/') => `${base}?ref=${uid}`;
