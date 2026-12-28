// ============================================================ HAND WARDS: no staff. Both hands are free, and in first person they make a sign for every spell
// Directions are as I see them: x is out to that hand's own side, y is up, z is away from me.
// A key is [pose, where the fingers point, where the palm faces, shift from the middle of the view, turn], and a sign is a few keys in a row
Object.assign(HAND_POSE, {
  horns: [[.05, 1.45, 1.5, .1], 1, .5],
  bless: [[.04, .06, 1.45, 1.5], 1, .15],
  pinch: [[1.05, .3, .18, .1], .95, .8],
  thumb: [[1.4, 1.45, 1.45, 1.45], -.3, 0]
});
const UPW = [0, 1, .1], AWAY = [0, 0, 1], BACK = [0, 0, -1], DOWNW = [0, -1, 0], SKYW = [0, 1, 0], ACROSS = [-1, .15, .2], INW = [-1, 0, 0];
const SIGN = {
  // what each kind of magic does to attack
  fire: [['fist', UPW, INW, [0, -.06, 0]], ['claw', [0, .8, .5], AWAY, [0, .02, .06]], ['open', [.1, .7, .7], AWAY, [0, .04, .16]]],
  ice: [['flat', UPW, INW, [0, .02, 0]], ['flat', ACROSS, DOWNW, [.04, -.02, .04]], ['open', [0, .75, .6], AWAY, [0, .02, .14]]],
  necro: [['claw', [-.3, .3, .9], SKYW, [0, -.08, .02]], ['claw', [-.3, .8, .4], BACK, [0, .04, .02]], ['fist', [-.3, .8, .4], BACK, [0, .06, -.04]]],
  earth: [['fist', AWAY, SKYW, [0, -.12, 0]], ['fist', UPW, BACK, [0, .06, .02]], ['flat', AWAY, DOWNW, [0, -.08, .1]]],
  storm: [['bless', UPW, INW, [.02, .06, 0]], ['bless', [-.5, .6, .6], INW, [-.04, .04, .04]], ['bless', AWAY, DOWNW, [0, .02, .16]]],
  nature: [['pinch', UPW, INW, [0, -.08, .02]], ['cup', [-.2, .4, .8], SKYW, [0, -.04, .04]], ['open', [0, .7, .6], SKYW, [0, .04, .1]]],
  gravity: [['claw', AWAY, DOWNW, [0, .06, .04]], ['claw', [-.6, 0, .7], INW, [0, .02, .06]], ['fist', AWAY, DOWNW, [0, -.08, .08]]],
  water: [['flat', ACROSS, DOWNW, [.1, .02, .02]], ['flat', [-.5, .4, .7], DOWNW, [-.02, .08, .06]], ['flat', [.3, -.1, 1], DOWNW, [.06, -.04, .14]]],
  void: [['horns', UPW, BACK, [0, .04, 0]], ['horns', [-.7, .6, .3], BACK, [-.03, .05, .02]], ['claw', [0, .4, .9], DOWNW, [0, .02, .14]]],
  holy: [['bless', UPW, AWAY, [0, .02, .02]], ['bless', UPW, AWAY, [0, .1, .04]], ['open', UPW, AWAY, [0, .06, .14]]],
  blade: [['bless', ACROSS, DOWNW, [.06, -.02, .02]], ['bless', ACROSS, DOWNW, [-.1, .02, .04]], ['flat', AWAY, INW, [0, .02, .16]]],
  time: [['pinch', AWAY, DOWNW, [0, .02, .04], -1.1], ['pinch', AWAY, DOWNW, [0, .02, .06], 1.1], ['point', AWAY, DOWNW, [0, .03, .14]]],
  craft: [['pinch', UPW, INW, [0, -.02, .02]], ['fist', AWAY, INW, [0, 0, .04], .8], ['point', AWAY, INW, [0, .02, .15]]],
  blood: [['open', [-.4, .3, .8], SKYW, [0, -.06, .02]], ['claw', [-.3, .7, .5], BACK, [0, .03, .02]], ['fist', UPW, BACK, [0, .06, .06]]],
  tickle: [['claw', [-.3, .6, .7], AWAY, [0, 0, .04]], ['claw', [.3, .6, .7], AWAY, [0, .04, .1]], ['claw', [-.3, .6, .7], AWAY, [0, .02, .14]]],
  // the cook takes a pinch and throws it, the conductor beats time, the snake rears and strikes, the seamstress draws a thread and pulls it tight
  food: [['pinch', AWAY, DOWNW, [0, -.06, .02]], ['pinch', UPW, INW, [0, .08, .02]], ['open', [0, .3, 1], SKYW, [0, .02, .14]]],
  music: [['pinch', UPW, AWAY, [0, .1, .02]], ['pinch', [-.5, .3, .8], DOWNW, [-.08, -.06, .06]], ['open', [.2, .9, .3], INW, [.06, .08, .1]]],
  venom: [['cup', [0, .9, .4], AWAY, [0, .06, 0]], ['cup', [-.4, .5, .7], DOWNW, [-.04, .08, .02]], ['bless', [0, -.2, 1], DOWNW, [0, 0, .18]]],
  thread: [['pinch', [-.6, .2, .7], DOWNW, [-.08, -.02, .06]], ['pinch', [.2, .8, .4], INW, [.1, .06, .02]], ['fist', [-.2, .8, .3], BACK, [.06, 0, -.04]]],
  hunt: [['pinch', AWAY, INW, [0, -.02, .12]], ['pinch', [0, .5, .8], INW, [.02, .02, -.04]], ['open', [0, .5, .8], AWAY, [.05, .03, -.02]]],
  // the librarian writes a line in the air and sends it on its way
  lore: [['pinch', [-.4, .7, .5], AWAY, [-.08, .04, .02]], ['pinch', [.3, .7, .6], AWAY, [.08, .02, .06]], ['open', [0, .6, .8], AWAY, [0, .03, .15]]],
  // the bomber lights it, looks at it, and lobs it underarm
  bomb: [['pinch', UPW, INW, [.02, .02, -.02]], ['cup', [-.2, .4, .8], SKYW, [0, -.1, .02]], ['open', [0, .6, .8], SKYW, [0, .06, .16]]],
  // the riftwalker pulls the air apart, the painter sweeps, the cardsharp deals off the top
  rift: [['claw', [-.3, .5, .8], INW, [-.1, 0, .06]], ['claw', [.4, .5, .7], INW, [.1, .03, .08]], ['flat', AWAY, INW, [0, .02, .18]]],
  paint: [['fist', UPW, INW, [-.12, .02, .02]], ['fist', [.5, .6, .5], INW, [.12, .04, .06]], ['open', [0, .4, 1], DOWNW, [0, .02, .15]]],
  card: [['pinch', [-.4, .4, .8], DOWNW, [-.06, 0, 0]], ['pinch', [.2, .3, 1], DOWNW, [.04, .03, .08]], ['flat', [0, .1, 1], DOWNW, [0, .02, .18]]],
  // the origamist folds once, folds twice, and lets it go. The angler casts overarm and lets the line run
  paper: [['flat', [-.5, .2, .9], SKYW, [-.08, -.04, .04]], ['pinch', [-.6, .5, .6], DOWNW, [-.04, .03, .04]], ['open', [0, .5, .9], SKYW, [0, .04, .16]]],
  angler: [['fist', UPW, INW, [.04, .1, -.06]], ['fist', [0, .5, .9], INW, [.02, .02, .08]], ['point', AWAY, DOWNW, [0, .02, .16]]],
  // the lanternkeeper shields a flame and lifts it, the smith grips, turns the work and strikes
  lamp: [['cup', [-.4, .3, .9], INW, [-.1, -.02, .04]], ['cup', [-.2, .5, .8], SKYW, [0, .06, .04]], ['open', [0, .5, .9], SKYW, [0, .05, .15]]],
  smith: [['fist', UPW, INW, [.04, .1, -.02]], ['fist', AWAY, INW, [0, -.06, .06], .6], ['flat', AWAY, DOWNW, [0, .02, .16]]],
  // fighters, for as long as they have hands to spare: a fist, a grip, a set of claws
  fist: [['fist', UPW, INW, [0, 0, .02]], ['fist', AWAY, DOWNW, [0, .02, .06]], ['fist', AWAY, DOWNW, [0, .03, .18]]],
  glass: [['flat', UPW, AWAY, [0, 0, .02]], ['claw', AWAY, DOWNW, [0, .03, .08]], ['open', AWAY, DOWNW, [0, .02, .16]]],
  drake: [['fist', ACROSS, DOWNW, [.04, 0, .02]], ['claw', UPW, AWAY, [0, .05, .04]], ['open', AWAY, DOWNW, [0, .03, .16]]],
  wolf: [['claw', UPW, BACK, [0, .02, .02]], ['claw', [-.4, .6, .6], AWAY, [-.05, .06, .04]], ['claw', AWAY, DOWNW, [.06, -.04, .16]]],
  // the tea witch pinches, lifts the lid and pours
  puzzle: [['pinch', [-.4, .4, .8], INW, [-.05, 0, .02]], ['cup', [-.3, .5, .8], INW, [-.04, .02, .06]], ['pinch', [0, .2, 1], DOWNW, [0, .02, .16]]],
  tea: [['pinch', AWAY, DOWNW, [0, .02, .04]], ['pinch', UPW, INW, [0, .08, .04]], ['flat', [.4, .1, 1], INW, [.04, .02, .14], .7]],
  // the diviner cups the ball, lifts it to her eye and shows the palm
  divine: [['cup', [-.3, .3, .9], SKYW, [-.04, -.06, .04]], ['bless', UPW, INW, [0, .1, .02]], ['open', [0, .5, .9], AWAY, [0, .04, .15]]],
  // the marrowmender shows an open hand, rakes, and lets go
  marrow: [['open', UPW, AWAY, [0, -.02, .02]], ['claw', [-.5, .6, .6], DOWNW, [-.06, .04, .06]], ['open', AWAY, DOWNW, [0, .02, .16]]],
  // the swarmcaller cups them, lifts them out, and lets them go
  swarm: [['cup', [-.3, .3, .9], SKYW, [0, -.08, .02]], ['claw', [-.4, .7, .5], AWAY, [-.05, .05, .05]], ['open', [0, .3, 1], SKYW, [0, .02, .17]]],
  // the tileshifter lays a palm on the floor, lifts it, and turns it
  tile: [['flat', AWAY, DOWNW, [0, -.1, .04]], ['flat', AWAY, SKYW, [0, .04, .06]], ['open', [0, .3, 1], DOWNW, [0, .02, .16]]],
  // the shadowthief makes puppets: a head, a head with its mouth open, and then it lets go
  umbra: [['bless', [-.7, .4, .5], INW, [-.06, 0, .02]], ['horns', [-.6, .5, .6], BACK, [-.02, .05, .05]], ['open', [0, .3, 1], DOWNW, [0, .02, .17]]],
  // the dreamcaller cups a dream, turns it over and lets it go
  dream: [['cup', [-.3, .5, .8], SKYW, [-.04, 0, .02]], ['claw', [.3, .8, .4], BACK, [.04, .07, .02]], ['open', [0, .4, 1], DOWNW, [0, .03, .17]]],
  arcane: [['pinch', UPW, INW, [0, 0, .02]], ['open', UPW, AWAY, [0, .04, .1]], ['open', [0, .7, .7], AWAY, [0, .03, .14]]]
};
// how a sign starts. The same gesture opens differently for different spells
const SIGN_OPEN = [
  [UPW, INW, [0, 0, 0]],
  [ACROSS, DOWNW, [.04, 0, .02]],
  [AWAY, SKYW, [0, -.08, .02]],
  [[.5, .8, .2], BACK, [.06, .03, 0]],
  [[-.5, .8, .2], AWAY, [-.04, .05, 0]],
  [DOWNW, INW, [.02, .1, .02]]
];
// what the hands do for each sort of spell. a, b and z are the finger shapes of the class, so the same gesture looks different from one to the next
const GESTURE = {
  hush: () => [['point', UPW, BACK, [-.2, -.02, -.06]], ['point', UPW, BACK, [-.24, .05, -.1]], ['flat', [0, .3, 1], DOWNW, [0, -.12, .12]]],   // a finger to the lips, then hands down
  hold: (a, b, z) => [[z, UPW, AWAY, [0, .04, .14]]],
  raise: (a, b, z) => [['flat', AWAY, SKYW, [0, -.14, .04]], [z, UPW, AWAY, [0, .12, .06]]],
  fall: (a, b, z) => [[z, UPW, AWAY, [0, .16, .02]], ['fist', AWAY, DOWNW, [0, -.12, .1]]],
  press: (a, b, z) => [[b, AWAY, DOWNW, [0, .08, .06]], ['open', AWAY, DOWNW, [0, -.1, .12]]],
  burst: (a, b, z) => [['fist', AWAY, SKYW, [0, -.1, .06]], ['open', UPW, BACK, [0, .1, .08]]],
  crack: (a, b, z) => [['fist', DOWNW, BACK, [0, .1, .02]], ['claw', AWAY, SKYW, [0, -.02, .16]]],
  call: (a, b, z) => [['claw', [-.2, .2, 1], SKYW, [0, -.1, .1]], ['claw', UPW, BACK, [0, .06, -.02]], ['cup', [-.2, .4, .9], SKYW, [0, .02, .08]]],
  drop: (a, b, z) => [['pinch', [0, -.3, 1], DOWNW, [0, .08, .08]], ['open', [0, -.2, 1], DOWNW, [0, -.06, .12]]],
  spread: (a, b, z) => [[b, [-.7, .5, .4], INW, [-.12, 0, .02]], ['open', [.6, .5, .6], AWAY, [.12, .04, .1]]],
  shape: (a, b, z) => [['cup', [-.4, .3, .9], INW, [-.1, -.02, .04]], ['cup', [-.3, .6, .7], INW, [-.07, .04, .02]], [z, [0, .6, .8], AWAY, [-.05, .02, .18]]],
  pull: (a, b, z) => [['claw', AWAY, DOWNW, [0, .04, .18]], ['fist', [-.3, .7, .3], BACK, [.02, 0, -.06]]],
  guard: (a, b, z) => [['flat', [-.7, .7, .1], BACK, [-.1, .02, .02]], ['open', UPW, AWAY, [-.02, .06, .14]]],
  mend: (a, b, z) => [['cup', [-.3, .2, .9], SKYW, [-.04, -.08, .06]], ['open', [0, .3, .9], SKYW, [0, .1, .08]]],
  turn: (a, b, z) => [[b, AWAY, DOWNW, [0, .02, .04], -1.2], [b, AWAY, DOWNW, [0, .03, .08], 1.2], [z, UPW, AWAY, [0, .04, .12]]],
  circle: (a, b, z) => [[b, UPW, INW, [.1, 0, .04]], [b, ACROSS, DOWNW, [0, .1, .04]], [b, [-.6, 0, .8], INW, [-.08, 0, .06]], [z, UPW, AWAY, [0, -.02, .1]]],
  go: (a, b, z) => [['bless', [.15, .1, 1], DOWNW, [0, .02, .18]]],
  jump: (a, b, z) => [['flat', AWAY, DOWNW, [0, .08, .04]], ['flat', AWAY, DOWNW, [0, -.16, .08]]],
  vanish: (a, b, z) => [['fist', UPW, INW, [-.06, .02, .02]], ['open', [.4, .8, .3], AWAY, [.08, .08, .06]]]
};
const GESTURE_FOR = {
  beam: 'hold', ray: 'hold', cone: 'hold', breath: 'hold', resonate: 'hold', gust: 'hold',
  wall: 'raise', curtain: 'raise', palm: 'raise', dome: 'raise', quilt: 'raise', waffle: 'raise', cage: 'raise', field: 'raise',
  meteor: 'fall', rain: 'fall', grand: 'fall', cuts: 'fall',
  zone: 'press', pad: 'press', blackhole: 'press', warp: 'press', unmake: 'press', stopworld: 'press', monster: 'press',
  burst: 'burst', rupture: 'burst', toll: 'burst', snip: 'burst',
  fissure: 'crack', wave: 'crack', bassline: 'crack',
  summon: 'call', hydra: 'call', puppets: 'call', colossus: 'call', kraken: 'call', tentacles: 'call', turret: 'call', totem: 'call', amps: 'call', pot: 'call', rig: 'call',
  mine: 'drop', piston: 'drop', tripwire: 'spread', longarms: 'pull', voodoo: 'drop',
  nova: 'spread', repulse: 'spread', ring: 'spread', orchestra: 'spread', avatar: 'spread',
  orb: 'shape',
  exsang: 'pull', yank: 'pull', sew: 'pull', grapple: 'pull', swingline: 'pull', feast: 'pull', transfuse: 'pull', tickle: 'pull',
  shush: 'hush', overdue: 'burst', bookcase: 'raise', everyword: 'raise',
  shield: 'guard', encase: 'guard', hush: 'guard', shed: 'guard', hide: 'guard',
  heal: 'mend', cleanse: 'mend', aura: 'mend', hymn: 'mend', seams: 'mend', repair: 'mend',
  rewind: 'turn', borrow: 'turn', forward: 'turn', paradox: 'turn', haste: 'turn',
  orbit: 'circle',
  dash: 'go', rocket: 'go', leap: 'jump', lift: 'jump', light: 'jump',
  blink: 'vanish', mist: 'vanish', birdform: 'vanish', camo: 'guard', vault: 'jump', arrowrain: 'fall', keg: 'press', carpet: 'fall', sandbags: 'raise', smoke: 'drop', detonate: 'press', bigone: 'fall', cheese: 'fall', flock: 'call', moonshot: 'pull',
  slit: 'hold', lance: 'hold', manydoors: 'circle', longarm: 'crack', swapplaces: 'turn', swallow: 'guard', elsewhere: 'vanish', riftdoors: 'spread', wrongtrain: 'shape', nowhere: 'press',
  canvas: 'raise', touchup: 'press', masterpiece: 'fall', stroke: 'spread',
  bigdice: 'drop', pickup52: 'spread', roulette: 'turn', cardhouse: 'raise', fold: 'vanish', jackpot: 'pull', royalflush: 'fall',
  greatblade: 'crack', spears: 'raise', paperwall: 'raise', turnflat: 'vanish', rideplane: 'jump', paperdragon: 'call', cranestorm: 'fall',
  flycast: 'pull', sethook: 'pull', crabpot: 'drop', netfence: 'raise', reelin: 'pull', leviathan: 'call', deeplure: 'press',
  nest: 'press', hive: 'call', swfrenzy: 'burst', locusts: 'raise', moths: 'mend', scatter: 'vanish', tradeplaces: 'turn', greatswarm: 'spread',
  lamplight: 'hold', lend: 'mend', moonbeam: 'hold', writtenstars: 'spread', toally: 'pull', dimlights: 'guard', vigil: 'raise', relight: 'call', dropanvil: 'fall', ringanvil: 'crack', forgegate: 'raise', goodasnew: 'spread',
  tangram: 'spread', dominoes: 'call', blockdrop: 'fall', quarterturn: 'turn', jigwall: 'raise', knightmove: 'jump', stepstones: 'press', grandcube: 'fall', labyrinth: 'raise',
  tremor: 'crack', raisetile: 'raise', stairway: 'raise', battlements: 'raise', slidefloor: 'go', fliptile: 'turn', checkerboard: 'spread', capstone: 'fall', mendsquare: 'mend', greatdial: 'circle', kickup: 'raise', checkmate: 'raise',
  longshadow: 'crack', pickpocket: 'pull', shadewolf: 'shape', shadecroc: 'press', standin: 'shape', sink: 'vanish', castoff: 'go', tradeshadows: 'turn', falsedoor: 'raise', mutiny: 'call', wallbeast: 'shape',
  lullaby: 'hush', lowsweep: 'spread', heavyhand: 'fall', dreadbite: 'crack', tailspike: 'hold', nightwatch: 'drop', devour: 'guard', baddream: 'guard', tailtoss: 'jump', dreamscape: 'pull'
};
const SIGN_GATHER = [
  [['open', [-.5, .2, .8], SKYW, [.04, -.1, 0]], ['fist', UPW, BACK, [-.02, .08, -.04]]],
  [['claw', [.7, .6, .2], AWAY, [.12, .1, 0]], ['fist', [-.6, .6, .3], INW, [-.1, 0, .02]]]
];
const STEADY = new Set(['hold']);   // the last shape stays for as long as the spell does
const isRapid = sp => sp.cat === 'pri' && sp.cd < .3;
const noSign = sp => sp.cat === 'innate' && sp.kind === 'punch' || ['swing', 'parry'].includes(sp.kind);

