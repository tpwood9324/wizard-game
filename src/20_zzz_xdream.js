// ============================================================ THE DREAMCALLER: names, numbers and pictures only
// The twins' bodies are in 66_zzzzz_twins.js, what his spells do is in 86_zzzy_dream.js, the Dreamscape is in 86_zzzy_scape.js and his class select scene is in 93_scenes_zdream.js
Object.assign(EL, { dream: { c: '#b48cff', c2: '#f1e6ff', dk: '#1c0f33' } });
{ const e = EL.dream; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }

Object.assign(SCHOOLS, {
  dream: { name: 'Dreamcaller', blurb: 'He never touches anyone himself. Two enormous creatures reach through tears in the air for him. Lull, the dream, leaves people drowsy. Dread, the nightmare, hits drowsy people much harder. Every tear glows before anything comes out of it, so he is deadliest to those who are not paying attention.', start: ['twinclaws', 'heavyhand', 'cradle'] }
});
SKIN.staff.own.dream = { n: 'Night light', o: ['Violet dream', 'Rose dawn', 'Pale moon', 'Deep sleep', 'Fever red', 'Golden hour'] };

const DROWSY_FOR = 4;       // seconds somebody stays drowsy
const DROWSY_HURT = .35;    // how much harder Dread hits them, once. That wakes them up
const WATCH_MOST = 2;       // Night Watches out at once
const SCAPE_MOST = 3;       // how many enemies one Dreamscape can hold

