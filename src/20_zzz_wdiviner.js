// ============================================================ THE DIVINER: names, numbers and pictures only
// Her crystal ball and how she holds it are in 66_zzzz_diviner.js. The spells are in 86_zzp_diviner.js, The Grand Vision is in 86_zzq_vision.js and the class select scene is in 93_scenes_zdiviner.js
Object.assign(EL, { divine: { c: '#9d92ff', c2: '#ffe6a6', dk: '#1a1338' } });
{ const e = EL.divine; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }

Object.assign(SCHOOLS, {
  divine: { name: 'Diviner', blurb: 'Sees trouble coming and stops it before it lands. She can send her crystal ball across the arena, look through it and cast from it. Every time a prediction comes true she gains Foresight, and three of those make her next prophecy much stronger. She heals little: she keeps people from needing it.', start: ['starlance', 'foretold', 'illomen'], hp: 15, helps: 1 }
});
SKIN.staff.own.divine = { n: 'Crystal ball', o: ['Violet mist', 'Rose quartz', 'Smoked glass', 'Deep sea', 'Ember glass', 'Moonstone'] };

const ORB_HP = 45, ORB_FOR = 25;          // how much the ball can take while it is out, and how many seconds it stays
const ORB_AWAY = 8, ORB_BROKEN = 13;      // seconds until it can be sent again after it came back, and after somebody knocked it out
const ORB_SEES = 4, ORB_SHOWS = 1.6;      // it looks around every ORB_SEES seconds. What it finds shows through walls for ORB_SHOWS
const FORESIGHT = 3, FORETOLD = 1.5;      // predictions that fill the meter, and how much stronger the next prophecy is then
const PROPHECIES = new Set(['doomsaid', 'omencircle', 'illomen']);
const FROM_BALL = new Set(['starlance', 'illomen']);   // thrown from the ball whenever it has a clear line to what she points at

Object.assign(SPELLS, {
  // ---- main spells. Each of them marks whoever it hits
  starlance: { name: 'Starlight Lance', el: 'divine', cat: 'pri', kind: 'bolt', cd: .6, mana: 0, dmg: 24, speed: 76, r: .3, st: ['starmark', 5, 1], tithe: 6, look: 'starlance', price: 200, d: 'A straight lance of starlight that marks whoever it hits for five seconds. Teammates who hit a marked enemy are healed a little each time. While your ball is out it is thrown from there, if the ball has a clear line.' },
  fallingstar: { name: 'Falling Star', el: 'divine', cat: 'pri', kind: 'burst', cd: .88, mana: 0, dmg: 27, r: 1.8, delay: .42, st: ['starmark', 5, 1], price: 200, d: 'A star drops where you point, over walls and behind cover. It marks everybody it hits, so teammates who hit them are healed a little.' },
  moonbeam: { name: 'Moonbeam', el: 'divine', cat: 'pri', kind: 'moonbeam', cd: .16, mana: 0, dmg: 5.4, mend: 3, mates: 1, range: 14, w: .32, st: ['starmark', 5, 1], price: 200, d: 'Hold for a steady beam of moonlight, out to 14 metres. It goes through everybody in line, hurting and marking enemies and healing teammates.' },

  // ---- scrying
  sendorb: { name: 'Send the Orb', el: 'divine', cat: 'util', kind: 'sendorb', cd: ORB_AWAY, mana: 0, r: 11, reach: 30, dur: ORB_FOR, price: 300, d: 'Send your crystal ball to where you point. Every few seconds it shows your team the enemies near it, through walls. Cast it again to call it back. Enemies can shoot it down, and then it takes longer to return.' },
  scrypool: { name: 'Scrying Pool', el: 'divine', cat: 'util', kind: 'scry', cd: 12, mana: 0, dur: 8, reach: 30, price: 350, d: 'Look out through the ball and cast from it, wherever it is. If you are still holding it, it goes where you point first. Your body stands still and can be hurt. Jump, dash or cast it again to stop.' },

  // ---- foresight
  foretold: { name: 'Foretold Wound', el: 'divine', cat: 'def', kind: 'lend', need: 'front', cd: 10, mana: 0, dur: 8, least: 14, stop: .75, range: 34, price: 300, d: 'You have already seen the blow. The next big hit on a teammate loses 75% of its damage.' },
  glimpse: { name: 'Glimpse Ahead', el: 'divine', cat: 'def', kind: 'glimpse', cd: 14, mana: 0, r: 11, dur: 5, val: 1.15, price: 300, d: 'You and teammates near you or your ball see where every enemy projectile will fly and land, and move 15% faster to get out of the way.' },
  secondchance: { name: 'Second Chance', el: 'divine', cat: 'def', kind: 'lend', need: 'danger', cd: 17, mana: 0, dur: 3, left: .35, range: 34, price: 350, d: 'Leaves an afterimage where a teammate stands. If they would die in the next three seconds, they are back there instead, with a third of their health. A fall counts too.' },
  lentmoment: { name: 'Borrowed Moment', el: 'divine', cat: 'def', kind: 'lend', need: 'fight', must: 1, cd: 15, mana: 0, back: 4, range: 34, price: 300, d: 'Four seconds of waiting are taken off every spell a teammate is waiting for. Not for yourself.' },
  fatestep: { name: 'Sidestep Fate', el: 'divine', cat: 'util', kind: 'fatestep', unit: 'falseimage', cd: 9, mana: 0, time: .2, spd: 32, dur: 5, price: 300, d: 'A short dash. Where you stood, an image of you stays behind for five seconds and draws fire.' },

  // ---- prophecies. A full Foresight meter makes the next one stronger
  doomsaid: { name: 'Prophecy of Doom', el: 'divine', cat: 'off', kind: 'doomsaid', cd: 14, mana: 0, dmg: 16, heal: 45, r: 15, dur: 8, range: 38, st: ['doom', 8, 1], price: 350, d: 'Name an enemy. If they fall within eight seconds, every teammate near them or near you is healed.' },
  omencircle: { name: 'Circle of Omens', el: 'divine', cat: 'off', kind: 'burst', cd: 11, mana: 0, dmg: 40, mend: 36, r: 5, delay: 2, kb: 5, price: 300, d: 'A ring of stars is drawn on the floor. Two seconds later it hurts every enemy inside it and heals every teammate.' },
  illomen: { name: 'Ill Omen', el: 'divine', cat: 'off', kind: 'bolt', cd: 12, mana: 0, dmg: 20, speed: 46, r: .42, big: 1, st: ['jinx', 6, 1], look: 'illomen', price: 300, d: 'A dark star. The next spell of whoever it hits fizzles out, if they cast it within six seconds. Main spells still work, and an ultimate keeps its charge.' },

  // ---- ultimates
  grandvision: { name: 'The Grand Vision', el: 'divine', cat: 'ult', kind: 'grandvision', cd: 46, mana: 0, dur: 8, left: .4, price: 900, d: 'The sky turns into the inside of a crystal ball, with your eye looking down through it. For eight seconds your team sees every enemy through walls, and the first death of each of you does not happen.' },
  writtenstars: { name: 'Written in the Stars', el: 'divine', cat: 'ult', kind: 'writtenstars', cd: 42, mana: 0, dur: 7, up: 1.2, bend: 3.4, reach: 45, price: 900, d: 'A star lights over every enemy, and lines join them up. For seven seconds everything your team throws with a main spell bends toward them, and every main spell hits them a fifth harder.' }
});

