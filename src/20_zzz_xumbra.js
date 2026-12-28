// ============================================================ THE SHADOWTHIEF: names, numbers and pictures only
// How shadows are drawn is in 86_zzz_tshadows.js, what her spells do is in 86_zzz_umbra.js and her class select scene is in 93_scenes_zumbra.js
Object.assign(EL, { umbra: { c: '#69749f', c2: '#bcc5e4', dk: '#090a11' } });
{ const e = EL.umbra; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }

Object.assign(SCHOOLS, {
  umbra: { name: 'Shadowthief', blurb: 'Her shadow is a second body. She sends it off along floors and up walls, throws knives with it, and changes places with it. While it is away she casts none at all, and a sharp eye can tell her from her copy that way. Hit the shadow and she has to do without it.', start: ['shadeknives', 'castoff', 'tradeshadows'] }
});
SKIN.staff.own.umbra = { n: 'Ink', o: ['Lampblack', 'Midnight', 'Oxblood', 'Verdigris', 'Violet', 'Ash'] };

const SHADE_HP = 30;         // damage it takes to knock her shadow out
const SHADE_STUN = 4;        // seconds she is without it after that
const CROSS_FOR = .8;        // seconds between a knife of hers and one of its own that still count as hitting from both sides
const LEASH = 3.2;           // how far from the dagger a pinned wizard can go, in metres
const LEASH_SNAP = 8;        // carried or teleported further away than this, they are free
const PIN_HP = 40;           // damage it takes to break the dagger
const CROCS_MOST = 2;
const MUTINEER_HP = 60;      // damage it takes to put down a shadow that has turned on its owner