// lull: leaves people drowsy. dread: hits drowsy people harder and uses it up. wind: seconds between the tear opening and the blow
Object.assign(SPELLS, {
  // ---- main spells. The two arms of Twin Claws take turns, and each is a shot with numbers of its own
  twinclaws: { name: 'Twin Claws', el: 'dream', cat: 'pri', kind: 'twinclaws', cd: .52, mana: 0, dmg: 20, speed: 64, r: .42, price: 200, d: 'The twins take turns: Lull’s hand leaves whoever it hits drowsy, and Dread’s claws hit harder, harder still if they are drowsy. Reaches 24 metres.' },
  lullclaw: { name: 'Twin Claws', el: 'dream', cat: 'innate', kind: 'bolt', cd: .52, mana: 0, dmg: 15, lull: 1, speed: 64, life: .375, r: .42, look: 'lullclaw', d: 'Lull’s hand.' },
  dreadclaw: { name: 'Twin Claws', el: 'dream', cat: 'innate', kind: 'bolt', cd: .52, mana: 0, dmg: 23, dread: 1, speed: 64, life: .375, r: .42, look: 'dreadclaw', d: 'Dread’s claws.' },
  tailspike: { name: 'Skewer', el: 'dream', cat: 'pri', kind: 'tailspike', cd: .9, mana: 0, dmg: 30, dread: 1, range: 20, w: .6, wind: .18, price: 200, d: 'Dread’s tail stabs out over your shoulder, straight through everybody in line. Hits drowsy people harder.' },
  dreadbite: { name: 'Bite', el: 'dream', cat: 'pri', kind: 'dreadbite', cd: .95, mana: 0, dmg: 29, dread: 1, r: 1.7, wind: .4, reach: 28, launch: 2.5, price: 200, d: 'Dread’s jaws snap up out of the floor where you point, even behind cover. Hits drowsy people harder.' },

  // ---- Lull
  lullaby: { name: 'Lullaby', el: 'dream', cat: 'off', kind: 'lullaby', cd: 9, mana: 0, dmg: 13, lull: 1, range: 12, ang: .5, wind: .4, n: 3, st: ['slow', 1.2, .6], price: 300, d: 'Lull leans her head out over your shoulder and sings where you look. Three soft waves slow people and leave them drowsy.' },
  lowsweep: { name: 'Low Sweep', el: 'dream', cat: 'off', kind: 'lowsweep', cd: 9, mana: 0, dmg: 34, lull: 1, r: 7.5, wind: .4, sweep: .42, launch: 7, price: 300, d: 'Lull’s tail sweeps the floor in front of you, throwing people up and leaving them drowsy. Jump over it to be missed.' },
  heavyhand: { name: 'Heavy Hand', el: 'dream', cat: 'off', kind: 'heavyhand', cd: 10, mana: 0, dmg: 38, lull: 1, r: 2.9, wind: .65, reach: 28, st: ['root', .8, 1], price: 300, d: 'A tear opens overhead and Lull’s palm presses down on the spot you point at. It pins people to the floor and leaves them drowsy.' },
  // ---- Dread
  dreadarm: { name: 'Long Arm', el: 'dream', cat: 'off', kind: 'bolt', cd: 11, mana: 0, dmg: 26, dread: 1, speed: 50, life: .44, r: .55, big: 1, look: 'dreadhand', hurl: 27, price: 350, d: 'Dread’s arm shoots out and grabs the first enemy it touches, then hurls them at the nearest wall. Hitting it hurts, and stuns for a moment.' },
  dreadwall: { name: 'Long Arm', el: 'dream', cat: 'innate', kind: 'splat', cd: 1, mana: 0, dmg: 24, st: ['stun', .6, 1], d: 'Thrown at a wall.' },
  nightwatch: { name: 'Night Watch', el: 'dream', cat: 'off', kind: 'nightwatch', cd: 12, mana: 0, dmg: 42, dread: 1, r: 2.6, dur: 25, reach: 24, st: ['root', .6, 1], price: 300, d: 'One of Dread’s eyes opens in the floor and waits. The first enemy it sees come close is bitten. You can have two.' },
  // ---- both

  // ---- defences
  cradle: { name: 'Cradle', el: 'dream', cat: 'def', kind: 'shield', cd: 13, mana: 0, amt: 62, dur: 5, price: 300, d: 'Lull closes her hands around you. They soak up 62 damage.' },
  devour: { name: 'Swallow', el: 'dream', cat: 'def', kind: 'devour', cd: 13, mana: 0, w: 3.2, h: 3, dur: 2.4, price: 300, d: 'For two and a half seconds Dread holds his open mouth in front of you, and eats every shot that comes from that side.' },
  baddream: { name: 'Bad Dream', el: 'dream', cat: 'def', kind: 'baddream', cd: 13, mana: 0, dmg: 34, dread: 1, r: 1.9, wind: .4, dur: 6, stop: .5, least: 8, price: 300, d: 'Dread leans over your shoulder and watches for six seconds. The next enemy to hurt you does half the damage, and he bites the floor out from under them.' },
  // ---- movement
  sleepwalk: { name: 'Sleepwalk', el: 'dream', cat: 'util', kind: 'blink', cd: 9, mana: 0, dist: 12, price: 300, d: 'Step into the twins’ world and out again further on.' },
  tailtoss: { name: 'Tail Toss', el: 'dream', cat: 'util', kind: 'tailtoss', cd: 9, mana: 0, up: 15, fwd: 9, price: 300, d: 'Lull’s tail flicks you high into the air, the way you are looking.' },

  // ---- ultimates
  wakingnightmare: { name: 'Waking Nightmare', el: 'dream', cat: 'ult', kind: 'summon', cd: 42, mana: 0, dmg: 40, unit: 'twins', n: 1, dur: 9.4, price: 900, d: 'The twins climb all the way out and become one creature. It hunts by itself for eight seconds, striking with both arms.' },
  dreamscape: { name: 'Dreamscape', el: 'dream', cat: 'ult', kind: 'dreamscape', cd: 42, mana: 0, dmg: 20, range: 17, speed: 27, w: 5, h: 4.5, dur: 10, price: 900, d: 'A great tear rolls forward and swallows up to three enemies. You wake together in the bedroom of your worst nightmare for ten seconds, and the twins hunt them there by themselves: out of the paintings, the floor and the ceiling, faster and faster. It ends early if you fall, or if they all do.' },

  // ---- what the twins do by themselves in the Dreamscape. Nobody can buy these. When and how often is in TERROR, in 86_zzzy_terror.js
  terrorarm: { name: 'Dreamscape', el: 'dream', cat: 'innate', kind: 'terrorarm', cd: 1, mana: 0, dmg: 13, dread: 1, r: 1.5, wind: .6, d: 'Out of the painting.' },
  terrorbite: { name: 'Dreamscape', el: 'dream', cat: 'innate', kind: 'dreadbite', cd: 1, mana: 0, dmg: 14, dread: 1, r: 1.7, wind: .6, launch: 5, d: 'Up through the floor.' },
  terrorpalm: { name: 'Dreamscape', el: 'dream', cat: 'innate', kind: 'heavyhand', cd: 1, mana: 0, dmg: 10, lull: 1, r: 2.1, wind: .7, st: ['slow', 1.2, .6], d: 'Down from the ceiling.' },
  terrorclap: { name: 'Dreamscape', el: 'dream', cat: 'innate', kind: 'terrorclap', cd: 1, mana: 0, dmg: 17, r: 1.8, wind: .7, d: 'From both sides at once.' },
  terrormaw: { name: 'Dreamscape', el: 'dream', cat: 'innate', kind: 'terrormaw', cd: 1, mana: 0, dmg: 26, dread: 1, r: 3, wind: 1.25, d: 'What was under the covers.' }
});

