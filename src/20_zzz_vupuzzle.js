// ============================================================ THE PUZZLEWRIGHT: names, numbers and pictures only
// What she carries is in 66_zzzupuzzle.js. The cube and her main spells are in 86_zzp_cube.js, what she does to people in 86_zzq_puzzle.js,
// her defences and movement in 86_zzr_tiles.js, her ultimates in 86_zzs_bigpuzzles.js and the class select scene in 93_scenes_zpuzzle.js
Object.assign(EL, { puzzle: { c: '#8468ff', c2: '#ffd84a', dk: '#1d1444' } });
{ const e = EL.puzzle; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }
// the six colours every puzzle of hers is made in
const PZ_COLS = ['#ff5d73', '#ffd84a', '#3fe0a0', '#35c8ff', '#8f6bff', '#ff9ff0'], PZ_L = PZ_COLS.map(colLin);

Object.assign(SCHOOLS, {
  puzzle: { name: 'Puzzlewright', blurb: 'Everything she does is a puzzle, and most of them are somebody else’s problem. She turns people into jigsaws, shuffles their spells, twists the floor under them and shuts them in mazes. Her cube solves itself while she waits, and a solved cube hits twice as hard.', start: ['solvecube', 'jigsaw', 'quarterturn'] }
});
SKIN.staff.own.puzzle = { n: 'Puzzle staff', o: ['Jigsaw piece', 'Wooden burr', 'Linked rings', 'Riddle key', 'Tower of rings', 'Marble maze'] };

const CUBE_SOLVES = 1.3;    // seconds until the cube over her hand is solved
const PZ_REST = 8;          // seconds after getting free before the same wizard can be turned into a jigsaw again
const PZ_GRACE = .6;        // seconds nothing can hurt them after they are whole again
const PLATE_R = 1.15;       // how close to a sign on the floor counts as standing on it

// cell lists are [across, away from her]. Each set fills a 4 by 3 field, and the last lane is left for the long bar
const BLOCK_SETS = [
  [[[0, 0], [1, 0], [2, 0], [0, 1]], [[3, 0], [3, 1], [3, 2], [2, 1]], [[1, 1], [0, 2], [1, 2], [2, 2]]],
  [[[0, 0], [1, 0], [0, 1], [0, 2]], [[2, 0], [3, 0], [3, 1], [3, 2]], [[1, 1], [2, 1], [1, 2], [2, 2]]]
];

