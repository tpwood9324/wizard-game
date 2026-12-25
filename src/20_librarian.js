// ============================================================ THE LIBRARIAN: names, numbers and pictures only. What the spells do is in 86_zz5lore.js
Object.assign(EL, { lore: { c: '#2f8bff', c2: '#d2ecff', dk: '#0b2460' } });
EL.lore.l = colLin(EL.lore.c);
EL.lore.l2 = colLin(EL.lore.c2);
EL.lore.ld = colLin(EL.lore.dk);

// floats: never touches the floor, so no footsteps and no dust
SCHOOLS.lore = { name: 'Librarian', blurb: 'Sits cross-legged on a floating book and lets loose blue runes do the arguing. Shush drops a dome where nobody can cast anything: not enemies, not friends, not the Librarian.', start: ['looserune', 'slamshut', 'shush'], floats: 1 };
SKIN.staff.own.lore = { n: 'Book', o: ['Leather tome', 'Black grimoire', 'Star atlas', 'Herbal', 'Picture book', 'White codex'] };

// reach: how far away the spell can be put down
Object.assign(SPELLS, {
  looserune: { name: 'Loose Rune', el: 'lore', cat: 'pri', kind: 'bolt', cd: .52, mana: 5, dmg: 21, speed: 46, r: .36, lock: 40, pick: .99, turn: 2.5, snap: 10, lean: .5, weave: 2, sway: 3.2, look: 'rune', price: 200, d: 'A single glowing rune that wanders a little on its way over and bends a little toward the enemy you aimed at.' },
  footnotes: { name: 'Footnotes', el: 'lore', cat: 'pri', kind: 'bolt', cd: .76, mana: 7, dmg: 8.8, speed: 38, r: .28, count: 3, spread: .06, lock: 40, pick: .99, turn: 2.5, snap: 10, lean: .5, weave: 2, sway: 2, look: 'runelet', price: 200, d: 'Three small runes in a loose group that bend a little toward the enemy you aimed at.' },
  papercut: { name: 'Paper Cut', el: 'lore', cat: 'pri', kind: 'bolt', cd: .66, mana: 6, dmg: 18.5, speed: 68, r: .4, pierce: 1, st: ['bleed', 2, 5], look: 'page', price: 200, d: 'One sharp page, thrown flat. It slices through everyone in line and it stings for longer than it should.' },
  slamshut: { name: 'Slam Shut', el: 'lore', cat: 'off', kind: 'burst', cd: 9, mana: 26, dmg: 52, r: 3.3, delay: .75, st: ['stun', .6, 1], price: 300, d: 'A giant book opens on the floor where you point, then claps shut on whoever is standing on the page.' },
  overdue: { name: 'Overdue', el: 'lore', cat: 'off', kind: 'overdue', cd: 11, mana: 24, dmg: 14, range: 34, wait: 3, fine: 36, late: .4, most: 34, price: 350, d: 'Stamp the enemy you aim at. Three seconds later the fine is collected, and it is bigger for everything that hurt them in between.' },
  runon: { name: 'Run-on Sentence', el: 'lore', cat: 'off', kind: 'fissure', cd: 9, mana: 24, dmg: 42, len: 20, w: 1.7, launch: 8, price: 300, d: 'A line of writing tears along the floor and does not stop for breath. Every word of it throws people upward.' },
  looseleaves: { name: 'Loose Leaves', el: 'lore', cat: 'off', kind: 'zone', cd: 12, mana: 26, dmg: 17, r: 4.8, dur: 5.5, delay: .3, pull: 2.6, st: ['slow', .7, .62], price: 350, d: 'A whirlwind of torn pages. It slows enemies, cuts them and drags them toward the middle.' },
  shush: { name: 'Shush', el: 'lore', cat: 'def', kind: 'shush', cd: 17, mana: 30, r: 6.5, dur: 5, reach: 16, price: 300, d: 'Demand silence. A dome drops where you point and nobody inside can use any ability: not enemies, not teammates, not you. Fists, jumping and dodging still work, and spells can still be cast in from outside.' },
  hardcover: { name: 'Hardcover', el: 'lore', cat: 'def', kind: 'shield', cd: 13, mana: 22, amt: 78, dur: 5.5, price: 300, d: 'Four thick covers circle you and take the hits.' },
  bookcase: { name: 'Bookcase', el: 'lore', cat: 'def', kind: 'bookcase', cd: 12.5, mana: 22, w: 7.5, h: 3.5, dur: 8, price: 300, d: 'A full set of shelves slides up out of the floor. It stops spells and people.' },
  readingnook: { name: 'Reading Nook', el: 'lore', cat: 'def', kind: 'zone', cd: 15, mana: 30, heal: 21, r: 5, dur: 6, delay: .2, price: 300, d: 'A rug, a lamp and a good chair. You and your allies heal while you stay a while.' },
  skippage: { name: 'Skip a Page', el: 'lore', cat: 'util', kind: 'blink', cd: 9, mana: 18, dist: 11.5, price: 300, d: 'Leave this page and turn up on the next one, a short way ahead.' },
  skim: { name: 'Skim', el: 'lore', cat: 'util', kind: 'dash', cd: 8, mana: 16, dmg: 25, spd: 33, time: .38, kb: 9, price: 300, d: 'Lean forward and let the book go. Anyone in the way is bowled over by it.' },
  everyword: { name: 'Every Word at Once', el: 'lore', cat: 'ult', kind: 'everyword', cd: 40, mana: 45, dmg: 6.5, speed: 40, r: .34, n: 26, home: 7, gap: .085, look: 'rune', price: 900, d: 'All of the writing lifts off the page, circles over your head and then goes looking for people.' },
  finalchapter: { name: 'The Final Chapter', el: 'lore', cat: 'ult', kind: 'meteor', cd: 42, mana: 45, dmg: 106, r: 7.4, delay: 1.3, kb: 13, st: ['stun', .7, 1], price: 900, d: 'A book the size of a house falls out of the sky and lands flat. The pages go everywhere.' }
});

