// ============================================================ THE SOUNDS
// d   how long, seconds            lv  how loud, in decibels: every sound is levelled to this, so the mix is set here and nowhere else
// n   how many different takes are made, so that nothing is ever heard twice in a row
// st  1 for stereo                 far 1 if it carries across the arena          duck  how hard the music steps back for it, 0 to 1
// loop 1 for a sound that runs on until it is told to stop
//
// Every school has four: _c a quick cast, _C a big cast, _i a hit, _I a big hit. sfx() picks the big one when a sound is asked for loudly.
const SFX = {};
const LIGHT_C = { d: .5, lv: -21, n: 3 }, HEAVY_C = { d: 1.1, lv: -15.5, n: 2, st: 1, duck: .15 }, LIGHT_I = { d: .75, lv: -15.5, n: 3 }, HEAVY_I = { d: 2, lv: -11, n: 2, st: 1, far: 1, duck: .6 };
const recipe = (name, o, make) => { SFX[name] = Object.assign({ d: .5, lv: -18, n: 2 }, o, { make }); };

// what every hit has in common: a crack you feel first, a punch to the chest, then, when it is big, a floor that shakes and a far wall that answers
function blow(S, v, big, f = 150) {
  crack(S, { v: v * (big ? 1.2 : .8), d: big ? .016 : .009 });
  punch(S, { f: [f * between(S, .92, 1.08), big ? 44 : 58], d: big ? .36 : .2, k: big ? .035 : .022, v: v * (big ? .8 : 1), drive: big ? 3 : 2.2 });
  if (!big) return;
  punch(S, { at: .02, f: [62, 27], d: 1.1, k: .22, a: .02, v: v * .42, drive: 1.6 });
  air(S, { f: [3800, 1100], d: .2, q: .6, v: v * .75, fast: 1.5 });   // the bite, up where ears are sharpest
  air(S, { type: 'lp', f: [420, 60], d: 1.7, a: .03, v: v * .24, flut: [16, .6] });
}
// the front of a big cast: air dragged in, then let go
function surge(S, v) {
  air(S, { f: [300, 1700], d: .08, rev: 1, q: 1.1, v: v * .7 });
  punch(S, { at: .065, f: [140, 42], d: .4, k: .04, a: .003, v: v * .75, drive: 2.4 });
  air(S, { at: .065, f: [2600, 300], d: .7, a: .004, q: .7, v: v * .6, fast: 2 });
}

// ---------------------------------------------------------------- FIRE: it whooshes, it roars, it spits
const fireCast = (S, big) => {
  if (big) surge(S, .8); const at = big ? .06 : 0;
  air(S, { at, f: [350, 1700, 700], d: big ? .8 : .34, a: .03, q: .9, v: .5, flut: [34, .7] });
  air(S, { at, type: 'lp', f: [900, 260], d: big ? .7 : .3, a: .015, v: .5, flut: [22, .5] });
  punch(S, { at, f: [120, 62], d: .16, k: .04, a: .008, v: .4 });
  grains(S, { at, kind: 'tick', n: big ? 26 : 9, d: big ? .8 : .3, f: [1500, 6000], len: [.002, .009], v: .5 });
};
const fireHit = (S, big) => {
  blow(S, .95, big, 155);
  air(S, { type: 'lp', f: [5200, 700, 130], d: big ? 1.3 : .5, a: .002, v: .75, fast: 2.2, flut: [30, .55] });
  air(S, { at: .03, f: [900, 340], d: big ? 1.1 : .4, a: .04, q: .8, v: .42, flut: [18, .8] });
  grains(S, { at: .05, kind: 'tick', n: big ? 60 : 16, d: big ? 1.6 : .6, f: [1200, 7000], len: [.002, .012], v: .55, rush: 1.4 });
  if (big) { grains(S, { at: .12, n: 14, d: 1, f: [180, 700], len: [.02, .06], v: .22 }); echo(S, [[.11, .22, 900], [.23, .14, 500]]); }
};
recipe('fire_c', LIGHT_C, S => fireCast(S, false));
recipe('fire_C', HEAVY_C, S => fireCast(S, true));
recipe('fire_i', LIGHT_I, S => fireHit(S, false));
recipe('fire_I', HEAVY_I, S => fireHit(S, true));

// ---------------------------------------------------------------- ICE: glass, frost, and the groan of a glacier
const ICE_NOTES = [1370, 2110, 2890, 3730, 4910, 6350, 8100];
const iceCast = (S, big) => {
  if (big) surge(S, .6); const at = big ? .06 : 0;
  air(S, { at, type: 'hp', f: [3000, 7500], d: big ? .7 : .26, a: .02, v: .26, flut: [60, .5] });
  ring(S, { at, f: [1960, 2940, 4400, 6600], d: big ? .8 : .3, v: .16, a: .01, rough: .03, bend: 1.12 });
  grains(S, { at: at + .02, n: big ? 20 : 7, d: big ? .6 : .22, f: [3000, 9500], len: [.02, .07], v: .22, rush: 1 });
};
const iceHit = (S, big) => {
  blow(S, .8, big, 190);
  crack(S, { at: .004, v: 1.1, d: .022, bright: 1 });
  ring(S, { f: ICE_NOTES, d: big ? .5 : .22, v: .4, rough: .09, damp: .9 });
  air(S, { type: 'hp', f: [5200, 2400], d: big ? .45 : .16, v: .42, fast: 1.5 });
  air(S, { f: [1500, 600], d: .14, q: 1.4, v: .4 });
  grains(S, { at: .03, n: big ? 80 : 22, d: big ? 1.5 : .55, f: [2200, 10500], len: [.012, .075], v: .34, rush: 1.7 });
  if (big) { ring(S, { at: .01, f: [173, 262, 411, 655, 940], d: .34, v: .5, rough: .06, damp: .5, bend: .8 }); grains(S, { at: .08, n: 20, d: 1, f: [600, 1900], len: [.012, .04], v: .4 }); echo(S, [[.09, .22, 3500], [.19, .13, 2000]]); }
};
recipe('ice_c', LIGHT_C, S => iceCast(S, false));
recipe('ice_C', HEAVY_C, S => iceCast(S, true));
recipe('ice_i', LIGHT_I, S => iceHit(S, false));
recipe('ice_I', HEAVY_I, S => iceHit(S, true));

// ---------------------------------------------------------------- NECROMANCY: breath from a mouth that should not have any, and bones
const MOUTH_O = [[430, 6, 1], [780, 7, .8], [2500, 8, .2]], MOUTH_A = [[760, 6, 1], [1180, 7, .8], [2700, 8, .3]], MOUTH_U = [[310, 7, 1], [640, 8, .5], [2200, 8, .12]];
const BONE = [640, 1130, 1790, 2600];
const necroCast = (S, big) => {
  if (big) surge(S, .7); const at = big ? .06 : 0, d = big ? .9 : .42;
  voice(S, { at, f: [190, 118], d, a: .05, v: .5, mouth: MOUTH_U, to: MOUTH_A, breath: 1.6, rough: .06, n: S.R ? 3 : 1, det: 30 });
  air(S, { at, f: [2200, 700], d, a: .04, q: 3.5, v: .25 });
  punch(S, { at, f: [95, 55], d: .2, k: .05, a: .01, v: .4 });
};
const necroHit = (S, big) => {
  blow(S, .85, big, 135);
  voice(S, { f: [230, 82], d: big ? 1.3 : .5, a: .006, v: .6, mouth: MOUTH_A, to: MOUTH_U, breath: 1.3, rough: .12, n: S.R ? 4 : 1, det: 40, fast: 1 });
  air(S, { f: [1500, 260], d: big ? .9 : .32, q: 2, v: .4, fast: 1.6 });
  for (let i = 0; i < (big ? 5 : 2); i++) ring(S, { at: .01 + i * between(S, .025, .07), f: BONE, d: .05, v: .38, rough: .14, damp: .4 });
  if (big) { tone(S, { at: .05, wave: 'sin', f: [330, 138], d: 1.5, a: .08, v: .16, n: 4, det: 45, vib: [5, .012] }); echo(S, [[.13, .26, 1300], [.27, .17, 800]]); }
};
recipe('necro_c', LIGHT_C, S => necroCast(S, false));
recipe('necro_C', HEAVY_C, S => necroCast(S, true));
recipe('necro_i', LIGHT_I, S => necroHit(S, false));
recipe('necro_I', HEAVY_I, S => necroHit(S, true));

