// ============================================================ DATA
const TEAMS = [{ name: 'Sol', col: '#ffc857' }, { name: 'Umbra', col: '#b98bff' },
  // Free For All: each wizard is a side of one, with a colour of their own
  ...['#ff6b5a', '#5ab8ff', '#7fe06a', '#ffd84a', '#ff7fd0', '#4fe0d0', '#ff9d3c', '#d9d3ff'].map(col => ({ name: 'Rival', col }))];
const EL = {
  fire: { c: '#ff7a2e', c2: '#ffd27a', dk: '#8a1f0c' },
  ice: { c: '#6fd4ff', c2: '#e8fbff', dk: '#1f5f96' },
  necro: { c: '#5dff8a', c2: '#d9ffd0', dk: '#1b5a3a' },
  earth: { c: '#e0a35a', c2: '#ffe2b0', dk: '#6b4322' },
  storm: { c: '#8fa8ff', c2: '#ffffff', dk: '#3a3f9c' },
  nature: { c: '#a4e84a', c2: '#fbffc0', dk: '#3f7022' },
  gravity: { c: '#a65cff', c2: '#ead6ff', dk: '#2f1264' },
  water: { c: '#25c4c0', c2: '#dcfffa', dk: '#0b4a5c' },
  void: { c: '#ff2a48', c2: '#ffb3a8', dk: '#22040c' },
  holy: { c: '#ffe08a', c2: '#fffdf2', dk: '#8f6a1e' },
  craft: { c: '#e08a3c', c2: '#9ff2ff', dk: '#4a2f1c' },
  blood: { c: '#ff1f45', c2: '#ffb4bd', dk: '#4a0612' },
  time: { c: '#35cfae', c2: '#ffd9a0', dk: '#1e4a48' },
  blade: { c: '#7fb0ff', c2: '#ffffff', dk: '#39465e' },
  tickle: { c: '#ff4fd0', c2: '#fff2a0', dk: '#7a1460' },
  arcane: { c: '#ff8fd0', c2: '#fff0fa', dk: '#8a2f68' }
};
for (const k in EL) { EL[k].l = colLin(EL[k].c); EL[k].l2 = colLin(EL[k].c2); EL[k].ld = colLin(EL[k].dk); }

const SCHOOLS = {
  fire: { name: 'Pyromancer', blurb: 'Splash damage and lingering burns. Fire hits anyone already burning 10% harder. Punishes groups and anyone hiding behind a corner.', start: ['fireball', 'flamewave', 'cindercloak'] },
  ice: { name: 'Cryomancer', blurb: 'Slows, freezes and walls. Decides where the fight happens and who gets to leave it.', start: ['iceshard', 'frostnova', 'icewall'] },
  necro: { name: 'Necromancer', blurb: 'Seeking souls, stolen life and skeletons that do the walking for you.', start: ['soulbolt', 'raisedead', 'boneshield'] },
  earth: { name: 'Geomancer', blurb: 'Heavy arcing boulders, stone walls and the hardest knockback in the arena.', start: ['boulder', 'quake', 'stonewall'] },
  storm: { name: 'Stormcaller', blurb: 'The fastest bolts and best mobility. Fragile, but very hard to pin down.', start: ['spark', 'chainlightning', 'staticfield'] },
  nature: { name: 'Druid', blurb: 'Roots, spores and healing blooms. Keeps a team alive and a doorway closed.', start: ['thornvolley', 'entangle', 'healingbloom'] },
  gravity: { name: 'Gravimancer', blurb: 'Holds people in mid-air, drags them together and turns their own spells around. Sets up kills for the whole team.', start: ['graviton', 'stasis', 'repulse'] },
  water: { name: 'Tidecaller', blurb: 'Rolling waves that carry enemies off ledges, and tentacles that guard whatever ground you choose.', start: ['tidebolt', 'tidalwave', 'krakenguard'] },
  void: { name: 'Voidbound', blurb: 'Borrows the power of the Watcher Below. Blinds enemies, corrupts the stone and tears the arena into a new shape.', start: ['blackbolt', 'blindingdark', 'veil'] },
  holy: { name: 'Lightbringer', blurb: 'Shields and heals the whole team, calls judgement from the sky, and raises a tower of light that burns anyone who comes near it.', start: ['sunspear', 'judgement', 'aegis'] },
  blade: { name: 'Spellblade', blurb: 'A sword in a room full of staffs. Cuts up close, throws slashes at range, parries spells back at whoever cast them, and holds three dashes instead of one. Tougher and faster than the rest.', start: ['bladecombo', 'moonslash', 'parry'], hp: 15, spd: 1.06, dashes: 3 },
  time: { name: 'Chronomancer', blurb: 'Stops spells in mid-air, steps back three seconds when it goes wrong, and calls a second self to fight alongside.', start: ['secondhand', 'childhood', 'frozenhour'] },
  craft: { name: 'Artificer', blurb: 'Holds ground with turrets that only shoot inside their ring, so where you put them is everything. Traps, a grapple, and a war rig to climb into.', start: ['rivetgun', 'turret', 'barricade'] },
  blood: { name: 'Bloodmage', blurb: 'Every spell costs health, most of them take it back from whoever they hit, and all of them hit harder the closer you are to death.', start: ['bloodwisps', 'bloodboil', 'bloodward'], hp: 20, blood: .3 },
  tickle: { name: 'Tickler', blurb: 'Two big magic hands that swat, grab and tickle. Anyone laughing jiggles on the spot and cannot walk, jump or dash. Fights up close, so it is tougher and quicker than most.', start: ['swat', 'tickleattack', 'grab'], hp: 25, spd: 1.08 }
};

