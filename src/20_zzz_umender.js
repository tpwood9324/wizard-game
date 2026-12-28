// ============================================================ THE MARROWMENDER: names, numbers and pictures only
// How he holds himself is in 66_zzzmender.js, the giant he becomes in 66_zzzz_giant.js. What the spells do is in 86_zzj_mender.js and 86_zzk_loom.js. The class select scene is in 93_scenes_zmender.js
Object.assign(EL, { marrow: { c: '#4dff9a', c2: '#e6ffd2', dk: '#1c2a22' } });
{ const e = EL.marrow; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }

Object.assign(SCHOOLS, {
  marrow: { name: 'Marrowmender', blurb: 'Drifts just above the floor and never seems to touch it. His green slashes close wounds on friends and open small ones on enemies. Weak in a duel, very hard to kill a team around. At full charge he bends down over the whole arena.', start: ['mendslash', 'palesun', 'giveflesh'], hp: 15, helps: 1, floats: 1 }
});
SKIN.staff.own.marrow = { n: 'Bone', o: ['Old ivory', 'Pale ash', 'Grave clay', 'Verdigris', 'Charred', 'Bloodless blue'] };

// mend: health it gives a teammate it hits
Object.assign(SPELLS, {
  // ---- main spells
  mendslash: { name: 'Mending Slash', el: 'marrow', cat: 'pri', kind: 'bolt', cd: .46, mana: 0, dmg: 11, mend: 11, thin: .65, speed: 34, r: .55, life: .62, pierce: 1, roll: [.4, -.4, .15], look: 'mendslash', price: 200, d: 'A green slash that flies on through everybody. It heals every teammate it crosses and scratches every enemy, but it does a third less for each one it has already been through.' },
  longreach: { name: 'Long Reach', el: 'marrow', cat: 'pri', kind: 'longreach', cd: .6, mana: 0, dmg: 20, mend: 21, range: 7, ang: 1.05, kb: 1.5, leech: .2, price: 200, d: 'One wide rake of those arms, and it hurts. Heals every teammate in front of you, cuts every enemy, and gives you back a fifth of the damage as health. You have to stand close.' },
  crosscut: { name: 'Crosscut', el: 'marrow', cat: 'pri', kind: 'crosscut', cd: .9, mana: 0, dmg: 22, mend: 25, r: 2.6, delay: .16, range: 30, mates: 1, price: 200, d: 'Two heavy slashes meet on whoever you point at, friend or enemy, or on the spot you point at. Teammates around the cross are healed, enemies are cut. Slow, so make it count.' },

  // ---- for the team
  palesun: { name: 'Pale Sun', el: 'marrow', cat: 'def', kind: 'palesun', cd: 15, mana: 0, heal: 12, hps: 1, r: 9.5, dur: 6, price: 350, d: 'Throw an orb up into the air. It hangs there and shoots a healing beam at every teammate in its circle, over and over. A roof or a wall in between blocks the beam.' },
  giveflesh: { name: 'Give Flesh', el: 'marrow', cat: 'def', kind: 'lend', need: 'hurt', cd: 9, mana: 0, heal: 62, cost: 15, range: 28, price: 300, d: 'Heal a teammate a great deal at once. It costs you 15 of your own health, but can never kill you. On yourself it is free and heals half.' },
  ribcage: { name: 'Ribcage', el: 'marrow', cat: 'def', kind: 'lend', need: 'front', cd: 13, mana: 0, amt: 55, dur: 5, range: 28, price: 300, d: 'Ribs close around a teammate and take the blows. Whatever is left of them at the end turns into health.' },
  lendhunger: { name: 'Lend Hunger', el: 'marrow', cat: 'def', kind: 'lend', need: 'fight', cd: 15, mana: 0, share: .35, dur: 6, range: 28, price: 300, d: 'For six seconds, a teammate heals for 35% of the damage they deal.' },
  lastrites: { name: 'Clean Bones', el: 'marrow', cat: 'def', kind: 'lastrites', cd: 13, mana: 0, heal: 26, r: 7.5, price: 300, d: 'Everybody on your side near you is healed, and whatever is wrong with them falls off: burns, poison, slows, chains.' },
  cradle: { name: 'Cradle', el: 'marrow', cat: 'def', kind: 'cradle', cd: 15, mana: 0, heal: 9, hps: 1, r: 3.6, w: 5.2, h: 4.2, dur: 6, price: 350, d: 'A giant hand pushes up out of the floor. It is solid cover, and teammates close to the palm keep healing.' },

  // ---- attacks
  handfall: { name: 'Heavy Hand', el: 'marrow', cat: 'off', kind: 'burst', cd: 10, mana: 0, dmg: 38, r: 3.3, delay: .8, kb: 7, price: 300, d: 'A giant hand comes down flat on the spot you point at.' },
  gravegrasp: { name: 'Grasp', el: 'marrow', cat: 'off', kind: 'burst', cd: 11, mana: 0, dmg: 17, r: 2.6, delay: .5, st: ['root', 1.2, 1], price: 300, d: 'Pale fingers come up through the floor and hold every enemy there in place.' },
  hollowgaze: { name: 'Hollow Gaze', el: 'marrow', cat: 'off', kind: 'hollowgaze', cd: 12, mana: 0, dmg: 22, range: 13, ang: .5, st: ['wither', 4, .25], price: 300, d: 'Look straight at them. Enemies in front of you are drained, and everything they do hits 25% softer for four seconds.' },

  // ---- movement
  drift: { name: 'Drift', el: 'marrow', cat: 'util', kind: 'drift', cd: 11, mana: 0, heal: 20, val: 1.4, dur: 3, price: 300, d: 'Let go of the ground. For three seconds you are fast and nearly weightless, and every teammate you pass is healed.' },
  longarms: { name: 'Long Arms', el: 'marrow', cat: 'util', kind: 'longarms', need: 'hurt', mates: 1, cd: 9.5, mana: 0, heal: 18, range: 20, spd: 32, price: 300, d: 'Both arms stretch out to a wall, a ledge or a teammate up to 20 metres away, and haul you there. A teammate is healed when you arrive.' },

  // ---- ultimates
  loom: { name: 'Looming', el: 'marrow', cat: 'ult', kind: 'loom', cd: 44, mana: 0, dmg: 30, dps: 1, heal: 30, hps: 1, r: 5, spd: 6.5, dur: 15.15, price: 900, d: 'Become a giant, climb up from below and bend down over the arena, where nothing can touch you. Your movement keys slide the left hand, which pours down healing light. The mouse slides the right hand, which pours down darkness.' },
  thousandhands: { name: 'A Thousand Mercies', el: 'marrow', cat: 'ult', kind: 'thousandhands', cd: 38, mana: 0, dmg: 14, dps: 1, heal: 15, hps: 1, r: 8.5, dur: 6, price: 900, d: 'Slashes fill the air all around you and move where you move. For six seconds they mend your team and cut everybody else.' }
});

