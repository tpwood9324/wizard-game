// ============================================================ THE GLASSBLADE: names, numbers and pictures only
// His sword and how he holds it are in 66_zzzx_glass.js, what his spells do is in 86_zzz_xglass.js and his class select scene is in 93_scenes_zglass.js
Object.assign(EL, { glass: { c: '#b9d3df', c2: '#ffffff', dk: '#12171c' } });
{ const e = EL.glass; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }

Object.assign(SCHOOLS, {
  glass: { name: 'Glassblade', blurb: 'His sword never stopped breaking. Tap to whip the pieces out in a wide slash, hold to thrust them far ahead. Then they snap back together, and for a moment the blade is whole. Swing in that moment and it cuts deepest.', start: ['whipglass', 'impale', 'slipglass'], hp: 25, spd: 1.06 }
});
SKIN.staff.own.glass = { n: 'Glass sword', o: ['Smoked glass', 'Frosted', 'Obsidian', 'Sea glass', 'Amber', 'Rose glass'] };

const SNAP_FOR = .27;     // seconds the blade stays whole after the pieces come back
const SNAP_EARLY = .03;   // a swing pressed this much too soon still counts
const THRUST_HOLD = .2;   // seconds the key is held before a swipe becomes a thrust

// A main spell is three attacks. back: damage of the pieces on their way home. snap: seconds until the blade is whole again. thrust, whole: the other two, listed below
Object.assign(SPELLS, {
  // ---- main spells
  whipglass: { name: 'Whipglass', el: 'glass', cat: 'pri', kind: 'glasswipe', cd: .46, snap: .46, mana: 0, dmg: 13, back: 5, range: 6, closeLock: 7, ang: 1.1, kb: 1, price: 200, d: 'Tap to whip the broken blade across, 6 metres out. Hold to thrust it 10 metres. The pieces cut again on their way back, then snap together with a flash. Tap during the flash for one heavy cut up close.' },
  longsplinter: { name: 'Long Splinter', el: 'glass', cat: 'pri', kind: 'glasswipe', cd: .5, snap: .5, mana: 0, dmg: 12, back: 4, range: 4.8, closeLock: 6, ang: .9, kb: 1, price: 200, d: 'The same sword, made for thrusting. Hold for a hard thrust that reaches 13 metres. The tapped swipe is shorter and narrower.' },
  wideshatter: { name: 'Wide Shatter', el: 'glass', cat: 'pri', kind: 'glasswipe', cd: .54, snap: .54, mana: 0, dmg: 16, back: 6, range: 4.6, closeLock: 6, ang: 1.6, kb: 3, price: 200, d: 'Tap for a very wide slash, short but stronger, that catches everyone in front of you. The held thrust is shorter and spreads into a cone.' },

  // ---- attacks
  impale: { name: 'Impale', el: 'glass', cat: 'off', kind: 'impale', cd: 8.5, mana: 0, dmg: 28, range: 13, w: .55, price: 300, d: 'A thrust that sticks. The pieces close round whoever they hit first and drag them back to you.' },
  glasscoil: { name: 'Glass Coil', el: 'glass', cat: 'off', kind: 'glasscoil', cd: 10, mana: 0, dmg: 12, tick: 6, n: 4, end: 14, dur: 2.2, range: 9, w: .8, far: 14, st: ['slow', 2.2, .5], price: 300, d: 'Part of the blade wraps round an enemy and tightens for two seconds, slowing them, then closes hard. They get out by breaking your view of them for a second, or getting 14 metres away.' },
  shardstorm: { name: 'Shardstorm', el: 'glass', cat: 'off', kind: 'shardstorm', cd: 9, mana: 0, dmg: 26, back: 12, r: 5.6, kb: 7, price: 350, d: 'Spin with the blade at full stretch. It cuts everyone around you once going out and once coming back.' },
  burstpoint: { name: 'Burst Point', el: 'glass', cat: 'off', kind: 'burstpoint', cd: 9, mana: 0, dmg: 40, range: 12, w: .5, r: 3.2, kb: 6, price: 350, d: 'A long thrust that explodes into splinters where it ends: on the first enemy, on a wall, or 12 metres out.' },
  risingedge: { name: 'Rising Edge', el: 'glass', cat: 'off', kind: 'risingedge', cd: 7.5, mana: 0, dmg: 30, range: 6.2, ang: .55, lift: 11.5, price: 300, d: 'Whips the blade up off the floor and throws whoever it catches into the air.' },

  // ---- defences
  glasspane: { name: 'Pane', el: 'glass', cat: 'def', kind: 'shield', cd: 13, mana: 0, amt: 56, dur: 5, burst: 28, br: 3.4, kb: 7, price: 300, d: 'Cracked panes lock together around you and soak up damage. When they break or run out, the pieces cut everyone close by.' },
  refraction: { name: 'Refraction', el: 'glass', cat: 'def', kind: 'refract', cd: 12, mana: 0, dur: 2.5, n: 3, cut: .75, price: 300, d: 'For two and a half seconds, the next three enemy spells that hit you split into harmless light. They do 75% less damage and nothing else to you. Blows and ultimates still get through.' },
  mirrorstance: { name: 'Mirror Stance', el: 'glass', cat: 'def', kind: 'mirrorstance', cd: 10, mana: 0, dur: 1.2, reach: 7.5, price: 300, d: 'Hold the blade still for a moment. The next close-range attack from in front does nothing, and the blade snaps whole and cuts whoever tried it.' },

  // ---- movement
  grappleedge: { name: 'Grapple Edge', el: 'glass', cat: 'util', kind: 'glassgrapple', cd: 7.5, mana: 0, range: 24, spd: 32, price: 300, d: 'Thrust the blade into a wall, a ledge or the floor up to 24 metres away and let it pull you there.' },
  slipglass: { name: 'Slipglass', el: 'glass', cat: 'util', kind: 'slipglass', cd: 7, mana: 0, dmg: 14, spd: 30, time: .36, kb: 1, price: 300, d: 'Break into pieces, slide forward and come back together. It frees you from slows and roots, and cuts anyone you pass through.' },

  // ---- ultimates
  cathedral: { name: 'Cathedral Blade', el: 'glass', cat: 'ult', kind: 'cathedral', cd: 40, mana: 0, dmg: 25, end: 44, range: 9.5, far: 13, ang: 1.15, w: 1.5, kb: 6, cut: .3, dur: 3, price: 900, d: 'The blade becomes a sword of stained glass as long as a house. Three huge sweeps and one last thrust, all aimed as you go. You take 30% less damage from the front while you swing it.' },
  lastpiece: { name: 'Every Last Piece', el: 'glass', cat: 'ult', kind: 'lastpiece', cd: 40, mana: 0, dmg: 40, more: 9, most: 6, n: 40, r: 8.5, delay: 1.15, price: 900, d: 'The blade flies apart and hangs in the air all around you. A second later every piece comes home at once, through anyone in the way. The more pieces that pass through somebody, the more it hurts.' },
  mirrorcut: { name: 'Mirror Stance', el: 'glass', cat: 'innate', kind: 'glasswhole', formHit: 1, of: 'mirrorstance', cd: .5, mana: 0, dmg: 36, range: 7.5, ang: .8, kb: 7, d: 'The answer to a close-range attack.' }
});
// the held thrust and the cut with the whole blade, for each main spell
for (const [id, thrust, whole] of [
  ['whipglass', { cd: .78, dmg: 24, back: 8, range: 10, w: .5 }, { dmg: 38 }],
  ['longsplinter', { cd: .86, dmg: 32, back: 10, range: 13, w: .5 }, { dmg: 36 }],
  ['wideshatter', { cd: .84, dmg: 26, back: 8, range: 7.5, cone: .34, w: .5 }, { dmg: 42 }]
]) {
  const base = SPELLS[id], hidden = { el: 'glass', cat: 'innate', formHit: 1, of: id, mana: 0 };
  SPELLS[id + '2'] = Object.assign({ name: base.name, kind: 'glassthrust', snap: thrust.cd - .16, kb: 2, d: 'The held thrust.' }, hidden, thrust);
  SPELLS[id + '3'] = Object.assign({ name: base.name, kind: 'glasswhole', cd: .56, range: 3.9, ang: 1.05, kb: 5, d: 'The cut with the whole blade.' }, hidden, whole);
}