// zero: a falling shot is always thrown at the same tilt, set so that it crosses the crosshair at this range. A bomb with a fuse, or anything with lob: 1, still drops exactly onto whatever is nearer than that. Without zero, the tilt suits whatever is under the crosshair
// fly: where each shot of a volley goes, as [right, up] from the crosshair. Without it, spread scatters them
// cat: pri | off | def | util | ult      kind: how the spell behaves in the simulation
const SPELLS = {
  // ---- fire
  fireball: { name: 'Fireball', el: 'fire', cat: 'pri', kind: 'bolt', cd: .6, mana: 6, dmg: 19, speed: 47, r: .34, g: 3, splash: 2.8, st: ['burn', 3, 6], price: 200, d: 'A bursting ball of flame that sets its target alight.' },
  flamewave: { name: 'Flame Wave', el: 'fire', cat: 'off', kind: 'cone', cd: 7, mana: 24, dmg: 44, range: 11, ang: .62, kb: 9, st: ['burn', 3, 8], price: 300, d: 'A roaring fan of fire that throws enemies back.' },
  scorched: { name: 'Scorched Earth', el: 'fire', cat: 'off', kind: 'zone', cd: 11, mana: 28, dmg: 20, r: 4.2, dur: 6, delay: .4, st: ['burn', 1.5, 5], price: 350, d: 'The ground you point at burns for six seconds.' },
  cindercloak: { name: 'Cinder Cloak', el: 'fire', cat: 'def', kind: 'shield', cd: 12, mana: 20, amt: 55, dur: 5, burst: 30, br: 4.6, price: 300, d: 'A shell of embers absorbs damage, then bursts outward when it ends.' },
  phoenix: { name: 'Phoenix Dash', el: 'fire', cat: 'util', kind: 'dash', cd: 8, mana: 18, dmg: 32, spd: 30, time: .34, price: 300, d: 'Streak forward in flames, burning everyone you pass through.' },
  meteor: { name: 'Meteor', el: 'fire', cat: 'ult', kind: 'meteor', cd: 38, mana: 45, dmg: 115, r: 6.8, delay: 1.25, kb: 16, st: ['burn', 4, 8], price: 900, d: 'Call down a burning star. Nobody argues with it.' },
  // ---- ice
  iceshard: { name: 'Ice Shard', el: 'ice', cat: 'pri', kind: 'bolt', cd: .5, mana: 5, dmg: 22, speed: 58, r: .28, st: ['slow', 1.3, .7], price: 200, d: 'A fast splinter of ice that slows whoever it hits.' },
  frostnova: { name: 'Frost Nova', el: 'ice', cat: 'off', kind: 'nova', cd: 10, mana: 28, dmg: 32, r: 6.6, st: ['freeze', 1.4], price: 300, d: 'Everything around you freezes solid.' },
  lance: { name: 'Glacial Lance', el: 'ice', cat: 'off', kind: 'bolt', cd: 8, mana: 26, dmg: 57.6, speed: 80, r: .5, pierce: 1, big: 1, st: ['slow', 2.5, .5], price: 350, d: 'A long spear of ice that passes clean through wizards.' },
  icewall: { name: 'Ice Wall', el: 'ice', cat: 'def', kind: 'wall', cd: 12, mana: 22, w: 7.5, h: 3.4, dur: 7, price: 300, d: 'Raise a wall of ice that blocks movement and spells.' },
  glide: { name: 'Frost Glide', el: 'ice', cat: 'util', kind: 'dash', cd: 8, mana: 16, dmg: 18, spd: 27, time: .4, st: ['slow', 2, .5], price: 300, d: 'Slide forward on a ribbon of ice, slowing anyone in your path.' },
  blizzard: { name: 'Blizzard', el: 'ice', cat: 'ult', kind: 'zone', cd: 40, mana: 45, dmg: 27, r: 8, dur: 6, delay: .6, st: ['slow', .8, .5], price: 900, d: 'A killing storm that hides, slows and shreds.' },
  // ---- necromancy
  soulbolt: { name: 'Soul Bolt', el: 'necro', cat: 'pri', kind: 'bolt', cd: .58, mana: 6, dmg: 21.2, speed: 36, r: .34, lock: 40, pick: .99, turn: 2.5, snap: 10, lean: .5, weave: 2, leech: .3, price: 200, d: 'A hungry spirit that bends a little toward the enemy you aimed at, and feeds you.' },
  raisedead: { name: 'Raise Dead', el: 'necro', cat: 'off', kind: 'summon', cd: 16, mana: 34, dmg: 13, unit: 'skel', n: 2, dur: 20, price: 300, d: 'Two skeleton archers claw out of the ground and shoot at anyone they can see. Hit somebody with a main spell and they turn on that one first. Every third shot is a spread of three arrows.' },
  drain: { name: 'Life Drain', el: 'necro', cat: 'off', kind: 'beam', cd: 9, mana: 26, dmg: 38.2, range: 24, leech: 1, chain: 0, price: 350, d: 'Rip life from one enemy and keep all of it.' },
  boneshield: { name: 'Bone Shield', el: 'necro', cat: 'def', kind: 'shield', cd: 13, mana: 20, amt: 65, dur: 6, price: 300, d: 'Circling bones take the hits for you.' },
  shadowstep: { name: 'Shadowstep', el: 'necro', cat: 'util', kind: 'blink', cd: 9, mana: 18, dist: 11, price: 300, d: 'Fall into your own shadow and step out of another.' },
  choir: { name: "Reaper's Choir", el: 'necro', cat: 'ult', kind: 'bolt', cd: 38, mana: 45, dmg: 15, speed: 24, r: .5, home: 8, leech: .3, count: 9, fan: 1, price: 900, near: 1, d: 'Nine screaming skulls that choose their own victims.' },
  // ---- earth
  boulder: { name: 'Boulder', el: 'earth', cat: 'pri', kind: 'bolt', cd: .82, mana: 7, dmg: 32, speed: 48, r: .42, g: 7, zero: 24, splash: 2.3, kb: 7, price: 200, d: 'A heavy stone that flies the same path every time. Aim up to lob it over cover.' },
  quake: { name: 'Fissure', el: 'earth', cat: 'off', kind: 'fissure', cd: 9, mana: 26, dmg: 48, len: 18, w: 1.7, launch: 9, price: 300, d: 'Spikes tear along the ground and throw enemies upward.' },
  landslide: { name: 'Landslide', el: 'earth', cat: 'off', kind: 'bolt', cd: 10, mana: 30, dmg: 21.1, speed: 40, r: .5, g: 7, zero: 24, splash: 2.4, kb: 9, count: 4, spread: 0, fly: [[-.09, 0], [-.03, 0], [.03, 0], [.09, 0]], price: 350, d: 'Four boulders side by side. All four hit up close, the middle two hit further out.' },
  stonewall: { name: 'Stone Wall', el: 'earth', cat: 'def', kind: 'wall', cd: 13, mana: 22, w: 7.5, h: 3.2, dur: 10, price: 300, d: 'A rampart of living rock, exactly where you need it.' },
  stoneskin: { name: 'Stoneskin', el: 'earth', cat: 'def', kind: 'shield', cd: 15, mana: 24, amt: 95, dur: 6, price: 300, d: 'The thickest shield there is.' },
  leap: { name: 'Titan Leap', el: 'earth', cat: 'util', kind: 'leap', cd: 10, mana: 20, dmg: 38, r: 4.5, kb: 9, price: 300, d: 'Launch skyward and slam where you land.' },
  worldbreaker: { name: 'Worldbreaker', el: 'earth', cat: 'ult', kind: 'meteor', cd: 38, mana: 45, dmg: 98, r: 8.2, delay: .95, kb: 6, launch: 11, st: ['stun', 1.2], price: 900, d: 'The arena floor erupts and stuns everyone on it.' },
  // ---- storm
  spark: { name: 'Spark', el: 'storm', cat: 'pri', kind: 'bolt', cd: .34, mana: 4, dmg: 16.2, speed: 90, r: .26, price: 200, d: 'A rapid crackle of lightning darts.' },
  chainlightning: { name: 'Chain Lightning', el: 'storm', cat: 'off', kind: 'beam', cd: 8, mana: 26, dmg: 36.1, range: 28, chain: 3, price: 300, d: 'Lightning that leaps between nearby enemies.' },
  gale: { name: 'Gale Force', el: 'storm', cat: 'off', kind: 'cone', cd: 9, mana: 20, dmg: 20, range: 12, ang: .7, kb: 21, price: 350, d: 'A wall of wind. Best used near an edge.' },
  staticfield: { name: 'Static Field', el: 'storm', cat: 'def', kind: 'shield', cd: 12, mana: 20, amt: 50, dur: 5, reflect: .5, price: 300, d: 'Absorbs damage and shocks whoever dealt it for half as much.' },
  thunderstep: { name: 'Thunderstep', el: 'storm', cat: 'util', kind: 'blink', cd: 9, mana: 20, dist: 13, dmg: 30, r: 4.2, price: 300, d: 'Arrive as a thunderclap.' },
  tempest: { name: 'Tempest', el: 'storm', cat: 'ult', kind: 'zone', cd: 38, mana: 45, dmg: 22.4, r: 9, dur: 6, delay: .6, strikes: .3, price: 900, d: 'A thunderhead that strikes at anyone beneath it.' },
  // ---- nature
  thornvolley: { name: 'Thorn Volley', el: 'nature', cat: 'pri', kind: 'bolt', cd: .56, mana: 6, dmg: 9, speed: 62, r: .26, count: 3, spread: .03, price: 200, d: 'Three thorns in a tight spread.' },
  entangle: { name: 'Entangle', el: 'nature', cat: 'off', kind: 'bolt', cd: 10, mana: 24, dmg: 28, speed: 34, r: .4, g: 4, splash: 3, st: ['root', 1.9], price: 300, d: 'A seed that bursts into roots and holds enemies in place.' },
  spores: { name: 'Spore Cloud', el: 'nature', cat: 'off', kind: 'zone', cd: 11, mana: 26, dmg: 19, r: 4.8, dur: 6.5, delay: .4, st: ['poison', 2.5, 7], price: 350, d: 'Choking spores that keep hurting after you leave them.' },
  healingbloom: { name: 'Healing Bloom', el: 'nature', cat: 'def', kind: 'zone', cd: 15, mana: 30, heal: 20, r: 5, dur: 6, delay: .2, price: 300, d: 'A garden that mends you and your allies.' },
  barkskin: { name: 'Barkskin', el: 'nature', cat: 'def', kind: 'lend', need: 'front', cd: 13, mana: 22, amt: 55, dur: 6, regen: 8, range: 26, price: 300, d: 'Living armour for the teammate you look at. It soaks up damage and heals them while it holds. With nobody in view, you wear it.' },
  stag: { name: 'Stag Rush', el: 'nature', cat: 'util', kind: 'dash', cd: 8, mana: 16, dmg: 28, spd: 29, time: .38, kb: 10, price: 300, d: 'Charge forward and scatter whoever is in the way.' },
  treant: { name: 'Wake the Grove', el: 'nature', cat: 'ult', kind: 'summon', cd: 42, mana: 45, dmg: 46, unit: 'treant', hold: 1, n: 1, dur: 24, price: 900, d: 'An elder treant takes root where you aim. It drives its fists into the floor and sends vines racing underground, past any cover, to burst up and hold whoever they reach. Jump or step aside.' },
  // ---- gravity
  graviton: { name: 'Graviton', el: 'gravity', cat: 'pri', kind: 'bolt', cd: .6, mana: 6, dmg: 24, speed: 50, r: .34, splash: 2.8, kb: -6, price: 200, d: 'A dense orb that yanks enemies toward where it lands.' },
  stasis: { name: 'Stasis', el: 'gravity', cat: 'off', kind: 'bolt', cd: 10, mana: 26, dmg: 30, speed: 36, life: 1.1, r: .7, splash: 1.1, look: 'lifter', st: ['float', 2, 1], price: 300, d: 'A locked orb that lifts whoever it hits, or lands right beside, off the ground. They can still fight, but they cannot move until it lets go. A teleport breaks free.' },
  crush: { name: 'Crushing Weight', el: 'gravity', cat: 'off', kind: 'zone', cd: 11, mana: 26, dmg: 22, r: 4.8, dur: 6, delay: .4, st: ['heavy', .8, .5], price: 350, d: 'Gravity triples here. Enemies are slowed and cannot jump.' },
  repulse: { name: 'Repulse', el: 'gravity', cat: 'def', kind: 'repulse', cd: 11, mana: 22, dmg: 14, r: 7, kb: 17, price: 300, d: 'Hurls enemies away and sends their projectiles back at them.' },
  orbit: { name: 'Orbit Shell', el: 'gravity', cat: 'def', kind: 'shield', cd: 13, mana: 22, amt: 72, dur: 6, price: 300, d: 'A shell of circling mass that soaks up damage.' },
  weightless: { name: 'Weightless', el: 'gravity', cat: 'util', kind: 'light', cd: 12, mana: 16, dur: 5, val: 1.2, price: 300, d: 'You barely fall. Huge jumps, a third jump and extra speed.' },
  singularity: { name: 'Singularity', el: 'gravity', cat: 'ult', kind: 'blackhole', cd: 40, mana: 45, dmg: 60, tick: 11, r: 10, dur: 3.2, pull: 6.4, price: 900, d: 'A black hole drags enemies in, then collapses on them.' },
  // ---- water
  tidebolt: { name: 'Tide Bolt', el: 'water', cat: 'pri', kind: 'bolt', cd: .52, mana: 5, dmg: 20.5, speed: 54, r: .32, g: 2, kb: 4.5, price: 200, d: 'A hard slug of water that shoves whoever it hits.' },
  tidalwave: { name: 'Tidal Wave', el: 'water', cat: 'off', kind: 'wave', cd: 10, mana: 28, dmg: 22, w: 9, h: 3, speed: 16, len: 26, stops: 1, price: 300, d: 'A rolling wall of water that sweeps enemies along with it. Any part that hits a wall, cover of any height or a shield breaks there.' },
  whirlpool: { name: 'Whirlpool', el: 'water', cat: 'off', kind: 'zone', cd: 11, mana: 26, dmg: 19, r: 5, dur: 6, delay: .4, pull: 3.8, price: 350, d: 'Spinning water that drags enemies to its middle and holds them there.' },
  krakenguard: { name: 'Kraken Guard', el: 'water', cat: 'def', kind: 'tentacles', cd: 15, mana: 28, dmg: 18, r: 6.4, dur: 8, n: 5, kb: 9, price: 300, d: 'Five tentacles rise where you point, up to 18 metres away. They lash enemies who come near and swat spells out of the air.' },
  tidalshell: { name: 'Tidal Shell', el: 'water', cat: 'def', kind: 'shield', cd: 13, mana: 22, amt: 58, dur: 6, regen: 7, price: 300, d: 'A skin of living water that absorbs damage and heals you.' },
  riptide: { name: 'Riptide', el: 'water', cat: 'util', kind: 'dash', cd: 8, mana: 16, dmg: 24, spd: 30, time: .38, kb: 9, price: 300, d: 'Ride a surge of water straight through the enemy.' },
  tsunami: { name: 'Tsunami', el: 'water', cat: 'ult', kind: 'wave', cd: 40, mana: 45, dmg: 95, w: 24, h: 7, speed: 19, len: 52, price: 900, d: 'A wave as tall as the galleries crosses the arena and takes everyone with it.' },
  // ---- black magic
  blackbolt: { name: 'Black Bolt', el: 'void', cat: 'pri', kind: 'bolt', cd: .56, mana: 6, dmg: 22, speed: 52, r: .32, lock: 40, pick: .99, turn: 2.5, snap: 10, lean: .5, weave: 2, third: ['blind', .5, 1], price: 200, d: 'A splinter of the dark that bends a little toward the enemy you aimed at. Every third hit in a row on the same enemy blinds them for half a second.' },
  blindingdark: { name: 'Blinding Dark', el: 'void', cat: 'off', kind: 'cone', cd: 10, mana: 24, dmg: 26, range: 12, ang: .6, kb: 2, st: ['blind', 2.6, 1], price: 300, d: 'Breathe out the dark. Enemies caught in it are blinded.' },
  maw: { name: 'Hungering Maw', el: 'void', cat: 'off', kind: 'burst', cd: 11, mana: 28, dmg: 46, r: 3.5, delay: .75, st: ['root', 1.5, 1], price: 350, d: 'A mouth opens in the floor and holds on to what it bites.' },
  veil: { name: 'Veil of the Watcher', el: 'void', cat: 'def', kind: 'shield', cd: 13, mana: 20, amt: 55, dur: 5.5, blind: 1.3, price: 300, d: 'Absorbs damage. Anyone who strikes it is briefly blinded.' },
  bastion: { name: 'Twisted Bastion', el: 'void', cat: 'def', kind: 'warp', cd: 16, mana: 28, dmg: 9, r: 6, dur: 14, dps: 1, price: 300, d: 'Corrupted pillars tear out of the floor as cover you can climb. The ground around them burns enemies.' },
  gate: { name: 'The Space Between', el: 'void', cat: 'util', kind: 'blink', cd: 10, mana: 20, dist: 11.5, dmg: 14, r: 4, st: ['heavy', 1.5, .6], price: 300, d: 'Step through somewhere worse. Enemies beside you when you return are weighed down and cannot jump.' },
  unmaking: { name: 'The Watcher Wakes', el: 'void', cat: 'ult', kind: 'unmake', cd: 45, mana: 50, dmg: 11, r: 16, dur: 13, dps: 1, price: 900, d: 'An eye opens over the arena. The floor rots, pits open and black spires rise. The pits swallow either team.' },
  // ---- holy
  sunspear: { name: 'Sunspear', el: 'holy', cat: 'pri', kind: 'bolt', cd: .55, mana: 6, dmg: 21, speed: 66, r: .3, leech: .15, passOn: 16, price: 200, d: 'A javelin of light. Part of the damage heals whoever is hurt most on your side within 16 metres, and that can be you.' },
  judgement: { name: 'Judgement', el: 'holy', cat: 'off', kind: 'burst', cd: 9, mana: 26, dmg: 50, r: 3.2, delay: .65, launch: 5, price: 300, d: 'A pillar of light crashes down where you point.' },
  consecrate: { name: 'Consecrate', el: 'holy', cat: 'off', kind: 'zone', cd: 12, mana: 28, dmg: 17, heal: 12, r: 5, dur: 6, delay: .3, price: 350, d: 'Hallowed ground that burns enemies and mends your team at once.' },
  aegis: { name: 'Aegis of Dawn', el: 'holy', cat: 'def', kind: 'shield', cd: 14, mana: 26, amt: 48, dur: 5.5, ally: 10, price: 300, d: 'Shields you and every ally nearby.' },
  cleanse: { name: 'Cleansing Light', el: 'holy', cat: 'def', kind: 'cleanse', cd: 15, mana: 28, heal: 42, r: 9, price: 300, d: 'Heals allies around you and strips away burns, blindness, roots and every other affliction.' },
  ascend: { name: 'Ascend', el: 'holy', cat: 'util', kind: 'leap', cd: 10, mana: 20, dmg: 30, r: 4.2, kb: 8, price: 300, d: 'Rise on wings of light and come down like a hammer.' },
  dawntower: { name: 'Tower of Dawn', el: 'holy', cat: 'ult', kind: 'summon', cd: 45, mana: 50, dmg: 12, unit: 'tower', n: 1, dur: 24, price: 900, d: 'Raise a holy tower. It locks a burning beam onto every enemy in its circle at once. Hide behind something, get out of the ring or break it.' },
  // ---- anyone can learn these
  blink: { name: 'Blink', el: 'arcane', cat: 'util', kind: 'blink', cd: 8, mana: 16, dist: 9.5, price: 250, any: 1, d: 'A short, instant teleport.' },
  haste: { name: 'Quicken', el: 'arcane', cat: 'util', kind: 'haste', cd: 13, mana: 16, dur: 4.5, val: 1.45, price: 250, any: 1, d: 'Run much faster for a few seconds.' },
  ward: { name: 'Arcane Ward', el: 'arcane', cat: 'def', kind: 'dome', cd: 16, mana: 28, r: 4.2, dur: 5.5, price: 350, any: 1, d: 'A dome that stops enemy projectiles. Allies can shoot out.' },
  mend: { name: 'Mend', el: 'arcane', cat: 'def', kind: 'heal', cd: 16, mana: 26, heal: 55, price: 300, any: 1, d: 'Knit your own wounds shut.' }
};