// ---------------------------------------------------------------- EARTH: the heaviest thing in the game. Rock breaking on rock
const STONE = [212, 347, 561, 890, 1420];
const earthCast = (S, big) => {
  if (big) surge(S, .7); const at = big ? .06 : 0;
  air(S, { at, type: 'lp', f: [900, 300], d: big ? .8 : .28, a: .015, v: .6, flut: [48, .9] });
  ring(S, { at, f: STONE, d: .06, v: .5, rough: .12, damp: .5 });
  punch(S, { at, f: [130, 58], d: .22, k: .03, v: .7 });
  grains(S, { at: at + .03, n: big ? 22 : 7, d: big ? .7 : .22, f: [260, 1500], len: [.008, .025], v: .4 });
};
const earthHit = (S, big) => {
  blow(S, 1.1, big, 128);
  crack(S, { at: .012, v: .8, d: .03, bright: .3 });
  ring(S, { f: STONE, d: big ? .13 : .07, v: .75, rough: .12, damp: .45 }); ring(S, { at: .022, f: STONE.map(f => f * 1.27), d: .06, v: .45, rough: .15, damp: .45 });
  air(S, { type: 'lp', f: [3600, 420, 110], d: big ? 1 : .32, v: .75, fast: 2, flut: [40, .6] });
  grains(S, { at: .05, n: big ? 75 : 17, d: big ? 1.6 : .5, f: [170, 1700], len: [.008, .04], v: .5, rush: 1.5 });
  grains(S, { at: .05, kind: 'tick', n: big ? 50 : 10, d: big ? 1.5 : .45, f: [500, 3000], len: [.003, .016], v: .5, rush: 1.5 });
  if (big) echo(S, [[.1, .3, 700], [.21, .2, 450], [.36, .12, 300]]);
};
recipe('earth_c', LIGHT_C, S => earthCast(S, false));
recipe('earth_C', HEAVY_C, S => earthCast(S, true));
recipe('earth_i', LIGHT_I, S => earthHit(S, false));
recipe('earth_I', Object.assign({}, HEAVY_I, { lv: -9.5 }), S => earthHit(S, true));

// ---------------------------------------------------------------- STORM: a whip-crack first, then the sky rolls
const stormCast = (S, big) => {
  if (big) surge(S, .6); const at = big ? .06 : 0;
  crack(S, { at, v: .8, d: .01, bright: 1 });
  arc(S, { at, f: [190, 90], d: big ? .55 : .17, v: .7, hp: 1100 });
  air(S, { at, type: 'hp', f: [2500, 7000], d: .1, v: .3 });
  punch(S, { at, f: [210, 80], d: .1, k: .015, v: .4 });
};
const stormHit = (S, big) => {
  crack(S, { v: 1.7, d: .02, bright: .8 }); crack(S, { at: .017, v: 1.1, d: .03, bright: .6 }); crack(S, { at: .041, v: .8, d: .035, bright: .4 });
  air(S, { f: [3000, 900], d: big ? .3 : .15, q: .6, v: .9, fast: 1.4 });
  blow(S, .85, big, 175);
  air(S, { type: 'hp', f: [2600, 900], d: big ? .4 : .16, v: .5, fast: 2 });
  arc(S, { at: .008, f: [150, 60], d: big ? .6 : .26, v: .75, hp: 800, gap: .4 });
  if (!big) { air(S, { at: .02, type: 'lp', f: [700, 110], d: .4, v: .4, flut: [18, .8] }); return; }
  air(S, { at: .03, type: 'lp', f: [1600, 260, 80], d: 1.9, a: .02, v: .8, flut: [11, .95] }); air(S, { at: .22, type: 'lp', f: [380, 90], d: 1.7, a: .12, v: .6, flut: [6, .95] });
  echo(S, [[.14, .3, 900], [.31, .24, 500], [.5, .16, 320]]);
};
recipe('storm_c', LIGHT_C, S => stormCast(S, false));
recipe('storm_C', HEAVY_C, S => stormCast(S, true));
recipe('storm_i', LIGHT_I, S => stormHit(S, false));
recipe('storm_I', Object.assign({}, HEAVY_I, { d: 2.4 }), S => stormHit(S, true));

// ---------------------------------------------------------------- NATURE: vines whip, timber snaps, leaves come down
const TIMBER = [262, 431, 688, 1090, 1640];
const natureCast = (S, big) => {
  if (big) surge(S, .6); const at = big ? .06 : 0;
  air(S, { at, f: [700, 4200], d: big ? .3 : .13, a: .02, q: 1.8, v: .5 });
  ring(S, { at: at + .05, f: TIMBER.map(f => f * 1.4), d: .05, v: .35, rough: .1, damp: .4 });
  if (big) for (let i = 0; i < 7; i++) ring(S, { at: at + .05 + i * between(S, .04, .08), f: TIMBER, d: .045, v: .25, rough: .2, damp: .4 });
  grains(S, { at, kind: 'tick', n: big ? 50 : 14, d: big ? .8 : .3, f: [2500, 8000], len: [.004, .02], v: .22, rush: 1 });
};
const natureHit = (S, big) => {
  blow(S, .85, big, 165);
  ring(S, { f: TIMBER, d: big ? .14 : .08, v: .75, rough: .1, damp: .5 }); crack(S, { at: .014, v: .7, d: .018, bright: .6 }); ring(S, { at: .028, f: TIMBER.map(f => f * 1.33), d: .05, v: .4, rough: .14, damp: .4 });
  air(S, { f: [2600, 700], d: big ? .6 : .2, q: .9, v: .5, fast: 1.5 });
  grains(S, { at: .04, kind: 'tick', n: big ? 130 : 26, d: big ? 1.5 : .5, f: [2200, 9000], len: [.004, .024], v: .3, rush: 1.2 });
  if (big) { for (let i = 0; i < 9; i++) ring(S, { at: .06 + i * between(S, .05, .11), f: TIMBER.map(f => f * between(S, .6, 1.2)), d: .06, v: .34, rough: .15, damp: .4 }); tone(S, { at: .05, wave: 'saw', f: [58, 88, 49], d: .9, a: .1, v: .3, lp: [500, 260], vib: [23, .09] }); echo(S, [[.12, .2, 1200]]); }
};
recipe('nature_c', LIGHT_C, S => natureCast(S, false));
recipe('nature_C', HEAVY_C, S => natureCast(S, true));
recipe('nature_i', LIGHT_I, S => natureHit(S, false));
recipe('nature_I', HEAVY_I, S => natureHit(S, true));

// ---------------------------------------------------------------- GRAVITY: everything falls inwards, then the floor drops out
const gravityCast = (S, big) => {
  const d = big ? .9 : .38;
  tone(S, { f: [310, 74], d, a: .012, v: .5, n: S.R ? 4 : 2, det: 28, fast: 1.8 }); tone(S, { wave: 'tri', f: [620, 150], d: d * .8, a: .01, v: .16, n: 2, det: 40, fast: 1.8 });
  air(S, { f: [1800, 220], d, a: .02, q: 4, v: .28, fast: 1.5 });
  if (big) { air(S, { f: [180, 1300], d: .1, rev: 1, q: 2, v: .6 }); punch(S, { at: .085, f: [170, 30], d: .7, k: .1, v: .8, drive: 2.2 }); }
};
const gravityHit = (S, big) => {
  air(S, { f: [300, 2300], d: big ? .09 : .05, rev: 1, q: 1.5, v: .8 }); const at = big ? .075 : .04;
  crack(S, { at, v: .8, d: .012 }); punch(S, { at, f: [230, big ? 25 : 40], d: big ? 1.4 : .42, k: big ? .11 : .06, v: 1.1, drive: 2.2 });
  tone(S, { at, f: [190, 47], d: big ? 1.2 : .36, a: .003, v: .4, n: S.R ? 5 : 2, det: 55, fast: 2.4 });
  ring(S, { at, f: [317, 463, 702, 1057, 1610], d: big ? .7 : .25, v: .24, bend: .42, rough: .05, damp: .5 });
  air(S, { at, f: [2600, 180], d: big ? 1 : .3, q: 2.4, v: .5, fast: 2 });
  if (big) { air(S, { at, type: 'lp', f: [300, 50], d: 1.7, a: .02, v: .5, flut: [13, .7] }); grains(S, { at: .2, n: 34, d: 1.2, f: [140, 900], len: [.01, .05], v: .3 }); echo(S, [[.12, .3, 600], [.26, .22, 380]]); }
};
recipe('gravity_c', LIGHT_C, S => gravityCast(S, false));
recipe('gravity_C', HEAVY_C, S => gravityCast(S, true));
recipe('gravity_i', LIGHT_I, S => gravityHit(S, false));
recipe('gravity_I', Object.assign({}, HEAVY_I, { d: 2.1 }), S => gravityHit(S, true));

