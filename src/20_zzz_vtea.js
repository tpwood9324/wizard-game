// ============================================================ THE TEA WITCH: names, numbers and pictures only
// What she carries is in 66_zzztea.js. The potions and her other spells are in 86_zzm_tea.js, Storm in a Teacup is in 86_zzn_teastorm.js and the class select scene is in 93_scenes_ztea.js
Object.assign(EL, { tea: { c: '#f0a84a', c2: '#ffe9c4', dk: '#3a2414' } });
{ const e = EL.tea; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }

Object.assign(SCHOOLS, {
  tea: { name: 'Tea Witch', blurb: 'Leaves potions standing around the arena for her team to pick up. The longer one steeps, the stronger it gets. Enemies can kick a pot over, but some of them are traps, and they all look the same from the other side. Whatever she brewed last flavours what she throws.', start: ['hotbrew', 'mendtea', 'bitterbrew'], hp: 15, helps: 1 }
});
SKIN.staff.own.tea = { n: 'Teapot', o: ['Rose china', 'Brown Betty', 'Cast iron', 'Copper kettle', 'Glass pot', 'Little cauldron'] };

// A potion that has just been put down works at full strength. STEEP_FOR seconds later it is STEEP_UP times as strong
const STEEP_FOR = 10, STEEP_UP = 1.5, POTS_MOST = 6;
// good: for her team. Everything else is a trap. glyph: the picture over the pot, which only her team sees
const BREWS = {
  mendtea: { n: 'Mending Tea', col: '#4dff8f', good: 1, glyph: 'twHeart' },
  barktea: { n: 'Ironbark Tea', col: '#e09a4a', good: 1, glyph: 'twBark' },
  moonmilk: { n: 'Moonmilk', col: '#b4c4ff', good: 1, glyph: 'twMoon' },
  dragonchai: { n: 'Dragon Chai', col: '#ff5a2e', good: 1, glyph: 'twFlame' },
  mintrush: { n: 'Mint Rush', col: '#4af0dc', good: 1, glyph: 'twMint' },
  bitterbrew: { n: 'Bitter Brew', col: '#b45aff', glyph: 'twSkull' },
  chamomile: { n: 'Sleepy Chamomile', col: '#ffe04a', glyph: 'twSleep' },
  gingerfizz: { n: 'Ginger Fizz', col: '#ff8fc0', glyph: 'twFizz' }
};
for (const k in BREWS) { BREWS[k].l = colLin(BREWS[k].col); }

// mend: health it gives a teammate it hits. reach: how far away a pot can be put down
Object.assign(SPELLS, {
  // ---- main spells: potions, thrown
  hotbrew: { name: 'Hot Brew', el: 'tea', cat: 'pri', kind: 'bolt', cd: .74, mana: 0, dmg: 28, mend: 15, speed: 30, r: .28, g: 15, zero: 15, lob: 1, splash: 2.5, look: 'flask', price: 200, d: 'Lob a bottle that bursts. Enemies are scalded and teammates in the splash are healed. It takes on the flavour of whatever potion you brewed last.' },
  saucers: { name: 'Flying Saucers', el: 'tea', cat: 'pri', kind: 'bolt', cd: .52, mana: 0, dmg: 20.5, mend: 11, speed: 46, r: .3, look: 'saucer', price: 200, d: 'A cup and saucer, thrown flat and fast in a straight line. Cuts an enemy or heals a teammate, with the flavour of your last potion.' },
  doublepour: { name: 'Double Pour', el: 'tea', cat: 'pri', kind: 'bolt', cd: .98, mana: 0, dmg: 17.5, mend: 9, speed: 27, r: .24, g: 15, zero: 14, lob: 1, splash: 2, count: 2, fly: [[-.075, .01], [.075, .01]], look: 'flask', price: 200, d: 'Two smaller bottles, side by side. They cover more floor, and both carry the flavour of your last potion.' },

  // ---- potions for her team
  mendtea: { name: 'Mending Tea', el: 'tea', cat: 'def', kind: 'brew', cd: 8.5, mana: 0, heal: 50, dur: 60, reach: 16, price: 300, d: 'Set down a pot that heals the first hurt teammate to touch it. Steeps for ten seconds, up to half again as strong. Crouch on your own pots to drink them yourself.' },
  barktea: { name: 'Ironbark Tea', el: 'tea', cat: 'def', kind: 'brew', cd: 10, mana: 0, amt: 38, last: 8, dur: 60, reach: 16, price: 300, d: 'Set down a pot that grows bark over whoever drinks it, which soaks up damage. Stronger the longer it steeps.' },
  moonmilk: { name: 'Moonmilk', el: 'tea', cat: 'def', kind: 'brew', cd: 13, mana: 0, last: 4, dur: 60, reach: 16, price: 300, d: 'Set down a pot that makes whoever drinks it invisible until they attack. Lasts longer the longer it steeps.' },
  mintrush: { name: 'Mint Rush', el: 'tea', cat: 'util', kind: 'brew', cd: 8.5, mana: 0, val: 1.35, last: 5, dur: 60, reach: 16, price: 300, d: 'Set down a pot that makes whoever drinks it fast and shakes off slows and roots. Lasts longer the longer it steeps.' },
  dragonchai: { name: 'Dragon Chai', el: 'tea', cat: 'off', kind: 'brew', cd: 11, mana: 0, up: 1.2, last: 6, dur: 60, reach: 16, price: 300, d: 'Set down a pot that makes everything the drinker does hit 20% harder. Lasts longer the longer it steeps.' },

  // ---- potions for everybody else. From the other side they look just like the good ones
  bitterbrew: { name: 'Bitter Brew', el: 'tea', cat: 'off', kind: 'badbrew', cd: 9, mana: 0, dmg: 38, r: 3, st: ['poison', 3, 6], dur: 45, reach: 16, price: 300, d: 'A trap. Bursts in the face of the first enemy to come near and poisons everybody around it. To the enemy it looks like any other pot.' },
  chamomile: { name: 'Sleepy Chamomile', el: 'tea', cat: 'off', kind: 'badbrew', cd: 12, mana: 0, dmg: 15, r: 3.2, st: ['root', 1.3, 1], dur: 45, reach: 16, price: 300, d: 'A trap. Heavy yellow steam roots every enemy around it to the spot.' },
  gingerfizz: { name: 'Ginger Fizz', el: 'tea', cat: 'off', kind: 'badbrew', cd: 10, mana: 0, dmg: 24, r: 2.8, toss: 12.5, dur: 45, reach: 16, price: 300, d: 'A trap. It has been shaken. Enemies who set it off are fired straight up into the air.' },
  overboil: { name: 'Overboil', el: 'tea', cat: 'off', kind: 'overboil', cd: 13, mana: 0, dmg: 26, r: 3.2, wide: 4.6, price: 350, d: 'Every pot you have standing goes off at once. Traps spring, and good potions splash everybody on your team nearby and scald the enemy.' },

  // ---- movement
  kettlehop: { name: 'Kettle Hop', el: 'tea', cat: 'util', kind: 'kettlehop', cd: 9, mana: 0, dmg: 18, r: 3, kb: 7, price: 300, d: 'Ride a burst of steam up and forward. Enemies where you stood are scalded and pushed away.' },

  // ---- ultimates
  teastorm: { name: 'Storm in a Teacup', el: 'tea', cat: 'ult', kind: 'teastorm', cd: 44, mana: 0, dmg: 30, dps: 1, heal: 22, hps: 1, r: 2.6, dur: 11, price: 900, d: 'A dome of swirling tea closes over the whole arena and shuts out the sun, then rains puddles from its middle. Red scalds enemies, amber slows them, purple poisons them. Green heals your team, blue makes them fast, orange makes them hit harder.' },
  teaparty: { name: 'Tea for Everyone', el: 'tea', cat: 'ult', kind: 'teaparty', cd: 40, mana: 0, k: 1.15, price: 900, d: 'A cup finds every teammate, wherever they are. Each is healed, armoured in bark, faster, and hits harder.' }
});