Object.assign(SCH_ICON, { divine: 'dvBall' });
Object.assign(GLYPH, {
  dvFall: 'M15 9l1.500 3.500L20 14l-3.500 1.500L15 19l-1.500-3.500L10 14l3.500-1.500zM3 3l8 8M8 2l5 5M2 8l5 5',
  dvBeam: 'M5 3a5 5 0 1 0 5 7A5 5 0 0 1 5 3zM9 9l11 9M11 7l11 8M7 12l11 9',
  dvWritten: 'M4 5l7 5 8-6M11 10l-3 9 9 1 2-16M4 3.500v3M2.500 5h3M8 17.500v3M6.500 19h3M19 2.500v3M17.500 4h3M17 18.500v3M15.500 20h3M11 8.500v3M9.500 10h3',
  dvBall: 'M12 2a8 8 0 1 0 .1 0zM6 18l-2 4h16l-2-4M8 8c1-2 3-3 5-3M12 8l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z',
  dvLance: 'M3 21L15 9M17 2l1.500 3.500L22 7l-3.500 1.500L17 12l-1.500-3.500L12 7l3.500-1.500zM3 15l3-1M9 21l1-3', dvSend: 'M15 3a6 6 0 1 0 .1 0zM2 21l7-7M2 15l4-3M8 22l3-4', dvPool: 'M12 4a6 5 0 1 0 .1 0zM12 7a2 2 0 1 0 .1 0zM2 18c4-3 6 3 10 0s6 3 10 0M5 22c3-2 4 2 7 0s4 2 7 0',
  dvWound: 'M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5zM9 7l4 4-3 3 4 4', dvGlimpse: 'M2 20C6 8 12 4 18 6M18 6l-5-1M18 6l-3 4M18 16a3 3 0 1 0 .1 0zM18 12v2M18 22v1M12 19h2M22 19h1', dvSecond: 'M9 3a3 3 0 1 0 .1 0zM4 21c0-7 2-10 5-10s5 3 5 10M16 6c4 1 6 5 5 10M21 16l2-3M21 16l-3-2',
  dvMoment: 'M6 2h12M6 22h12M7 2c0 6 3 7 5 10-2 3-5 4-5 10M17 2c0 6-3 7-5 10 2 3 5 4 5 10M9 19h6', dvStep: 'M8 3a2.500 2.500 0 1 0 .1 0zM4 21c0-7 1-10 4-10s4 3 4 10M15 12h7M22 12l-3-3M22 12l-3 3M15 7h3M15 17h3',
  dvDoom: 'M12 2c5 0 8 3 8 8 0 3-1 4-3 5v4H7v-4c-2-1-3-2-3-5 0-5 3-8 8-8zM9 10v1.500M15 10v1.500M12 13v2M2 22l3-2M22 22l-3-2', dvCircle: 'M12 2a10 10 0 1 0 .1 0zM12 6l5 9H7zM12 2v2M22 12h-2M2 12h2M12 20v2', 
  dvOmen: 'M15 3a9 9 0 1 0 5 13A8 8 0 0 1 15 3zM6 13l3-1 1-3 2 5 3-1', dvVision: 'M1 13C6 4 18 4 23 13 18 21 6 21 1 13zM12 8a5 5 0 1 0 .1 0zM12 11v4M3 5L1 3M21 5l2-2M12 4V1'
});
Object.assign(ICON, {
  starlance: 'dvLance', fallingstar: 'dvFall', moonbeam: 'dvBeam', sendorb: 'dvSend', scrypool: 'dvPool', foretold: 'dvWound', glimpse: 'dvGlimpse', secondchance: 'dvSecond', lentmoment: 'dvMoment', fatestep: 'dvStep',
  doomsaid: 'dvDoom', omencircle: 'dvCircle', illomen: 'dvOmen', grandvision: 'dvVision', writtenstars: 'dvWritten'
});