Object.assign(SCH_ICON, { dream: 'drMoon' });
Object.assign(GLYPH, {
  drMoon: 'M14 2a10 10 0 1 0 8 14A9 9 0 0 1 14 2zM16 6h5l-5 5h5M7 12c1 1.500 3 1.500 4 0M8 16l1 2 1.500-2 1.500 2 1.500-2',
  drClaws: 'M3 3c1 6 2 10 6 14M8 2c0 6 1 9 5 13M13 2c0 5 0 8 4 11M18 4c-1 4 0 6 3 8M4 21h16',
  drSong: 'M4 8c4-5 9-4 11 0l4 2-4 2c-3 4-8 4-11 0zM7 9c1 1 2 1 3 0M20 4c2 2 2 5 0 8M20 15v5a1.500 1.500 0 1 1-1.500-1.500',
  drSweep: 'M2 18c8 3 17 0 19-9M21 9l-4-1M21 9l1 4M2 18l4-3M2 18l5 1M4 12c4 2 9 1 12-3',
  drPalm: 'M6 13V6a1.300 1.300 0 0 1 2.600 0V3.500a1.300 1.300 0 0 1 2.600 0V3a1.300 1.300 0 0 1 2.600 0v2a1.300 1.300 0 0 1 2.600 0v7l2-2c1.500-1 2.500 0 1.600 1.500L16 17H8zM4 21h16',
  drJaws: 'M2 9c5-7 15-7 20 0l-3 4-2-3-2 4-3-4-3 4-2-4-2 3zM4 16l2-2 2 4 2-3 2 3 2-3 2 3 2-4 2 2c-4 6-12 6-16 0z',
  drArm: 'M2 20l6-7 5 1 4-4M8 13l-1-4M17 10l1-6M17 10l4-4M17 10h5M17 10l3 4',
  drTail: 'M3 21c5-1 3-8 8-9l3-3 8-7-6 9-3 3c0 5-5 8-10 7zM11 12l-3-2M13 14l1 3',
  drEye: 'M1 12C5 5 19 5 23 12 19 19 5 19 1 12zM12 7c2 3 2 7 0 10-2-3-2-7 0-10z',
  drCradle: 'M4 10c0 7 4 11 8 11s8-4 8-11M4 10l-2-5M7 12L6 5M20 10l2-5M17 12l1-7M12 7a3 3 0 1 0 .1 0z',
  drWatch: 'M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5zM6.500 11c3-4 8-4 11 0-3 4-8 4-11 0zM12 9c1 1 1 3 0 4-1-1-1-3 0-4z',
  drDevour: 'M20 3C9 3 3 7 3 12s6 9 17 9l-3-4 1-2-4 1-2-3 2-3 4 1-1-2zM8 8.500v.1M16 12h6',
  drWalk: 'M9 3a2 2 0 1 1-.1 0zM8 8l5 1 3 3M8 8l-1 7 3 3v4M7 15l-3 5M16 5h4l-4 4h4M17 14c3 1 4 4 3 7',
  drToss: 'M12 2l5 6h-3v5h-4V8H7zM3 20c4-6 14-6 18 0M3 20l1-4M21 20l-1-4M8 21c2-2 6-2 8 0',
  drTwins: 'M12 3v18M10 5C5 4 3 8 3 11l3 2-2 4 6 4M6 8.500c1 .8 2 .8 3 0M14 5c5-1 7 3 7 6l-3 2 2 4-6 4M15.500 8l3 .8M14 12l1.500 2 1.500-2 1.500 2',
  drRoom: 'M3 21V9a9 9 0 0 1 18 0v12zM6 21v-6h12v6M6 17h12M9 5h6v5H9zM11 7v.1M13 7v.1'
});
Object.assign(ICON, {
  twinclaws: 'drClaws', lullaby: 'drSong', lowsweep: 'drSweep', heavyhand: 'drPalm', dreadbite: 'drJaws', dreadarm: 'drArm', tailspike: 'drTail', nightwatch: 'drEye', 
  cradle: 'drCradle', devour: 'drDevour', baddream: 'drWatch', sleepwalk: 'drWalk', tailtoss: 'drToss', wakingnightmare: 'drTwins', dreamscape: 'drRoom', terrorarm: 'drRoom', terrorbite: 'drRoom', terrorpalm: 'drRoom', terrorclap: 'drRoom', terrormaw: 'drRoom'
});
