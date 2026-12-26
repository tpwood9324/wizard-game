// ============================================================ TWO SUPPORT SCHOOLS: Lanternkeeper and Runesmith. Names, numbers and pictures only.
// What helping somebody means is in 86_zzf_support.js. The spells are in 86_zzg_lantern.js and 86_zzh_smith.js.
// What they carry is in 66_zzlanterns.js, and their class select scenes in 93_scenes_support.js
Object.assign(EL, {
  lamp: { c: '#ffc27a', c2: '#9fe8ff', dk: '#2b2350' },
  smith: { c: '#ff6b3d', c2: '#ffd97a', dk: '#3a1d16' }
});
for (const k of ['lamp', 'smith']) {
  EL[k].l = colLin(EL[k].c);
  EL[k].l2 = colLin(EL[k].c2);
  EL[k].ld = colLin(EL[k].dk);
}

// helps: a support. Its helping spells go to the teammate you look at, or to yourself if there is nobody there
Object.assign(SCHOOLS, {
  lamp: { name: 'Lanternkeeper', blurb: 'Keeps other people alive. Look at a teammate to tie them to the light, carry half their pain, pull them out of trouble or leave a candle that cheats death once. With nobody in view, the help goes to you.', start: ['guidingflame', 'lifeline', 'sharedburden'], hp: 25, helps: 1 },
  smith: { name: 'Runesmith', blurb: 'Hits people until they work again. His hammer, his filings and his runes all heal the teammate they land on, and anything more than they need turns into armour. Tough, simple, and never far from the fight. With nobody in view, his help goes to himself.', start: ['sparkhammer', 'weld', 'runeplate'], hp: 30, helps: 1 }
});
SKIN.staff.own.lamp = { n: 'Lantern', o: ['Ghost lantern', 'Ship’s lantern', 'Stained glass', 'Pumpkin', 'Firefly jar', 'Moon cage'] };
SKIN.staff.own.smith = { n: 'Hammer', o: ['Rune hammer', 'Sledge', 'Thunder maul', 'Anvil on a stick', 'Star-iron hammer', 'Clockwork hammer'] };