// one sign for every spell, worked out once. If two spells of a class would come out alike, the later one takes the next opening that is still free
const SPELL_SIGN = new Map();
function makeSigns() {
  const used = {};
  for (const id of SPELL_IDS) {
    const sp = SPELLS[id];
    if (noSign(sp)) continue;
    const C = SIGN[sp.el] || SIGN.arcane, [a, b, z] = C.map(k => k[0]), name = GESTURE_FOR[sp.kind], seen = used[sp.el] = used[sp.el] || new Set();
    let L = null;
    for (let v = 0; v < SIGN_OPEN.length * 2; v++) {
      const [f, n, p] = SIGN_OPEN[v % SIGN_OPEN.length], first = [v < SIGN_OPEN.length ? a : b, f, n, p], body = name ? GESTURE[name](a, b, z) : C.slice(1);
      if (isRapid(sp)) L = [[v < SIGN_OPEN.length ? z : b, ...SIGN_OPEN[(v + 4) % SIGN_OPEN.length]]];
      else if (sp.cat === 'pri') L = [first, C[2]];
      else if (sp.cat === 'ult') L = [...SIGN_GATHER[v % 2], first, ...body, C[2]];
      else L = [first, ...body];
      const key = JSON.stringify(L);
      if (!seen.has(key)) { seen.add(key); break; }
    }
    // main spells take turns between the hands. Aimed attacks and movement use one hand, everything else both
    const both = name !== 'hush' && (sp.cat === 'ult' || sp.cat === 'def' || ['raise', 'press', 'spread', 'shape', 'mend', 'call', 'circle', 'burst'].includes(name));
    SPELL_SIGN.set(sp.i, { L, both: both && sp.cat !== 'pri', steady: STEADY.has(name) || isRapid(sp) });
  }
}
makeSigns();