Object.assign(SPELLS, {
  // ---- main spells
  solvecube: { name: 'Puzzle Cube', el: 'puzzle', cat: 'pri', kind: 'bolt', cd: .56, mana: 0, dmg: 21, speed: 74, r: .34, look: 'pzcube', price: 200, d: 'A cube solves itself over your left hand. Throw it early for a quick hit, or wait until it is solved: then it hits twice as hard and bursts.' },
  dots: { name: 'Connect the Dots', el: 'puzzle', cat: 'pri', kind: 'bolt', cd: .52, mana: 0, dmg: 17, dmg2: 8, dmg3: 26, speed: 92, r: .28, look: 'pzstar', price: 200, d: 'Every shot leaves a star where it lands, and a line joins it to the last one. Lines burn enemies who touch them. The fourth star closes the shape, and everybody inside it is hit.' },
  tangram: { name: 'Tangram', el: 'puzzle', cat: 'pri', kind: 'tangram', cd: .95, mana: 0, dmg: 5.6, speed: 58, r: .22, count: 7, look: 'pztan', price: 200, d: 'Seven pieces fly in from all around you and meet at the exact spot you are aiming at. The better you aim, the more of them land.' },

  // ---- attacks
  jigsaw: { name: 'Jigsaw Prison', el: 'puzzle', cat: 'off', kind: 'bolt', cd: 13.5, mana: 0, dmg: 20, speed: 46, r: .45, life: 1.1, st: ['puzzled', 5.5, 1], look: 'pzframe', price: 350, d: 'Throw a picture frame. Whoever it hits becomes a flat picture and falls into four pieces. Nothing can hurt them, but all they can do is slide about and collect themselves. Their teammates can help.' },
  dominoes: { name: 'Domino Run', el: 'puzzle', cat: 'off', kind: 'dominoes', cd: 10.5, mana: 0, dmg: 17, kb: 6, most: 26, gap: .92, dur: 3, r: 1.5, price: 300, d: 'For three seconds, dominoes taller than you stand up behind you as you walk. Then they all fall, one after another, along the path you took.' },
  blockdrop: { name: 'Block Drop', el: 'puzzle', cat: 'off', kind: 'blockdrop', cd: 11.5, mana: 0, dmg: 24, dmg2: 40, cell: 1.75, h: 1.75, price: 350, d: 'Three huge blocks fall and fit together, leaving one empty lane. The lane looks safe. Then the long bar drops into it and the whole thing clears.' },
  riddle: { name: 'Riddle', el: 'puzzle', cat: 'off', kind: 'bolt', cd: 11, mana: 0, dmg: 14, dmg2: 44, speed: 60, r: .4, life: 1.2, st: ['riddle', 4.2, 1], look: 'pzquery', price: 300, d: 'A sign appears over their head, and three on the floor around them. They have four seconds to stand on the one that matches. A wrong answer, or none, hurts a great deal.' },
  scramble: { name: 'Scramble', el: 'puzzle', cat: 'off', kind: 'bolt', cd: 12, mana: 0, dmg: 24, speed: 64, r: .38, life: 1.1, st: ['scramble', 3.4, 1], look: 'pztiles', price: 300, d: 'Their spells change places on their keys, and left and right are swapped, for over three seconds. Their bar shows where everything went, if they have time to look.' },

  // ---- defences
  quarterturn: { name: 'Quarter Turn', el: 'puzzle', cat: 'def', kind: 'quarterturn', cd: 12, mana: 0, dmg: 18, r: 7.5, turn: .4, price: 300, d: 'Twist the floor around you like one face of a cube. Enemies on it are swung a quarter of the way round you, and every enemy shot in the air there is turned aside.' },
  puzzlebox: { name: 'Puzzle Box', el: 'puzzle', cat: 'def', kind: 'shield', cd: 13, mana: 0, amt: 60, dur: 5, mendRest: .5, price: 300, d: 'Twelve bars lock together around you and soak up damage. If nobody has broken it in five seconds it opens, and half of what is left heals you.' },
  jigwall: { name: 'Jigsaw Wall', el: 'puzzle', cat: 'def', kind: 'jigwall', cd: 13, mana: 0, cols: 6, rows: 3, pw: 1.3, ph: 1.15, dur: 9, out: 2.4, price: 300, d: 'A wall of eighteen pieces. Any shot knocks out the piece it hits, yours included, and leaves a hole to shoot through until the piece finds its way back.' },

  // ---- movement
  knightmove: { name: 'Knight’s Move', el: 'puzzle', cat: 'util', kind: 'knightmove', cd: 8.5, mana: 0, dmg: 28, r: 2.6, kb: 8, spd: 30, t1: .27, t2: .16, price: 300, d: 'Two squares forward and one to the side, over anything low. Hold left or right to choose which way it turns. Enemies where you land are hurt and pushed away.' },
  stepstones: { name: 'Piece by Piece', el: 'puzzle', cat: 'util', kind: 'stepstones', cd: 13, mana: 0, dur: 4.5, stay: 3, price: 300, d: 'For four and a half seconds, jigsaw pieces click together under your feet wherever there is no floor. Walk off a ledge and keep walking. Your team can follow you.' },

  // ---- ultimates
  grandcube: { name: 'The Great Cube', el: 'puzzle', cat: 'ult', kind: 'grandcube', cd: 42, mana: 0, dmg: 28, dmg2: 60, cell: 4.8, delay: 1.3, beat: .62, twists: 6, price: 900, d: 'A cube the size of a house puts itself together in the sky and starts to solve. Every twist slams one row down on the floor. When it is solved, all of it comes down.' },
  labyrinth: { name: 'The Labyrinth', el: 'puzzle', cat: 'ult', kind: 'labyrinth', cd: 42, mana: 0, dmg: 92, n: 7, cell: 2.9, h: 3.7, rise: .7, turn: 3.6, dur: 7.4, price: 900, d: 'A maze comes up out of the floor. Your team walks straight through its walls. Halfway through it rearranges itself, and enemies who have not found a way out when time runs out are crushed.' },

  // ---- what the others set off. Nobody can buy these
  wronganswer: { name: 'Wrong Answer', el: 'puzzle', cat: 'innate', kind: 'splat', cd: 1, mana: 0, dmg: 44, st: ['stun', .5, 1], d: 'It was the other one.' }
});