// mend: health it gives a teammate it hits. plate: armour it gives a teammate it hits
Object.assign(SPELLS, {
  // ============ LANTERNKEEPER
  // ---- main spells
  guidingflame: { name: 'Guiding Flame', el: 'lamp', cat: 'pri', kind: 'bolt', cd: .56, mana: 0, dmg: 21.5, mend: 14, speed: 46, r: .3, look: 'wisp', price: 200, d: 'A small flame that knows whose side it is on. It heals a teammate or burns an enemy, whichever you point it at.' },
  twinwicks: { name: 'Twin Wicks', el: 'lamp', cat: 'pri', kind: 'bolt', cd: .84, mana: 0, dmg: 15, mend: 10, speed: 34, r: .28, count: 2, fly: [[-.035, .02], [.035, .02]], lock: 40, pick: .99, turn: 2.5, snap: 10, lean: .5, weave: 2, life: 2.4, look: 'wisp', price: 200, d: 'Two flames side by side. They fly to a friend you point at and heal them. Toward an enemy they only bend a little, so aim.' },
  lamplight: { name: 'Lamplight', el: 'lamp', cat: 'pri', kind: 'lamplight', cd: .6, mana: 0, dmg: 22, mend: 14, range: 17, price: 200, d: 'Open the shutter. The light arrives at once, but it only reaches so far. It finds a teammate near where you point. Enemies you have to aim at.' },

  // ---- for a teammate
  lifeline: { name: 'Lifeline', el: 'lamp', cat: 'def', kind: 'lend', need: 'hurt', cd: 10.5, mana: 0, heal: 85, dur: 5, range: 24, price: 300, d: 'Tie a teammate to your lantern. The light heals them for as long as it holds. Walls and distance break it, so stay where you can see them.' },
  sharedburden: { name: 'Shared Burden', el: 'lamp', cat: 'def', kind: 'lend', need: 'front', cd: 14, mana: 0, dur: 6, share: .5, range: 26, price: 300, d: 'Half of what hurts them hurts you instead, though it can never finish you off. Cast on yourself, it takes a quarter off every hit.' },
  comelight: { name: 'Come to the Light', el: 'lamp', cat: 'def', kind: 'lend', need: 'danger', must: 1, pull: 1, cd: 12, mana: 0, amt: 35, dur: 4, range: 30, price: 300, d: 'Pull a teammate to your side, out of whatever they were in, with a little armour of light for the trip. It cannot pull a flag carrier.' },
  lastcandle: { name: 'Last Candle', el: 'lamp', cat: 'def', kind: 'lend', need: 'front', cd: 25, mana: 0, heal: 45, dur: 8, range: 26, price: 400, d: 'Light a candle over somebody. If a blow would kill them, the candle goes out instead, and they stand back up.' },
  fireflies: { name: 'Jar of Fireflies', el: 'lamp', cat: 'def', kind: 'lend', need: 'front', cd: 13, mana: 0, heal: 14, n: 4, dur: 11, range: 26, price: 300, d: 'Four fireflies circle a teammate. Each time they are hit, one bursts and closes the wound.' },
  dimlights: { name: 'Dim the Lamp', el: 'lamp', cat: 'def', kind: 'dimlights', cd: 19, mana: 0, r: 8, dur: 3.2, price: 350, d: 'Everyone near you fades out of sight, until they attack or the light comes back. Not for flag carriers.' },

  // ---- attacks
  flare: { name: 'Nothing in the Dark', el: 'lamp', cat: 'off', kind: 'bolt', cd: 11, mana: 0, dmg: 28, speed: 32, r: .34, g: 11, zero: 16, lob: 1, splash: 5, st: ['lit', 6, 1], look: 'flarepot', price: 300, d: 'Lob a light that sticks to every enemy near it. Your whole team sees them through walls, hiding does not work, and every hit on them does 12% more.' },
  snuff: { name: 'Snuff', el: 'lamp', cat: 'off', kind: 'gust', cd: 10, mana: 0, dmg: 30, range: 8, ang: .75, kb: 13, st: ['blind', .9, 1], price: 300, d: 'Blow. Enemies in front of you are thrown back and see nothing for a moment.' },

  // ---- movement
  sparktospark: { name: 'Spark to Spark', el: 'lamp', cat: 'util', kind: 'toally', need: 'hurt', must: 1, cd: 9.5, mana: 0, heal: 20, range: 34, spd: 38, price: 300, d: 'Fly to the teammate you are looking at. You both arrive a little healthier.' },
  willowisp: { name: 'Will-o’-the-Wisp', el: 'lamp', cat: 'util', kind: 'dash', cd: 8, mana: 0, heal: 20, spd: 30, time: .4, price: 300, d: 'Become a flame for a moment and rush forward. Any teammate you pass is healed.' },

  // ---- ultimates
  vigil: { name: 'Vigil', el: 'lamp', cat: 'ult', kind: 'vigil', cd: 40, mana: 0, heal: 11, r: 10.5, dur: 6, price: 900, d: 'Night falls, except around your lantern. For six seconds no teammate in its light can drop below 1 health, and all of them heal. Enemies outside the light can hardly see.' },
  relight: { name: 'Relight', el: 'lamp', cat: 'ult', kind: 'relight', cd: 46, mana: 0, heal: 60, back: .6, price: 900, d: 'Every fallen teammate comes back at your side at once with 60% health, even with no respawns left. Everyone still standing is healed, wherever they are.' },

  // ============ RUNESMITH
  // ---- main spells
  sparkhammer: { name: 'Throwing Hammer', el: 'smith', cat: 'pri', kind: 'bolt', cd: .62, mana: 0, dmg: 22, mend: 13, speed: 48, r: .32, g: 5, look: 'minihammer', price: 200, d: 'It knocks a dent in an enemy, or knocks one out of a teammate. Friends it hits are healed, and what they do not need becomes armour, up to 45.' },
  hotfilings: { name: 'Hot Filings', el: 'smith', cat: 'pri', kind: 'bolt', cd: .88, mana: 0, dmg: 7.5, mend: 4.2, speed: 44, r: .22, count: 5, spread: .055, life: .62, look: 'filing', price: 200, d: 'Five glowing scraps off the anvil. Strong up close. Each one that finds a teammate heals them, and what they do not need becomes armour.' },
  strikingrune: { name: 'Striking Rune', el: 'smith', cat: 'pri', kind: 'bolt', cd: 1, mana: 0, dmg: 31, mend: 14.5, speed: 33, r: .3, g: 11, zero: 16, lob: 1, splash: 2.6, look: 'smithrune', price: 200, d: 'Lob a heavy stamped rune. It bursts on enemies, and heals every teammate standing in the burst. What they do not need becomes armour.' },

  // ---- for a teammate
  runeplate: { name: 'Rune Plate', el: 'smith', cat: 'def', kind: 'lend', need: 'front', cd: 9.5, mana: 0, amt: 70, dur: 7, range: 28, price: 300, d: 'Throw a full set of plates. They clamp on in mid-air and soak up damage.' },
  rivets: { name: 'Rivets', el: 'smith', cat: 'def', kind: 'lend', need: 'hurt', cd: 10, mana: 0, heal: 50, dur: 5, range: 28, price: 300, d: 'Red-hot rivets go into a teammate one after another, and each one heals. It keeps going even if you look away.' },
  patchkit: { name: 'Patch Kit', el: 'smith', cat: 'def', kind: 'lend', need: 'front', cd: 14, mana: 0, heal: 60, below: .45, dur: 14, range: 28, price: 300, d: 'Strap a kit to a teammate. It opens by itself and heals them the moment they drop below 45% health.' },
  rocketboots: { name: 'Rocket Boots', el: 'smith', cat: 'util', kind: 'lend', need: 'far', move: 1, cd: 12, mana: 0, val: 1.22, dur: 9, range: 28, price: 300, d: 'Faster on the ground, and one more jump in the air. Flag carriers get the jump but not the speed.' },
  quench: { name: 'Quench', el: 'smith', cat: 'def', kind: 'lend', need: 'hurt', cd: 8.5, mana: 0, heal: 34, range: 28, price: 300, d: 'A bucket of cold water. A quick heal that also puts out burns and washes off poison, slows and everything else that is wrong with them.' },
  weld: { name: 'Weld', el: 'smith', cat: 'def', kind: 'lend', need: 'hurt', cd: 10, mana: 0, heal: 64, r: 9, range: 28, price: 300, d: 'Your big heal, all at once. Turrets and other summons near them are repaired too.' },

  // ---- attacks
  dropanvil: { name: 'Dropped Anvil', el: 'smith', cat: 'off', kind: 'dropanvil', cd: 12, mana: 0, dmg: 44, mend: 9, r: 2.5, near: 4, delay: .7, stay: 8, st: ['stun', .5, 1], price: 300, d: 'An anvil falls where you point. It stays there for a while. Nothing shoots through an anvil, and teammates standing beside it heal, 9 a second.' },
  ringanvil: { name: 'Ring the Anvil', el: 'smith', cat: 'off', kind: 'ringanvil', cd: 11, mana: 0, dmg: 30, heal: 28, r: 5.8, kb: 10, price: 300, d: 'One good blow. Enemies around you are knocked away, and you and the teammates around you are healed.' },

  // ---- defences and movement
  forgegate: { name: 'Forge Gate', el: 'smith', cat: 'def', kind: 'forgegate', cd: 14, mana: 0, w: 8, h: 3.6, dur: 7.5, up: 1.2, price: 300, d: 'A red-hot gate that stops enemy shots. Your team’s shots go through it, and come out 20% stronger.' },
  bellows: { name: 'Bellows', el: 'smith', cat: 'util', kind: 'dash', cd: 8, mana: 0, spd: 30, time: .34, r: 7, val: 1.25, dur: 3, price: 300, d: 'One big squeeze sends you flying forward, and gives everyone near you a tailwind.' },

  // ---- ultimates
  goodasnew: { name: 'Good as New', el: 'smith', cat: 'ult', kind: 'goodasnew', cd: 42, mana: 0, heal: 95, r: 60, cap: 90, dur: 10, price: 900, d: 'A giant hammer comes down on every teammate, wherever they are. Each is healed a great deal, and what they do not need becomes armour, up to 90.' },
  fullset: { name: 'The Full Set', el: 'smith', cat: 'ult', kind: 'lend', need: 'hurt', cd: 38, mana: 0, heal: 200, amt: 130, dur: 10, range: 34, price: 900, d: 'One person, completely rebuilt: all of their health back, and the heaviest plate you have.' }
});