// where the sign is made (x out to the side, y up, z away from me) and where that arm comes from. Further away and lower covers less of the view
const SIGN_AT = { x: .37, y: -.25, z: .88, sx: .46, sy: -.88, sz: .72 };
const SIGN_TIME = { pri: .34, off: .8, def: .8, util: .55, ult: 1.6 };

// called for every spell I cast. A quick main spell never cuts a bigger sign short
function castSign(sp) {
  if (!FPV.on || !FPV.hands) return;
  const G = SPELL_SIGN.get(sp.i), S = FPV.sign, busy = S && T < S.t + S.d;
  if (!G) return;
  if (busy && S.id === sp.i && G.steady) { S.d = T - S.t + Math.max(.45, Math.min(2.5, sp.dur || 0)); return; }
  if (busy && sp.cat === 'pri' && S.cat !== 'pri') return;
  const play = SIGN_TIME[sp.cat] || .6;
  FPV.sign = { id: sp.i, cat: sp.cat, t: T, play, d: G.steady ? Math.max(isRapid(sp) ? .45 : play, Math.min(2.5, sp.dur || 0)) : play, el: sp.el, L: G.L, big: sp.cat === 'pri' ? .7 : 1, swap: 0, ult: sp.cat === 'ult', both: G.both, lead: FPV.lead ? 1 : 0 };
  if (!isRapid(sp)) FPV.lead = FPV.lead ? 0 : 1;
}
// where spells leave from when there is no staff: the hand that makes the sign
function signPlace(out) {
  const i = FPV.sign ? FPV.sign.lead : FPV.lead ? 1 : 0;
  return FPV.m.root.localToWorld(out.set(SIGN_AT.x * clamp(camera.aspect / 1.6, .5, 1.15) * (i ? 1 : -1), SIGN_AT.y + .1, SIGN_AT.z));
}