// ---------------------------------------------------------------- HOLY: a great bell, a choir behind it, and light like breaking glass
const BELL = [.5, 1, 1.19, 1.5, 2, 2.51, 2.66, 3.01, 4.1, 5.4], BELL_G = [.7, 1, .55, .4, .8, .3, .3, .35, .2, .12], bell = f => BELL.map(k => k * f);
const choir = (S, at, f, d, v, a = .08) => voice(S, { at, f, d, a, v, mouth: MOUTH_A, to: MOUTH_O, breath: .25, rough: .01, vib: [5.3, .007], n: S.R ? 5 : 2, det: 16 });
const holyCast = (S, big) => {
  if (big) surge(S, .5); const at = big ? .06 : 0;
  ring(S, { at, f: [784, 1175, 1568, 2350, 3136], d: big ? 1 : .42, v: .26, a: .006, rough: .003 });
  choir(S, at, 392, big ? .9 : .36, .3, .05); if (big) choir(S, at, 587, .9, .24, .07);
  air(S, { at, type: 'hp', f: [4000, 9000], d: big ? .6 : .2, a: .03, v: .13 });
};
const holyHit = (S, big) => {
  blow(S, .85, big, 160);
  ring(S, { f: bell(big ? 196 : 392), g: BELL_G, d: big ? 2.1 : .7, v: big ? .42 : .3, rough: .003, damp: .55 });
  air(S, { type: 'lp', f: [6000, 500, 160], d: big ? .8 : .26, v: .55, fast: 2 });
  grains(S, { at: .02, n: big ? 44 : 10, d: big ? 1.1 : .35, f: [3100, 9500], len: [.03, .12], v: .13, rush: 1.2 });
  if (big) { choir(S, .03, 196, 1.7, .4, .06); choir(S, .03, 294, 1.7, .32, .08); choir(S, .05, 392, 1.6, .26, .1); echo(S, [[.13, .16, 2200]]); } else choir(S, 0, 392, .5, .22, .02);
};
recipe('holy_c', LIGHT_C, S => holyCast(S, false));
recipe('holy_C', HEAVY_C, S => holyCast(S, true));
recipe('holy_i', LIGHT_I, S => holyHit(S, false));
recipe('holy_I', Object.assign({}, HEAVY_I, { d: 2.3 }), S => holyHit(S, true));

// ---------------------------------------------------------------- WATER: a slap of spray over a deep gulp
const waterCast = (S, big) => {
  if (big) surge(S, .6); const at = big ? .06 : 0;
  air(S, { at, f: [500, 1900, 900], d: big ? .7 : .28, a: .03, q: 1.3, v: .5, flut: [40, .5] });
  grains(S, { at, kind: 'drop', n: big ? 30 : 9, d: big ? .7 : .25, f: [350, 1500], len: [.02, .06], v: .4, rush: 1.1 });
  punch(S, { at, f: [90, 190], d: .12, k: .05, a: .01, v: .4, drive: 1 });
};
const waterHit = (S, big) => {
  blow(S, .8, big, 145);
  air(S, { f: [1900, 650], d: big ? .9 : .32, a: .003, q: .6, v: .8, flut: [55, .45] });
  air(S, { at: .02, type: 'hp', f: [3200, 5200], d: big ? 1.1 : .36, a: .02, v: .3, flut: [70, .7] });
  air(S, { type: 'lp', f: [800, 180], d: big ? 1 : .3, v: .5, fast: 1.6 });
  grains(S, { at: .04, kind: 'drop', n: big ? 95 : 24, d: big ? 1.6 : .55, f: [320, 2600], len: [.012, .06], v: .34, rush: 1.4 });
  if (big) { grains(S, { at: .02, kind: 'drop', n: 9, d: .5, f: [95, 240], len: [.09, .2], v: .5 }); echo(S, [[.1, .2, 1300]]); }
};
recipe('water_c', LIGHT_C, S => waterCast(S, false));
recipe('water_C', HEAVY_C, S => waterCast(S, true));
recipe('water_i', LIGHT_I, S => waterHit(S, false));
recipe('water_I', HEAVY_I, S => waterHit(S, true));

// ---------------------------------------------------------------- THE VOID: two notes that hate each other, and something speaking backwards
const VOID_MOUTH = [[190, 5, 1], [520, 6, .8], [1350, 7, .4]], VOID_OPEN = [[340, 4, 1], [980, 5, .8], [2300, 6, .5]];
const voidCast = (S, big) => {
  const d = big ? .95 : .44;
  air(S, { f: [260, 1900], d: big ? .1 : .16, rev: 1, q: 3, v: .5 }); voice(S, { at: d * .1, f: [78, 52], d: d * .9, a: .06, v: .7, mouth: VOID_MOUTH, to: VOID_OPEN, rough: .3, breath: .8, n: S.R ? 3 : 2, det: 90 });
  if (big) punch(S, { at: .07, f: [130, 28], d: .6, k: .08, v: .8, drive: 2.4 });
};
const voidHit = (S, big) => {
  blow(S, .95, big, 118);
  voice(S, { f: [112, 41], d: big ? 1.7 : .55, a: .003, v: .75, mouth: VOID_OPEN, to: VOID_MOUTH, rough: .38, breath: .9, n: S.R ? 4 : 2, det: 100 });
  tone(S, { wave: 'saw', f: [880, 233], d: big ? .7 : .24, v: .12, n: 3, det: 95, lp: [5000, 600], fast: 2 });
  air(S, { f: [900, 150], d: big ? 1.2 : .35, q: 1.8, v: .5, fast: 1.5, flut: [26, .6] });
  if (big) { air(S, { at: .3, f: [2800, 1100], d: 1.3, a: .4, q: 6, v: .22, flut: [9, .9] }); drive(S, 1.4); echo(S, [[.15, .3, 700], [.33, .24, 450]]); }
};
recipe('void_c', LIGHT_C, S => voidCast(S, false));
recipe('void_C', HEAVY_C, S => voidCast(S, true));
recipe('void_i', LIGHT_I, S => voidHit(S, false));
recipe('void_I', Object.assign({}, HEAVY_I, { d: 2.2 }), S => voidHit(S, true));

// ---------------------------------------------------------------- ARCANE: plain magic. Bright, clean, a little glassy
const arcaneCast = (S, big) => {
  if (big) surge(S, .6); const at = big ? .06 : 0;
  ring(S, { at, f: [622, 933, 1397, 2093, 3136], d: big ? .9 : .4, v: .3, a: .02, bend: 1.5, rough: .01 }); air(S, { at, f: [1200, 4200], d: big ? .6 : .26, a: .04, q: 2, v: .26 });
};
const arcaneHit = (S, big) => {
  blow(S, .8, big, 170);
  ring(S, { f: [554, 831, 1245, 1976, 2960, 4430], d: big ? 1.2 : .4, v: .34, bend: .7, rough: .01 }); air(S, { f: [4200, 700], d: big ? .7 : .25, q: 1.2, v: .45, fast: 1.6 });
  grains(S, { at: .03, n: big ? 36 : 10, d: big ? 1 : .35, f: [2000, 7000], len: [.03, .1], v: .14 }); if (big) echo(S, [[.12, .2, 1800]]);
};
recipe('arcane_c', LIGHT_C, S => arcaneCast(S, false));
recipe('arcane_C', HEAVY_C, S => arcaneCast(S, true));
recipe('arcane_i', LIGHT_I, S => arcaneHit(S, false));
recipe('arcane_I', HEAVY_I, S => arcaneHit(S, true));

