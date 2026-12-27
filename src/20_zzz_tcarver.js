// ============================================================ THE MASK CARVER: names, numbers and pictures only
// The six bodies are in 66_zzmasks.js. What the spells do is in 86_zzi_carver.js. The class select scene is in 93_scenes_zcarver.js
Object.assign(EL, { carver: { c: '#ff8a3c', c2: '#ffe9b8', dk: '#4a2413' } });
{ const e = EL.carver; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }

Object.assign(SCHOOLS, {
  carver: { name: 'Mask Carver', blurb: 'Whichever mask is on, that is what he is. Press a mask’s key to become its beast, and stay that way for as long as you like. Everything you hit adds to one charge, which you keep when you change masks. When it is full, the punch key unleashes a huge finisher, and the mask you have on decides which. Six masks, six bodies, no staff.', start: ['chisel', 'maskbull', 'maskspider'], hp: 25, spd: 1.06 }
});

// beast: the mask this belongs to. formHit: a beast's main attack. finish: what the punch key does when he is charged. of: whose rank it uses
Object.assign(SPELLS, {
  // ---- with no mask on
  chisel: { name: 'Chisel', el: 'carver', cat: 'pri', kind: 'chisel', cd: .36, mana: 0, dmg: 18, range: 3.4, closeLock: 4.8, ang: .95, kb: 1.2, price: 200, d: 'Quick stabs up close. Every third one is a mallet blow that hits harder and knocks them back.' },
  splinterfan: { name: 'Splinter Fan', el: 'carver', cat: 'pri', kind: 'bolt', cd: .82, mana: 0, dmg: 9.2, speed: 44, r: .22, count: 5, life: .4, fly: [[0, 0], [-.09, .01], [.09, .01], [-.18, -.01], [.18, -.01]], look: 'splinter', price: 200, d: 'Five shards of wood in a fan. Good for about 17 metres, and best from much closer.' },
  hollowface: { name: 'Hollow Face', el: 'carver', cat: 'pri', kind: 'bolt', cd: .8, mana: 0, dmg: 23, speed: 40, r: .36, splash: 2.2, look: 'hollowface', fade: 16, price: 200, d: 'Throws an unpainted mask. It bites whatever it lands on, and anyone standing beside it. It loses strength past 16 metres.' },

  // ---- the masks
  maskbull: { name: 'Bull Mask', el: 'carver', cat: 'off', kind: 'wear', beast: 'bull', cd: 7, mana: 0, dmg: 14, r: 4, fill: 120, price: 300, d: 'Become the bull. Stomps as it arrives. Keep running and it speeds up, and at full speed it gores whoever it runs into. The faster it is going, the harder its horns hit. Charged: a long charge that carries and stuns everyone in the way.' },
  maskmonkey: { name: 'Monkey Mask', el: 'carver', cat: 'off', kind: 'wear', beast: 'monkey', cd: 7, mana: 0, fill: 120, price: 300, d: 'Become the monkey. Backflips out of trouble, runs fast and jumps once more in the air. Its attack springs onto somebody up to 8 metres away and bounces off them, back into the air, ready to spring again. Charged: a leaping smash that stuns.' },
  maskturtle: { name: 'Turtle Mask', el: 'carver', cat: 'def', kind: 'wear', beast: 'turtle', cd: 7, mana: 0, fill: 120, guard: 1.5, price: 300, d: 'Become the turtle. Slow, and very hard to hurt from the front. It stores the damage it takes, and the next stomp gives some of it back to everyone around it. Taking hits adds charge too. Charged: spin through them for two seconds, steering as you go.' },
  maskspider: { name: 'Spider Mask', el: 'carver', cat: 'util', kind: 'wear', beast: 'spider', cd: 7, mana: 0, fill: 120, price: 300, d: 'Become the spider. Leaps where you look, and climbs any wall you walk into. Its long stabs slow people down. Charged: a wide web that roots everyone it lands on.' },
  maskchameleon: { name: 'Chameleon Mask', el: 'carver', cat: 'util', kind: 'wear', beast: 'chameleon', cd: 7, mana: 0, fill: 120, price: 300, d: 'Become the chameleon, and fade from sight until you attack. Keep quiet for a moment to fade again. The first strike out of hiding hits half again as hard. Charged: your tongue pulls somebody in and stuns them, and you fade away again.' },
  maskcobra: { name: 'Cobra Mask', el: 'carver', cat: 'off', kind: 'wear', beast: 'cobra', cd: 7, mana: 0, fill: 120, price: 350, d: 'Become the cobra. Darts forward, stays low enough to hide behind short cover, and spits from range. Charged: a stare that freezes everyone in front of you where they stand.' },

  // ---- tricks, in any shape
  quickchange: { name: 'Quick Change', el: 'carver', cat: 'util', kind: 'quickchange', cd: 8, mana: 0, spd: 29, time: .28, back: 5, price: 300, d: 'A quick dash, and the mask with the longest wait is ready 5 seconds sooner. Works in any shape.' },
  falseface: { name: 'False Face', el: 'carver', cat: 'def', kind: 'summon', unit: 'falseface', n: 1, cd: 13, mana: 0, dmg: 0, burst: 32, br: 4, dur: 8, price: 300, d: 'Leaves a carved copy of you standing there. It bursts into splinters when it breaks, or when its time is up.' },
  totemwall: { name: 'Totem Wall', el: 'carver', cat: 'def', kind: 'totemwall', cd: 14, mana: 0, dmg: 13, w: 6.6, h: 2.9, reach: 2.1, dur: 8, price: 350, d: 'Three stacked totems rise side by side. They stop shots, and the faces bite anybody who comes close.' },
  cursedmask: { name: 'Cursed Mask', el: 'carver', cat: 'off', kind: 'bolt', cd: 11, mana: 0, dmg: 20, speed: 44, r: .42, st: ['blind', 2, 1], look: 'cursedmask', price: 350, d: 'Throw a mask that clamps onto somebody’s face. For two seconds, all they can see is what fits through its eyeholes.' },

  // ---- ultimates
  masquerade: { name: 'Grand Masquerade', el: 'carver', cat: 'ult', kind: 'masquerade', cd: 40, mana: 0, dur: 12, price: 900, d: 'All six masks circle you for 12 seconds. Every attack is a different beast, with more reach and more force, and the punch key fires finisher after finisher with no charge, at half their strength.' },
  unfinishedface: { name: 'The Unfinished Face', el: 'carver', cat: 'ult', kind: 'unfinishedface', cd: 42, mana: 0, dur: 11, amt: 160, price: 900, d: 'Put on the one mask you never finished. You become a towering totem with six faces, a bull’s horns, a spider’s legs and a cobra’s tail.' },

  // ---- what each beast does with the main attack
  bullhorn: { name: 'Horn Swing', el: 'carver', cat: 'innate', kind: 'formblow', beast: 'bull', formHit: 1, of: 'maskbull', cd: .72, mana: 0, dmg: 25, range: 3.9, closeLock: 5, ang: 1.25, kb: 7, d: 'Wide sweeps that hit up to twice as hard when you are at a full run.' },
  monkeyfists: { name: 'Spring Punch', el: 'carver', cat: 'innate', kind: 'formblow', beast: 'monkey', formHit: 1, of: 'maskmonkey', cd: .46, mana: 0, dmg: 20, range: 8, near: 3.4, closeLock: 8, ang: .5, kb: .8, d: 'Springs onto somebody, hits, and bounces off. Hits a quarter harder in the air.' },
  turtlebash: { name: 'Shell Stomp', el: 'carver', cat: 'innate', kind: 'formblow', beast: 'turtle', formHit: 1, of: 'maskturtle', cd: .85, mana: 0, dmg: 25, range: 4.3, closeLock: 4.6, ang: 3.14, kb: 5, store: 35, d: 'Hits everyone around you, and adds the damage you have soaked up, up to 35.' },
  spiderleg: { name: 'Leg Stab', el: 'carver', cat: 'innate', kind: 'formblow', beast: 'spider', formHit: 1, of: 'maskspider', cd: .42, mana: 0, dmg: 19, range: 4.8, closeLock: 6, ang: .5, kb: 1, st: ['slow', .9, .72], d: 'A long, quick stab that slows.' },
  tonguelash: { name: 'Tongue Lash', el: 'carver', cat: 'innate', kind: 'formblow', beast: 'chameleon', formHit: 1, of: 'maskchameleon', cd: .5, mana: 0, dmg: 22, range: 7, closeLock: 8, ang: .3, kb: 0, d: 'A whip of the tongue, with a long reach.' },
  cobraspit: { name: 'Cobra Spit', el: 'carver', cat: 'innate', kind: 'bolt', beast: 'cobra', formHit: 1, of: 'maskcobra', cd: .56, mana: 0, dmg: 21, speed: 56, r: .3, look: 'cobraspit', d: 'Spits at whatever you point at.' },
  sixfaces: { name: 'Six Faces', el: 'carver', cat: 'innate', kind: 'sixfaces', formHit: 1, of: 'unfinishedface', cd: .72, mana: 0, dmg: 36, range: 7, ang: 1.1, r: 5.4, kb: 11, d: 'Horns, then legs, then a spray of venom, over and over.' },

  // taking a mask off: hold its key
  maskoff: { name: 'Take the mask off', el: 'carver', cat: 'innate', kind: 'maskoff', cd: .3, mana: 0, d: 'Hold the key of the mask you are wearing.' },

  // ---- the finishers, all on the punch key. fill, on the mask, is how much damage it takes to charge one. The mask stays on afterwards
  hornscharge: { name: 'Horn Charge', el: 'carver', cat: 'innate', kind: 'finish', beast: 'bull', finish: 1, of: 'maskbull', cd: 1, mana: 0, dmg: 95, spd: 30, time: .95, kb: 17, st: ['stun', .8, 1], d: 'Head down. Carries everyone in the way and leaves them stunned.' },
  monkeysmash: { name: 'Monkey Smash', el: 'carver', cat: 'innate', kind: 'finish', beast: 'monkey', finish: 1, of: 'maskmonkey', cd: 1, mana: 0, dmg: 95, r: 6.6, kb: 9, st: ['stun', .7, 1], d: 'Up, over, and down with both fists. Stuns whoever is underneath.' },
  shellspin: { name: 'Shell Spin', el: 'carver', cat: 'innate', kind: 'finish', beast: 'turtle', finish: 1, of: 'maskturtle', cd: 1, mana: 0, dmg: 18, spd: 19, time: 2, again: .5, kb: 9, d: 'Two seconds of spinning. Steer it by looking. It can hit the same person again and again, and very little hurts you.' },
  spiderweb: { name: 'Web Burst', el: 'carver', cat: 'innate', kind: 'finish', beast: 'spider', finish: 1, of: 'maskspider', cd: 1, mana: 0, dmg: 75, r: 6.4, delay: .45, st: ['root', 2.6, 1], d: 'A web comes down where you point and roots everyone under it.' },
  tongueyank: { name: 'Tongue Yank', el: 'carver', cat: 'innate', kind: 'finish', beast: 'chameleon', finish: 1, of: 'maskchameleon', cd: 1, mana: 0, dmg: 95, range: 22, ang: .955, st: ['stun', .8, 1], d: 'Pulls somebody all the way in, stunned, while you fade from sight.' },
  cobrastare: { name: 'Hypnotic Stare', el: 'carver', cat: 'innate', kind: 'finish', beast: 'cobra', finish: 1, of: 'maskcobra', cd: 1, mana: 0, dmg: 75, range: 18, ang: .5, st: ['stun', 1.2, 1], d: 'Everyone in front of you stops dead.' }
});