Object.assign(SCH_ICON, { lamp: 'lkLamp', smith: 'smHammer' });
Object.assign(GLYPH, {
  lkLamp: 'M9 4a3 3 0 0 1 6 0M7 6h10l1 3H6zM7 9l-1 9h12l-1-9M6 18h12v3H6zM12 16c-3-2-1-4 0-6 1 2 3 4 0 6z', lkFlame: 'M12 22c-7-1-8-8-4-12 0 3 2 3 2 3 0-5 1-8 4-11 0 5 6 8 5 14-1 4-4 6-7 6zM12 19c-2-1-2-3 0-5 2 2 2 4 0 5z', lkTwin: 'M7 21c-5-2-4-7 0-11 4 4 5 9 0 11zM17 17c-5-2-4-7 0-11 4 4 5 9 0 11z', lkBeam: 'M2 9h5v6H2zM7 9l15-6M7 15l15 6M10 12h11M7 12h1',
  lkLine: 'M3 6h5v8H3zM4 6V3h3v3M8 10c5-6 6 7 11 1M19 11m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M19 14v7', lkShare: 'M12 20C2 13 3 5 8 5c3 0 4 3 4 3s1-3 4-3c5 0 6 8-4 15zM12 8l-2 4 4 2-2 6', lkPull: 'M15 4h6v9h-6zM16 4V2h4v2M2 12h10M2 12l4-4M2 12l4 4M18 16v5', lkCandle: 'M9 11h6v10H9zM6 21h12M12 11V9M12 9c-3-2-1-5 0-7 1 2 3 5 0 7zM9 14l2 2v3',
  lkFlies: 'M6 7h12v13H6zM8 7V4h8v3M10 11v.1M14 13v.1M10 16v.1M15 17v.1M2 5l2 1M22 5l-2 1M2 14h2M22 14h-2', lkDim: 'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M3 3l18 18', lkFlare: 'M12 9a4 4 0 1 0 .1 0M12 2v4M12 20v3M2 13h4M18 13h4M5 6l3 3M19 6l-3 3M5 20l3-3M19 20l-3-3', lkSnuff: 'M2 9h12a3 3 0 1 0-3-3M2 13h17a3 3 0 1 1-3 3M2 17h9a2 2 0 1 1-2 2',
  lkHop: 'M4 20c-3-2-2-5 0-7 3 2 3 5 0 7zM20 10c-3-2-2-5 0-7 3 2 3 5 0 7zM6 12c2-6 7-8 11-6M17 6l-4-2M17 6l-3 3', lkWisp: 'M20 12c0 5-7 7-11 4 2 0 3-1 3-1-5 1-8-1-10-4 3 1 5 0 5 0-2-1-3-3-3-5 6 5 16-1 16 6zM16 12v.1', lkVigil: 'M12 1v3M9 4h6l1 3H8zM8 7v7h8V7M8 14h8v2H8zM2 22a10 6 0 0 1 20 0M12 13c-2-1-1-3 0-4 1 1 2 3 0 4z', lkBack: 'M12 21v-9M12 12l-5 4M12 12l5 4M5 21h14M12 9c-4-2-2-5 0-8 2 3 4 6 0 8zM4 8l2 1M20 8l-2 1',
  smHammer: 'M4 3h13l4 4-4 4H4zM9 11h3v11H9zM7 3v8', smFile: 'M3 4l4 1-2 3zM12 2l4 3-5 1zM19 9l3 4-5 1zM5 14l5 1-3 4zM14 15l5 4-6 2z', smRune: 'M12 1l9 6v10l-9 6-9-6V7zM12 5v14M12 9l5-3M12 14l-5-3', smPlate: 'M5 4l4-2 3 2 3-2 4 2v8c0 5-3 8-7 10-4-2-7-5-7-10zM12 4v18M5 10h14M8 6v.1M16 6v.1', smRivet: 'M4 5h6v3H9v5l-2 3-2-3V8H4zM14 9h6v3h-1v5l-2 3-2-3v-5h-1zM12 2v3M3 19l3 2M11 19v3',
  smKit: 'M3 8h18v12H3zM8 8V5h8v3M12 11v6M9 14h6M3 11h2M19 11h2', smBoot: 'M7 2h7v10l6 3v4H7zM7 5h7M8 19v4M13 19v4M18 19v4M2 8h3M1 12h4', smQuench: 'M12 2c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM12 9v5l3 2M2 21c3-2 5 2 8 0s5 2 8 0', smWeld: 'M2 14h8v6H2zM14 14h8v6h-8zM12 13V8M12 8l-3-5M12 8l4-5M12 8l-6-1M12 8l6-1M10 17h4', smAnvil: 'M2 7h15l5 2c-2 3-5 4-8 4v3l3 4H6l3-4v-3C5 13 2 11 2 7zM12 1v3M8 2v2M16 2v2',
  smRing: 'M6 12h9l3 1c-1 2-3 3-5 3v2l2 3H7l2-3v-2c-2 0-3-2-3-4zM12 10V3M9 3h6M4 8L2 6M20 8l2-2M2 12H1M22 12h1', smGate: 'M3 22V9a9 7 0 0 1 18 0v13M7 22V7M12 22V4M17 22V7M3 13h18M3 18h18', smBellow: 'M3 5l10 5v4L3 19zM13 12h9M7 7v10M18 8l4 4-4 4M2 12h-1', smMaster: 'M12 1l2 3v11h-4V4zM6 15h12M12 15v7M3 4v4M1 6h4M21 4v4M19 6h4M4 19v3M20 19v3', smSet: 'M9 2h6v5H9zM5 9h14l2 6-4 1v6h-4v-4h-2v4H7v-6l-4-1zM12 9v6'
});
Object.assign(ICON, {
  guidingflame: 'lkFlame', twinwicks: 'lkTwin', lamplight: 'lkBeam', lifeline: 'lkLine', sharedburden: 'lkShare', comelight: 'lkPull', lastcandle: 'lkCandle', fireflies: 'lkFlies', dimlights: 'lkDim', flare: 'lkFlare', snuff: 'lkSnuff', sparktospark: 'lkHop', willowisp: 'lkWisp', vigil: 'lkVigil', relight: 'lkBack',
  sparkhammer: 'smHammer', hotfilings: 'smFile', strikingrune: 'smRune', runeplate: 'smPlate', rivets: 'smRivet', patchkit: 'smKit', rocketboots: 'smBoot', quench: 'smQuench', weld: 'smWeld', dropanvil: 'smAnvil', ringanvil: 'smRing', forgegate: 'smGate', bellows: 'smBellow', goodasnew: 'smMaster', fullset: 'smSet'
});