Object.assign(SCH_ICON, { puzzle: 'pzPiece' });
Object.assign(GLYPH, {
  pzPiece: 'M4 7h5c-2-5 6-5 4 0h6v5c5-2 5 6 0 4v5h-5c2-5-6-5-4 0H4v-5c-5 2-5-6 0-4z',
  pzCube: 'M12 1l10 5v12l-10 5-10-5V6zM2 6l10 5 10-5M12 11v12M5.300 4.400l10 5v12M8.700 2.700l10 5v12M2 10l10 5 10-5M2 14l10 5 10-5',
  pzDots: 'M5 5l14 3-4 12-11-4zM5 3a2 2 0 1 0 .1 0zM19 6a2 2 0 1 0 .1 0zM15 18a2 2 0 1 0 .1 0zM4 14a2 2 0 1 0 .1 0z',
  pzTan: 'M3 3h18v18H3zM3 3l18 18M21 3L3 21M12 12l4.500 4.500M7.500 7.500L12 3M16.500 16.500V7.500',
  pzJig: 'M2 2h9v3c3-1 3 4 0 3v3H8c1 3-4 3-3 0H2zM14 3l8 2-2 8-8-2zM2 14h8v8H2zM14 15l8 1-1 7-8-1z',
  pzDomino: 'M3 8l6-3 5 14-6 3zM11 5l6-1 3 15-5 1M6 9.500v.1M8 14v.1M10 18v.1M4 13l7-3',
  pzBlocks: 'M3 13h5V8h5v5h5v5H3zM8 13v5M13 13v5M8 13h5M16 2h5v7h-5M16 5.500h5M19 13v8',
  pzQuery: 'M7 8c0-7 10-7 10 0 0 4-5 4-5 8M12 20v1M2 21h5M17 21h5',
  pzShuffle: 'M2 6h4c6 0 6 12 12 12h4M22 18l-3-3M22 18l-3 3M2 18h4c2 0 3-1 4-3M14 9c1-2 2-3 4-3h4M22 6l-3-3M22 6l-3 3',
  pzTurn: 'M6 9h12v12H6zM10 9v12M14 9v12M6 13h12M6 17h12M3 8c2-7 14-8 18-1M21 2v5h-5',
  pzBox: 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.500 4.500l9 5v5l-3 1.500M3 12l5 3',
  pzWall: 'M2 4h20v16H2zM9 4v5c3-1 3 4 0 3v8M16 4v4c-3-1-3 4 0 3v9M2 12h5M18 12h4',
  pzKnight: 'M7 21h11v-2H7zM8 19c0-5 5-6 4-9l-5 3-3-2 4-6 1-3 2 2c7 0 8 8 6 15M10 8v.1',
  pzSteps: 'M1 18h5v-3h5v3H6M11 15v-4h5v4M16 11V7h6v4M3 22h16M13 4l3 3M20 2v2',
  pzGreat: 'M12 1l7 3.500v7L12 15l-7-3.500v-7zM5 4.500L12 8l7-3.500M12 8v7M2 19l4 3M22 19l-4 3M12 18v5M8.500 2.800l7 3.500v7',
  pzMaze: 'M2 2h20v20H2zM6 22v-4h4v-4H6v-4M6 2v4h8v4h-4M18 2v8M14 22v-8h4M18 18h4'
});
Object.assign(ICON, {
  solvecube: 'pzCube', dots: 'pzDots', tangram: 'pzTan', jigsaw: 'pzJig', dominoes: 'pzDomino', blockdrop: 'pzBlocks', riddle: 'pzQuery', scramble: 'pzShuffle',
  quarterturn: 'pzTurn', puzzlebox: 'pzBox', jigwall: 'pzWall', knightmove: 'pzKnight', stepstones: 'pzSteps', grandcube: 'pzGreat', labyrinth: 'pzMaze'
});