// the masks in the order the Masquerade goes through them
const BEASTS = {
  bull: { hit: 'bullhorn', end: 'hornscharge', spd: 1.02, name: 'Bull', glyph: 'mkBull' },
  monkey: { hit: 'monkeyfists', end: 'monkeysmash', spd: 1.2, name: 'Monkey', glyph: 'mkMonkey' },
  turtle: { hit: 'turtlebash', end: 'shellspin', spd: .8, name: 'Turtle', glyph: 'mkTurtle' },
  spider: { hit: 'spiderleg', end: 'spiderweb', spd: 1.1, name: 'Spider', glyph: 'mkSpider' },
  chameleon: { hit: 'tonguelash', end: 'tongueyank', spd: 1.12, name: 'Chameleon', glyph: 'mkCham' },
  cobra: { hit: 'cobraspit', end: 'cobrastare', spd: 1.1, name: 'Cobra', glyph: 'mkCobra' }
};
const BEAST_KEYS = Object.keys(BEASTS);

Object.assign(SCH_ICON, { carver: 'mkPlain' });
Object.assign(GLYPH, {
  mkPlain: 'M5 3c4-2 10-2 14 0 1 8 0 14-7 19C5 17 4 11 5 3zM7 9l4 1-1 2-3-1zM17 9l-4 1 1 2 3-1zM9 17h6',
  mkBull: 'M7 8C3 8 1 5 2 1c1 3 4 4 7 4h6c3 0 6-1 7-4 1 4-1 7-5 7l-1 7-2 6h-4l-2-6zM9 10l2 1M15 10l-2 1M10 17v.1M14 17v.1',
  mkMonkey: 'M6 5c3-4 9-4 12 0 5-1 5 6 1 7-1 6-3 9-7 9s-6-3-7-9C1 11 1 4 6 5zM9 9v.1M15 9v.1M8 15c2 3 6 3 8 0z',
  mkTurtle: 'M12 2l7 4 2 7-4 6-5 3-5-3-4-6 2-7zM12 7l4 3-1 5h-6l-1-5zM12 2v5M19 6l-3 4M17 19l-2-4M7 19l2-4M5 6l3 4',
  mkSpider: 'M12 8a4 4 0 1 0 .1 0zM12 2a3 3 0 1 0 .1 0zM8 11L3 7 1 10M8 13l-6 1-1 5M9 15l-4 4 1 3M16 11l5-4 2 3M16 13l6 1 1 5M15 15l4 4-1 3',
  mkCham: 'M3 10c2-6 9-8 13-5l5 5-5 4c2 5-3 8-7 6-3-2-2-6 1-6M14 8a2 2 0 1 0 .1 0zM21 10l2 3M6 8L4 4l5 2',
  mkCobra: 'M12 2c6 0 9 5 8 10-1 3-4 4-6 5v5h-4v-5c-2-1-5-2-6-5C3 7 6 2 12 2zM9 8l2 1M15 8l-2 1M11 13v2M13 13v2',
  mkChisel: 'M3 21l3-7 9-9 4 4-9 9zM15 5l3-3 4 4-3 3M6 14l4 4', mkFan: 'M12 22L2 8l3-1zM12 22L7 3l3-1zM12 22L11 1h2zM12 22l5-19-3-1zM12 22L22 8l-3-1z',
  mkSwap: 'M3 4h7v6c0 3-2 4-3 5-2-1-4-2-4-5zM14 10h7v6c0 3-2 4-3 5-2-1-4-2-4-5zM13 4h5v3M18 7l-2-2M18 7l2-2M11 20H6v-3', mkDecoy: 'M8 2h8v6l-4 4-4-4zM10 5v.1M14 5v.1M6 22l2-10h8l2 10zM2 6l2 1M22 6l-2 1M2 12h2M22 12h-2',
  mkTotem: 'M5 1h14v7H5zM5 8h14v7H5zM5 15h14v7H5zM8 4v.1M16 4v.1M10 6h4M8 11v.1M16 11v.1M10 13h4M8 18v.1M16 18v.1M10 20h4', mkCurse: 'M4 3h16c1 8-1 14-8 19C5 17 3 11 4 3zM7 8l4 3-4 1zM17 8l-4 3 4 1zM9 18l2-2 1 2 1-2 2 2',
  mkParade: 'M9 9h6v4l-3 3-3-3zM10 1h4v3l-2 2-2-2zM10 18h4v3l-2 2-2-2zM1 6h4v3l-2 2-2-2zM19 6h4v3l-2 2-2-2zM1 14h4v3l-2 2-2-2zM19 14h4v3l-2 2-2-2z', mkGiant: 'M6 6C2 6 1 3 2 1c2 2 4 2 6 2h8c2 0 4 0 6-2 1 2 0 5-4 5v12H6zM9 7v.1M15 7v.1M9 12v.1M15 12v.1M10 9h4M10 15h4M6 18l-5 5M9 18l-2 5M15 18l2 5M18 18l5 5'
});
Object.assign(ICON, {
  chisel: 'mkChisel', splinterfan: 'mkFan', hollowface: 'mkPlain', maskbull: 'mkBull', maskmonkey: 'mkMonkey', maskturtle: 'mkTurtle', maskspider: 'mkSpider', maskchameleon: 'mkCham', maskcobra: 'mkCobra',
  quickchange: 'mkSwap', falseface: 'mkDecoy', totemwall: 'mkTotem', cursedmask: 'mkCurse', masquerade: 'mkParade', unfinishedface: 'mkGiant',
  bullhorn: 'mkBull', monkeyfists: 'fists', turtlebash: 'shield', spiderleg: 'spear', tonguelash: 'clawwind', cobraspit: 'mkCobra', sixfaces: 'mkGiant',
  hornscharge: 'skewer', monkeysmash: 'slamfist', shellspin: 'spinspear', spiderweb: 'mkSpider', tongueyank: 'mkCham', cobrastare: 'howlwave', maskoff: 'mkPlain'
});
SKIN.staff.own.carver = { n: 'Mask wood', o: ['Painted cedar', 'Black walnut', 'Bleached ash', 'Rosewood', 'Old driftwood', 'Gilded'] };
