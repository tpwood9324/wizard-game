// ============================================================ THE BOMBER: names, numbers and pictures only
// What the spells do is in 86_zz6bomb.js, what he carries is in 66_linstocks.js, his class select scene is in 93_scenes7.js, and the holes are in 51_bores.js
EL.bomb = { c: '#ffc400', c2: '#fff0a8', dk: '#3a2300' };
EL.bomb.l = colLin(EL.bomb.c);
EL.bomb.l2 = colLin(EL.bomb.c2);
EL.bomb.ld = colLin(EL.bomb.dk);

SCHOOLS.bomb = { name: 'Bomber', blurb: 'Everything he throws has a fuse on it. Drill Charges wait for somebody to walk past, then blow a real hole in the wall or the floor, which closes up again after a while. His own blasts never hurt him. They throw him, so stand on one.', start: ['litbomb', 'drillcharge', 'blastplate'], hp: 10 };
SKIN.staff.own.bomb = { n: 'Linstock', o: ['Round bomb', 'Dynamite', 'Powder keg', 'Drill head', 'Rocket', 'Grinning bomb'] };

// fuse: seconds until it goes off. It bounces and rolls until then: bnc is how lively, stick makes it cling to the first thing it touches
// plant: it digs into the first piece of the map it touches. trip: then it waits for an enemy to come this close. wait: then it goes off by itself
// hole: how wide a hole it blows (0 for none), deep: the most stone it goes through (sink: the same, straight down), open: seconds the hole stays before it heals
Object.assign(SPELLS, {
  // ---- main spells
  litbomb: { name: 'Lit Bomb', el: 'bomb', cat: 'pri', kind: 'bolt', cd: .78, mana: 6, dmg: 46, speed: 38, r: .2, g: 12, zero: 16, range: 24, fuse: 1, bnc: .34, splash: 4.1, kb: 8, look: 'litbomb', price: 200, d: 'A round bomb with a one second fuse. It bounces off walls. If it thumps into somebody it drops at their feet and goes off almost at once.' },
  stickybomb: { name: 'Sticky Bomb', el: 'bomb', cat: 'pri', kind: 'bolt', cd: .86, mana: 7, dmg: 42, speed: 40, r: .18, g: 10, zero: 18, range: 28, fuse: 1.15, stick: 1, splash: 2.9, kb: 6, look: 'sticky', price: 200, d: 'Clings to the first wall, floor or person it touches. Running away does not help them.' },
  firecrackers: { name: 'Firecrackers', el: 'bomb', cat: 'pri', kind: 'bolt', cd: .84, mana: 7, dmg: 16, speed: 36, r: .1, g: 12, zero: 14, range: 20, fuse: .5, stagger: .12, bnc: .42, splash: 2.9, kb: 3, count: 4, spread: .05, look: 'cracker', price: 200, d: 'A handful of small ones. They scatter, then go off one after another.' },

  // ---- attacks
  drillcharge: { name: 'Drill Charge', el: 'bomb', cat: 'off', kind: 'bolt', cd: 8, mana: 24, dmg: 54, speed: 30, r: .2, g: 14, fuse: 4, bnc: .3, plant: 1, trip: 2.7, arm: .8, stay: 26, splash: 4, kb: 11, hole: 1.75, deep: 7, sink: 4.6, open: 6, look: 'drill', price: 300, d: 'Throw it at a wall or the floor. It drills in and waits, for as long as it takes. When an enemy comes close it flashes, then blows clean through, and the hole stays open for six seconds. You can have three out, but none on a spawn platform.' },
  bunkerbuster: { name: 'Bunker Buster', el: 'bomb', cat: 'off', kind: 'bolt', cd: 11, mana: 28, dmg: 58, speed: 38, r: .26, g: 9, fuse: 4, bnc: .3, plant: 1, wait: 1.1, splash: 4.2, kb: 12, hole: 2, deep: 9, sink: 5, open: 7, look: 'buster', price: 350, d: 'Drills in where it lands and goes off a second later, no waiting. The fastest way to put a door where there was none.' },
  nestingbomb: { name: 'Nesting Bomb', el: 'bomb', cat: 'off', kind: 'bolt', cd: 9, mana: 26, dmg: 30, speed: 31, r: .26, g: 12, zero: 14, fuse: 1.15, bnc: .3, splash: 3.2, kb: 7, litter: 6, look: 'cluster', price: 300, d: 'One bomb, then six smaller ones that were inside it.' },
  rollingkeg: { name: 'Rolling Keg', el: 'bomb', cat: 'off', kind: 'keg', cd: 9, mana: 26, dmg: 56, speed: 13, w: 1.3, dur: 2.6, splash: 4.4, kb: 13, price: 300, d: 'A barrel of powder, rolled along the floor. It goes off on the first enemy it bumps into, or when the fuse runs out.' },
  carpet: { name: 'Carpet Run', el: 'bomb', cat: 'off', kind: 'carpet', cd: 12, mana: 30, dmg: 32, n: 7, gap: 2.7, splash: 2.9, kb: 7, price: 350, d: 'Seven bombs fall in a line in front of you. Each lies there for a moment before it goes off.' },

  // ---- defences
  blastplate: { name: 'Blast Plate', el: 'bomb', cat: 'def', kind: 'shield', cd: 13, mana: 22, amt: 66, dur: 5, burst: 28, br: 4.4, kb: 11, price: 300, d: 'Explosive armour. It soaks up damage, then goes off outward.' },
  sandbags: { name: 'Sandbags', el: 'bomb', cat: 'def', kind: 'sandbags', cd: 12.5, mana: 22, w: 7, h: 1.9, dur: 11, price: 300, d: 'A thick wall of sandbags. Low enough to see and throw over, high enough to hide behind.' },
  smokebomb: { name: 'Smoke Bomb', el: 'bomb', cat: 'def', kind: 'smoke', cd: 16, mana: 24, r: 4.8, dur: 5.5, price: 300, d: 'Thick smoke at your feet. You and your allies cannot be seen inside it, except for a moment after attacking.' },

  // ---- movement
  bombjump: { name: 'Bomb Jump', el: 'bomb', cat: 'util', kind: 'leap', cd: 9.5, mana: 20, dmg: 36, r: 4.3, kb: 10, price: 300, d: 'Stand on it, light it, leave. You come down with another one.' },
  detonator: { name: 'Detonator', el: 'bomb', cat: 'util', kind: 'detonate', cd: 4, mana: 6, price: 250, d: 'Sets off every bomb and Drill Charge you have out.' },

  // ---- ultimates
  bigone: { name: 'The Big One', el: 'bomb', cat: 'ult', kind: 'bigone', cd: 42, mana: 45, dmg: 125, fuse: 2.6, splash: 9.5, kb: 18, st: ['stun', .6, 1], hole: 4.4, deep: 8, open: 7, price: 900, d: 'A bomb the size of a cottage lands and starts counting down from three. Then there is a crater the size of a cottage.' },
  swisscheese: { name: 'Swiss Cheese', el: 'bomb', cat: 'ult', kind: 'cheese', cd: 40, mana: 45, dmg: 46, n: 5, r: 7.5, wait: 1.5, splash: 4, kb: 9, hole: 1.9, deep: 6, sink: 4.6, open: 6.5, price: 900, d: 'Five drills come down round the spot you point at, dig in together and turn the floor into something you can fall through.' }
});

