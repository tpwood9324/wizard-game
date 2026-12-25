// ============================================================ THE MAW: names, numbers and pictures only
// His body is in 66_zzzmaw.js. What the spells do is in 86_zzj_maw.js. The class select scene is in 93_scenes_zmaw.js
// In the code he is 'glut', because 'maw' is already a spell of the Voidbound
Object.assign(EL, { glut: { c: '#d8453a', c2: '#ffd9a0', dk: '#3a0f0c' } });
{ const e = EL.glut; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }

Object.assign(SCHOOLS, {
  glut: { name: 'The Maw', blurb: 'The mouth in his stomach does all the fighting. Swallow enemy spells and spit them back in one shot, swallow enemies whole, bite holes in the walls, and carry a teammate to safety. Nothing works from far away until somebody shoots at you.', start: ['gnash', 'gulp', 'gutlash'], hp: 40, spd: 1.05 }
});

// of: whose rank and key it uses. Spells marked innate are what a second press does, or what another spell leaves behind
Object.assign(SPELLS, {
  // ---- main
  gnash: { name: 'Gnash', el: 'glut', cat: 'pri', kind: 'gnash', cd: .46, mana: 0, dmg: 18, range: 3.9, closeLock: 5.4, ang: 1.1, kb: 1.4, feed: .35, price: 200, d: 'The jaws lunge out of your stomach in a wide bite. Hold to keep biting. Every third one hits half again as hard and heals you.' },

  // ---- eating
  gulp: { name: 'Swallow', el: 'glut', cat: 'def', kind: 'gulp', cd: 11, mana: 0, dur: 1.5, most: 3, empty: 4, price: 300, d: 'Open wide. For a moment you eat every projectile that comes at your front, except ultimates, and keep the first three. Press again to spit them back in one shot that does what they all did. The wait starts when you spit. Attacking shuts your mouth.' },
  gutlash: { name: 'Gut Tongue', el: 'glut', cat: 'off', kind: 'bolt', cd: 7.5, mana: 0, dmg: 24, speed: 50, r: .5, life: .4, hook: 1, look: 'guttongue', price: 300, d: 'Lash out a tongue, up to 20 metres. Whoever it touches is dragged in close enough to bite.' },
  wolfdown: { name: 'Swallow Whole', el: 'glut', cat: 'off', kind: 'wolfdown', cd: 12, mana: 0, dmg: 20, out: 22, range: 4.6, sore: 32, st: ['grab', 1.5, 1], price: 350, d: 'Gulp somebody down, then spit them out where you are looking. If their team hurts you enough, you cough them up early.' },
  pocket: { name: 'Safekeeping', el: 'glut', cat: 'def', kind: 'pocket', cd: 14, mana: 0, heal: 7, amt: 50, range: 14, dur: 4, pull: 1, price: 300, d: 'Swallow the teammate you are looking at. Nothing can hurt them in there, and they heal a little. Press again to spit them where you point, or they can jump out. With nobody in view, it shields you instead. Not for flag carriers.' },
  munch: { name: 'Eat the Arena', el: 'glut', cat: 'off', kind: 'munch', cd: 9, mana: 0, range: 6, hole: 1.15, deep: 2.4, open: 7, dur: 6, price: 350, d: 'Bite a hole clean through a wall. It heals up after a while. Press again to spit out what you bit off as a boulder. The floor is edible too, but no hole.' },
  inhale: { name: 'Inhale', el: 'glut', cat: 'off', kind: 'inhale', cd: 11, mana: 0, dmg: 6, range: 11, ang: .5, dur: 1.3, pull: 10.5, price: 350, d: 'Breathe in. Enemies in front of you are dragged closer, and loose projectiles are sucked in and gone.' },

  // ---- what comes back out
  digest: { name: 'Digest', el: 'glut', cat: 'def', kind: 'digest', cd: 13, mana: 0, heal: 22, burn: .55, dur: 3, val: 1.25, price: 300, d: 'Heal, and run faster for three seconds. If you are holding swallowed spells it burns them for a lot more health, and Swallow starts its wait.' },
  bilespray: { name: 'Bile Spray', el: 'glut', cat: 'off', kind: 'bile', cd: 8, mana: 0, dmg: 32, range: 8.5, ang: .48, kb: 2, st: ['poison', 3, 6], leave: 'bilepool', price: 300, d: 'A short, wide gush of stomach acid. It leaves a puddle that keeps burning.' },
  belch: { name: 'Belch', el: 'glut', cat: 'off', kind: 'gust', cd: 9, mana: 0, dmg: 26, range: 8.5, ang: .8, kb: 17, price: 300, d: 'Excuse you. A shockwave that throws back everyone in front.' },
  looseteeth: { name: 'Loose Teeth', el: 'glut', cat: 'off', kind: 'bolt', cd: 7, mana: 0, dmg: 9, speed: 54, r: .24, count: 7, life: .5, fly: [[0, 0], [-.07, .02], [.07, .02], [-.14, -.01], [.14, -.01], [-.035, -.05], [.035, -.05]], gums: 4, st: ['bleed', 2, 4], look: 'gutfang', price: 300, d: 'Fire seven of your own teeth in a fan. Your next four bites are weaker while they grow back.' },

  // ---- getting about, and traps
  latchon: { name: 'Lunging Bite', el: 'glut', cat: 'util', kind: 'latchon', cd: 8, mana: 0, dmg: 13, n: 3, range: 14, r: 2.3, st: ['root', .8, 1], feed: .3, price: 300, d: 'Leap at whoever you are looking at. If it lands you latch on, chew three times and heal.' },
  floorteeth: { name: 'Floor Teeth', el: 'glut', cat: 'off', kind: 'floorteeth', cd: 9, mana: 0, dmg: 40, r: 1.9, reach: 16, dur: 26, st: ['root', 1.2, 1], price: 300, d: 'Leave a mouth in the floor. It snaps shut on the first enemy to step in it and holds on. Up to three at a time.' },
  selfswallow: { name: 'Self-Swallow', el: 'glut', cat: 'util', kind: 'blink', cd: 8.5, mana: 0, dist: 13, price: 300, d: 'Eat yourself. Crawl out of another mouth a short way off.' },
  hungerpangs: { name: 'Hunger Pangs', el: 'glut', cat: 'util', kind: 'hunger', cd: 14, mana: 0, dur: 6, rate: .58, val: 1.15, cost: 4, price: 300, d: 'For six seconds you bite far faster and run quicker, but every bite that misses costs you 4 health.' },

  // ---- ultimate
  lastsupper: { name: 'The Last Supper', el: 'glut', cat: 'ult', kind: 'lastsupper', cd: 41, mana: 0, dmg: 125, r: 9, delay: 2.5, price: 900, d: 'A mouth the size of a house opens in the floor and drags everyone toward the middle, then slams shut. From the edge you can run. From the middle you cannot.' },

  // ---- second presses and leftovers
  spitout: { name: 'Swallow', el: 'glut', cat: 'innate', kind: 'mawspit', of: 'gulp', cd: 11, mana: 0, dmg: 10, speed: 66, r: .5, kb: 6, big: 1, look: 'mawspit', d: 'Everything you swallowed, in one shot.' },
  aftertaste: { name: 'Swallow', el: 'glut', cat: 'innate', kind: 'mawspit', of: 'gulp', cd: 11, mana: 0, dmg: 0, d: 'What the swallowed spells did to people.' },
  wolfout: { name: 'Swallow Whole', el: 'glut', cat: 'innate', kind: 'mawspit', of: 'wolfdown', cd: 12, mana: 0, dmg: 22, d: 'Back out again.' },
  spitrock: { name: 'Eat the Arena', el: 'glut', cat: 'innate', kind: 'bolt', of: 'munch', cd: 9, mana: 0, dmg: 46, speed: 36, r: .5, g: 9, splash: 3, kb: 12, big: 1, look: 'gutrock', d: 'A mouthful of wall.' },
  letout: { name: 'Safekeeping', el: 'glut', cat: 'innate', kind: 'letout', of: 'pocket', cd: 14, mana: 0, d: 'Spit your teammate out where you point.' },
  bilepool: { name: 'Bile Spray', el: 'glut', cat: 'innate', kind: 'zone', of: 'bilespray', cd: 8, mana: 0, dmg: 13, r: 2.8, dur: 4, delay: .1, d: 'What the spray leaves behind.' }
});