// dmg2: what her shadow's own copy of the attack does. dmg3: extra when both hit the same person
Object.assign(SPELLS, {
  // ---- main spells
  shadeknives: { name: 'Shade Knives', el: 'umbra', cat: 'pri', kind: 'bolt', cd: .46, mana: 0, dmg: 15, dmg2: 8, dmg3: 7, speed: 78, r: .26, look: 'umknife', price: 200, d: 'A fast, straight knife. If your shadow is out, it throws one too, at the same spot. Hit somebody with both and they are hurt extra.' },
  longshadow: { name: 'Long Shadow', el: 'umbra', cat: 'pri', kind: 'longshadow', cd: .85, mana: 0, dmg: 25, dmg2: 11, len: 16, w: .8, speed: 46, price: 200, d: 'Your shadow stretches along the floor and claws at whoever it reaches. It slips under low cover, but people can jump over it. A shadow that is out claws the same way.' },
  eclipsedisc: { name: 'Eclipse Disc', el: 'umbra', cat: 'pri', kind: 'bolt', cd: .9, mana: 0, dmg: 17, speed: 40, r: .42, out: .42, pierce: 1, life: 2.4, look: 'umdisc', price: 200, d: 'Throw a black disc that cuts through everybody in its way. It does not come back to you. It flies to your shadow, wherever you left it.' },

  // ---- attacks
  pinned: { name: 'Pinned', el: 'umbra', cat: 'off', kind: 'bolt', unit: 'shadepin', cd: 11.5, mana: 0, dmg: 22, speed: 70, r: .36, life: 1.2, st: ['pinned', 3.5, 1], look: 'umdagger', price: 350, d: 'A dagger nails their shadow to the floor. For three and a half seconds they can fight, but cannot get further than a few steps from it, unless somebody breaks the dagger. Thrown by your shadow if it is closer.' },
  pickpocket: { name: 'Pickpocket', el: 'umbra', cat: 'off', kind: 'pickpocket', cd: 11, mana: 0, dmg: 12, range: 24, copies: 3, st: ['robbed', 6, 1], price: 300, d: 'Steal the shadow of the enemy you look at. The next three times they use their main spell, your own shadow throws a black copy back at them.' },
  shadewolf: { name: 'Hand Puppet: Wolf', el: 'umbra', cat: 'off', kind: 'shadewolf', cd: 10.5, mana: 0, dmg: 46, r: 2.1, kb: 6, delay: .62, reach: 26, price: 350, d: 'Your hands make a wolf. Its shadow runs along the floor from you, or from your shadow, rears up where you point and bites.' },
  shadecroc: { name: 'Hand Puppet: Crocodile', el: 'umbra', cat: 'off', kind: 'shadecroc', cd: 12, mana: 0, dmg: 40, w: 3.6, deep: 1, dur: 20, reach: 22, st: ['root', .9, 1], price: 300, d: 'Lay a crocodile flat across a doorway. It looks like a stain with teeth, and it snaps shut on the first enemy who steps over it. Two can lie in wait at once.' },
  falsedoor: { name: 'False Door', el: 'umbra', cat: 'off', kind: 'falsedoor', cd: 14, mana: 0, dmg: 14, reach: 18, deep: 7, dur: 10, st: ['stun', .9, 1], price: 350, d: 'Paint an open doorway on a wall. You can walk through it, and come out on the other side. Enemies who try it find out that it is still a wall.' },

  // ---- defences
  standin: { name: 'Stand-In', el: 'umbra', cat: 'def', kind: 'standin', unit: 'standin', cd: 12, mana: 0, dmg: 6, dur: 5, st: ['slow', 2.2, .6], price: 300, d: 'A perfect copy of you runs on ahead while you slip out of sight for a moment. Whoever breaks it is slowed, and your team sees them through walls for three seconds.' },
  sink: { name: 'Sink', el: 'umbra', cat: 'def', kind: 'sink', cd: 12, mana: 0, dur: 2, val: 1.3, price: 300, d: 'Melt into a flat shadow for two seconds. Shots pass right over you, but blasts and blades still reach you, and you cannot attack. The stain you leave can be seen moving.' },
  wrapshadow: { name: 'Wrapped in Shadow', el: 'umbra', cat: 'def', kind: 'shield', cd: 13, mana: 0, amt: 64, dur: 5, price: 300, d: 'Your shadow comes home and folds itself around you, soaking up damage for five seconds.' },

  // ---- movement
  castoff: { name: 'Cast Off', el: 'umbra', cat: 'util', kind: 'castoff', cd: 5, mana: 0, reach: 34, dur: 18, price: 250, d: 'Send your shadow sliding along the floor or up a wall, and leave it there. It throws what you throw. Use it again to send it somewhere else. If somebody hits it, you are without it for four seconds.' },
  tradeshadows: { name: 'Trade Shadows', el: 'umbra', cat: 'util', kind: 'tradeshadows', cd: 8, mana: 0, price: 300, d: 'You and your shadow change places, however far away it is. It waits where you were, so you can go back again later.' },

  // ---- ultimates
  mutiny: { name: 'Mutiny', el: 'umbra', cat: 'ult', kind: 'mutiny', cd: 42, mana: 0, dmg: 13, dur: 8, every: .8, far: 4.4, r: .3, price: 900, d: 'Every enemy’s shadow tears loose, stands up, and attacks its owner with their own main spell for eight seconds. They can dodge it, and they can fight it.' },
  wallbeast: { name: 'Beast on the Wall', el: 'umbra', cat: 'ult', kind: 'wallbeast', cd: 42, mana: 0, dmg: 42, r: 2.1, sees: 3.1, wind: .28, every: .95, speed: 11, reach: 45, dur: 8, kb: 5, price: 900, d: 'Your hands make a dragon, and its shadow goes hunting. For eight seconds it runs along floors and up walls to wherever you look, and its jaws come out of the dark at anybody it gets close to. You can still move and fight.' },

  // ---- what the others set off. Nobody can buy these. dmg is worked out from the spell that was copied
  stolenshot: { name: 'Stolen Shot', el: 'umbra', cat: 'innate', kind: 'stolenshot', cd: 1, mana: 0, dmg: 10, speed: 60, r: .3, d: 'It was yours a moment ago.' }
});