// ---------------------------------------------------------------- BLADE: a real edge. The air parts, then steel meets something
const STEEL = [1048, 1720, 2590, 3480, 4790, 6620, 8900];
const bladeCast = (S, big) => {
  air(S, { f: [700, 5200, 1500], d: big ? .4 : .2, a: big ? .1 : .05, q: 1.9, v: .7 }); air(S, { type: 'hp', f: [5000, 9000], d: big ? .3 : .15, a: .04, v: .2 });
  ring(S, { at: .02, f: STEEL.map(f => f * 1.5), d: big ? .8 : .28, v: .06, a: .02, rough: .02 });
  if (big) { surge(S, .6); ring(S, { at: .065, f: STEEL, d: .9, v: .3, rough: .02 }); }
};
const bladeHit = (S, big) => {
  blow(S, .9, big, 185);
  crack(S, { at: .003, v: 1, d: .014, bright: 1 }); air(S, { type: 'hp', f: [6500, 2200], d: .09, v: .6 });
  ring(S, { f: STEEL, d: big ? 1.1 : .3, v: .3, rough: .03, damp: .8 }); air(S, { at: .012, f: [900, 350], d: .13, q: 1, v: .6 });
  if (big) { ring(S, { at: .03, f: STEEL.map(f => f * .53), d: 1.3, v: .24, rough: .03 }); echo(S, [[.1, .2, 3000]]); }
};
recipe('blade_c', Object.assign({}, LIGHT_C, { lv: -20, n: 4 }), S => bladeCast(S, false));
recipe('blade_C', HEAVY_C, S => bladeCast(S, true));
recipe('blade_i', Object.assign({}, LIGHT_I, { n: 4 }), S => bladeHit(S, false));
recipe('blade_I', HEAVY_I, S => bladeHit(S, true));
recipe('parry', { d: 1.3, lv: -11, n: 3, st: 1, duck: .4 }, S => { crack(S, { v: 1.6, d: .012, bright: 1 }); punch(S, { f: [210, 90], d: .16, k: .02, v: .7 }); ring(S, { f: STEEL.map(f => f * 1.12), d: 1.2, v: .4, rough: .02, damp: .6 }); ring(S, { at: .004, f: [2350, 3530, 5290], d: .9, v: .3, rough: .01 }); grains(S, { at: .01, kind: 'tick', n: 26, d: .4, f: [4000, 10000], len: [.002, .008], v: .4 }); });
recipe('punch', { d: .24, lv: -22, n: 3 }, S => { air(S, { f: [350, 1500, 500], d: .17, a: .05, q: 1.3, v: .7 }); });
recipe('punch_i', { d: .4, lv: -12.5, n: 4, duck: .2 }, S => { crack(S, { v: 1, d: .01, bright: .4 }); punch(S, { f: [190, 52], d: .22, k: .02, v: 1.1, drive: 2.4 }); air(S, { type: 'lp', f: [2600, 300], d: .1, v: .9 }); ring(S, { at: .004, f: [380, 610, 940], d: .035, v: .5, rough: .2, damp: .3 }); });

// ---------------------------------------------------------------- TIME: clockwork, and notes that arrive before they are struck
const COG = [2200, 3470, 5210, 7300];
const tock = (S, at, f, v) => { crack(S, { at, v: v * .7, d: .003, bright: 1 }); ring(S, { at, f: COG.map(x => x * f), d: .045, v, rough: .02, damp: .4 }); ring(S, { at, f: [410 * f, 670 * f], d: .04, v: v * .7, rough: .02 }); };
const timeCast = (S, big) => {
  if (big) surge(S, .6); tock(S, 0, 1, .5); tock(S, .085, .8, .45); if (big) for (let i = 0; i < 5; i++) tock(S, .2 + i * (.12 - i * .014), 1 + i * .06, .35);
  tone(S, { f: [880, 1320], d: big ? .5 : .2, rev: 1, v: .3, n: 3, det: 12 }); ring(S, { at: big ? .48 : .19, f: [1320, 1980, 3300], d: big ? .6 : .24, v: .22, rough: .003 });
};
const timeHit = (S, big) => {
  blow(S, .8, big, 150);
  tock(S, .004, .7, .6); ring(S, { f: [330, 497, 835, 1320, 2110, 3170], d: big ? 1.8 : .6, v: .4, rough: .004, damp: .5, bend: .94 }); air(S, { f: [3600, 800], d: big ? .6 : .2, q: 1.2, v: .4 });
  grains(S, { at: .05, n: big ? 26 : 7, d: big ? 1.2 : .4, f: [2200, 7000], len: [.006, .02], v: .3 });
  if (big) { tone(S, { at: .1, f: [660, 990], d: .7, rev: 1, v: .2, n: 4, det: 20 }); echo(S, [[.16, .32, 2500], [.32, .24, 1800], [.48, .16, 1200]]); }
};
recipe('time_c', LIGHT_C, S => timeCast(S, false));
recipe('time_C', HEAVY_C, S => timeCast(S, true));
recipe('time_i', LIGHT_I, S => timeHit(S, false));
recipe('time_I', HEAVY_I, S => timeHit(S, true));
recipe('time_stop', { d: 1.9, lv: -10, n: 2, st: 1, far: 1, duck: .8 }, S => { crack(S, { v: 1, d: .012 }); punch(S, { f: [160, 24], d: 1.4, k: .2, v: 1.1, drive: 1.8 }); tone(S, { f: [740, 46], d: 1.1, v: .4, n: 5, det: 50, fast: 1.7 }); ring(S, { f: [220, 331, 557, 880, 1407], d: 1.7, v: .35, bend: .5, rough: .005 }); [0, .13, .3, .54, .9].forEach((at, i) => tock(S, at, 1 - i * .13, .5 - i * .07)); air(S, { type: 'lp', f: [6000, 90], d: 1.2, v: .5, fast: 1.8 }); });
recipe('time_go', { d: 1.1, lv: -14, n: 2, st: 1, duck: .3 }, S => { air(S, { f: [200, 5000], d: .45, rev: 1, q: 1, v: .7 }); tone(S, { f: [60, 760], d: .45, rev: 1, v: .5, n: 3, det: 20 }); crack(S, { at: .44, v: 1, d: .012 }); punch(S, { at: .44, f: [170, 50], d: .3, k: .03, v: .8 }); ring(S, { at: .44, f: [1320, 1980, 2640, 3960], d: .6, v: .26, rough: .004 }); });
recipe('time_back', { d: 1.1, lv: -14, n: 2, st: 1, duck: .2 }, S => { for (let i = 0; i < 9; i++) tock(S, i * .062 - i * i * .0016, .7 + i * .09, .3 + i * .02); air(S, { f: [400, 6000], d: .5, rev: 1, q: 2, v: .6 }); tone(S, { wave: 'tri', f: [240, 1500], d: .5, rev: 1, v: .3, n: 3, det: 18 }); ring(S, { at: .49, f: [1480, 2220, 3700], d: .5, v: .3, rough: .004 }); punch(S, { at: .49, f: [140, 60], d: .2, k: .03, v: .6 }); });

// ---------------------------------------------------------------- ARTIFICE: brass, springs and powder
const BRASS_NOTES = [540, 905, 1430, 2210, 3390, 5100];
const clank = (S, at, f, v, d = .12) => { crack(S, { at, v: v * .8, d: .006, bright: .7 }); ring(S, { at, f: BRASS_NOTES.map(x => x * f), d, v, rough: .04, damp: .6 }); };
const craftCast = (S, big) => { if (big) surge(S, .6); clank(S, 0, .8, .4, .08); clank(S, .07, 1.2, .4, .12); air(S, { at: .02, f: [2600, 1200], d: big ? .5 : .16, q: 1, v: .3 }); punch(S, { f: [150, 80], d: .1, k: .02, v: .5 }); if (big) { clank(S, .2, .6, .6, .3); clank(S, .32, .9, .4, .2); } };
const craftHit = (S, big) => {
  blow(S, .95, big, 165); clank(S, .002, 1, .5, big ? .6 : .22); air(S, { type: 'lp', f: [5000, 300], d: big ? .7 : .22, v: .6, fast: 2 });
  grains(S, { at: .03, n: big ? 40 : 9, d: big ? 1.3 : .45, f: [900, 6500], len: [.015, .07], v: .3 }); if (big) echo(S, [[.1, .24, 1500], [.22, .15, 800]]);
};
recipe('craft_c', LIGHT_C, S => craftCast(S, false));
recipe('craft_C', HEAVY_C, S => craftCast(S, true));
recipe('craft_i', LIGHT_I, S => craftHit(S, false));
recipe('craft_I', HEAVY_I, S => craftHit(S, true));
recipe('gun', { d: .34, lv: -15, n: 4 }, S => { crack(S, { v: 1.8, d: .012, bright: .6 }); punch(S, { f: [230, 70], d: .11, k: .014, v: .9, drive: 2.5 }); air(S, { type: 'lp', f: [6000, 500], d: .15, v: .7, fast: 2 }); clank(S, .035, 1.5, .12, .05); echo(S, [[.07, .14, 1500]]); });
recipe('cannon', { d: 1.4, lv: -9.5, n: 3, st: 1, far: 1, duck: .5 }, S => { crack(S, { v: 1.8, d: .02 }); blow(S, 1.1, true, 170); air(S, { type: 'lp', f: [5000, 500, 110], d: .8, v: .8, fast: 2.4 }); clank(S, .16, .55, .3, .25); echo(S, [[.11, .3, 800], [.24, .2, 450]]); });
recipe('build', { d: .8, lv: -15.5, n: 3 }, S => { clank(S, 0, .9, .4); clank(S, .09, 1.15, .4); for (let i = 0; i < 5; i++) tock(S, .16 + i * .028, .6 + i * .05, .3); clank(S, .32, .55, .8, .35); punch(S, { at: .32, f: [150, 58], d: .22, k: .025, v: 1 }); air(S, { at: .33, f: [3000, 900], d: .35, a: .02, v: .22 }); });