Object.assign(SCH_ICON, { glass: 'gbBlade' });
Object.assign(GLYPH, {
  gbBlade: 'M3 21l4-4M5 15l4 4M8 16L20 3l1 1L9 17M10 14l2 .5M12 11.500l2.500 1M14.500 9l.5 2.500M16.500 7l2 .5M18 5l.5 1.500',
  gbWhip: 'M3 21l3-3M4 16l4 4M8 16l2-1-1-2zM11 13l3 0-1-3zM14 9l3 1 0-3zM17 6l4 0-1-4z',
  gbLong: 'M2 22l3-3M3 17l4 4M8 16l2-2M11 13l2-2M14 10l2-2M17 7l5-5-2 6zM14 10l3-1',
  gbWide: 'M12 21v-4M9 17h6M12 14L5 5l3 1zM12 14l0-11 1.500 3zM12 14l7-9-3 1zM3 11l4 1M21 11l-4 1',
  gbImpale: 'M2 12h9M11 9l7 3-7 3zM21 6c-3 3-3 9 0 12M8 6L5 4M8 18l-3 2',
  gbCoil: 'M12 3a3 2 0 1 0 .1 0M5 9c0-3 14-3 14 0s-14 3-14 0M4 14c0-3 16-3 16 0s-16 3-16 0M5 19c0-3 14-3 14 0s-14 3-14 0',
  gbStorm: 'M12 10a2 2 0 1 0 .1 0M12 2l3 3-4 1zM20 7l0 4-3-2zM21 16l-4 2 0-4zM13 22l-3-3 4-1zM4 17l0-4 3 2zM3 8l4-2 0 4z',
  gbBurst: 'M2 22l8-8M13 11l1-9 2 7 6-3-4 6 5 4-7-1-2 6-2-6z',
  gbRise: 'M6 21c8 0 13-6 13-15M19 2l3 6h-6zM4 16l3-1M8 12l3-1M10 7l3 0',
  gbPane: 'M5 3h14v18H5zM5 10l6 2 3-9M11 12l-3 9M11 12l8 3M14 21l1-7',
  gbRefract: 'M12 4l8 14H4zM1 13l6-2M16 11l7-3M16.500 12.500L23 12M17 14l6 2',
  gbMirror: 'M12 2v20M3 6l6 3v6l-6 3zM21 6l-6 3v6l6 3zM10 7l4-2M10 19l4-2',
  gbGrapple: 'M3 21l3-3M8 16l2-2M12 12l2-2M15 9l4-6 2 2-6 4M20 2v5M3 12v-5h5M3 7l5 5',
  gbSlip: 'M2 7l4 1-3 2zM4 14l5 0-3 3zM9 8l5 1-4 3zM13 14l4-1-2 4zM16 6l6 6-6 5M22 12h-4',
  gbChurch: 'M12 1l4 6v11H8V7zM12 1v17M8 11h8M8 7l8 4M16 7l-8 4M5 18h14M12 18v5',
  gbLast: 'M12 10l2 2-2 2-2-2zM12 1l1 4-2 0zM12 23l1-4-2 0zM1 12l4-1 0 2zM23 12l-4-1 0 2zM4 4l3.500 2L6 7.500zM20 4l-3.500 2L18 7.500zM4 20l3.500-2L6 16.500zM20 20l-3.500-2L18 16.500z'
});
Object.assign(ICON, {
  whipglass: 'gbWhip', whipglass2: 'gbWhip', whipglass3: 'gbWhip', longsplinter: 'gbLong', longsplinter2: 'gbLong', longsplinter3: 'gbLong', wideshatter: 'gbWide', wideshatter2: 'gbWide', wideshatter3: 'gbWide',
  impale: 'gbImpale', glasscoil: 'gbCoil', shardstorm: 'gbStorm', burstpoint: 'gbBurst', risingedge: 'gbRise', glasspane: 'gbPane', refraction: 'gbRefract', mirrorstance: 'gbMirror', mirrorcut: 'gbMirror',
  grappleedge: 'gbGrapple', slipglass: 'gbSlip', cathedral: 'gbChurch', lastpiece: 'gbLast'
});