SCH_ICON.bomb = 'bmRound';
Object.assign(GLYPH, {
  bmRound: 'M10 7a8 8 0 1 0 .1 0zM13 7l2-3 3 1M18 5l3-3M19 7l3 1M17 2l1-1M7 12a4 4 0 0 1 3-2', bmSticky: 'M12 8a6 6 0 1 0 .1 0zM12 8V4M12 4l3-2M5 11l-4-3M19 11l4-3M5 17l-3 4M19 17l3 4M12 20v3', bmSmall: 'M6 13a4 4 0 1 0 .1 0zM17 4a3.500 3.500 0 1 0 .1 0zM18 15a3 3 0 1 0 .1 0zM8 13l2-3M19 4l2-3M20 15l2-2M3 4l4 3M12 12l2 1',
  bmDrill: 'M7 2h10v6H7zM8 8h8l-4 15zM8 11l7 2M9 15l5 1.500M4 2v6M20 2v6', bmBuster: 'M8 9h8v8l-4 6-4-6zM8 9L5 2M16 9l3-7M5 2h14M12 9V2M8 13h8', bmCluster: 'M12 7a5 5 0 1 0 .1 0zM12 7V3M3 4a2 2 0 1 0 .1 0zM21 4a2 2 0 1 0 .1 0zM3 17a2 2 0 1 0 .1 0zM21 17a2 2 0 1 0 .1 0zM12 20a1.500 1.500 0 1 0 .1 0z', bmKeg: 'M6 3h12c3 6 3 12 0 18H6C3 15 3 9 6 3zM4 8h16M4 16h16M12 8v8M10 3v5M14 16v5',
  bmCarpet: 'M4 2v7M4 9a2 2 0 1 0 .1 0zM12 5v7M12 12a2 2 0 1 0 .1 0zM20 8v7M20 15a2 2 0 1 0 .1 0zM1 22h22', bmPlate: 'M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5zM12 6l1.500 3.500L17 11l-3.500 1.500L12 16l-1.500-3.500L7 11l3.500-1.500z', bmBags: 'M2 14h9v6H2zM12 14h10v6H12zM6 8h11v6H6zM9 2h7v6H9z', bmSmoke: 'M6 20a4 4 0 0 1-1-8 5 5 0 0 1 8-5 5 5 0 0 1 7 5 4 4 0 0 1-1 8zM9 16c1-2 3-2 4 0M14 12c1-1 3-1 4 1M12 4V1M7 5L5 3',
  bmJump: 'M12 2l5 7h-3v5h-4V9H7zM12 17v6M6 17l-3 4M18 17l3 4M8 19l-1 4M16 19l1 4', bmPlunger: 'M3 13h18v9H3zM12 13V4M5 4h14v-3H5zM8 17h8', bmBig: 'M11 6a9 9 0 1 0 .1 0zM15 7l3-4 3 1M22 1v.1M7 13v.1M14 13v.1M7 18c2 2 6 2 8 0', bmCheese: 'M1 14L18 4c3 2 5 6 5 10zM1 14v7h22v-7M8 15a2 2 0 1 0 .1 0zM16 7a1.500 1.500 0 1 0 .1 0zM17 16a2 2 0 1 0 .1 0zM12 10v.1'
});
Object.assign(ICON, { litbomb: 'bmRound', stickybomb: 'bmSticky', firecrackers: 'bmSmall', drillcharge: 'bmDrill', bunkerbuster: 'bmBuster', nestingbomb: 'bmCluster', rollingkeg: 'bmKeg', carpet: 'bmCarpet', blastplate: 'bmPlate', sandbags: 'bmBags', smokebomb: 'bmSmoke', bombjump: 'bmJump', detonator: 'bmPlunger', bigone: 'bmBig', swisscheese: 'bmCheese' });
