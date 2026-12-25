// ============================================================ THE HUNTRESS: names, numbers and pictures only
// Her bows are in 65_bows.js, what her spells do is in 86_zz5hunt.js, and her class select scene is in 93_scenes5.js
EL.hunt = { c: '#a3b4ff', c2: '#ffffff', dk: '#1f2656' };
EL.hunt.l = colLin(EL.hunt.c);
EL.hunt.l2 = colLin(EL.hunt.c2);
EL.hunt.ld = colLin(EL.hunt.dk);

SCHOOLS.hunt = { name: 'Huntress', blurb: 'A bow strung with moonlight. Her arrows turn to follow whoever she aimed at, her volleys fall out of the sky, and when the ground gets dangerous she leaves it as a hawk.', start: ['moonseeker', 'arrowrain', 'hawkform'], spd: 1.05 };

// These are the most any homing shot in the game may have, apart from ultimates and the melee classes
// lock: how far away a seeking arrow can pick its prey, pick: how close to the aim they must be (a cosine), lean: how much an arrow with no prey turns toward whoever it passes, turn: how hard it steers, snap: how soon it starts to, weave: how much it wobbles on the way
Object.assign(SPELLS, {
  // ---- main spells
  moonseeker: { name: 'Moonseeker', el: 'hunt', cat: 'pri', kind: 'bolt', cd: .58, mana: 5, dmg: 18, speed: 44, r: .28, lock: 40, pick: .99, turn: 2.5, snap: 10, lean: .5, weave: 2, look: 'arrow', price: 200, d: 'A glowing arrow that bends a little toward the enemy you aimed at. You still have to lead a moving target. Walls stop it, and so does a well-timed dash.' },
  splitshot: { name: 'Split Shot', el: 'hunt', cat: 'pri', kind: 'bolt', cd: .72, mana: 7, dmg: 11, speed: 62, r: .22, count: 3, spread: 0, fly: [[0, 0], [-.055, 0], [.055, 0]], look: 'arrow', price: 200, d: 'Three arrows off one string, side by side. They fly straight. All three hit up close.' },
  longshot: { name: 'Longshot', el: 'hunt', cat: 'pri', kind: 'bolt', cd: 1.15, mana: 9, dmg: 41, speed: 125, r: .22, pierce: 1, kb: 3, look: 'greatarrow', price: 200, d: 'One heavy arrow, drawn all the way back. Very fast, dead straight, and it goes clean through people.' },

  // ---- attacks
  arrowrain: { name: 'Rain of Arrows', el: 'hunt', cat: 'off', kind: 'arrowrain', cd: 10, mana: 28, dmg: 26, dps: 1, r: 5, dur: 2.6, delay: .75, n: 90, st: ['slow', .6, .7], price: 300, d: 'Loose one arrow at the sky. A moment later ninety come down where you pointed, and anyone under them is slowed.' },
  starburst: { name: 'Starburst Arrow', el: 'hunt', cat: 'off', kind: 'bolt', cd: 8, mana: 24, dmg: 46, speed: 58, r: .3, g: 4, splash: 3.4, kb: 10, look: 'greatarrow', price: 300, d: 'The arrowhead is a small star. It does not stay small.' },
  snarearrow: { name: 'Snare Arrow', el: 'hunt', cat: 'off', kind: 'bolt', cd: 10, mana: 22, dmg: 26, speed: 60, r: .3, splash: 2.4, st: ['root', 1.7, 1], look: 'arrow', price: 300, d: 'Bursts into silver cord and ties everyone close to the spot.' },
  ricochet: { name: 'Ricochet', el: 'hunt', cat: 'off', kind: 'bolt', cd: 8.5, mana: 24, dmg: 24, speed: 56, r: .3, bounce: 5, pierce: 1, home: .5, look: 'arrow', price: 350, d: 'Skips off five walls, leans a little toward enemies between them, and passes through everyone it finds.' },
  falcon: { name: 'Loose the Falcon', el: 'hunt', cat: 'off', kind: 'bolt', cd: 11, mana: 28, dmg: 44, speed: 38, r: .55, lock: 50, pick: .99, turn: 2.5, snap: 10, lean: .5, weave: 2, life: 2.6, st: ['bleed', 3, 6], look: 'hawk', price: 350, d: 'A spirit falcon leaves your wrist and bends a little toward the enemy you aimed at. You still have to lead a moving target, and a well-timed dash shakes it off. The talons leave a bleeding wound.' },

  // ---- defences
  feathercloak: { name: 'Feather Cloak', el: 'hunt', cat: 'def', kind: 'shield', cd: 12.5, mana: 20, amt: 58, dur: 6, regen: 5, price: 300, d: 'Silver feathers circle you. They soak up damage and mend you a little while they last.' },
  camouflage: { name: 'Camouflage', el: 'hunt', cat: 'def', kind: 'camo', cd: 16, mana: 22, dur: 4, val: 1.18, price: 300, d: 'Melt into the background and move a little quicker. It ends the moment you shoot.' },
  moonwell: { name: 'Moonwell', el: 'hunt', cat: 'def', kind: 'zone', cd: 15, mana: 30, heal: 21, r: 4.8, dur: 6, delay: .2, price: 300, d: 'A pool of still moonlight that heals you and every ally who stands in it.' },

  // ---- movement
  hawkform: { name: 'Hawk Form', el: 'hunt', cat: 'util', kind: 'birdform', cd: 14, mana: 22, dur: 4, spd: 15.5, price: 300, d: 'Become a hawk and fly wherever you look. Jump climbs, crouch dives, and you are a smaller target. Attacking turns you back where you are, so you can shoot from the air. A hawk cannot pick up health packs.' },
  vaultshot: { name: 'Vaulting Shot', el: 'hunt', cat: 'util', kind: 'vault', cd: 8.5, mana: 18, dmg: 11, count: 5, speed: 64, r: .24, look: 'arrow', price: 300, d: 'Leap backward and leave five arrows where you were standing. Good for people who get too close.' },

  // ---- ultimates
  moonpiercer: { name: 'Moonpiercer', el: 'hunt', cat: 'ult', kind: 'moonshot', cd: 40, mana: 45, dmg: 85, range: 95, w: 2.2, delay: .7, price: 900, d: 'The moon rises over your head and you put it on the string. One enormous shot through everyone in its way.' },
  wildflock: { name: 'The Wild Hunt', el: 'hunt', cat: 'ult', kind: 'flock', cd: 40, mana: 45, dmg: 11, count: 12, speed: 25, r: .5, lock: 60, turn: 9, snap: 4, weave: 6, life: 4, near: 1, look: 'hawk', price: 900, d: 'Twelve spirit hawks sweep in from behind you and share out the enemy between them.' }
});