// jointed hands in place of the simple ones, with the same skin or glove. Built along with my arms, and only for hand wards
function sealMesh(col) {
  const mat = new THREE.MeshBasicMaterial({ map: runeMap(), color: col || '#fff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const o = new THREE.Mesh(lkGeo('sealG', () => new THREE.PlaneGeometry(2, 2)), mat);
  o.renderOrder = 13;
  return o;
}
function signHands(m) {
  if (!m.A.wards) return;
  const out = [];
  for (const o of m.A.wards) o.visible = false;
  for (const i of [0, 1]) {
    const H = m.arms[i].H, old = H.children.find(o => o.isMesh && !m.A.wards.includes(o));
    if (!old) continue;
    for (const o of H.children) if (o.isMesh) o.visible = false;
    const h = makeHand(i ? -1 : 1, 0, old.material), seal = sealMesh();
    h.g.scale.setScalar(.19);
    H.add(h.g);
    seal.renderOrder = 22;
    seal.visible = false;
    m.root.add(seal);
    out.push({ i, h, seal, q: new THREE.Quaternion() });
  }
  FPV.hands = out;
  FPV.sign = null;
}
// what everybody else sees: a small ring of runes turning round each hand, brighter while it casts
function makeWards(arms, col, mats) {
  return arms.map(arm => {
    const o = sealMesh(new THREE.Color(col).multiplyScalar(1.5));
    mats.push(o.material);
    o.position.set(0, -.13, .05);   // just clear of the sleeve
    o.rotation.x = .3;   // upright while the arm hangs, so it can be seen from the front and behind
    o.scale.setScalar(.2);
    arm.H.add(o);
    return o;
  });
}
// hand wards only stand in for a staff. A class with something else in its hands keeps that, and makes no signs
function dropWards(m) {
  if (!m.A.wards) return;
  for (const o of m.A.wards) o.visible = false;
  m.A.wards = null;
  m.A.bare = false;
}
function stepWards(wards, k) {
  wards.forEach((o, i) => {
    o.rotation.z = T * (i ? -1.6 : 1.6);
    o.scale.setScalar(.2 + k * .12);
    o.material.opacity = .75 + k * .25;
  });
}
function dropSignHands() {
  if (!FPV.hands) return;
  for (const { h, seal } of FPV.hands) {
    if (h.g.parent) h.g.parent.remove(h.g);
    if (seal.parent) seal.parent.remove(seal);
    seal.material.dispose();
  }
  FPV.hands = FPV.sign = null;
}

const _sf = v3(), _sn = v3(), _so = v3(), _sa = v3(), _sq = new THREE.Quaternion(), _sr = new THREE.Quaternion(), REST_F = v3(0, -1, .25), REST_N = v3(0, 0, 1);
// lays the sign over the arms once they have been put where they would otherwise be
function stepSign(m, wide, dt) {
  if (!FPV.hands) return;
  const S = FPV.sign, t = S ? T - S.t : 0, on = S && t < S.d;
  if (S && !on) FPV.sign = null;
  const v = on ? smooth(t, 0, .1) * (1 - smooth(t, S.d - .22, S.d)) : 0;
  let pose = 'cup', wig = 0, k = 1 - Math.exp(-14 * dt), a = null, b = null, mix = 0;
  if (on) {
    const n = S.L.length, x = Math.min(n - .001, t / (S.play - .16) * n), i = Math.floor(x);
    a = S.L[Math.max(0, i - 1)]; b = S.L[i]; mix = smooth(x - i, 0, .45);
    pose = b[0]; k = 1 - Math.exp(-30 * dt);
    wig = S.el === 'tickle' ? 1 : S.ult ? .12 : 0;
    if (i !== S.swap) { S.swap = i; S.beat = T; }
  }
  for (const { i, h, q, seal } of FPV.hands) {
    const arm = m.arms[i], s = i ? 1 : -1, mine = on && (S.both || S.lead === i);
    if (mine) {
      const mixed = (out, p, r) => out.set(lerp(p[0], r[0], mix) * s, lerp(p[1], r[1], mix), lerp(p[2], r[2], mix));
      mixed(_so, a[3], b[3]).multiplyScalar(S.big);
      const w = v * S.big, sx = lerp(.38, SIGN_AT.sx, w) * wide * s, sy = lerp(-.66, SIGN_AT.sy, w), sz = lerp(.1, SIGN_AT.sz, w);
      const hx = lerp(.4 * wide * s, SIGN_AT.x * wide * s + _so.x, w), hy = lerp(-.52, SIGN_AT.y + _so.y * .8, w), hz = lerp(.6, SIGN_AT.z + _so.z * .5, w);
      fpReach(arm, s, sx, sy, sz, hx, hy, hz);
      mixed(_sf, a[1], b[1]); mixed(_sn, a[2], b[2]);
      handTurn(_sq, _sf, _sn);
      const turn = lerp(a[4] || 0, b[4] || 0, mix) * s;
      if (turn) _sq.multiply(_sr.setFromAxisAngle(_sa.set(0, 0, 1), turn));
    }
    // the arm's own turning, so that the hand can be aimed on its own
    _sr.copy(arm.A.quaternion).multiply(arm.E.quaternion);
    if (!mine) _sq.copy(_sr).multiply(handTurn(new THREE.Quaternion(), REST_F, REST_N));
    q.slerp(_sq, 1 - Math.exp(-(mine ? 26 : 12) * dt));
    arm.H.position.y = -.385 - (mine ? .05 * v : 0);   // a little further out of the sleeve
    arm.H.quaternion.copy(_sr).invert().multiply(q);
    h.pose(mine ? pose : 'cup', mine ? wig : 0, k);
    stepSeal(seal, arm, q, mine ? S : null, v);
  }
}
// a small seal of light turns at the palm, and flares each time the hand changes shape
function stepSeal(seal, arm, q, S, v) {
  seal.visible = !!S && v > .02;
  if (!seal.visible) return;
  const beat = Math.max(0, 1 - (T - (S.beat || S.t)) * 5);
  _so.set(0, arm.H.position.y, 0).applyQuaternion(arm.E.quaternion).add(arm.E.position).applyQuaternion(arm.A.quaternion).add(arm.A.position);
  seal.position.copy(_so).add(_sa.set(0, -.07, .07).applyQuaternion(q));
  seal.quaternion.copy(q).multiply(_sr.setFromAxisAngle(_sa.set(1, 0, 0), Math.PI / 2));
  seal.rotateZ(T * (S.ult ? 5 : 3));
  seal.scale.setScalar((S.ult ? .15 : .1) * S.big * (.7 + .3 * v + .35 * beat));
  seal.material.color.set(EL[S.el].c).multiplyScalar(1.3 + beat * 2);
  seal.material.opacity = v * (S.big < 1 ? .55 : .85);
}