// ---------------------------------------------------------------- BLOOD: wet, close and warm, with a heart under it
const bloodCast = (S, big) => {
  if (big) surge(S, .6); punch(S, { f: [88, 46], d: .18, k: .03, a: .004, v: .9 }); punch(S, { at: .13, f: [76, 42], d: .2, k: .03, a: .004, v: .7 });
  air(S, { f: [500, 1300, 380], d: big ? .7 : .34, a: .03, q: 3, v: .5, flut: [32, .8] }); grains(S, { kind: 'drop', n: big ? 24 : 8, d: big ? .7 : .3, f: [160, 700], len: [.02, .07], v: .4, rush: 1 });
};
const bloodHit = (S, big) => {
  blow(S, .95, big, 140); air(S, { type: 'lp', f: [2600, 500, 200], d: big ? .6 : .22, q: 1.6, v: .85, fast: 1.6, flut: [60, .6] }); air(S, { at: .01, f: [1100, 420], d: big ? .5 : .2, q: 2.6, v: .5, flut: [45, .9] });
  grains(S, { at: .02, kind: 'drop', n: big ? 50 : 14, d: big ? 1.1 : .4, f: [180, 1100], len: [.015, .06], v: .42 }); grains(S, { at: .05, kind: 'tick', n: big ? 40 : 9, d: big ? 1.2 : .4, f: [700, 3500], len: [.004, .015], v: .35 });
  if (big) { punch(S, { at: .36, f: [80, 38], d: .3, k: .04, v: .8 }); punch(S, { at: .54, f: [70, 36], d: .32, k: .04, v: .55 }); }
};
recipe('blood_c', LIGHT_C, S => bloodCast(S, false));
recipe('blood_C', HEAVY_C, S => bloodCast(S, true));
recipe('blood_i', LIGHT_I, S => bloodHit(S, false));
recipe('blood_I', HEAVY_I, S => bloodHit(S, true));

// ---------------------------------------------------------------- TICKLE: rubber, slaps and helpless laughter
const boing = (S, at, f, d, v) => tone(S, { at, wave: 'tri', f: [f, f * 2.1, f * 1.6], d, v, vib: [21, .07], lp: 3200 });
const tickleCast = (S, big) => { boing(S, 0, 330, big ? .5 : .22, .5); air(S, { f: [900, 2800], d: .16, a: .03, q: 1.6, v: .4 }); grains(S, { at: .03, kind: 'drop', n: big ? 12 : 4, d: big ? .5 : .16, f: [700, 1800], len: [.03, .06], v: .3 }); if (big) { punch(S, { at: .05, f: [150, 60], d: .3, k: .05, v: .7 }); boing(S, .22, 440, .4, .35); } };
const tickleHit = (S, big) => { blow(S, .95, big, 200); crack(S, { at: .003, v: 1.5, d: .02, bright: .5 }); air(S, { f: [1500, 700], d: .07, q: .8, v: 1.1 }); ring(S, { f: [720, 1130, 1710], d: .04, v: .5, rough: .12, damp: .3 }); boing(S, .03, big ? 150 : 240, big ? .8 : .28, .28); if (big) echo(S, [[.09, .3, 2000], [.19, .18, 1200]]); };
const laugh = (S, at, f, n, gap, v) => { for (let i = 0; i < n; i++) voice(S, { at: at + i * gap, f: [f * (1.12 - i * .035), f * (.8 - i * .03)], d: gap * .86, a: .012, h: .02, v: v * (1 - i * .07), mouth: MOUTH_A, to: [[640, 6, 1], [1500, 7, .7], [2700, 8, .3]], breath: .55, rough: .04 }); };
recipe('tickle_c', LIGHT_C, S => tickleCast(S, false));
recipe('tickle_C', HEAVY_C, S => tickleCast(S, true));
recipe('tickle_i', LIGHT_I, S => tickleHit(S, false));
recipe('tickle_I', HEAVY_I, S => tickleHit(S, true));
recipe('giggle', { d: .65, lv: -17, n: 4 }, S => laugh(S, 0, between(S, 300, 350), 4, .125, .8));
recipe('grabbed', { d: .5, lv: -14, n: 2 }, S => { boing(S, 0, 360, .3, .4); crack(S, { at: .02, v: .8, d: .014, bright: .4 }); punch(S, { at: .02, f: [170, 60], d: .2, k: .03, v: .9 }); air(S, { at: .02, type: 'lp', f: [2200, 300], d: .13, v: .7 }); });