Object.assign(SCH_ICON, { tea: 'twPot' });
Object.assign(GLYPH, {
  twPot: 'M6 10h11c1 3 1 8-2 11H8c-3-3-3-8-2-11zM8 10c0-4 7-4 7 0M11.500 7V5M17 12c4-1 5 6-1 7M6 14c-2 0-3-2-3-4L1 9',
  twHeart: 'M12 20C4 14 3 9 5 6.500 7 4 11 5 12 8c1-3 5-4 7-1.500S20 14 12 20z', twBark: 'M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5zM12 6v12M12 10l4-2M12 14l-4-2', twMoon: 'M15 3a9 9 0 1 0 5 13A8 8 0 0 1 15 3z', twFlame: 'M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-10z',
  twMint: 'M4 20C3 10 9 3 21 3c0 11-6 18-17 17zM4 20L15 9', twSkull: 'M12 2c5 0 8 3 8 8 0 3-1 4-3 5v4H7v-4c-2-1-3-2-3-5 0-5 3-8 8-8zM8.500 10v1.500M15.500 10v1.500M10 19v-2M14 19v-2', twSleep: 'M4 5h7l-7 8h7M14 12h6l-6 8h6', twFizz: 'M12 21V9M7 13l5-5 5 5M5 6a1.500 1.500 0 1 0 .1 0zM18 4a2 2 0 1 0 .1 0zM12 2v2',
  twFlask: 'M9 2h6M10 2v6L4 18c-1 2 0 4 2 4h12c2 0 3-2 2-4L14 8V2M7 14h10', twSaucer: 'M6 8h10c0 5-2 8-5 8S6 13 6 8zM16 10c4-1 4 4 0 4M2 17c4 4 14 4 18 0M9 5V3M13 5V3', twTwo: 'M4 3h4M5 3v4l-3 7c0 2 1 3 2 3h4c1 0 2-1 2-3L7 7V3M16 7h4M17 7v4l-3 7c0 2 1 3 2 3h4c1 0 2-1 2-3l-3-7V7',
  twBoil: 'M4 12h16c0 6-2 9-4 9H8c-2 0-4-3-4-9zM2 12h20M8 9a2 2 0 1 0 .1 0zM14 5a2 2 0 1 0 .1 0zM7 3v1M18 8V5', twHop: 'M12 14V2M7 7l5-5 5 5M4 18c2-3 5-1 5 1 2-3 6-3 7 0 2-2 5-1 5 1M7 22h10', twStorm: 'M2 15C2 6 7 2 12 2s10 4 10 13M12 2c-4 3-5 7-3 10M12 2c5 3 5 7 2 9M4 19h.1M9 18v3M14 17v2M19 19v2M2 15h20', twParty: 'M3 14h18M5 14l2 7h10l2-7M7 9h4v2c0 2-4 2-4 0zM14 9h4v2c0 2-4 2-4 0zM9 6V4M16 6V4'
});
Object.assign(ICON, {
  hotbrew: 'twFlask', saucers: 'twSaucer', doublepour: 'twTwo', mendtea: 'twHeart', barktea: 'twBark', moonmilk: 'twMoon', mintrush: 'twMint', dragonchai: 'twFlame',
  bitterbrew: 'twSkull', chamomile: 'twSleep', gingerfizz: 'twFizz', overboil: 'twBoil', kettlehop: 'twHop', teastorm: 'twStorm', teaparty: 'twParty'
});
