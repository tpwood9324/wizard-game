// ============================================================ THE TILESHIFTER: names, numbers and pictures only
// How floor is lifted is in 51_ztiles.js. The staff is in 66_zzzz_tilestaff.js, the spells are in 86_zzt_shift.js, The Great Dial is in 86_zzu_dial.js and the class select scene is in 93_scenes_ztile.js
Object.assign(EL, { tile: { c: '#4f7dff', c2: '#ffdf9a', dk: '#0f1c46' } });
{ const e = EL.tile; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }

Object.assign(SCHOOLS, {
  tile: { name: 'Tileshifter', blurb: 'Treats the arena as a board and its floor as the pieces. She lifts teammates to high ground, throws enemies out from behind their cover, and slides and turns the floor under a fight. Everything on a tile goes with it, whoever put it there.', start: ['tremorline', 'raisetile', 'mendsquare'], hp: 15, helps: 1 }
});
SKIN.staff.own.tile = { n: 'Board staff', o: ['Azulejo', 'Chessboard', 'Terracotta', 'Jade', 'Obsidian', 'Gold leaf'] };

// mend: health it gives a teammate. h: how high a tile goes. up: how hard it throws people upward
Object.assign(SPELLS, {
  // ---- main spells
  tremorline: { name: 'Tremor Line', el: 'tile', cat: 'pri', kind: 'tremor', cd: .72, mana: 0, dmg: 23, mend: 14, speed: 36, range: 22, w: 1.05, price: 200, d: 'A ripple runs along the floor and the tiles jump up under it. It hurts every enemy and heals every teammate it passes. It climbs raised tiles, and any other cover stops it.' },
  flungtile: { name: 'Flung Tile', el: 'tile', cat: 'pri', kind: 'bolt', cd: .6, mana: 0, dmg: 24, mend: 15, speed: 54, r: .32, look: 'flungtile', price: 200, d: 'A tile thrown flat and straight. It cuts an enemy, or snaps into place on a teammate and heals them.' },
  kickup: { name: 'Kick Up', el: 'tile', cat: 'pri', kind: 'kickup', cd: .8, mana: 0, dmg: 24, mend: 15, mates: 1, r: 1.15, delay: .24, up: 3.5, range: 26, reach: 26, price: 200, d: 'The tile you point at punches upward. It hurts enemies on it and heals teammates, even behind cover.' },

  // ---- lifting the floor
  raisetile: { name: 'Raise Tile', el: 'tile', cat: 'util', kind: 'raisetile', cd: 6.5, mana: 0, dmg: 14, amt: 18, h: 2.4, up: 7, dur: 9, reach: 30, price: 300, d: 'Lift a square of floor with everybody on it. Teammates get the high ground and a little armour. Enemies are thrown up into the open. Aim at a raised tile, anybody’s, and it goes back down instead.' },
  stairway: { name: 'Stairway', el: 'tile', cat: 'util', kind: 'stairway', cd: 11, mana: 0, n: 6, h: .5, w: 3, run: 1.15, dur: 9, price: 300, d: 'Six steps rise in front of you, three metres up in all. Anybody can climb them, and they are cover from the side.' },
  battlements: { name: 'Battlements', el: 'tile', cat: 'def', kind: 'battlements', cd: 11.5, mana: 0, n: 5, h: 1.3, tall: 2.1, w: 1.5, run: 1.1, amt: 22, near: 4, dur: 8, price: 300, d: 'A row of battlements comes up across your path. Shoot over the low ones and hide behind the tall ones. Teammates close to it get armour as it rises.' },
  slidefloor: { name: 'Sliding Floor', el: 'tile', cat: 'util', kind: 'slidefloor', cd: 9.5, mana: 0, dmg: 14, h: .4, reach: 15, least: 3, time: 1.05, kb: 9, stay: 1.2, price: 300, d: 'The tile under you lifts a little and slides where you point, with everybody on it. You can fight and cast on the way. Enemies in its path are knocked aside.' },

  // ---- the floor as a weapon
  fliptile: { name: 'Flip Tile', el: 'tile', cat: 'off', kind: 'fliptile', cd: 9, mana: 0, dmg: 34, r: 1.9, delay: .45, up: 10, back: 8, reach: 30, price: 300, d: 'The floor under an enemy flips over and throws them through the air toward you, out of whatever they were hiding behind.' },
  checkerboard: { name: 'Checkerboard', el: 'tile', cat: 'off', kind: 'checkerboard', cd: 12, mana: 0, dmg: 34, mend: 18, n: 5, cell: 1.7, delay: .75, gap: .7, up: 5, reach: 30, price: 300, d: 'Lays a board on the floor. The dark squares stab upward, and then the light ones. Enemies have to change colour in between. A square that comes up under a teammate heals them.' },
  capstone: { name: 'Capstone', el: 'tile', cat: 'off', kind: 'capstone', cd: 13, mana: 0, dmg: 48, r: 3, delay: .85, kb: 8, h: 1.1, stay: 6, reach: 30, price: 300, d: 'A slab of masonry drops where you point. It stays there for a while as low cover.' },

  // ---- for the team
  mendsquare: { name: 'Mending Square', el: 'tile', cat: 'def', kind: 'mendsquare', cd: 11, mana: 0, heal: 15, hps: 1, dur: 7, reach: 26, price: 300, d: 'A golden tile that heals every teammate standing on it. If the floor it is on moves, it goes along.' },
  firmfooting: { name: 'Firm Footing', el: 'tile', cat: 'def', kind: 'lend', need: 'fight', cd: 12, mana: 0, val: 1.22, dur: 5, range: 32, price: 300, d: 'Tiles come up to meet a teammate’s every step. For five seconds they run 22% faster and nothing can slow them, root them or weigh them down.' },
  mosaic: { name: 'Mosaic', el: 'tile', cat: 'def', kind: 'lend', need: 'front', cd: 11, mana: 0, amt: 52, dur: 6, range: 32, price: 300, d: 'Small tiles close round a teammate like scales and soak up damage. It adds to armour they already have.' },

  // ---- ultimates
  greatdial: { name: 'The Great Dial', el: 'tile', cat: 'ult', kind: 'greatdial', cd: 44, mana: 0, dmg: 30, heal: 14, hps: 1, r: 9, h: .45, dur: 10, beat: 1.25, reach: 30, price: 900, d: 'A whole section of the arena becomes a dial and turns, one notch at a time, with everybody on it. It heals your team. At every notch the dark wedges strike the enemies standing on them, and then dark and light change places.' },
  // n: squares along one side, cell: how wide each is, beat: seconds from one move to the next, wind: how long the squares glow before the piece goes
  checkmate: { name: 'Checkmate', el: 'tile', cat: 'ult', kind: 'checkmate', cd: 44, mana: 0, dmg: 42, heal: 12, hps: 1, n: 7, cell: 2, beat: 1.05, wind: .48, go: .3, dur: 10, kb: 7, reach: 30, price: 900, d: 'A chessboard spreads over the floor, and a rook, a bishop, a knight and a queen rise on it. They hunt enemies on the board, each moving only the way its piece may. The squares light up before a move. Teammates on the board are healed.' }
});