SCH_ICON.lore = 'openbook';
Object.assign(GLYPH, {
  openbook: 'M12 6C9 3 5 3 1 4v15c4-1 8-1 11 2 3-3 7-3 11-2V4c-4-1-8-1-11 2zM12 6v15M4 8h5M4 12h5M15 8h5M15 12h5',
  rune: 'M12 1v22M12 5l7 4-7 5M12 14l-6 4M5 6l3 2', runes3: 'M5 2v10M5 4l4 2-4 3M17 4v11M17 7l-4 3 4 3M9 13v10M9 15l5 3-5 3', page: 'M5 2h10l5 5v15H5zM15 2v5h5M8 11h9M8 15h9M8 19h5', bookclap: 'M12 21L4 17V3l8 6 8-6v14zM12 9v12M1 7l-0 4M23 7v4M9 2l3 3 3-3',
  stamp: 'M9 3a3 3 0 0 1 6 0c0 4-1 5-1 8h5v5H5v-5h5c0-3-1-4-1-8zM4 20h16', sentence: 'M1 20h22M4 16V8M4 8l4 2-4 2M11 16V4M11 6l4 2-4 3M18 16V2M18 5l4 2-4 3', leaves3: 'M3 4l8-2 2 9-8 2zM13 9l8 2-2 9-8-2zM4 17l5-1 1 5-5 1z',
  hush1: 'M4 9c2-7 14-7 16 0M6 16c3-3 9-3 12 0-3 4-9 4-12 0zM12 7v15M2 12h2M20 12h2', cover: 'M5 2h13a2 2 0 0 1 2 2v18H7a3 3 0 0 1-3-3V4M4 19a3 3 0 0 1 3-3h13M12 5l4 2v3c0 2-2 3-4 4-2-1-4-2-4-4V7z', shelves: 'M2 2h20v20H2zM2 9h20M2 16h20M6 3v6M10 3v6M15 4l2 5M7 10v6M13 10v6M18 10v6M5 17v5M11 17v5M16 17v5',
  lamp: 'M8 2h8l4 9H4zM12 11v9M7 21h10M17 11v4', skip: 'M3 4h8v16H3zM21 4h-6v16h6zM11 12h4M13 9l3 3-3 3', skimbook: 'M8 15c4-3 8-3 14-2-5 4-9 6-14 5zM8 15c-1-1-3-2-5-1M2 9h7M1 5h9M4 19h3', words: 'M12 14c-3-2-7-2-11-1v8c4-1 8-1 11 1 3-2 7-2 11-1v-8c-4-1-8-1-11 1zM12 14v8M6 9V3M6 4l3 1-3 2M12 10V1M12 3l3 1-3 2M18 9V3M18 4l3 1-3 2', tome: 'M4 11l14-5 4 4v5L8 21l-4-4zM8 16l14-6M4 11l4 5v5M12 1v4M7 2v5M17 1v3'
});
Object.assign(ICON, { looserune: 'rune', footnotes: 'runes3', papercut: 'page', slamshut: 'bookclap', overdue: 'stamp', runon: 'sentence', looseleaves: 'leaves3', shush: 'hush1', hardcover: 'cover', bookcase: 'shelves', readingnook: 'lamp', skippage: 'skip', skim: 'skimbook', everyword: 'words', finalchapter: 'tome' });
const FISSURE_FX = {};   // what bursts out of the ground along a fissure, for schools that bring their own