Object.assign(SCH_ICON, { glut: 'mwMouth' });
Object.assign(GLYPH, {
  mwMouth: 'M12 1c6 6 7 16 0 22C5 17 6 7 12 1zM12 5l-3 2 3 1M12 5l3 2-3 1M8 10l3 1-3 1M16 10l-3 1 3 1M8 14l3 1-2 2M16 14l-3 1 2 2M12 23v-3',
  mwGnash: 'M2 3l8 9-8 9V3zM22 3l-8 9 8 9V3zM10 12h4M5 9l3 3-3 3M19 9l-3 3 3 3',
  mwGulp: 'M9 2c8 4 13 6 13 10s-5 6-13 10c4-6 4-14 0-20zM1 8h6M1 12h8M1 16h6M13 7l2 2M13 17l2-2M17 9l1 2M17 15l1-2',
  mwSpit: 'M8 2C3 5 1 8 1 12s2 7 7 10C5 16 5 8 8 2zM10 12h12M22 12l-5-4M22 12l-5 4M11 7l5 1M11 17l5-1',
  mwTongue: 'M3 3c2 6 2 12 0 18M3 9c6-3 9 6 14 2 2-2 5-1 5 1s-3 4-6 2c-5-3-8 5-13 1',
  mwWhole: 'M4 2c-3 7-3 13 0 20M20 2c3 7 3 13 0 20M12 5a2.500 2.500 0 1 0 .1 0zM12 10v6M9 12h6M12 16l-2 5M12 16l2 5M5 7l3 1M5 12l3 0M5 17l3-1M19 7l-3 1M19 12l-3 0M19 17l-3-1',
  mwPocket: 'M12 1l9 4v7c0 5-4 8-9 11-5-3-9-6-9-11V5zM12 7a2 2 0 1 0 .1 0zM8 18c0-4 1-6 4-6s4 2 4 6',
  mwWall: 'M2 4h20v16H2zM2 9h6M16 9h6M2 15h6M16 15h6M8 4l1 3 3-2 3 2 1-3M8 20l1-3 3 2 3-2 1 3M8 9l-2 3 2 3M16 9l2 3-2 3',
  mwInhale: 'M2 5c7 0 10 4 12 7M2 19c7 0 10-4 12-7M2 12h11M10 9l4 3-4 3M17 4c5 5 5 11 0 16M20 8l-2 1M20 16l-2-1M21 12h-2',
  mwDigest: 'M8 2v6c0 3-5 4-5 9 0 4 4 6 8 5 6-1 10-4 10-9 0-4-3-6-6-5-2 1-2-2-2-6M9 15h.1M13 18h.1M15 13h.1',
  mwBile: 'M2 9c4-1 6-3 8-7 2 4 6 3 8 7 2 3 1 7-2 7H5c-3 0-4-5-3-7zM5 19v3M10 18v5M15 19v3M7 11h.1M12 9h.1M14 13h.1',
  mwBelch: 'M3 5c3 4 3 10 0 14M7 8c5-3 5 11 0 8M14 5c4 4 4 10 0 14M19 2c5 6 5 14 0 20',
  mwTeeth: 'M4 2h4l-2 9zM10 1h4l-2 10zM16 2h4l-2 9zM2 13h4l-1 8zM9 13h6l-3 10zM18 13h4l-3 8z',
  mwLunge: 'M1 19C4 9 10 5 16 6M16 6l-4-4M16 6l-4 3M17 9l5 2-3 3 3 3-5 2M17 9l-2 5 2 5',
  mwFloor: 'M1 17c5-4 17-4 22 0-5 5-17 5-22 0zM5 15l1-6 2 5M10 14l2-8 2 8M16 14l2-5 1 6',
  mwSelf: 'M12 2a10 10 0 1 0 9 6M21 8l1-6M21 8l-6-1M9 9l3 2 3-2M9 15l3-2 3 2M7 12h.1M17 12h.1',
  mwHunger: 'M4 12a8 8 0 0 1 16 0v3c0 4-4 7-8 7s-8-3-8-7zM7 11l2 4 1.500-3 1.500 3 1.500-3L15 15l2-4M3 4l2 3M12 1v3M21 4l-2 3',
  mwSupper: 'M1 12a11 6 0 1 0 22 0 11 6 0 1 0-22 0zM5 9l2 4M9 7l1 5M14 7l-1 5M19 9l-2 4M5 15l3-2M10 18l1-4M14 18l-1-4M19 15l-3-2M12 1v3M4 3l2 2M20 3l-2 2'
});
Object.assign(ICON, {
  gnash: 'mwGnash', gulp: 'mwGulp', gutlash: 'mwTongue', wolfdown: 'mwWhole', pocket: 'mwPocket', munch: 'mwWall', inhale: 'mwInhale', digest: 'mwDigest', bilespray: 'mwBile', belch: 'mwBelch', looseteeth: 'mwTeeth',
  latchon: 'mwLunge', floorteeth: 'mwFloor', selfswallow: 'mwSelf', hungerpangs: 'mwHunger', lastsupper: 'mwSupper',
  spitout: 'mwSpit', aftertaste: 'mwSpit', wolfout: 'mwWhole', spitrock: 'mwSpit', letout: 'mwPocket', bilepool: 'mwBile'
});
// the metal of his helm, bracers and belt
SKIN.staff.own.glut = { n: 'Regalia', o: ['Old bronze', 'Black iron', 'Verdigris', 'Bright gold', 'Tarnished silver', 'Blood copper'] };