Object.assign(SCH_ICON, { umbra: 'umTwo' });
Object.assign(GLYPH, {
  umTwo: 'M8 2l4 7H4zM3 9h10M5 9c0 5-1 9-3 13h12c-2-4-3-8-3-13M16 6l3 5M14 11h8M19 11c0 4 1 7 3 11h-5',
  umKnife: 'M3 21l4-4M5 15l4 4M8 16L20 3l-1 6-8 10zM2 9h4M3 5h6M15 21h6',
  umLong: 'M2 6h3v12H2zM5 10c6 0 9 1 12 1l5-3M17 12h5M17 13l5 3M5 14c6 0 9-1 12-1',
  umDisc: 'M12 4a8 8 0 1 0 .1 0zM9 6a7 7 0 0 1 0 12M20 4l2-2M2 22l2-2M2 12h2M20 12h2',
  umPin: 'M12 2v5M8 7h8M10 7l2 10 2-10M2 20c4-3 8-3 10-3s6 0 10 3c-6 2-14 2-20 0z',
  umPick: 'M3 20c4 0 6-2 7-5l3-7 2 1-2 5 6-3 1 2-5 3 5 1-1 2-6 1c-2 2-5 3-10 3M16 2l1 2.500 2.500 1L17 6.500 16 9l-1-2.500-2.500-1L15 4.500z',
  umWolf: 'M2 20V11l3-7 3 5h5l9 4-1 3-3-1-2 2-2-2-2 2-2-1M9 18l10 1-3 2-7 1M10 11.500v.1',
  umCroc: 'M2 10c2-4 5-5 7-3l13 3v2H2zM5 12v2.500M9 12v2.500M13 12v2.500M17 12v2.500M2 19h20v-3H4zM7 16v-2M11 16v-2M15 16v-2M19 16v-2M7 8.500v.1',
  umCopy: 'M8 3a3 3 0 1 0 .1 0zM3 21c0-8 2-11 5-11s5 3 5 11M16 4a3 3 0 0 1 0 6M16 11c3 0 5 3 5 10M18 21h3M16 21h.1',
  umSink: 'M2 17c4-4 16-4 20 0-4 4-16 4-20 0zM12 3v8M8 8l4 4 4-4M8 17h8',
  umWrap: 'M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5zM8 8c4-2 8 1 8 4s-6 5-8 1M12 6v3',
  umSend: 'M5 4a3 3 0 1 0 .1 0zM2 20c0-6 1-9 3-9s3 3 3 9M10 20h7V6M14 9l3-4 3 4',
  umTrade: 'M4 5a2.500 2.500 0 1 0 .1 0zM20 14a2.500 2.500 0 1 0 .1 0zM8 6c5-2 9 0 11 5M20 7l-1 4-4-1M16 18c-5 2-9 0-11-5M4 17l1-4 4 1',
  umDoor: 'M5 22V9a7 7 0 0 1 14 0v13zM8 22v-9a4 4 0 0 1 8 0v9M10 22l2-6 2 6M2 22h20',
  umBeast: 'M12 2l2 3-1 3 3 2 6-3-3 6-4 2-1 4-2 3-2-3-1-4-4-2-3-6 6 3 3-2-1-3zM10.500 5v.1M13.500 5v.1M2 22h20',
  umMutiny: 'M7 3a2.500 2.500 0 1 0 .1 0zM3 15c0-4 1-6 4-6s4 2 4 6M17 2l3 6h-6zM12 22c0-7 1-13 5-13s5 6 5 13M11 11l4-1M2 20l8-2M5 22l5-1'
});
Object.assign(ICON, {
  shadeknives: 'umKnife', longshadow: 'umLong', eclipsedisc: 'umDisc', pinned: 'umPin', pickpocket: 'umPick', shadewolf: 'umWolf', shadecroc: 'umCroc', standin: 'umCopy', sink: 'umSink',
  wrapshadow: 'umWrap', castoff: 'umSend', tradeshadows: 'umTrade', falsedoor: 'umDoor', mutiny: 'umMutiny', wallbeast: 'umBeast', stolenshot: 'umKnife'
});
