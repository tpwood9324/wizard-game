// ============================================================ TWO MORE SCHOOLS: Origamist and Angler. Names, numbers and pictures only.
// How paper folds is in 86_zza_fold.js and what is folded from it in 86_zzb_nets.js. The spells are in 86_zzc_paper.js.
// The fish are in 86_zzd_fish.js and the Angler's spells in 86_zze_angler.js and 86_zzf_tackle.js. What they carry is in 66_zrods.js, and their class select scenes in 93_scenes9.js
Object.assign(EL, {
  paper: { c: '#d98a3a', c2: '#ff5348', dk: '#22305e' },
  angler: { c: '#ff8263', c2: '#a8f4ff', dk: '#0d3142' }
});
for (const k of ['paper', 'angler']) {
  EL[k].l = colLin(EL[k].c);
  EL[k].l2 = colLin(EL[k].c2);
  EL[k].ld = colLin(EL[k].dk);
}

Object.assign(SCHOOLS, {
  paper: { name: 'Origamist', blurb: 'Every spell starts as a flat sheet and folds itself into what is needed: stars, swords, walls, a tiger, a dragon. Turn flat and face them, and there is hardly anything to hit.', start: ['paperstar', 'papertiger', 'foldingwall'], spd: 1.04 },
  angler: { name: 'Angler', blurb: 'Hooks people and decides where they go next. Set the Hook, look at a wall, and pull. The same rod reels the Angler up to any ledge. Something enormous lives under the floor, and it knows the sound of the line.', start: ['hooksinker', 'sethook', 'reelin'], hp: 10 }
});
SKIN.staff.own.paper = { n: 'Folded charm', o: ['Paper crane', 'Pinwheel', 'War fan', 'Paper parasol', 'Paper lantern', 'Little dragon'] };
SKIN.staff.own.angler = { n: 'Rod', o: ['Bamboo rod', 'Deep-sea rod', 'Coral rod', 'Fishbone rod', 'Lantern rod', 'Trident gaff'] };