const PASSIVES = {
  vit: { name: 'Vitality', d: '+20 maximum health', price: 250, max: 4, ic: 'heart' },
  pow: { name: 'Spellpower', d: '+7% damage and healing', price: 300, max: 4, ic: 'star' },
  swi: { name: 'Swiftness', d: '+6% movement speed', price: 200, max: 3, ic: 'boot' },
  cla: { name: 'Clarity', d: 'Spells cost 12% less health', price: 200, max: 3, ic: 'drop', only: 'blood' },
  cdr: { name: 'Quick Casting', d: 'Spells recharge and ultimates charge 7% faster', price: 300, max: 3, ic: 'clock' },
  vam: { name: 'Siphon', d: 'Heal for 6% of damage dealt', price: 300, max: 3, ic: 'fang' },
  eye: { name: 'Clear Sight', d: 'Blindness wears off 25% sooner', price: 200, max: 3, ic: 'eye' }
};
const passivesFor = school => Object.keys(PASSIVES).filter(id => !PASSIVES[id].only || PASSIVES[id].only === school);
const DODGE_CD = 1.5;   // seconds between dashes
const RANK_PRICE = [0, 250, 450];
// six slots, and any spell can go in any of them. home: the kind a new spell tries first, before any other empty slot
const SLOTS = { pri: { n: 'Slot 1', home: ['pri'] }, rmb: { n: 'Slot 2', home: ['off'] }, q: { n: 'Slot 3', home: ['def'] }, e: { n: 'Slot 4', home: ['util'] }, f: { n: 'Slot 5', home: ['off', 'def', 'util'] }, r: { n: 'Slot 6', home: ['ult'] } };
const CAT_NAME = { pri: 'Main spell', off: 'Offence', def: 'Defence', util: 'Movement', ult: 'Ultimate' };