// ---------------------------------------------------------------- THE BIG ONES
recipe('boom', { d: 3, lv: -5, n: 3, st: 1, far: 1, duck: 1 }, S => {
  air(S, { f: [3600, 900], d: .4, q: .6, v: 1.1, fast: 1.6, flut: [50, .4] });
  crack(S, { v: 2.2, d: .03 }); crack(S, { at: .021, v: 1.1, d: .05, bright: .4 });
  punch(S, { f: [175, 36], d: .6, k: .045, v: 1.1, drive: 3.4 }); punch(S, { at: .03, f: [58, 25], d: 1.8, k: .35, a: .03, v: .6, drive: 1.8 });
  air(S, { type: 'lp', f: [7500, 700, 120], d: 1.7, v: 1, fast: 2.6, flut: [24, .5] }); air(S, { at: .06, type: 'lp', f: [420, 55], d: 2.7, a: .08, v: .7, flut: [9, .85] });
  grains(S, { at: .15, n: 60, d: 2.1, f: [130, 1500], len: [.01, .045], v: .32, rush: 1.3 }); grains(S, { at: .1, kind: 'tick', n: 80, d: 2.2, f: [700, 5000], len: [.003, .016], v: .34, rush: 1.3 });
  drive(S, 1.3); echo(S, [[.13, .3, 800], [.29, .22, 480], [.52, .14, 300]]);
});
// something enormous on its way down. Played at whatever speed makes it land on time
recipe('incoming', { d: 1.3, lv: -13, n: 2, st: 1, far: 1, duck: .3 }, S => { air(S, { type: 'lp', f: [260, 900, 3400], d: 1.3, rev: 1, v: 1, flut: [28, .6] }); air(S, { f: [900, 500], d: 1.3, rev: 1, q: 3, v: .5 }); tone(S, { wave: 'saw', f: [190, 82], d: 1.3, rev: 1, v: .4, n: 4, det: 40, lp: [500, 1500] }); punch(S, { f: [34, 46], d: 1.3, k: 1, a: 1, v: .5, drive: 1.3 }); });
recipe('ult', { d: 1.8, lv: -10.5, n: 2, st: 1, far: 1, duck: .8 }, S => {
  air(S, { f: [150, 2600], d: .16, rev: 1, q: 1.2, v: .9 }); tone(S, { wave: 'saw', f: [49, 98], d: .16, rev: 1, v: .5, n: 5, det: 30, lp: [300, 2600] });
  crack(S, { at: .14, v: 1.4, d: .02 }); punch(S, { at: .14, f: [150, 30], d: 1.2, k: .08, v: 1.2, drive: 2.4 });
  tone(S, { at: .14, wave: 'saw', f: 98, d: 1.3, a: .01, v: .42, n: 7, det: 24, lp: [4200, 240], fast: 1.6 }); tone(S, { at: .14, wave: 'saw', f: 147, d: 1.2, a: .01, v: .3, n: 5, det: 20, lp: [3800, 260], fast: 1.6 });
  ring(S, { at: .14, f: bell(294), g: BELL_G, d: 1.5, v: .16, rough: .003 }); air(S, { at: .145, f: [3600, 300], d: 1.2, v: .5, fast: 1.8 });
});
recipe('clang', { d: 2.4, lv: -7.5, n: 2, st: 1, far: 1, duck: .9 }, S => { blow(S, 1.2, true, 160); ring(S, { f: bell(131), g: BELL_G, d: 2.3, v: .55, rough: .006, damp: .5 }); ring(S, { f: STEEL.map(f => f * .6), d: 1.2, v: .3, rough: .03 }); crack(S, { at: .004, v: 1.6, d: .03, bright: .8 }); air(S, { type: 'lp', f: [5000, 120], d: 1.2, v: .6, fast: 2.2 }); echo(S, [[.14, .24, 1400], [.3, .16, 700]]); });
recipe('wake', { d: 4, lv: -9, n: 1, st: 1, far: 1, duck: .9 }, S => { voice(S, { f: [44, 58, 33], d: 3.8, a: .5, h: .6, v: 1, mouth: VOID_MOUTH, to: VOID_OPEN, rough: .35, breath: .7, n: 5, det: 110 }); punch(S, { f: [46, 30], d: 3.6, k: 1.2, a: .3, v: .8, drive: 2 }); air(S, { type: 'lp', f: [120, 700, 90], d: 3.7, a: .7, v: .8, flut: [8, .7] }); tone(S, { at: .4, f: [622, 185], d: 3, a: .5, v: .14, n: 6, det: 80, vib: [4, .02] }); echo(S, [[.21, .3, 600], [.43, .22, 400]]); });
recipe('surf', { d: 2.8, lv: -9.5, n: 2, st: 1, far: 1, duck: .5 }, S => { air(S, { type: 'lp', f: [260, 1900, 500], d: 2.7, a: .55, v: 1, flut: [14, .5] }); air(S, { at: .3, type: 'hp', f: [2600, 5000], d: 2.2, a: .5, v: .3, flut: [60, .5] }); punch(S, { f: [58, 34], d: 2, k: .7, a: .25, v: .9, drive: 1.6 }); grains(S, { at: .4, kind: 'drop', n: 110, d: 2, f: [250, 2200], len: [.015, .07], v: .25, rush: 1 }); });
recipe('wall', { d: 1.3, lv: -11.5, n: 3, st: 1, duck: .3 }, S => { air(S, { type: 'lp', f: [380, 1100, 300], d: .8, a: .06, v: .9, flut: [44, .9] }); grains(S, { n: 46, d: .7, f: [170, 1300], len: [.01, .035], v: .5, rush: 1 }); punch(S, { f: [52, 44], d: .7, k: .4, a: .05, v: .7 }); crack(S, { at: .42, v: .8, d: .02, bright: .3 }); punch(S, { at: .42, f: [130, 38], d: .5, k: .035, v: 1.1, drive: 2 }); ring(S, { at: .42, f: STONE, d: .1, v: .6, rough: .12, damp: .45 }); grains(S, { at: .46, kind: 'tick', n: 34, d: .7, f: [500, 3000], len: [.003, .015], v: .4 }); });
recipe('bone_rise', { d: 2.4, lv: -8.5, n: 1, st: 1, far: 1, duck: .8 }, S => { air(S, { type: 'lp', f: [140, 900, 200], d: 2.2, a: .3, v: 1, flut: [36, .9] }); punch(S, { f: [38, 52], d: 2, k: .9, a: .2, v: .9, drive: 2 }); [.05, .42, .8, 1.25].forEach(at => { crack(S, { at, v: .9, d: .025, bright: .4 }); punch(S, { at, f: [120, 38], d: .4, k: .03, v: .8 }); ring(S, { at, f: BONE.map(f => f * .42), d: .12, v: .5, rough: .15, damp: .4 }); }); for (let i = 0; i < 26; i++) ring(S, { at: .1 + S.r() * 1.8, f: BONE.map(f => f * between(S, .5, 1.1)), d: .05, v: .26, rough: .2, damp: .4 }); grains(S, { at: .2, n: 80, d: 2, f: [170, 1500], len: [.01, .04], v: .3, rush: .9 }); });
recipe('bone_roar', { d: 2, lv: -7.5, n: 1, st: 1, far: 1, duck: 1 }, S => { voice(S, { f: [70, 128, 48], d: 1.6, a: .06, h: .35, v: 1.2, mouth: VOID_MOUTH, to: [[620, 3, 1], [1150, 4, 1], [2500, 5, .6]], rough: .55, breath: 1.3, n: 6, det: 120 }); punch(S, { f: [68, 34], d: 1.5, k: .5, a: .05, v: .9, drive: 2.4 }); air(S, { f: [500, 1700, 400], d: 1.5, a: .08, v: .6, flut: [30, .7] }); drive(S, 1.7); echo(S, [[.16, .32, 900], [.35, .22, 550]]); });
recipe('bone_beam', { d: 4, lv: -12, n: 1, st: 1, far: 1, duck: .9 }, S => { crack(S, { v: 1.8, d: .03 }); punch(S, { f: [150, 40], d: 3.8, k: .08, h: 2.6, v: .8, drive: 2.6 }); voice(S, { f: [82, 74], d: 3.8, h: 2.8, v: .9, mouth: VOID_OPEN, rough: .4, breath: 1.4, n: 5, det: 70 }); tone(S, { wave: 'saw', f: [165, 147], d: 3.8, h: 2.8, v: .3, n: 5, det: 30, lp: [2600, 1100] }); air(S, { f: [1500, 900], d: 3.8, h: 2.8, v: .7, flut: [38, .6] }); arc(S, { f: [130, 110], d: 3.7, h: 2.7, v: .3 }); });

// ---------------------------------------------------------------- HIT MARKERS: dry, short and right in front of you, so they cut through the spell that caused them
recipe('mark_tick', { d: .06, lv: -29, n: 3 }, S => { crack(S, { v: .7, d: .003, bright: 1 }); ring(S, { f: [2100, 3400], d: .025, v: .3 }); });
recipe('mark_mend', { d: .22, lv: -21, n: 3 }, S => { ring(S, { f: [1046, 1568, 2093], d: .09, v: .5 }); });
recipe('mark_hit', { d: .13, lv: -19, n: 4 }, S => { crack(S, { v: 1.1, d: .004, bright: 1 }); ring(S, { f: [1650, 2540, 3900], d: .035, v: .45, rough: .03 }); punch(S, { f: [420, 190], d: .06, k: .012, v: .6 }); });
recipe('mark_big', { d: .26, lv: -14.5, n: 3, duck: .15 }, S => { crack(S, { v: 1.6, d: .007, bright: .9 }); punch(S, { f: [310, 85], d: .15, k: .018, v: 1, drive: 2.4 }); ring(S, { f: [1180, 1830, 2760, 4200], d: .07, v: .5, rough: .03 }); crack(S, { at: .05, v: .8, d: .004, bright: 1 }); ring(S, { at: .05, f: [2350, 3600], d: .05, v: .4 }); });
recipe('mark_shield', { d: .3, lv: -19, n: 3 }, S => { crack(S, { v: .6, d: .004, bright: 1 }); ring(S, { f: [2480, 3720, 5170, 6900], d: .24, v: .4, rough: .02 }); air(S, { f: [5000, 3000], d: .05, v: .3 }); });
recipe('mark_kill', { d: .95, lv: -11.5, n: 2, duck: .6 }, S => { crack(S, { v: 1.8, d: .01, bright: .8 }); punch(S, { f: [240, 46], d: .34, k: .03, v: 1.1, drive: 2.6 }); ring(S, { f: [980, 1520, 2300], d: .06, v: .5 }); ring(S, { at: .075, f: [659, 1319, 1978, 2637], d: .3, v: .34, rough: .002 }); ring(S, { at: .16, f: [988, 1976, 2964, 3951], d: .7, v: .38, rough: .002 }); });
recipe('mark_death', { d: 2.4, lv: -10, n: 1, duck: 1 }, S => { crack(S, { v: 1, d: .02, bright: .3 }); punch(S, { f: [150, 26], d: 1.6, k: .1, v: 1.2, drive: 2 }); air(S, { type: 'lp', f: [2400, 90], d: 1.3, v: .6, fast: 1.8 }); tone(S, { at: .05, wave: 'saw', f: [220, 104], d: 1.7, a: .03, v: .28, n: 5, det: 22, lp: [1500, 180] }); ring(S, { at: .1, f: bell(147), g: BELL_G, d: 2.1, v: .3, bend: .93, rough: .004 }); punch(S, { at: .62, f: [70, 36], d: .3, k: .05, v: .7 }); punch(S, { at: 1.15, f: [62, 34], d: .3, k: .05, v: .4 }); });