SCH_ICON.hunt = 'bow';
Object.assign(GLYPH, {
  bow: 'M6 2c14 2 14 18 0 20M6 2v20M2 12h19M21 12l-4-3M21 12l-4 3M2 12l2-2M2 12l2 2', arrow1: 'M3 21L20 4M20 4h-7M20 4v7M3 21v-4M3 21h4M6 18v-4M6 18h4', arrows3: 'M2 12h18M20 12l-4-3M20 12l-4 3M3 20L16 17M16 17l-4-1M3 4l13 3M16 7l-4 1', arrowrain: 'M6 2v11M6 13l-3-3M6 13l3-3M13 6v12M13 18l-3-3M13 18l3-3M19 2v10M19 12l-3-3M19 12l3-3M2 22h20', starhead: 'M3 21l9-9M15 2l2 5 5 1-4 4 1 5-4-2-5 2 1-5-4-4 5-1z', snare: 'M12 12a3 3 0 1 0 .1 0zM12 9V2M12 15v7M9 12H2M15 12h7M4 4l5 5M20 4l-5 5M4 20l5-5M20 20l-5-5', skip: 'M2 5l6 13 5-12 5 11 4-9M22 8l-4 1M22 8v4', hawk: 'M12 8c-3-5-7-6-11-5 1 5 4 8 9 9l-2 5 4-2 4 2-2-5c5-1 8-4 9-9-4-1-8 0-11 5zM12 5v.1', plume: 'M20 3C10 3 5 9 6 17L3 21M6 17c8 1 14-4 14-14M8 14l6-1M10 10l6-1', moon: 'M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z', moonbow: 'M8 3a9 9 0 1 0 0 18 11 11 0 0 1 0-18zM5 12h17M22 12l-4-3M22 12l-4 3', flock: 'M2 6c2-2 4-1 5 1 1-2 3-3 5-1M12 13c2-2 4-1 5 1 1-2 3-3 5-1M4 19c2-2 4-1 5 1 1-2 3-3 5-1', leapback: 'M20 20c0-9-6-13-14-11M6 9l5-4M6 9l4 5M2 20h6'
});
Object.assign(ICON, { moonseeker: 'arrow1', splitshot: 'arrows3', longshot: 'bow', arrowrain: 'arrowrain', starburst: 'starhead', snarearrow: 'snare', ricochet: 'skip', falcon: 'hawk', feathercloak: 'plume', camouflage: 'mist', moonwell: 'moon', hawkform: 'hawk', vaultshot: 'leapback', moonpiercer: 'moonbow', wildflock: 'flock' });

SKIN.staff.own.hunt = { n: 'Bow', o: ['Moonbow', 'Yew longbow', 'Stag antlers', 'Raven wings', 'Crystal recurve', 'Dragon bone'] };