const SKIN = {
  hat: { n: 'Headwear', o: ['Crooked hat', 'Wide brim', 'Hood', 'Horned crown', 'Crystal circlet', 'Skull mask', 'Knight’s helm', 'Bare head',
    'Winged helm', 'Horned helm', 'Crusader helm', 'Dragon helm', 'Samurai helm', 'Royal crown', 'Jester cap', 'Straw hat', 'Pharaoh’s headdress', 'Turban', 'Top hat', 'Pumpkin head', 'Mushroom cap', 'Halo', 'Flower wreath', 'Plumed hat',
    'Antlers', 'Cat ears', 'Tricorn', 'Fez', 'Laurel wreath', 'Candle crown', 'Bandana', 'Crown of flame'] },
  face: { n: 'Face', o: ['Long beard', 'Braided beard', 'Clean shaven', 'Moustache', 'Shadowed', 'War mask',
    'Goatee', 'Full beard', 'Mutton chops', 'Spectacles', 'Eyepatch and scar', 'War paint', 'Glowing runes', 'Cloth mask', 'Plague mask', 'Fox mask', 'Oni mask', 'Smiling mask',
    'Monocle', 'Freckles', 'Third eye', 'Blindfold', 'Golden half mask', 'Golden tears'] },
  back: { n: 'Back', o: ['Cloak', 'Tattered cloak', 'Spell tome', 'Spirit wings', 'Nothing',
    'Feathered wings', 'Raven wings', 'Dragon wings', 'Butterfly wings', 'War banner', 'Rune ring', 'Crossed blades', 'Traveller’s pack', 'Half cape',
    'Round shield', 'Clockwork wings', 'Sunburst', 'Nine tails'] },
  staff: { n: 'Staff', o: ['Crook', 'Crystal spire', 'Ringed orb', 'Skull', 'Living branch', 'Twin blades', 'Dragon claw', 'Crescent moon', 'Hourglass', 'Storm fork', 'Soul lantern', 'Hand wards'],   // hand wards: no staff at all, both hands cast
    // what other classes carry instead, picked with the same button. A pick past the end of a shorter list wraps round
    own: {
      blade: { n: 'Sword', o: ['Runed longsword', 'Crystal edge', 'Star rapier', 'Bonecleaver', 'Thornleaf', 'Split blade', 'Dragon fang', 'Moon sabre', 'Clockwork blade', 'Thunderbolt', 'Soulflame'] },
      food: { n: 'Utensil', o: ['Wooden spoon', 'Soup ladle', 'Dinner fork', 'Whisk', 'Frying pan', 'Lollipop'] },
      music: { n: 'Instrument', o: ['Tuning fork', 'Grand baton', 'Fiddle', 'War trumpet', 'Treble clef', 'Stage microphone'] },
      venom: { n: 'Venom staff', o: ['Cobra', 'Twin vipers', 'Scorpion', 'Widow', 'Alchemist’s flask', 'Death cap'] },
      thread: { n: 'Needle', o: ['Great needle', 'Great shears', 'Spool', 'Pincushion', 'Crochet hook', 'Puppet master'] },
      tickle: { n: 'Hands', o: ['Magic gloves', 'White gloves', 'Skeleton hands', 'Steel gauntlets', 'Furry paws', 'Clockwork hands'] }
    } },
  pat: { n: 'Pattern', o: ['Plain', 'Constellations', 'Rune hem', 'Flames', 'Vines', 'Diamonds',
    'Stripes', 'Harlequin', 'Tartan', 'Waves', 'Dragon scales', 'Lightning', 'Moons', 'Snowflakes', 'Roses', 'Skulls', 'Gears', 'Leopard', 'Peacock', 'Knotwork',
    'Polka dots', 'Hearts', 'Spider webs', 'Checkerboard', 'Watching eyes', 'Falling leaves', 'Tiger stripes', 'Music notes'] },
  c1: { n: 'Main colour', c: ['#8e1f2b', '#2b4f8f', '#2f6b48', '#5b2f7d', '#d8cbb2', '#2a2730', '#b5642a', '#1f7f86', '#8a4a63', '#c79a2e', '#f0ece2', '#d94f8c', '#14131a', '#7a4a2a', '#4fa3d9', '#93b83f', '#3a1f5e', '#e2572b',
    '#f2b8c6', '#a8dcc4', '#c3b1e8', '#f0d264', '#0f4a42', '#5c1230', '#7d8794', '#46321f', '#1b2d5c', '#c8402a'] },
  c2: { n: 'Second colour', c: ['#2a2730', '#d8cbb2', '#8e1f2b', '#2b4f8f', '#2f6b48', '#5b2f7d', '#b5642a', '#1f7f86', '#f0e6d2', '#5a3a28', '#c79a2e', '#d94f8c', '#14131a', '#8a4a63', '#4fa3d9', '#93b83f', '#3a1f5e', '#e2572b',
    '#f2b8c6', '#a8dcc4', '#c3b1e8', '#f0d264', '#0f4a42', '#5c1230', '#7d8794', '#46321f', '#1b2d5c', '#c8402a'] },
  met: { n: 'Metal', c: ['#e8b64c', '#d5dbe2', '#c9764b', '#3b3a44', '#7fd6b8', '#e79ab8', '#6f9be0', '#b0343c', '#9a78d8', '#f4efe4', '#5fae5a', '#2f6f9a', '#e07a3a', '#15151b'] },
  glow: { n: 'Magic glow', c: ['#ff8a3a', '#6fd4ff', '#5dff8a', '#ff6fc4', '#b98bff', '#ffe27a', '#ff4a4a', '#ffffff', '#3affe0', '#c8ff3a', '#4a6bff', '#ff9ad8', '#ff5a1f', '#8a3aff', '#a8fff0', '#ffc04a'] },
  skin: { n: 'Skin', c: ['#f0c8a4', '#d49a6e', '#a86b45', '#6b4128', '#9fb58a', '#a9b4cc', '#4a2c1c', '#b8483c', '#5f86b8', '#8a6bb0', '#d8d2c6', '#8a5636', '#e8b08a', '#5fa08a', '#3a3a4a'] },
  fit: { n: 'Outfit', o: ['Wizard robes', 'Plate armour', 'Bare chest and skirt', 'Shirt and suspenders',
    'Battlemage coat', 'Royal robes', 'Monk’s wraps', 'Samurai armour', 'Dragonscale armour', 'Bone armour', 'Ranger’s leathers', 'Long coat', 'Crystal armour'] },
  // new parts go at the end, so older saved looks still read correctly
  hair: { n: 'Hair', o: ['Short and swept', 'Long and loose', 'Ponytail', 'Topknot', 'Mohawk', 'Twin braids', 'Afro', 'Spiky', 'Shaved', 'Bob', 'Twin buns', 'Dreadlocks', 'Side braid', 'Wild mane'] },
  hairc: { n: 'Hair and beard colour', c: ['#e8e0d4', '#5a3420', '#cfc6ba', '#2a1f1c', '#e0d2a8', '#b9552b', '#e9f3ff', '#0f0d12', '#d9a441', '#d94f8c', '#4fa3d9', '#5da85a', '#7d4fc0', '#c4252f', '#8a8f98', '#8fe0d0', '#f2b8c6', '#2f4fa8'] },
  sh: { n: 'Shoulders', o: ['As the outfit comes', 'Spiked plates', 'Dragon heads', 'Skulls', 'Crystals', 'Fur', 'Raven', 'Great plates', 'Epaulettes', 'Flowers', 'Little wings'] },
  dye: { n: 'Pattern finish', o: ['Glowing', 'Dyed', 'Metal thread'] },
  form: { n: 'Body', o: ['Male', 'Female'] },
  // built in 66_wardrobe3.js. 0 is always 'without', so looks saved before these existed stay the same
  eye: { n: 'Eye colour', c: ['glow', '#ffffff', '#7fd0ff', '#2f7bff', '#4dffa0', '#b6ff3a', '#ffd23a', '#ff8a2a', '#ff3030', '#ff5fc0', '#a86bff', '#3affe0'] },   // 'glow': the same as the magic
  neck: { n: 'Neck', o: ['Nothing', 'Long scarf', 'Amulet', 'Great beads', 'Ruff', 'Bow tie', 'Golden torc', 'Flower garland', 'Bell collar'] },
  waist: { n: 'Belt', o: ['Nothing extra', 'Potion vials', 'Skull trophies', 'Purse and keys', 'Chained spellbook', 'Hip lantern', 'Scrolls', 'Twin daggers', 'Crystal charms'] },
  pet: { n: 'Familiar', o: ['None', 'Owl', 'Baby dragon', 'Cat on a cloud', 'Wisp', 'Little ghost', 'Bubble goldfish', 'Flying book', 'Jellyfish', 'Bat', 'Candle skull'] },
  feet: { n: 'Magic at your feet', o: ['None', 'Sparks', 'Snowflakes', 'Petals', 'Stars', 'Autumn leaves', 'Bubbles', 'Runes', 'Feathers', 'Gold coins'] }
};
// what goes with each outfit when it is first put on; every part can still be changed afterwards
const LOOKS = [null, { hat: 6, face: 2, back: 0, met: 1 }, { hat: 7, face: 5, back: 4 }, { hat: 7, face: 3, back: 4 },
  { hat: 7, face: 6, back: 4 }, { hat: 13, face: 7, back: 0 }, { hat: 7, face: 2, back: 4, hair: 8 }, { hat: 12, face: 16, back: 9 }, { hat: 11, face: 2, back: 7 },
  { hat: 5, face: 4, back: 1 }, { hat: 2, face: 2, back: 12 }, { hat: 18, face: 3, back: 4 }, { hat: 4, face: 2, back: 4 }];
