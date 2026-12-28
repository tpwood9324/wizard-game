// ============================================================ WHAT EACH CLASS IS FOR. Only sorts the lists of classes. Nothing here changes a spell, a bot or who may pick what.
// Every class is in one group. The order here is the order on screen
// n: the group's name      w: how many portraits wide it is on the class select screen
const ROLES = {
  damage: { n: 'Damage', w: 4, k: ['fire', 'storm', 'necro', 'venom', 'blood', 'hunt', 'card', 'bomb', 'paper', 'dream'] },
  melee: { n: 'Melee', w: 3, k: ['blade', 'glass', 'fist', 'drake', 'wolf', 'carver', 'tickle', 'music'] },
  zone: { n: 'Zone control', w: 3, k: ['ice', 'earth', 'water', 'gravity', 'craft', 'lore', 'rift', 'swarm'] },
  trick: { n: 'Trickster', w: 3, k: ['void', 'time', 'thread', 'angler', 'paint', 'food', 'puzzle', 'umbra'] },
  support: { n: 'Support', w: 3, k: ['lamp', 'smith', 'marrow', 'tea', 'divine', 'tile', 'holy', 'nature'] }
};
// a second thing the class is good at, shown after its group
const ROLE_ALSO = {
  necro: 'zone', venom: 'zone', bomb: 'zone', paper: 'trick',
  dream: 'trick', carver: 'trick', tickle: 'trick', music: 'support',
  gravity: 'trick', lore: 'trick', rift: 'trick', swarm: 'trick',
  time: 'support', angler: 'zone', puzzle: 'zone', paint: 'support',
  umbra: 'damage',
  holy: 'damage', nature: 'zone', divine: 'trick', tile: 'zone'
};
// a class nobody has sorted yet still has to be on screen, so it goes in with Damage
for (const k in SCHOOLS) if (!Object.values(ROLES).some(r => r.k.includes(k))) ROLES.damage.k.push(k);
// the screens that list classes take their column widths from w above, so a group can grow without touching the page
document.documentElement.style.setProperty('--roles', Object.values(ROLES).map(r => r.w + 'fr').join(' '));
const roleKeys = () => Object.values(ROLES).flatMap(r => r.k);
const roleOf = k => Object.keys(ROLES).find(r => ROLES[r].k.includes(k));
const roleText = k => ROLES[roleOf(k)].n + (ROLE_ALSO[k] ? ', some ' + ROLES[ROLE_ALSO[k]].n.toLowerCase() : '');
// every group as a heading and its classes. tile: turns a class into a button. only: leaves out the classes it says no to
function byRole(tile, only) {
  let h = '';
  for (const r in ROLES) {
    const L = ROLES[r].k.filter(k => !only || only(k));
    if (L.length) h += `<div class="pg" role="group" aria-label="${ROLES[r].n}" style="--w:${ROLES[r].w}"><h4>${ROLES[r].n}</h4>${L.map(tile).join('')}</div>`;
  }
  return h;
}