// ---------------------------------------------------------------- WIZARDS: hurt, healed, on the move
recipe('hurt', { d: .4, lv: -13, n: 4, duck: .3 }, S => { crack(S, { v: .7, d: .012, bright: .3 }); punch(S, { f: [160, 50], d: .24, k: .025, v: 1.2, drive: 2.6 }); air(S, { type: 'lp', f: [1800, 220], d: .16, v: .8 }); ring(S, { at: .003, f: [300, 480, 760], d: .04, v: .35, rough: .2, damp: .3 }); });
recipe('die', { d: 1.9, lv: -11, n: 3, st: 1, duck: .3 }, S => { blow(S, .9, true, 140); voice(S, { f: [260, 96], d: 1.2, a: .015, v: .6, mouth: MOUTH_A, to: MOUTH_U, breath: 1.1, rough: .08, n: 4, det: 30 }); air(S, { f: [3000, 300], d: 1.1, q: 1.3, v: .5, fast: 1.5 }); grains(S, { at: .1, n: 44, d: 1.4, f: [1600, 6500], len: [.03, .12], v: .14, rush: 1 }); echo(S, [[.14, .24, 1500], [.29, .16, 900]]); });
recipe('heal', { d: 1.1, lv: -18, n: 2, st: 1 }, S => { [523, 659, 784, 1047].forEach((f, i) => ring(S, { at: i * .075, f: [f, f * 2, f * 3], d: .75, v: .28, a: .012, rough: .002 })); choir(S, .02, 523, .9, .16, .15); air(S, { type: 'hp', f: [5000, 8000], d: .7, a: .15, v: .07 }); });
recipe('shield_up', { d: .9, lv: -17, n: 2, st: 1 }, S => { air(S, { f: [300, 1600], d: .22, rev: 1, q: 1.4, v: .5 }); punch(S, { at: .2, f: [160, 72], d: .26, k: .03, v: .8 }); ring(S, { at: .2, f: [415, 622, 933, 1400, 2090], d: .6, v: .3, rough: .01 }); air(S, { at: .2, f: [2600, 900], d: .4, q: 2, v: .3 }); });
recipe('shield_break', { d: 1, lv: -14, n: 2, st: 1, duck: .3 }, S => { crack(S, { v: 1.4, d: .016, bright: .9 }); punch(S, { f: [230, 62], d: .22, k: .025, v: .9 }); ring(S, { f: [880, 1320, 2090, 3300, 4800], d: .3, v: .4, bend: .7, rough: .05 }); grains(S, { at: .02, n: 46, d: .75, f: [1800, 8000], len: [.015, .07], v: .28 }); });
recipe('jump', { d: .25, lv: -25, n: 3 }, S => { air(S, { f: [380, 1100], d: .17, a: .03, q: 1, v: .7 }); punch(S, { f: [130, 75], d: .07, k: .02, v: .4 }); });
recipe('dodge', { d: .45, lv: -18, n: 3 }, S => { air(S, { f: [450, 2600, 700], d: .32, a: .06, q: 1.2, v: .8 }); air(S, { type: 'lp', f: [700, 200], d: .25, a: .03, v: .4 }); grains(S, { at: .06, n: 5, d: .2, f: [2500, 5000], len: [.02, .06], v: .08 }); });
recipe('land', { d: .32, lv: -18, n: 4 }, S => { punch(S, { f: [120, 52], d: .16, k: .02, a: .002, v: 1 }); air(S, { type: 'lp', f: [1300, 200], d: .12, v: .7 }); grains(S, { at: .015, kind: 'tick', n: 9, d: .16, f: [900, 3500], len: [.003, .012], v: .4 }); });
recipe('step', { d: .16, lv: -34, n: 6 }, S => { punch(S, { f: [140, 80], d: .05, k: .012, a: .002, v: .6 }); air(S, { f: [between(S, 700, 1100), 420], d: .06, a: .003, q: .8, v: .7 }); grains(S, { at: .012, kind: 'tick', n: 6, d: .08, f: [1500, 5000], len: [.003, .01], v: .4 }); });
// somebody else's spell going past your head
recipe('flyby', { d: .5, lv: -17, n: 4, st: 1 }, S => { air(S, { f: [2200, 1500, 420], d: .42, a: .09, q: 1.4, v: .8 }); air(S, { type: 'lp', f: [900, 180], d: .4, a: .09, v: .5, flut: [40, .5] }); tone(S, { wave: 'saw', f: [260, 120], d: .36, a: .09, v: .14, n: 3, det: 30, lp: 1500 }); });

// ---------------------------------------------------------------- THE MATCH AND THE MENUS
const brass = (S, at, f, d, v) => tone(S, { at, wave: 'saw', f: [f * .97, f, f, f], d, a: .05, h: d * .45, v, n: S.R ? 6 : 3, det: 13, lp: [500, 2600, 1700, 500], vib: [5, .003] });
recipe('horn', { d: 2, lv: -14, n: 1, st: 1, duck: .3 }, S => { brass(S, 0, 146.8, 1.8, .6); brass(S, .03, 220, 1.7, .5); brass(S, .09, 293.7, 1.6, .42); tone(S, { f: 73.4, d: 1.7, a: .05, h: .7, v: .4 }); punch(S, { f: [110, 48], d: .5, k: .05, v: .5 }); air(S, { f: [900, 1400], d: .4, a: .05, v: .1 }); });
recipe('danger', { d: .36, lv: -17, n: 1 }, S => { for (const at of [0, .14]) { tone(S, { at, f: 988, d: .11, a: .003, h: .7, v: .7 }); punch(S, { at, f: [300, 200], d: .05, k: .02, v: .3 }); } });   // an arena hazard is about to hit you
recipe('tick', { d: .3, lv: -18, n: 1 }, S => { crack(S, { v: .5, d: .004 }); punch(S, { f: [240, 110], d: .13, k: .02, v: .8 }); ring(S, { f: [740, 1480, 2220], d: .22, v: .3, rough: .002 }); });
recipe('ui', { d: .09, lv: -29, n: 3 }, S => { crack(S, { v: .4, d: .003, bright: .5 }); ring(S, { f: [610, 1240, 2080], d: .055, v: .4, rough: .015 }); punch(S, { f: [260, 150], d: .04, k: .01, v: .4 }); });
recipe('buy', { d: .8, lv: -20, n: 2 }, S => { [0, .055, .1].forEach((at, i) => ring(S, { at, f: [2093 + i * 330, 3340 + i * 420, 5270, 7100], d: .16, v: .24, rough: .03 })); ring(S, { at: .09, f: [880, 1760, 2640], d: .5, v: .28, rough: .002 }); ring(S, { at: .16, f: [1319, 2637, 3956], d: .6, v: .28, rough: .002 }); punch(S, { f: [180, 90], d: .09, k: .02, v: .4 }); });
recipe('no', { d: .26, lv: -23, n: 1 }, S => { for (const at of [0, .09]) { punch(S, { at, f: [190, 120], d: .1, k: .02, v: .7, drive: 3 }); air(S, { at, type: 'lp', f: [900, 300], d: .06, v: .4 }); } });
recipe('ready', { d: 1.7, lv: -13, n: 1, duck: .5 }, S => { air(S, { f: [300, 4200], d: .3, rev: 1, q: 1.3, v: .6 }); punch(S, { at: .28, f: [130, 40], d: .6, k: .06, v: .9, drive: 2 }); [294, 440, 587, 880].forEach((f, i) => tone(S, { at: .28 + i * .035, wave: 'saw', f, d: 1.1, a: .01, v: .2, n: 3, det: 10, lp: [4000, 400], fast: 1.4 })); ring(S, { at: .3, f: [1175, 1760, 2349, 3520], d: 1.1, v: .22, rough: .002 }); });
recipe('kill', { d: .9, lv: -16, n: 1 }, S => { ring(S, { f: [659, 1319, 1978], d: .3, v: .4, rough: .002 }); ring(S, { at: .09, f: [988, 1976, 2964, 3951], d: .8, v: .42, rough: .002 }); punch(S, { f: [180, 70], d: .2, k: .03, v: .6 }); crack(S, { v: .6, d: .005 }); });