Object.assign(SCH_ICON, { marrow: 'mmMask' });
Object.assign(GLYPH, {
  mmMask: 'M12 1c6 0 9 4 9 9 0 6-3 10-6 13H9c-3-3-6-7-6-13 0-5 3-9 9-9zM8 5l1.500 2.500L8 10 6.500 7.500zM16 5l1.500 2.500L16 10l-1.500-2.500zM8 11l1.500 2.500L8 16l-1.500-2.500zM16 11l1.500 2.500L16 16l-1.500-2.500z',
  mmSlash: 'M3 20C3 10 10 3 21 3 13 7 8 12 3 20zM9 22c1-6 5-10 12-12-5 3-9 7-12 12z', mmRake: 'M4 3c2 6 2 12-1 18M9 2c3 7 3 13 0 20M14 2c3 7 3 13 1 20M19 3c3 6 3 12 2 17', mmCross: 'M3 3c8 3 14 9 18 18C12 18 6 12 3 3zM21 3C13 6 7 12 3 21c9-3 15-9 18-18z',
  mmSun: 'M12 2a5 5 0 1 0 .1 0zM12 14v8M7 13l-4 8M17 13l4 8M9.500 14l-1.500 8M14.500 14l1.500 8', mmFlesh: 'M8 2v8l-3-2-2 2 5 7h7l3-5V6M8 10V2M12 10V1M16 10V3M12 18v5M9.500 20.500h5', mmRibs: 'M12 2v18M12 5C6 3 3 6 4 10M12 5c6-2 9 1 8 5M12 10c-5-2-8 1-7 5M12 10c5-2 8 1 7 5M12 15c-4-2-6 1-5 4M12 15c4-2 6 1 5 4',
  mmHunger: 'M2 9c5-5 15-5 20 0-1 8-5 12-10 12S3 17 2 9zM5 8l2 4 2-5 3 5 3-5 2 5 2-4M8 19l1-3 3 2 3-2 1 3', mmClean: 'M5 19L19 5M4 15l5 5M15 4l5 5M3 6l3 1M6 3l1 3M18 21l-1-3M21 18l-3-1', mmCradle: 'M4 22V11M4 11l2-6M8 13V3M12 13V2M16 13V4M16 13l5-4M4 13c0 6 3 9 8 9s7-4 9-13',
  mmHeavy: 'M5 2v9M9 1v10M13 1v10M17 3v8M3 9c0 6 3 8 8 8s8-3 10-9M2 21h20M6 19l-2 2M18 19l2 2', mmGrasp: 'M2 21h20M5 21c-2-6 0-9 3-12M10 21c-1-6 0-10 2-15M14 21c1-6 2-9 1-14M19 21c1-5 1-8-2-11', mmGaze: 'M7 2l3 5-3 5-3-5zM17 2l3 5-3 5-3-5zM7 13v9M17 13v9M3 14l-2 7M21 14l2 7M12 13v8',
  mmArms: 'M2 20C6 10 12 8 17 6M6 22C9 14 14 12 19 10M17 6l1-4M17 6l5-3M19 10l4-1M19 10l3 3', mmDrift: 'M12 2a2 2 0 1 0 .1 0zM12 7v7M12 9L4 12M12 9l8 3M12 14l-1 8M12 14l3 3-1 3M4 22h3M17 22h3', mmLoom: 'M9 1h6l1 5-4 4-4-4zM8 5C3 6 2 10 2 14M16 5c5 1 6 5 6 9M2 14l-1 3M2 14l2 3M22 14l-2 3M22 14l1 3M1 22h6M17 22h6M4 18v3M20 18v3M10 22h4', mmMany: 'M2 12C4 6 8 3 13 2c-4 3-7 6-11 10zM22 12c-2 6-6 9-11 10 4-3 7-6 11-10zM12 7l5 5-5 5-5-5z'
});
Object.assign(ICON, {
  mendslash: 'mmSlash', longreach: 'mmRake', crosscut: 'mmCross', palesun: 'mmSun', giveflesh: 'mmFlesh', ribcage: 'mmRibs', lendhunger: 'mmHunger', lastrites: 'mmClean', cradle: 'mmCradle',
  handfall: 'mmHeavy', gravegrasp: 'mmGrasp', hollowgaze: 'mmGaze', drift: 'mmDrift', longarms: 'mmArms', loom: 'mmLoom', thousandhands: 'mmMany'
});