Object.assign(SPELLS, {
  // ============ ORIGAMIST
  // ---- main spells
  papercranes: { name: 'Folded Cranes', el: 'paper', cat: 'pri', kind: 'bolt', cd: .78, mana: 0, dmg: 14.5, speed: 46, r: .28, count: 2, fly: [[-.03, .01], [.03, .01]], perch: 8, most: 6, look: 'papercrane', price: 200, d: 'Two cranes that never waste a miss. One that hits a wall or the floor perches there for up to 8 seconds. Fire at an enemy, and every perched crane with a clear path takes off and flies at them too. Keep up to six.' },
  paperstar: { name: 'Paper Star', el: 'paper', cat: 'pri', kind: 'bolt', cd: .5, mana: 0, dmg: 21, speed: 88, r: .3, look: 'paperstar', price: 200, d: 'A square of paper folds itself into a throwing star over your hand, and the next sheet is folding before it lands.' },
  paperdarts: { name: 'Paper Planes', el: 'paper', cat: 'pri', kind: 'bolt', cd: .78, mana: 0, dmg: 11.5, speed: 54, r: .2, count: 3, fly: [[0, 0], [-.045, .012], [.045, .012]], sway: 1.6, look: 'paperdart', price: 200, d: 'Three sharp planes in formation. They wobble a little, as paper planes do.' },

  // ---- attacks
  papertiger: { name: 'Paper Tiger', el: 'paper', cat: 'off', kind: 'summon', cd: 17, mana: 0, dmg: 25, unit: 'ptiger', n: 1, dur: 19.5, price: 300, d: 'A striped sheet lands on the floor, folds up into a tiger, and goes hunting. You can have one at a time: a new one replaces the old.' },
  greatblade: { name: 'Folded Greatblade', el: 'paper', cat: 'off', kind: 'greatblade', cd: 8.5, mana: 0, dmg: 52, range: 6.4, ang: 1.25, kb: 10, price: 300, d: 'Forty layers and one edge. A sword taller than a doorway folds over your shoulder, then clears everything in front of you.' },
  spearvolley: { name: 'Spear Volley', el: 'paper', cat: 'off', kind: 'spears', cd: 9, mana: 0, dmg: 13, n: 5, speed: 66, r: .28, gap: .13, wind: .42, look: 'paperspear', price: 300, d: 'Five spears fold in a fan behind you and leave one after another, each at wherever you are looking by then.' },
  papermallet: { name: 'Paper Mallet', el: 'paper', cat: 'off', kind: 'burst', cd: 10, mana: 0, dmg: 58, r: 3, delay: .8, st: ['stun', .6, 1], price: 350, d: 'A crate-sized hammer folds in the air above them. It is only paper. There is a lot of it.' },
  giftbox: { name: 'Gift Wrap', el: 'paper', cat: 'off', kind: 'burst', cd: 11, mana: 0, dmg: 34, r: 2.6, delay: .75, st: ['stun', 1.4, 1], price: 350, d: 'The floor under them is a box that has not been folded yet. Then it is.' },

  // ---- defences
  foldingwall: { name: 'Folding Wall', el: 'paper', cat: 'def', kind: 'paperwall', cd: 12.5, mana: 0, w: 8.4, h: 3.5, dur: 10, price: 300, d: 'A flat stack of paper that unfolds upward from the floor into a pleated wall. The pleats are what make it strong.' },
  paperarmour: { name: 'Paper Armour', el: 'paper', cat: 'def', kind: 'shield', cd: 13, mana: 0, amt: 62, dur: 6, burst: 26, br: 4.4, kb: 8, price: 300, d: 'Eight plates fold around you and soak up damage. When they come apart, every edge is a paper cut.' },
  turnflat: { name: 'Turn Flat', el: 'paper', cat: 'def', kind: 'turnflat', cd: 15, mana: 0, dur: 3.4, val: 1.22, price: 300, d: 'Become a sheet of paper. Seen from the front you are a line, and most shots miss it. Seen from the side you are the whole page.' },

  // ---- movement
  rideplane: { name: 'Paper Plane', el: 'paper', cat: 'util', kind: 'rideplane', cd: 11, mana: 0, spd: 18, dur: 3, price: 300, d: 'Fold a plane, step on, and glide where you look. You can cast from it. Jump to get off.' },
  leapfrog: { name: 'Leapfrog', el: 'paper', cat: 'util', kind: 'leap', cd: 9.5, mana: 0, dmg: 34, r: 4.2, kb: 9, price: 300, d: 'A paper frog folds under your feet. Somebody presses down on its back, and off you go.' },

  // ---- ultimates
  paperdragon: { name: 'Paper Dragon', el: 'paper', cat: 'ult', kind: 'paperdragon', cd: 42, mana: 0, dmg: 104, w: 3.2, len: 50, speed: 36, delay: 1.35, price: 900, d: 'A scroll as long as a street unrolls across the sky and creases itself into a dragon. Then it comes down for a closer look.' },
  thousandcranes: { name: 'A Thousand Cranes', el: 'paper', cat: 'ult', kind: 'cranestorm', cd: 40, mana: 0, dmg: 23, last: 46, r: 7.6, delay: 1.1, dur: 4, price: 900, d: 'Fold a thousand cranes and you are granted one wish. This is what most people wish for.' },

  // ============ ANGLER
  // He has to be aimed. body: how much a shot adds to the width of the person it hits, in place of r. Below 0 it has to land well inside the outline
  // ---- main spells
  hooksinker: { name: 'Hook and Sinker', el: 'angler', cat: 'pri', kind: 'bolt', cd: .46, mana: 0, dmg: 18, speed: 125, life: .6, r: .28, body: .12, barb: 1, look: 'sinker', price: 200, d: 'A barbed hook, thrown flat and fast. The third one to land is bait: a pike comes up through the floor under them, bites, and throws them toward you.' },
  flycast: { name: 'Fly Cast', el: 'angler', cat: 'pri', kind: 'flycast', cd: .5, mana: 0, dmg: 20, range: 15, tip: .5, price: 200, d: 'Crack the line like a whip. It catches whoever you are pointing at, straight away. The far end of the line cracks, and hits half again as hard.' },
  livebait: { name: 'Live Bait', el: 'angler', cat: 'pri', kind: 'bolt', cd: 1, mana: 0, dmg: 20, dmg2: 7, speed: 42, r: .28, body: -.12, g: 11, zero: 17, lob: 1, splash: 1.5, st: ['slow', 1.1, .75], look: 'bait', price: 200, d: 'A tin of something that wriggles. It bursts, it sticks, and then the piranhas smell it. Anybody still standing there is bitten twice more.' },

  // ---- attacks
  sethook: { name: 'Set the Hook', el: 'angler', cat: 'off', kind: 'sethook', cd: 8, mana: 0, dmg: 20, dmg2: 24, speed: 66, life: 1.05, r: .4, body: -.15, g: 3, hold: 3.2, st: ['slow', 3.2, .72], look: 'greathook', price: 300, d: 'Land the hook, then press again to pull. They fly toward whatever you are looking at: a drop, a hazard, a wall, one of their friends. Walls and friends hurt. Keep looking at them and they come to you.' },
  castnet: { name: 'Cast Net', el: 'angler', cat: 'off', kind: 'bolt', cd: 9.5, mana: 0, dmg: 26, dmg2: 16, speed: 34, r: .4, body: -.12, g: 13, zero: 15, lob: 1, splash: 2.4, kb: .01, st: ['root', 1.5, 1], look: 'netball', price: 300, d: 'It opens in the air and comes down over all of them. Then the rope pulls tight, and they are all in the middle of it together.' },
  crabpot: { name: 'Crab Pot', el: 'angler', cat: 'off', kind: 'crabpot', cd: 7, mana: 0, dmg: 42, dur: 28, st: ['root', 1.4, 1], price: 300, d: 'Leave a trap with a crab in it. The crab has been waiting for somebody. You can have three out, but none on a spawn platform.' },
  swordfish: { name: 'Swordfish', el: 'angler', cat: 'off', kind: 'bolt', cd: 8.5, mana: 0, dmg: 46, speed: 60, r: .55, body: -.05, pierce: 1, kb: 24, big: 1, life: 1.1, look: 'swordfish', price: 300, d: 'Point it at somebody and let go. It carries them off their feet, and a wall behind them hurts as much as the fish did.' },
  piranharun: { name: 'Piranha Run', el: 'angler', cat: 'off', kind: 'fissure', cd: 9.5, mana: 0, dmg: 38, len: 21, w: 1.1, launch: 8, st: ['bleed', 3, 7], price: 350, d: 'A stream opens across the floor, and it is full of teeth. Whoever is in the way comes up out of it with the fish.' },

  // ---- defences
  netfence: { name: 'Drift Net', el: 'angler', cat: 'def', kind: 'netfence', cd: 13, mana: 0, w: 9, h: 3.8, dur: 7.5, price: 300, d: 'A net between two poles. Enemy shots are caught in it, and people are not.' },
  shellback: { name: 'Shellback', el: 'angler', cat: 'def', kind: 'shield', cd: 13, mana: 0, amt: 72, dur: 6, price: 300, d: 'An old turtle owes you a favour. Its shell soaks up a great deal of damage.' },
  fishsupper: { name: 'Fish Supper', el: 'angler', cat: 'def', kind: 'heal', cd: 14, mana: 0, heal: 44, price: 300, d: 'Fresh out of the water and hot off the stick. It mends you at once.' },

  // ---- movement
  reelin: { name: 'Reel In', el: 'angler', cat: 'util', kind: 'reelin', cd: 6.5, mana: 0, range: 34, spd: 36, price: 300, d: 'Hook any wall, roof or ledge and wind yourself up to it. You keep some of the speed when you arrive.' },
  ridekoi: { name: 'Ride the Koi', el: 'angler', cat: 'util', kind: 'dash', cd: 8, mana: 0, dmg: 28, spd: 33, time: .42, kb: 10, price: 300, d: 'A golden carp the size of a rowing boat goes past. You are standing on it.' },

  // ---- ultimates
  leviathan: { name: 'The One That Got Away', el: 'angler', cat: 'ult', kind: 'leviathan', cd: 42, mana: 0, dmg: 58, dmg2: 40, r: 5.8, delay: 1.35, fly: 1.25, price: 900, d: 'The floor turns to water. Something comes up through it with its mouth open, takes everyone in the circle over the top, and spits them out on the far side.' },
  deeplure: { name: 'A Light in the Deep', el: 'angler', cat: 'ult', kind: 'deeplure', cd: 42, mana: 0, dmg: 116, r: 8, bite: 4.4, delay: .7, dur: 2.7, pull: 8.2, price: 900, d: 'A small, kind light hangs over the water, and everybody finds that they are walking toward it. Then what is holding it shuts its mouth.' },

  // ---- what the others set off. Nobody can buy these
  perchedcrane: { name: 'Folded Cranes', el: 'paper', cat: 'innate', kind: 'bolt', cd: 1, mana: 0, dmg: 9, speed: 22, home: 1.6, r: .28, look: 'papercrane', d: 'A crane that was waiting for its moment.' },
  pikebite: { name: 'Pike', el: 'angler', cat: 'innate', kind: 'pike', cd: 1, mana: 0, dmg: 22, d: 'What takes the bait.' },
  wallsplat: { name: 'Thrown at a Wall', el: 'angler', cat: 'innate', kind: 'splat', cd: 1, mana: 0, dmg: 26, st: ['stun', .5, 1], d: 'Where the line was going to end.' }
});