const skinWith = (code, o) => { const s = code.split(''); for (const k in o) s[SKIN_KEYS.indexOf(k)] = o[k].toString(36); return s.join(''); };
const WARDS = SKIN.staff.o.indexOf('Hand wards');
const SKIN_KEYS = Object.keys(SKIN);
// whole looks, put on in one press. Staff, skin tone and hair colour stay as they are. Colours are places in the lists above
const SETS = [
  { n: 'Archmage', o: { fit: 0, hat: 0, face: 0, back: 0, sh: 0, hair: 0, pat: 1, dye: 0, c1: 1, c2: 0, met: 0, glow: 1 } },
  { n: 'Battlemage', o: { fit: 4, hat: 7, face: 6, back: 4, sh: 0, hair: 0, pat: 2, dye: 0, c1: 0, c2: 0, met: 1, glow: 0 } },
  { n: 'Sorcerer king', o: { fit: 5, hat: 13, face: 7, back: 0, sh: 0, hair: 1, pat: 19, dye: 2, c1: 3, c2: 2, met: 0, glow: 5 } },
  { n: 'Dragon knight', o: { fit: 8, hat: 11, face: 2, back: 7, sh: 2, hair: 0, pat: 10, dye: 1, c1: 0, c2: 0, met: 3, glow: 0 } },
  { n: 'Ronin', o: { fit: 7, hat: 15, face: 13, back: 11, sh: 0, hair: 3, pat: 9, dye: 1, c1: 5, c2: 3, met: 1, glow: 1 } },
  { n: 'Shogun', o: { fit: 7, hat: 12, face: 16, back: 9, sh: 0, hair: 3, pat: 9, dye: 2, c1: 0, c2: 0, met: 0, glow: 6 } },
  { n: 'Lich', o: { fit: 9, hat: 5, face: 4, back: 1, sh: 3, hair: 8, pat: 15, dye: 0, c1: 5, c2: 5, met: 3, glow: 2 } },
  { n: 'Crusader', o: { fit: 1, hat: 10, face: 2, back: 0, sh: 0, hair: 0, pat: 0, dye: 0, c1: 10, c2: 2, met: 1, glow: 5 } },
  { n: 'Valkyrie', o: { fit: 4, hat: 8, face: 11, back: 5, sh: 0, hair: 5, pat: 19, dye: 2, c1: 1, c2: 8, met: 1, glow: 5 } },
  { n: 'Viking', o: { fit: 2, hat: 9, face: 1, back: 11, sh: 5, hair: 1, pat: 19, dye: 1, c1: 13, c2: 9, met: 1, glow: 0 } },
  { n: 'Pumpkin king', o: { fit: 11, hat: 19, face: 4, back: 1, sh: 0, hair: 8, pat: 4, dye: 0, c1: 12, c2: 6, met: 3, glow: 0 } },
  { n: 'Plague doctor', o: { fit: 11, hat: 18, face: 14, back: 12, sh: 6, hair: 0, pat: 0, dye: 0, c1: 12, c2: 9, met: 2, glow: 2 } },
  { n: 'Pharaoh', o: { fit: 2, hat: 16, face: 12, back: 10, sh: 0, hair: 8, pat: 5, dye: 2, c1: 1, c2: 8, met: 0, glow: 8 } },
  { n: 'Court jester', o: { fit: 5, hat: 14, face: 17, back: 4, sh: 0, hair: 0, pat: 7, dye: 1, c1: 3, c2: 10, met: 0, glow: 3 } },
  { n: 'Fairy', o: { fit: 6, hat: 22, face: 12, back: 8, sh: 0, hair: 1, pat: 14, dye: 0, c1: 11, c2: 8, met: 5, glow: 11 } },
  { n: 'Mushroom hermit', o: { fit: 0, hat: 20, face: 0, back: 12, sh: 0, hair: 0, pat: 4, dye: 1, c1: 2, c2: 9, met: 2, glow: 2 } },
  { n: 'Fox spirit', o: { fit: 6, hat: 7, face: 15, back: 10, sh: 0, hair: 1, pat: 3, dye: 0, c1: 10, c2: 2, met: 0, glow: 0 } },
  { n: 'Raven lord', o: { fit: 10, hat: 2, face: 4, back: 6, sh: 6, hair: 0, pat: 0, dye: 0, c1: 12, c2: 0, met: 3, glow: 4 } },
  { n: 'Crystal warden', o: { fit: 12, hat: 4, face: 12, back: 10, sh: 4, hair: 7, pat: 13, dye: 0, c1: 7, c2: 3, met: 1, glow: 1 } },
  { n: 'Fallen angel', o: { fit: 9, hat: 21, face: 2, back: 6, sh: 0, hair: 1, pat: 0, dye: 0, c1: 12, c2: 5, met: 3, glow: 6 } },
  { n: 'Musketeer', o: { fit: 11, hat: 23, face: 6, back: 13, sh: 0, hair: 1, pat: 19, dye: 2, c1: 1, c2: 8, met: 0, glow: 5 } },
  { n: 'Forest guardian', o: { fit: 10, hat: 24, face: 11, back: 17, sh: 9, hair: 13, pat: 25, dye: 1, c1: 2, c2: 25, met: 2, glow: 2, neck: 7, waist: 8 } },
  { n: 'Pirate captain', o: { fit: 11, hat: 26, face: 10, back: 11, sh: 8, hair: 11, pat: 0, dye: 0, c1: 23, c2: 8, met: 0, glow: 5, neck: 2, waist: 7 } },
  { n: 'Potion brewer', o: { fit: 3, hat: 30, face: 9, back: 12, sh: 0, hair: 9, pat: 20, dye: 1, c1: 19, c2: 3, met: 2, glow: 2, neck: 1, waist: 1 } },
  { n: 'Oracle', o: { fit: 5, hat: 28, face: 21, back: 16, sh: 0, hair: 1, pat: 24, dye: 2, c1: 10, c2: 20, met: 0, glow: 5, neck: 6, waist: 8 } },
  { n: 'Clockmaker', o: { fit: 11, hat: 18, face: 18, back: 15, sh: 8, hair: 0, pat: 16, dye: 2, c1: 25, c2: 10, met: 2, glow: 15, neck: 5, waist: 3 } },
  { n: 'Candle priest', o: { fit: 9, hat: 29, face: 22, back: 1, sh: 3, hair: 8, pat: 2, dye: 0, c1: 23, c2: 12, met: 3, glow: 15, neck: 3, waist: 6 } },
  { n: 'Alley cat', o: { fit: 4, hat: 25, face: 19, back: 4, sh: 0, hair: 9, pat: 26, dye: 1, c1: 12, c2: 6, met: 0, glow: 9, neck: 8, waist: 3 } },
  { n: 'Ember monarch', o: { fit: 8, hat: 31, face: 23, back: 7, sh: 1, hair: 13, pat: 3, dye: 0, c1: 12, c2: 0, met: 3, glow: 12, neck: 6, waist: 2 } }
];
// a whole look also settles the neck and the belt. Familiars, eye colour and the magic at your feet stay as you left them
for (const q of SETS) q.o = Object.assign({ neck: 0, waist: 0 }, q.o);
// The ready-made looks and outfits bring beards with them. On the female body those faces are clean instead; a beard can still be picked by hand
const BEARDS = new Set([0, 1, 3, 6, 7, 8]);
const suited = (o, form) => form && BEARDS.has(o.face) ? Object.assign({}, o, { face: 2 }) : o;
// headwear that suits each outfit, for the computer's wizards and 'Surprise me'
const HATS_FOR = [[0, 1, 2, 3, 4, 5, 17, 20, 21, 22, 24, 29], [6, 8, 9, 10], [3, 7, 9, 16, 24, 28], [7, 18, 21, 23, 25, 27, 30], [4, 7, 8, 10, 23, 26], [3, 13, 14, 17, 28], [7, 15, 17, 22, 28, 30], [12, 15], [9, 11, 31], [2, 3, 5, 21, 29], [2, 7, 23, 24, 30], [18, 19, 23, 26, 27], [4, 8, 21, 31]];
// form: which body, or leave it out for either
const randSkin = form => {
  const some = L => L[Math.floor(Math.random() * L.length)];
  const s = SKIN_KEYS.map(k => Math.floor(Math.random() * (SKIN[k].o || SKIN[k].c).length).toString(36)).map((c, i) => SKIN_KEYS[i] === 'form' && form !== undefined ? String(form) : c).join('');
  const as = o => { const q = skinWith(s, o), k = parseSkin(q); return skinWith(q, suited({ face: k.face }, k.form)); };
  // the extras are rarer, so a crowd of computer wizards stays easy to read
  const extra = {};
  if (Math.random() < .5) extra.eye = 0;
  if (Math.random() < .5) extra.neck = 0;
  if (Math.random() < .5) extra.waist = 0;
  if (Math.random() < .8) extra.pet = 0;
  if (Math.random() < .85) extra.feet = 0;
  if (Math.random() < .3) { const o = Object.assign(extra, some(SETS).o); return as(o); }
  const fit = Math.random() < .3 ? 0 : 1 + Math.floor(Math.random() * (SKIN.fit.o.length - 1));
  const o = Object.assign(extra, { fit, hat: some(HATS_FOR[fit]) });
  if (Math.random() < .6) o.sh = 0;                  // most wizards keep the shoulders their outfit came with
  if (fit === 7) o.sh = 0;
  if (Math.random() < .35) o.pat = 0;
  return as(o);
};
const parseSkin = s => { const o = {}; SKIN_KEYS.forEach((k, i) => { const L = (SKIN[k].o || SKIN[k].c).length; const v = parseInt(String(s || '')[i], 36); o[k] = (v >= 0 && v < L) ? v : 0; }); return o; };
// hair used to take its colour from the robe and the skin. An older saved look keeps the hair it had
const oldHair = k => k.skin === 5 ? 6 : (k.c1 + k.skin) % 6;
if (typeof save.skin !== 'string' || save.skin.length < 10) save.skin = '0010000000';
save.skin = save.skin.split('_')[0];   // the weapons after it are put back in 20_zzz_zweapons.js
{ const noHair = save.skin.length <= SKIN_KEYS.indexOf('hairc'); save.skin = save.skin.padEnd(SKIN_KEYS.length, '0'); if (noHair) save.skin = skinWith(save.skin, { hairc: oldHair(parseSkin(save.skin)) }); }
save.skin = save.skin.slice(0, SKIN_KEYS.length);