Object.assign(SCH_ICON, { tile: 'tsBoard' });
Object.assign(GLYPH, {
  tsKick: 'M7 20h10v-6H7zM2 20h3M19 20h3M12 11V3M8.500 6L12 2l3.500 4M4 12l2 1M20 12l-2 1',
  tsMate: 'M8 22h9v-3H8zM9 18c0-4 3-4 2-7l-4 2-2-2 4-6 1-3 2 2c5 1 6 6 4 14z',
  tsBoard: 'M12 2l9 5-9 5-9-5zM3 11l9 5 9-5v3l-9 5-9-5zM3 16.500l9 5 9-5v2l-9 5-9-5z', tsWave: 'M2 20h20M3 16h4v-3H3zM8.500 13h4V7h-4zM14 10h4V3h-4zM19 16h3v-3h-3z', tsFling: 'M9 6l11-3-3 11-11 3zM2 9l4-1M1 14l4-1M4 21l5-4', tsRaise: 'M4 10l8-4 8 4-8 4zM4 10v8l8 4v-8M20 10v8l-8 4M12 1v4M9.500 3L12 .500 14.500 3',
  tsStair: 'M2 21h20V4h-5v4h-5v4H7v4H2z', tsRamp: 'M2 21V9h4v4h3V6h6v7h3V9h4v12z', tsSlide: 'M3 13l7-4 8 4-7 4zM3 13v3l8 4 7-3v-4M14 4h8M22 4l-3-3M22 4l-3 3', tsFlip: 'M3 19h7M14 19h7M7 14l9-9 3 3-9 9zM4 9c0-4 3-6 7-6M11 3L8 1M11 3L9 6',
  tsCheck: 'M3 3h6v6H3zM15 3h6v6h-6zM9 9h6v6H9zM3 15h6v6H3zM15 15h6v6h-6z', tsCap: 'M3 9l9-4 9 4-9 4zM3 9v4l9 4 9-4V9M7 20l-2 3M12 20v3M17 20l2 3M8 1v2M16 1v2', tsMend: 'M3 14l9-5 9 5-9 5zM12 1v7M8.500 4.500h7M3 14v2l9 5 9-5v-2', tsFoot: 'M7 3c3 0 3 4 2 7H5C4 7 4 3 7 3zM5 12h4v3H5zM17 7c3 0 3 4 2 7h-4c-1-3-1-7 2-7zM15 16h4v3h-4zM3 22h18',
  tsMosaic: 'M12 1l4 3-4 3-4-3zM5 6l4 3-3 4-4-3zM19 6l3 4-4 3-3-4zM12 9l3 4-3 4-3-4zM4 15l5 1v5l-5-2zM20 15v4l-5 2v-5z', tsDial: 'M12 2a10 10 0 1 0 .1 0zM12 2v20M2 12h20M5 5l14 14M19 5L5 19M12 9a3 3 0 1 0 .1 0z'
});
Object.assign(ICON, {
  tremorline: 'tsWave', flungtile: 'tsFling', kickup: 'tsKick', raisetile: 'tsRaise', stairway: 'tsStair', battlements: 'tsRamp', slidefloor: 'tsSlide', fliptile: 'tsFlip', checkerboard: 'tsCheck', capstone: 'tsCap',
  mendsquare: 'tsMend', firmfooting: 'tsFoot', mosaic: 'tsMosaic', greatdial: 'tsDial', checkmate: 'tsMate'
});