// ---------------------------------------------------------------- EMOTES
recipe('emo_hey', { d: .5, lv: -20 }, S => { voice(S, { f: [190, 255], d: .16, a: .02, v: .8, mouth: MOUTH_U, to: MOUTH_A, breath: .2, rough: .02 }); voice(S, { at: .16, f: [270, 200], d: .3, a: .02, v: .8, mouth: [[480, 6, 1], [1900, 8, .7], [2600, 8, .3]], breath: .2, rough: .02 }); });
recipe('emo_bow', { d: .9, lv: -21 }, S => { air(S, { f: [900, 400], d: .5, a: .15, v: .3 }); ring(S, { f: [523, 1046], d: .4, v: .3, rough: .002 }); ring(S, { at: .26, f: [392, 784], d: .6, v: .3, rough: .002 }); });
recipe('emo_cheer', { d: 1.2, lv: -18, st: 1 }, S => { for (let i = 0; i < 4; i++) voice(S, { at: i * .03, f: [150 + i * 34, 215 + i * 44, 180 + i * 34], d: 1 - i * .05, a: .06, h: .3, v: .5, mouth: MOUTH_U, to: MOUTH_A, breath: .5, rough: .04, vib: [6, .01] }); });
recipe('emo_laugh', { d: 1.1, lv: -18, n: 3 }, S => laugh(S, 0, between(S, 165, 220), 6, .165, .9));
recipe('emo_dance', { d: 1.5, lv: -19, n: 1 }, S => { for (const at of [0, .8]) punch(S, { at, f: [150, 48], d: .22, k: .025, v: 1.1 }); for (const at of [.4, 1.2]) { crack(S, { at, v: .7, d: .012 }); air(S, { at, f: [1900, 1500], d: .13, v: .5 }); } [[.2, 523], [.6, 587], [1, 659], [1.2, 784]].forEach(([at, f]) => tone(S, { at, wave: 'tri', f, d: .2, v: .3, lp: 3000 })); });
recipe('emo_taunt', { d: .75, lv: -18 }, S => { voice(S, { f: [135, 168], d: .2, a: .02, v: .9, mouth: MOUTH_O, breath: .3, rough: .1 }); voice(S, { at: .23, f: [175, 98], d: .45, a: .02, v: .9, mouth: MOUTH_A, to: MOUTH_O, breath: .3, rough: .12 }); });
recipe('emo_flex', { d: 1.1, lv: -19 }, S => { voice(S, { f: [92, 132], d: .5, a: .06, h: .1, v: .9, mouth: MOUTH_U, to: MOUTH_O, breath: .4, rough: .2 }); ring(S, { at: .5, f: [1480, 2960, 4440], d: .55, v: .3, a: .01, rough: .002 }); });
recipe('emo_no', { d: 1.1, lv: -19 }, S => { crack(S, { at: .22, v: 1, d: .012, bright: .4 }); air(S, { at: .22, f: [1500, 800], d: .05, v: .8 }); voice(S, { at: .42, f: [170, 92], d: .6, a: .05, v: .7, mouth: MOUTH_U, to: MOUTH_O, breath: .6, rough: .06 }); });
recipe('emo_point', { d: .9, lv: -18 }, S => { for (const at of [0, .5]) voice(S, { at, f: at ? [205, 128] : [165, 190], d: at ? .3 : .16, a: .02, v: .9, mouth: MOUTH_A, to: MOUTH_O, breath: .25, rough: .06 }); });
recipe('emo_om', { d: 3.4, lv: -21, n: 1, st: 1 }, S => { voice(S, { f: 98, d: 3.3, a: .5, h: 1.2, v: .8, mouth: MOUTH_O, to: MOUTH_U, breath: .1, rough: .01, n: 3, det: 8 }); ring(S, { f: [196, 392, 588, 1060], d: 3, v: .25, a: .02, rough: .002 }); });

// ---------------------------------------------------------------- GROUND THAT GOES ON HURTING: these run for as long as the spell lies there
const BED = { d: 3.5, lv: -24, n: 1, loop: 1 }, hold = { d: 3.5, a: .001, h: 3.4 };
recipe('bed_fire', BED, S => { air(S, { ...hold, type: 'lp', f: 420, v: .8, flut: [13, .8] }); air(S, { ...hold, f: 900, v: .35, flut: [24, .9] }); grains(S, { kind: 'tick', n: 150, d: 3.4, f: [900, 7000], len: [.002, .012], v: .8, rush: 1, fade: 0 }); });
recipe('bed_ice', BED, S => { air(S, { ...hold, f: [700, 1300, 800, 1200, 700], q: 3, v: .7, flut: [3, .6] }); air(S, { ...hold, type: 'hp', f: 5000, v: .22, flut: [9, .7] }); grains(S, { n: 90, d: 3.4, f: [3000, 9500], len: [.01, .05], v: .2, rush: 1, fade: 0 }); });
recipe('bed_nature', BED, S => { air(S, { ...hold, f: 2600, v: .3, flut: [6, .8] }); grains(S, { kind: 'tick', n: 170, d: 3.4, f: [2000, 8000], len: [.004, .02], v: .3, rush: 1, fade: 0 }); for (let i = 0; i < 12; i++) ring(S, { at: S.r() * 3.2, f: TIMBER.map(f => f * between(S, .6, 1.3)), d: .05, v: .3, rough: .2, damp: .4 }); });
recipe('bed_earth', BED, S => { air(S, { ...hold, type: 'lp', f: 480, v: .8, flut: [38, .9] }); grains(S, { n: 120, d: 3.4, f: [200, 1300], len: [.008, .03], v: .4, rush: 1, fade: 0 }); });
recipe('bed_storm', BED, S => { air(S, { ...hold, type: 'lp', f: 260, v: 1, flut: [5, .8] }); arc(S, { ...hold, f: 90, v: .22, gap: .8 }); air(S, { ...hold, f: 1500, v: .25, flut: [4, .6] }); });
recipe('bed_gravity', BED, S => { tone(S, { ...hold, f: 46, v: .8, n: 3, det: 40 }); tone(S, { ...hold, f: 138, v: .2, n: 4, det: 60, vib: [.6, .03] }); air(S, { ...hold, f: [260, 420, 260], q: 5, v: .5 }); });
recipe('bed_water', BED, S => { air(S, { ...hold, f: [500, 900, 500], q: 1, v: .7, flut: [12, .6] }); air(S, { ...hold, type: 'hp', f: 3500, v: .14, flut: [30, .7] }); grains(S, { kind: 'drop', n: 130, d: 3.4, f: [250, 1500], len: [.02, .08], v: .35, rush: 1, fade: 0 }); });
recipe('bed_void', BED, S => { voice(S, { ...hold, f: [41, 47, 41], v: .9, mouth: VOID_MOUTH, rough: .3, breath: .6, n: 3, det: 90 }); air(S, { ...hold, f: [1300, 2300, 1300], q: 7, v: .3, flut: [7, .9] }); });
recipe('bed_holy', BED, S => { choir(S, 0, 196, 3.5, .5, .001); voice(S, { ...hold, f: 294, v: .4, mouth: MOUTH_A, vib: [5, .006], n: 2, det: 14 }); grains(S, { n: 40, d: 3.4, f: [2300, 7000], len: [.05, .2], v: .1, rush: 1, fade: 0 }); });
recipe('bed_necro', BED, S => { voice(S, { ...hold, f: [98, 87, 98], v: .5, mouth: MOUTH_U, to: MOUTH_O, breath: 2, rough: .08, n: 3, det: 40 }); air(S, { ...hold, f: [900, 1500, 900], q: 6, v: .4, flut: [4, .8] }); });
recipe('bed_time', BED, S => { for (let i = 0; i < 12; i++) tock(S, i * .25, i % 2 ? .8 : 1, .4); air(S, { ...hold, type: 'hp', f: 4500, v: .16, flut: [26, .6] }); tone(S, { ...hold, f: 220, v: .12, n: 3, det: 14 }); });
recipe('bed_blood', BED, S => { for (const at of [0, .19, 1, 1.19, 2, 2.19]) punch(S, { at, f: [84, 42], d: .26, k: .035, a: .004, v: at % 1 ? .7 : 1 }); air(S, { ...hold, f: 420, q: 2, v: .3, flut: [18, .9] }); });
recipe('bed_blade', BED, S => { air(S, { ...hold, f: [1600, 3600, 1600, 3600, 1600], q: 2, v: .5, flut: [7, .9] }); ring(S, { f: STEEL, d: 3, v: .05 }); });