Object.assign(SCH_ICON, { paper: 'ppCrane', angler: 'agHook' });
Object.assign(GLYPH, {
  ppCrane: 'M2 6l7 7 5-9 1 9 7-4-6 9H9zM9 13l-3 8M9 13l6 0M16 18l5 3', ppStar: 'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM9 9l6 6M15 9l-6 6', ppPlane: 'M1 11L23 2l-7 19-5-7zM11 14L23 2M11 14v7l3-4', ppTiger: 'M3 8l3-5 4 3h4l4-3 3 5v6l-5 7H8l-5-7zM8 11v2M16 11v2M10 17h4M12 6v4M3 12h3M18 12h3',
  ppBlade: 'M20 1l3 3L9 18l-4-4zM5 14l4 4M3 13l8 8M5 19l-4 4M12 9l4 4', ppSpears: 'M2 22L20 4M20 4l-5 1M20 4l-1 5M2 12L11 3M11 3L7 4M11 3l-1 4M12 22l9-9M21 13l-4 1M21 13l-1 4', ppMallet: 'M3 3h13v9H3zM3 3l3-2h13l-3 2M16 12l3-2V1M9 12l2 11M12 12l2 11', ppBox: 'M3 9h18v12H3zM3 9l4-5h10l4 5M12 4v17M8 4c-3-4 3-4 4 0 1-4 7-4 4 0',
  ppWall: 'M2 6l5-3 5 3 5-3 5 3v13l-5 3-5-3-5 3-5-3zM7 3v19M12 6v13M17 3v19', ppArmour: 'M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM12 2v20M4 6l8 5 8-5M4 13l8 3 8-3', ppFlat: 'M11 2h2v20h-2zM4 5l4 2v10l-4 2zM20 5l-4 2v10l4 2z', ppFrog: 'M12 5l7 6-2 5H7l-2-5zM5 11l-4 5 5 4M19 11l4 5-5 4M9 8V6M15 8V6M9 16l-2 5M15 16l2 5',
  ppDragon: 'M2 7l6-4 3 4-3 4zM11 7c5-3 8 0 7 4s-9 3-9 7 6 5 13 2M8 11l-3 4M14 6l1-4M18 9l4-2M10 15l-4 1', ppFlock: 'M2 9l4 2 3-5v5l3-1-3 4H6zM12 5l3 1 2-4v4l3-1-2 3h-3zM11 18l4 2 3-5v5l4-1-3 4h-4z',
  agHook: 'M14 2v11a5 5 0 1 1-10 0v-2l3 3M4 11l-2 3M14 2a1.500 1.500 0 1 0 .1 0M18 5h4', agWhip: 'M2 22L12 8M12 8c3-6 10-6 9-1s-8 2-6-1M12 8l-2 0', agTin: 'M4 10h13v11H4zM4 10a6.500 2.500 0 0 1 13 0M7 7C5 3 9 3 8 0M12 7c-1-4 4-3 3-7M17 5c3 0 1 4 5 4', agBig: 'M13 1v12a5 5 0 1 1-10 0l4 3M3 13l-2 4M13 6h6M16 3l3 3-3 3M19 14l3 3-3 3M13 17h9', agNet: 'M2 4c6 3 14 3 20 0-1 9-4 15-10 18C6 19 3 13 2 4zM7 6c0 6 2 11 5 16M17 6c0 6-2 11-5 16M3 10c6 3 12 3 18 0M6 16c4 2 8 2 12 0',
  agPot: 'M3 10h18l-2 11H5zM3 10a9 7 0 0 1 18 0M9 10v11M15 10v11M4 15h16M9 3L6 1M15 3l3-2', agSword: 'M23 1L12 10M12 10c-5 0-8 3-9 8 5 0 9-2 10-7zM3 18l-2 4 5-2M10 10L8 6l5 3M14 12l4 2-4 0', agTeeth: 'M1 9c4-6 14-6 17 0l5-3v10l-5-3c-3 6-13 6-17 0l8-2zM6 8v.1M9 11l1 2 1-2 1 2 1-2', agFence: 'M3 2v20M21 2v20M3 5c6 3 12 3 18 0M3 19c6 2 12 2 18 0M8 6v14M12 7v14M16 6v14M3 12c6 2 12 2 18 0',
  agShell: 'M12 3c6 0 10 5 10 11H2C2 8 6 3 12 3zM2 14l3 4h14l3-4M12 3l3 5-3 6-3-6zM4 9l5-1M20 9l-5-1', agMeal: 'M2 12c4-6 12-6 15 0-3 6-11 6-15 0zM17 12l5-4v8zM6 11v.1M10 8v8M13 9v6', agReel: 'M4 21L20 5M20 5h-7M20 5v7M7 12a4 4 0 1 0 .1 0M3 3h6', agKoi: 'M2 13c3-6 11-7 15-2l5-4-1 6 1 5-5-3c-4 4-12 4-15-2zM6 12v.1M10 8c0-3 3-4 5-4l-1 4M10 17l-1 4 4-3',
  agWhale: 'M12 1C6 4 4 10 5 16l-4 6h8l3-4 3 4h8l-4-6c1-6-1-12-7-15zM8 9h8M9 9l1 3 2-3 2 3 1-3M9 5v.1M15 5v.1', agLure: 'M4 22C1 14 4 5 13 4M13 4c3 0 4 2 4 4M17 8a2.500 2.500 0 1 0 .1 0zM9 22l3-5 2 3 3-5 2 4 3-4v7'
});
Object.assign(ICON, {
  paperstar: 'ppStar', papercranes: 'ppCrane', paperdarts: 'ppPlane', papertiger: 'ppTiger', greatblade: 'ppBlade', spearvolley: 'ppSpears', papermallet: 'ppMallet', giftbox: 'ppBox', foldingwall: 'ppWall', paperarmour: 'ppArmour', turnflat: 'ppFlat', rideplane: 'ppPlane', leapfrog: 'ppFrog', paperdragon: 'ppDragon', thousandcranes: 'ppFlock',
  hooksinker: 'agHook', flycast: 'agWhip', livebait: 'agTin', sethook: 'agBig', castnet: 'agNet', crabpot: 'agPot', swordfish: 'agSword', piranharun: 'agTeeth', netfence: 'agFence', shellback: 'agShell', fishsupper: 'agMeal', reelin: 'agReel', ridekoi: 'agKoi', leviathan: 'agWhale', deeplure: 'agLure'
});