const BOT_NAMES = ['Aldous', 'Morwenna', 'Quillon', 'Bramble', 'Isolde', 'Thessaly', 'Corvin', 'Odalys', 'Fennick', 'Grizelda', 'Percival', 'Wilhelmina', 'Osric', 'Nettle', 'Barnaby', 'Hesper'];
const HER_NAMES = new Set(['Morwenna', 'Isolde', 'Thessaly', 'Odalys', 'Grizelda', 'Wilhelmina', 'Nettle', 'Hesper']);   // these get the female body, the rest the male one

// ---- icons (one glyph per idea, drawn on an element-coloured tile)
const GLYPH = { flag: 'M5 2v20h2.500v-8H20l-3.500-4L20 6H7.500V2z', duck: 'M6 5l6 6 6-6 2 2-8 8-8-8zM4 18h16v3H4z',
  flame: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z', wave: 'M3 18C5 9 10 5 21 4c-3 2-4 4-4 6-2-1-4 0-5 2 2 0 3 1 4 3-4-1-7 0-9 5z',
  ground: 'M2 19h20M5 16c0-4 2-4 2-8 2 2 3 5 2 8zM11 16c0-5 1-6 2-11 3 4 3 8 1 11zM16 16c0-3 2-4 2-6 2 2 2 4 1 6z', shield: 'M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z', dash: 'M3 7h9M2 12h11M3 17h9M13 5l8 7-8 7 2-7z',
  meteor: 'M21 3L12 9M21 9l-6 4M15 3l-6 5M8 21a5 5 0 1 1 0-10 5 5 0 0 1 0 10z', shard: 'M12 1l4 8-4 14-4-14zM5 8l2 4-2 7-2-7zM19 8l2 4-2 7-2-7z', nova: 'M12 1v22M1 12h22M4 4l16 16M20 4L4 20M12 5l-2-2M12 5l2-2M12 19l-2 2M12 19l2 2M5 12l-2-2M5 12l-2 2M19 12l2-2M19 12l2 2',
  lance: 'M22 2L9 11l-6 11 11-6zM15 9l-5 5', wall: 'M2 6h20v14H2zM2 11h20M2 16h20M9 6v5M16 6v5M6 11v5M13 11v5M19 11v5M9 16v4M16 16v4', storm: 'M7 15a5 5 0 1 1 2-9 6 6 0 0 1 11 3 4 4 0 0 1-2 6M9 17l-1 4M13 16l-1 5M17 17l-1 4',
  skull: 'M12 2c-5 0-8 3-8 8 0 3 1 4 3 6v4h10v-4c2-2 3-3 3-6 0-5-3-8-8-8zM8 12a2 2 0 1 0 .1 0zM16 12a2 2 0 1 0 .1 0zM12 15v2', bones: 'M5 5l14 14M19 5L5 19M4 3a2 2 0 1 0 2 3M20 3a2 2 0 1 1-2 3M4 21a2 2 0 1 1 2-3M20 21a2 2 0 1 0-2-3', beam: 'M2 12c4-6 5 6 10 0s6 6 10 0M4 6c3 2 4-2 8 0M12 18c4 2 5-2 8 0',
  shadow: 'M12 2a5 5 0 0 1 5 5c0 4 4 6 4 15l-4-3-2 3-3-3-3 3-2-3-4 3C3 13 7 11 7 7a5 5 0 0 1 5-5z', rock: 'M4 14l3-8 7-3 6 5 1 8-6 5H8zM7 6l5 5 8-3M12 11l-2 10', spikes: 'M1 21l4-10 3 10 4-18 4 18 3-12 4 12z', leap: 'M12 2l6 8h-4v7h-4v-7H6zM4 21h16', bolt: 'M14 1L4 14h7l-2 9 11-14h-7z',
  chain: 'M4 2l3 6-4 3 6 5M14 3l-3 7 6 2-4 9M21 6l-3 4 3 3-3 6', wind: 'M2 9h12a3 3 0 1 0-3-3M2 13h17a3 3 0 1 1-3 3M2 17h8a2.500 2.500 0 1 1-2 3', leaf: 'M4 20C3 9 9 3 21 3c0 12-6 18-15 16M4 21C8 14 11 11 16 8', root: 'M12 22c0-7-5-6-5-12M12 22c0-8 5-8 5-14M12 22V4M7 10L4 8M17 8l3-2M12 9l-2-3M12 12l3-1', spore: 'M8 8a3 3 0 1 0 .1 0zM16 5a2 2 0 1 0 .1 0zM16 13a4 4 0 1 0 .1 0zM7 17a2 2 0 1 0 .1 0z',
  heart: 'M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z', tree: 'M12 22v-8M12 14c-6 1-9-2-8-6 1-5 6-6 8-6s7 1 8 6c1 4-2 7-8 6zM12 18l-4-3M12 17l4-3', blink: 'M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z', boot: 'M7 2h7v10l7 4v5H5V9zM5 17h16', dome: 'M2 19a10 11 0 0 1 20 0zM12 8v11M6 11c2 2 2 5 2 8M18 11c-2 2-2 5-2 8',
  star: 'M12 2l3 7 7 .6-5.300 4.700L18.500 22 12 17.800 5.500 22l1.800-7.700L2 9.600 9 9z', drop: 'M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z', clock: 'M12 2a10 10 0 1 0 .1 0zM12 6v6l4 3', fang: 'M3 4c6 3 12 3 18 0-1 5-2 9-4 14l-3-9h-4l-3 9C5 13 4 9 3 4z', fall: 'M12 2v14M6 11l6 7 6-7M4 22h16'
};
Object.assign(GLYPH, {
  orbit: 'M12 8a4 4 0 1 0 .1 0zM2 15C5 21 19 13 22 8M22 9C19 3 5 11 2 16', stasis: 'M12 3a3 3 0 1 0 .1 0zM12 9v7M8 11l4 2 4-2M10 21l2-5 2 5M3 6v12M21 6v12', weight: 'M7 9h10l3 11H4zM12 9a3 3 0 1 0-.1 0zM12 12v5M9 15l3 3 3-3', repulse: 'M12 9a3 3 0 1 0 .1 0zM12 6V1M12 18v5M6 12H1M18 12h5M8 8L4 4M16 8l4-4M8 16l-4 4M16 16l4 4', feather: 'M4 21C6 12 11 5 21 3c0 9-6 14-14 14M9 13h6M11 10h6', hole: 'M12 7a5 5 0 1 0 .1 0zM1 12c3-4 6-4 7-3M23 12c-3 4-6 4-7 3M12 1c4 3 4 6 3 7M12 23c-4-3-4-6-3-7',
  hammer: 'M4 3h13v7H4zM17 5h3v3h-3zM9 10h3v12H9z', pillar: 'M9 1h6v16H9zM3 21c2-4 16-4 18 0zM5 4l2 3M19 4l-2 3', hallow: 'M12 2v14M7 7h10M3 20c3-5 15-5 18 0M5 15l-2-2M19 15l2-2', wings: 'M12 21V8M12 9C9 3 5 2 1 4c0 6 4 9 11 9M12 9c3-6 7-7 11-5 0 6-4 9-11 9', sunray: 'M12 7a5 5 0 1 0 .1 0zM12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M4 20l2-2',
  tide: 'M2 20h20C20 9 12 3 5 7c5 0 7 4 4 7-3 2-6 3-7 6z', whirl: 'M12 12c2-2 4 1 2 3-3 3-8 0-7-5 1-6 9-7 13-2M12 12c-2 2-5 1-5-2M20 8c3 6-1 13-8 13-6 0-10-4-10-9', kraken: 'M12 22c0-6-8-5-8-12 0-4 5-4 5-1 0 2-2 2-2 1M12 22c0-7 2-8 2-13 0-5 6-6 7-2 0 2-3 3-3 1M12 22c0-5 5-5 7-9', eye: 'M1 12c5-8 17-8 22 0-5 8-17 8-22 0zM12 8a4 4 0 1 0 .1 0zM12 9v6', blindeye: 'M1 12c5-8 17-8 22 0-5 8-17 8-22 0zM3 21L21 3M12 8a4 4 0 1 0 .1 0z', maw: 'M2 8c5-5 15-5 20 0l-3 5-3-4-4 5-4-5-3 4zM3 16l3 4 3-4 3 5 3-5 3 4 3-4', pillars: 'M3 21v-7l2-3 2 3v7M9 21V7l3-5 3 5v14M17 21V12l2-3 2 3v9M1 22h22', rift: 'M12 1l-3 7 4 3-3 5 3 7M5 7c-3 3-3 7 0 10M19 7c3 3 3 7 0 10'
});
const ICON = { sunspear: 'lance', judgement: 'pillar', consecrate: 'hallow', aegis: 'shield', cleanse: 'sunray', ascend: 'wings', dawntower: 'tower', graviton: 'orbit', stasis: 'stasis', crush: 'weight', repulse: 'repulse', orbit: 'shield', weightless: 'feather', singularity: 'hole', tidebolt: 'drop', tidalwave: 'tide', whirlpool: 'whirl', krakenguard: 'kraken', tidalshell: 'shield', riptide: 'dash', tsunami: 'tide', blackbolt: 'eye', blindingdark: 'blindeye', maw: 'maw', veil: 'shield', bastion: 'pillars', gate: 'rift', unmaking: 'eye', fireball: 'flame', flamewave: 'wave', scorched: 'ground', cindercloak: 'shield', phoenix: 'dash', meteor: 'meteor', iceshard: 'shard', frostnova: 'nova', lance: 'lance', icewall: 'wall', glide: 'dash', blizzard: 'storm', soulbolt: 'skull', raisedead: 'bones', drain: 'beam', boneshield: 'shield', shadowstep: 'shadow', choir: 'skull', boulder: 'rock', quake: 'spikes', landslide: 'rock', stonewall: 'wall', stoneskin: 'shield', leap: 'leap', worldbreaker: 'spikes', spark: 'bolt', chainlightning: 'chain', gale: 'wind', staticfield: 'shield', thunderstep: 'blink', tempest: 'storm', thornvolley: 'leaf', entangle: 'root', spores: 'spore', healingbloom: 'heart', barkskin: 'shield', stag: 'dash', treant: 'tree', blink: 'blink', haste: 'boot', ward: 'dome', mend: 'heart' };
const SCH_ICON = { fire: 'flame', ice: 'shard', necro: 'skull', earth: 'rock', storm: 'bolt', nature: 'leaf', gravity: 'orbit', water: 'tide', void: 'eye', holy: 'sunray', blade: 'sword', time: 'hourglass', craft: 'wrench', blood: 'blooddrop', tickle: 'palm' };
let gradN = 0;
function icon(gl, el, ult) {
  const e = typeof el === 'object' ? el : EL[el] || EL.arcane, id = 'g' + (gradN++);
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="${id}" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="${e.c}"/><stop offset="1" stop-color="${e.dk}"/></radialGradient></defs><rect width="48" height="48" fill="url(#${id})"/>${ult ? `<circle cx="24" cy="24" r="21" fill="none" stroke="${e.c2}" stroke-width="1.500" stroke-dasharray="4 3"/>` : ''}<g transform="translate(9 9) scale(1.250)"><path d="${GLYPH[gl]}" fill="${e.c2}" fill-opacity=".35" stroke="#1c0a10" stroke-opacity=".55" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="${GLYPH[gl]}" fill="${e.c2}" fill-opacity=".4" stroke="${e.c2}" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`;
}
const spellIcon = id => icon(ICON[id] || 'fall', HUES[(SPELLS[id] || {}).hue || ((SPELLS[id] || {}).pud || [])[0]] || (SPELLS[id] || {}).el, (SPELLS[id] || {}).cat === 'ult');
