// ============================================================ SPELLS, PART TWO: brings every school to fifteen
// three main spells, five attacks, three defences, two movement spells and two ultimates each
Object.assign(SPELLS, {
  // ---- fire
  emberstream: { name: 'Ember Repeater', el: 'fire', cat: 'pri', kind: 'bolt', cd: .2, mana: 2.4, dmg: 8, speed: 74, r: .2, jit: .02, look: 'ember', price: 200, d: 'A rattling stream of small, quick embers.' },
  dragonbreath: { name: "Dragon's Breath", el: 'fire', cat: 'pri', kind: 'breath', cd: .18, mana: 3, dmg: 7.5, range: 8.5, ang: .3, st: ['burn', 1.5, 4], price: 200, d: 'Hold to pour flame over anything close. Never misses, never reaches far.' },
  firering: { name: 'Ring of Fire', el: 'fire', cat: 'off', kind: 'ring', cd: 9, mana: 26, dmg: 38, r: 11, st: ['burn', 3, 6], price: 300, d: 'A hoop of flame races outward along the floor. Enemies can jump it.' },
  flamemine: { name: 'Flame Rune', el: 'fire', cat: 'off', kind: 'mine', cd: 6, mana: 18, dmg: 56, r: 4, dur: 30, kb: 9, st: ['burn', 3, 6], price: 300, d: 'Hide a rune on the ground. It erupts under the first enemy to step close. Keep up to three.' },
  magma: { name: 'Magma Fissure', el: 'fire', cat: 'off', kind: 'fissure', cd: 10, mana: 28, dmg: 40, len: 20, w: 1.8, launch: 5, st: ['burn', 4, 8], price: 350, d: 'The floor splits and spits molten rock in a line.' },
  immolate: { name: 'Immolation', el: 'fire', cat: 'def', kind: 'aura', cd: 14, mana: 24, dmg: 20, dps: 1, r: 4, dur: 6, st: ['burn', 1, 4], price: 300, d: 'Wear a cyclone of fire that punishes anyone who gets close.' },
  firewall: { name: 'Curtain of Flame', el: 'fire', cat: 'def', kind: 'curtain', cd: 13, mana: 24, dmg: 32, dps: 1, w: 10, h: 3.6, dur: 7, st: ['burn', 2, 6], price: 300, d: 'A sheet of fire that burns up enemy projectiles and anyone who walks through.' },
  blastoff: { name: 'Blast Off', el: 'fire', cat: 'util', kind: 'rocket', cd: 9, mana: 18, dmg: 30, r: 4, up: 15.5, fwd: 7, kb: 9, price: 300, d: 'An explosion under your own feet. You go up, they go sideways.' },
  rainoffire: { name: 'Rain of Fire', el: 'fire', cat: 'ult', kind: 'rain', cd: 38, mana: 45, dmg: 40, n: 18, r: 9, splash: 2.8, dur: 4.5, st: ['burn', 3, 6], price: 900, d: 'Eighteen burning stones hammer the area you point at.' },
  // ---- ice
  rimedisc: { name: 'Rime Disc', el: 'ice', cat: 'pri', kind: 'bolt', cd: .75, mana: 7, dmg: 18, speed: 46, r: .42, boom: .5, pierce: 1, look: 'disc', st: ['slow', 1, .75], price: 200, d: 'A spinning blade of ice that cuts on the way out and again on the way home.' },
  hailburst: { name: 'Hailstones', el: 'ice', cat: 'pri', kind: 'bolt', cd: .7, mana: 7, dmg: 6.5, speed: 52, r: .2, count: 6, spread: .075, look: 'hail', price: 200, d: 'A fistful of hail. Brutal up close, scattered at range.' },
  icespikes: { name: 'Glacier Teeth', el: 'ice', cat: 'off', kind: 'fissure', cd: 9, mana: 26, dmg: 42, len: 18, w: 1.7, launch: 3, st: ['slow', 2.5, .5], price: 300, d: 'Ranks of ice teeth burst from the floor in a line.' },
  frozenorb: { name: 'Frozen Orb', el: 'ice', cat: 'off', kind: 'orb', cd: 11, mana: 30, dmg: 9, r: 5.5, speed: 8, dur: 3.4, tick: .22, st: ['slow', .8, .65], price: 350, d: 'A drifting globe that sprays shards at everyone it passes.' },
  coldsnap: { name: 'Cold Snap', el: 'ice', cat: 'off', kind: 'burst', cd: 10, mana: 24, dmg: 26, r: 3, delay: .4, st: ['freeze', 1.2, 1], price: 350, d: 'The air at your target point freezes solid, along with anyone in it.' },
  iceblock: { name: 'Ice Block', el: 'ice', cat: 'def', kind: 'encase', cd: 18, mana: 26, heal: 45, dur: 2.4, price: 300, d: 'Seal yourself in ice. You cannot act or be hurt, and you heal.' },
  frostarmor: { name: 'Frost Armour', el: 'ice', cat: 'def', kind: 'shield', cd: 13, mana: 20, amt: 60, dur: 6, back: ['slow', 1.8, .5], price: 300, d: 'Plates of ice absorb damage and slow whoever strikes them.' },
  icepillar: { name: 'Glacial Lift', el: 'ice', cat: 'util', kind: 'lift', cd: 11, mana: 16, h: 4.2, r: 1.5, dur: 10, price: 300, d: 'A column of ice lifts you above the fight and stays as cover.' },
  absolutezero: { name: 'Absolute Zero', el: 'ice', cat: 'ult', kind: 'burst', cd: 42, mana: 45, dmg: 62, r: 12, delay: 1.3, self: 1, st: ['freeze', 2.2, 1], price: 900, d: 'The cold gathers around you, then everything within twelve paces stops.' },
  // ---- necromancy
  bonespear: { name: 'Bone Spear', el: 'necro', cat: 'pri', kind: 'bolt', cd: .72, mana: 7, dmg: 23, speed: 74, r: .3, pierce: 1, look: 'bone', price: 200, d: 'A sharpened femur that goes straight through the front rank.' },
  graveflies: { name: 'Grave Flies', el: 'necro', cat: 'pri', kind: 'bolt', cd: .66, mana: 7, dmg: 8, speed: 26, r: .22, count: 3, spread: .22, home: 6, look: 'fly', price: 200, d: 'Three slow flies that do not give up.' },
  corpseburst: { name: 'Corpse Burst', el: 'necro', cat: 'off', kind: 'burst', cd: 9, mana: 26, dmg: 42, r: 3.7, delay: .6, st: ['poison', 4, 7], price: 300, d: 'Something under the floor swells and pops. The poison lingers.' },
  soulchains: { name: 'Soul Chains', el: 'necro', cat: 'off', kind: 'bolt', cd: 10, mana: 22, dmg: 28, speed: 62, r: .42, hook: 1, look: 'hook', price: 350, d: 'A spectral hook that drags its catch back to you.' },
  skullring: { name: 'Restless Skulls', el: 'necro', cat: 'off', kind: 'orbit', cd: 13, mana: 28, dmg: 17, n: 4, rad: 2.6, dur: 8, look: 'skull', leech: .4, price: 350, d: 'Four skulls circle you, biting whoever comes within reach.' },
  shroud: { name: 'Death Shroud', el: 'necro', cat: 'def', kind: 'hide', cd: 17, mana: 22, dur: 4, price: 300, d: 'Vanish from enemy sight until you cast or it wears off.' },
  soullantern: { name: 'Soul Lantern', el: 'necro', cat: 'def', kind: 'totem', cd: 17, mana: 30, dmg: 11, dps: 1, heal: 12, r: 7.5, dur: 9, price: 350, d: 'A hanging lantern that drinks from enemies nearby and feeds your team.' },
  wraithwalk: { name: 'Wraith Walk', el: 'necro', cat: 'util', kind: 'haste', cd: 13, mana: 16, dur: 3.6, val: 1.6, price: 300, d: 'Run like something with no bones to break.' },
  bonelord: { name: 'Raise the Bone Lord', el: 'necro', cat: 'ult', kind: 'summon', cd: 42, mana: 45, dmg: 38, unit: 'bonelord', n: 1, dur: 24, price: 900, d: 'A towering skeleton with a sword as long as you are.' },
  // ---- earth
  rockshards: { name: 'Rock Shards', el: 'earth', cat: 'pri', kind: 'bolt', cd: .62, mana: 6, dmg: 9.5, speed: 56, r: .24, count: 4, spread: .05, look: 'rshard', price: 200, d: 'Four splinters of stone in a tight cluster.' },
  rollingstone: { name: 'Rolling Stone', el: 'earth', cat: 'pri', kind: 'bolt', cd: .95, mana: 8, dmg: 31, speed: 30, r: .5, g: 15, bounce: 4, kb: 9, look: 'stone', price: 200, d: 'A round boulder that bounces and rolls until it finds somebody.' },
  shatterring: { name: 'Shatter Ring', el: 'earth', cat: 'off', kind: 'ring', cd: 10, mana: 26, dmg: 34, r: 10, launch: 9, price: 300, d: 'A ripple in the floor that throws enemies into the air.' },
  slab: { name: 'Falling Monolith', el: 'earth', cat: 'off', kind: 'burst', cd: 10, mana: 28, dmg: 64, r: 3.1, delay: .9, st: ['stun', .6, 1], price: 350, d: 'A carved monolith drops out of the sky.' },
  quicksand: { name: 'Quicksand', el: 'earth', cat: 'off', kind: 'zone', cd: 12, mana: 24, dmg: 14, r: 5.2, dur: 6, delay: .3, pull: 2.2, st: ['heavy', .8, .5], price: 300, d: 'The floor turns to sand. Enemies sink, slow and cannot jump.' },
  rampart: { name: 'Ring of Standing Stones', el: 'earth', cat: 'def', kind: 'cage', cd: 15, mana: 26, h: 2.5, r: 3.4, n: 9, dur: 9, price: 300, d: 'Stones rise in a circle around you. A fort in half a second.' },
  elevator: { name: 'Rising Earth', el: 'earth', cat: 'util', kind: 'lift', cd: 12, mana: 16, h: 5.6, r: 1.7, dur: 14, price: 300, d: 'The ground you stand on becomes the highest ground there is.' },
  golem: { name: 'Mountain Golem', el: 'earth', cat: 'ult', kind: 'summon', cd: 42, mana: 45, dmg: 42, unit: 'golem', n: 1, dur: 26, price: 900, d: 'A hill gets up and takes your side.' },
  // ---- storm
  arclash: { name: 'Arc Lash', el: 'storm', cat: 'pri', kind: 'beam', cd: .5, mana: 6, dmg: 17, range: 16, chain: 1, price: 200, d: 'A whip of lightning that finds its own target and jumps to one more.' },
  balllightning: { name: 'Ball Lightning', el: 'storm', cat: 'pri', kind: 'bolt', cd: .72, mana: 7, dmg: 25, speed: 30, r: .42, bounce: 5, look: 'ball', price: 200, d: 'A crackling ball that ricochets off walls and floors.' },
  thunderbolt: { name: 'Thunderbolt', el: 'storm', cat: 'off', kind: 'burst', cd: 8, mana: 26, dmg: 58, r: 2.6, delay: .45, price: 300, d: 'One bolt from the sky, exactly where you point.' },
  stormorb: { name: 'Storm Orb', el: 'storm', cat: 'off', kind: 'orb', cd: 11, mana: 28, dmg: 11, r: 7, speed: 10, dur: 3.6, tick: .3, one: 1, price: 350, d: 'A floating charge that zaps the nearest enemy again and again.' },
  shockmine: { name: 'Shock Mine', el: 'storm', cat: 'off', kind: 'mine', cd: 7, mana: 18, dmg: 38, r: 3.6, dur: 30, st: ['stun', .9, 1], price: 300, d: 'A buried charge that stuns whoever finds it. Keep up to three.' },
  windwall: { name: 'Wind Wall', el: 'storm', cat: 'def', kind: 'curtain', cd: 12, mana: 20, w: 11, h: 4.2, dur: 6, push: 9, price: 300, d: 'A roaring gust that swallows projectiles and shoves enemies back.' },
  stormeye: { name: 'Eye of the Storm', el: 'storm', cat: 'def', kind: 'aura', cd: 15, mana: 24, dmg: 9, dps: 1, r: 5.5, dur: 5, shove: 5.5, price: 300, d: 'A private hurricane that keeps everyone at arm’s length.' },
  updraft: { name: 'Updraft', el: 'storm', cat: 'util', kind: 'rocket', cd: 10, mana: 16, up: 17, fwd: 4, float: 3.5, price: 300, d: 'Ride a column of air straight up, then drift down slowly.' },
  stormking: { name: 'Crown of Storms', el: 'storm', cat: 'ult', kind: 'aura', cd: 42, mana: 45, dmg: 36, dps: 1, r: 9, dur: 8, zap: 1, haste: 1.35, price: 900, d: 'For eight seconds you are the storm. Move fast and let the lightning do the aiming.' },
  // ---- nature
  razorleaf: { name: 'Razor Leaf', el: 'nature', cat: 'pri', kind: 'bolt', cd: .38, mana: 4.5, dmg: 14, speed: 50, r: .3, pierce: 1, sway: 5, look: 'leaf', price: 200, d: 'Weaving leaves that slice through everyone in line.' },
  bramblebomb: { name: 'Bramble Seed', el: 'nature', cat: 'pri', kind: 'bolt', cd: .95, mana: 8, dmg: 27, speed: 32, r: .34, g: 12, splash: 2.2, split: 5, look: 'seed', price: 200, d: 'Lob a seed pod. It bursts into five smaller ones.' },
  brambles: { name: 'Bramble Path', el: 'nature', cat: 'off', kind: 'fissure', cd: 10, mana: 24, dmg: 32, len: 19, w: 1.8, launch: 0, st: ['root', 1.1, 1], price: 300, d: 'Thorned vines race along the ground and grab ankles.' },
  vinelash: { name: 'Vine Lash', el: 'nature', cat: 'off', kind: 'beam', cd: 9, mana: 20, dmg: 30, range: 22, hook: 1, price: 350, d: 'A whipping vine that snatches an enemy and hauls them in.' },
  wasps: { name: 'Wasp Swarm', el: 'nature', cat: 'off', kind: 'bolt', cd: 11, mana: 28, dmg: 9, speed: 24, r: .24, count: 7, spread: .3, home: 5.5, st: ['poison', 2, 4], look: 'wasp', price: 350, d: 'Seven furious wasps, each with somewhere to be.' },
  hedge: { name: 'Living Hedge', el: 'nature', cat: 'def', kind: 'wall', cd: 13, mana: 22, w: 8, h: 2.9, dur: 13, price: 300, d: 'A thicket shoots up and stays for a long time.' },
  bouncebloom: { name: 'Bounce Bloom', el: 'nature', cat: 'util', kind: 'pad', cd: 10, mana: 14, dur: 25, up: 17, price: 250, d: 'Grow a giant mushroom. It launches you and your allies skyward.' },
  overgrowth: { name: 'Overgrowth', el: 'nature', cat: 'ult', kind: 'zone', cd: 42, mana: 45, dmg: 20, heal: 11, r: 11, dur: 9, delay: .5, st: ['slow', .8, .55], trees: 1, price: 900, d: 'A forest reclaims the arena. It shelters your team and strangles theirs.' },
  // ---- gravity
  binary: { name: 'Binary Stars', el: 'gravity', cat: 'pri', kind: 'bolt', cd: .54, mana: 6, dmg: 13, speed: 48, r: .28, count: 2, spread: 0, sway: 9, pierce: 1, look: 'star', price: 200, d: 'Two small stars that circle each other all the way to the target.' },
  densematter: { name: 'Dense Matter', el: 'gravity', cat: 'pri', kind: 'bolt', cd: 1.15, mana: 9, dmg: 42, speed: 24, r: .55, splash: 3, kb: -9, drag: 3.6, look: 'dense', price: 200, d: 'Slow, heavy and hungry. It tugs at everyone it passes.' },
  fallingmoon: { name: 'Falling Moon', el: 'gravity', cat: 'off', kind: 'burst', cd: 10, mana: 28, dmg: 60, r: 4, delay: 1, kb: 8, price: 350, d: 'A small moon, dropped from a great height.' },
  tractor: { name: 'Tractor Beam', el: 'gravity', cat: 'off', kind: 'beam', cd: 9, mana: 20, dmg: 24, range: 28, hook: 1, price: 300, d: 'Lock on to an enemy and reel them in.' },
  gravitywell: { name: 'Wandering Well', el: 'gravity', cat: 'off', kind: 'orb', cd: 12, mana: 28, dmg: 10, r: 6.5, speed: 7, dur: 4, tick: .4, pull: 5, price: 350, d: 'A drifting well that gathers enemies up as it goes.' },
  moons: { name: 'Guardian Moons', el: 'gravity', cat: 'def', kind: 'orbit', cd: 14, mana: 24, dmg: 14, n: 3, rad: 2.4, dur: 8, block: 1, look: 'moon', kb: 7, price: 300, d: 'Three moons orbit you, knocking away projectiles and people.' },
  foldspace: { name: 'Fold Space', el: 'gravity', cat: 'util', kind: 'blink', cd: 10, mana: 20, dist: 15, dmg: 14, r: 5.5, kb: -9, price: 300, d: 'Skip a long way in one step. Space snaps shut behind you and pulls enemies in.' },
  planetfall: { name: 'Planetfall', el: 'gravity', cat: 'ult', kind: 'meteor', cd: 42, mana: 48, dmg: 125, r: 8.6, delay: 1.7, kb: 18, price: 900, d: 'You asked for a planet. Here is a planet.' },
  // ---- water
  waterjet: { name: 'Pressure Jet', el: 'water', cat: 'pri', kind: 'breath', cd: .18, mana: 2.8, dmg: 6.8, range: 15, ang: .1, kb: 1.6, price: 200, d: 'Hold for a narrow jet that keeps pushing its target away.' },
  bubbles: { name: 'Heavy Bubble', el: 'water', cat: 'pri', kind: 'bolt', cd: .8, mana: 7, dmg: 32, speed: 22, r: .55, splash: 2.7, sway: 2.5, look: 'bubble', price: 200, d: 'A lazy, wobbling bubble that bursts very hard.' },
  geyser: { name: 'Geyser', el: 'water', cat: 'off', kind: 'burst', cd: 9, mana: 24, dmg: 40, r: 3.2, delay: .65, launch: 15, price: 300, d: 'Boiling water blasts enemies high into the air.' },
  krakengrasp: { name: "Kraken's Grasp", el: 'water', cat: 'off', kind: 'bolt', cd: 10, mana: 22, dmg: 28, speed: 58, r: .45, hook: 1, look: 'tent', price: 350, d: 'A tentacle shoots out and pulls its prey back to you.' },
  shoal: { name: 'Piranha Shoal', el: 'water', cat: 'off', kind: 'bolt', cd: 11, mana: 28, dmg: 12, speed: 30, r: .26, count: 6, spread: .24, home: 5, leech: .2, look: 'fish', price: 350, d: 'Six hungry fish that swim through the air.' },
  waterfall: { name: 'Waterfall', el: 'water', cat: 'def', kind: 'curtain', cd: 13, mana: 22, w: 10, h: 4.6, dmg: 12, dps: 1, dur: 7, st: ['slow', 1.2, .45], price: 300, d: 'Falling water quenches enemy projectiles and slows anyone who crosses.' },
  surf: { name: 'Surf', el: 'water', cat: 'util', kind: 'haste', cd: 12, mana: 18, dur: 3.2, val: 1.75, wake: 22, price: 300, d: 'Ride your own small wave. Enemies in the way get bowled over.' },
  kraken: { name: 'Release the Kraken', el: 'water', cat: 'ult', kind: 'kraken', cd: 42, mana: 48, dmg: 44, r: 9.5, dur: 6.5, n: 7, price: 900, d: 'Seven colossal arms burst through the floor and flatten whatever they find.' },
  // ---- black magic
  gaze: { name: 'Searing Gaze', el: 'void', cat: 'pri', kind: 'beam', cd: .3, mana: 4, dmg: 11, range: 24, price: 200, d: 'Look at someone until they stop. It does not need careful aim.' },
  crawlingeye: { name: 'Crawling Eye', el: 'void', cat: 'pri', kind: 'bolt', cd: .7, mana: 7, dmg: 24, speed: 28, r: .36, g: 10, bounce: 5, home: 2.6, look: 'eye', price: 200, d: 'An eyeball that hops along the floor looking for you know who.' },
  tendrils: { name: 'Grasping Tendrils', el: 'void', cat: 'off', kind: 'fissure', cd: 10, mana: 26, dmg: 38, len: 19, w: 1.8, launch: 5, st: ['blind', 1.1, 1], price: 300, d: 'Black tentacles erupt in a line and slap the sight out of people.' },
  darkstar: { name: 'Dark Star', el: 'void', cat: 'off', kind: 'orb', cd: 13, mana: 30, dmg: 9, r: 5.5, speed: 7.5, dur: 4, tick: .4, st: ['blind', .7, 1], price: 350, d: 'A drifting absence. Anyone near it cannot see.' },
  realitytear: { name: 'Reality Tear', el: 'void', cat: 'off', kind: 'ray', cd: 11, mana: 30, dmg: 54, range: 46, w: .8, price: 350, d: 'Cut a red line across the world. It goes through everyone on it.' },
  hunger: { name: 'The Hunger', el: 'void', cat: 'def', kind: 'aura', cd: 15, mana: 24, dmg: 16, dps: 1, r: 5, dur: 6, leech: .9, price: 300, d: 'The dark around you feeds on enemies and gives you what it takes.' },
  slither: { name: 'Slither', el: 'void', cat: 'util', kind: 'dash', cd: 8, mana: 16, dmg: 20, spd: 31, time: .36, st: ['blind', 1.2, 1], price: 300, d: 'Pour yourself through the enemy line. Those you touch lose their sight.' },
  shades: { name: 'Host of the Below', el: 'void', cat: 'ult', kind: 'summon', cd: 42, mana: 45, dmg: 18, unit: 'shade', n: 4, dur: 20, price: 900, d: 'Four shades climb out of the floor. They are quick, and they are hungry.' },
  // ---- holy
  blessedhammer: { name: 'Blessed Hammer', el: 'holy', cat: 'pri', kind: 'bolt', cd: .8, mana: 7, dmg: 20, speed: 40, r: .45, boom: .55, pierce: 1, look: 'hammer', price: 200, d: 'Throw a hammer of light. It comes back, and hits both ways.' },
  smite: { name: 'Smite', el: 'holy', cat: 'pri', kind: 'burst', cd: .75, mana: 7, dmg: 28, r: 1.7, delay: .22, price: 200, d: 'A small, quick pillar of light. Works over walls.' },
  truthring: { name: 'Ring of Dawn', el: 'holy', cat: 'off', kind: 'ring', cd: 11, mana: 28, dmg: 32, r: 10.5, heal: 24, price: 300, d: 'A hoop of light that burns enemies and mends allies as it passes.' },
  sunbeam: { name: 'Sunbeam', el: 'holy', cat: 'off', kind: 'ray', cd: 10, mana: 28, dmg: 52, range: 48, w: .7, price: 350, d: 'A lance of pure daylight through everyone in line.' },
  blindinglight: { name: 'Blinding Flash', el: 'holy', cat: 'off', kind: 'nova', cd: 12, mana: 26, dmg: 22, r: 7.5, st: ['blind', 1.9, 1], price: 300, d: 'Everyone near you is suddenly looking at the sun.' },
  faithwall: { name: 'Wall of Faith', el: 'holy', cat: 'def', kind: 'curtain', cd: 14, mana: 24, w: 10, h: 4, dur: 7, heal: 26, price: 300, d: 'A shining veil that stops enemy projectiles and heals allies who stand in it.' },
  blessing: { name: 'Blessing of Wings', el: 'holy', cat: 'util', kind: 'haste', cd: 14, mana: 18, dur: 4.5, val: 1.35, ally: 11, price: 300, d: 'You and every ally nearby run faster.' },
  heavenswrath: { name: 'Wrath of Heaven', el: 'holy', cat: 'ult', kind: 'rain', cd: 40, mana: 46, dmg: 46, n: 15, r: 9.5, splash: 2.9, dur: 4.5, price: 900, d: 'Fifteen pillars of judgement, one after another.' }
});
// ---- the Spellblade, and the punch every other school carries
Object.assign(SPELLS, {
  bladecombo: { name: 'Blade Combo', el: 'blade', cat: 'pri', kind: 'swing', cd: .44, mana: 2, dmg: 25, range: 3.7, ang: 1.15, kb: 2.5, d: 'Hold for three cuts in a row. The third comes straight down and hits half again as hard.' },
  crescent: { name: 'Crescent Cut', el: 'blade', cat: 'pri', kind: 'bolt', cd: .6, mana: 6, dmg: 19, speed: 40, r: .7, look: 'slash', roll: [.2, -.5, .6, -.15], price: 200, d: 'Every swing throws a small blade of light. Weaker than steel, but it reaches.' },
  flurry: { name: 'Flurry', el: 'blade', cat: 'pri', kind: 'swing', cd: .2, mana: 2.2, dmg: 11, range: 3.2, ang: .85, kb: .6, fast: 1, price: 200, d: 'Hold for a blur of short cuts. Nobody walks out of it unmarked.' },
  moonslash: { name: 'Moon Slash', el: 'blade', cat: 'off', kind: 'bolt', cd: 5.5, mana: 18, dmg: 40, speed: 32, r: 1.3, look: 'slash', roll: [.12], pierce: 1, kb: 6, price: 0, d: 'Throw a wide crescent of light that passes through everyone in its way.' },
  crossslash: { name: 'Cross Slash', el: 'blade', cat: 'off', kind: 'bolt', cd: 8, mana: 24, dmg: 27, speed: 44, r: 1, count: 2, spread: 0, look: 'slash', roll: [.79, -.79], pierce: 1, kb: 4, price: 300, d: 'Two slashes thrown as one. Both can land.' },
  earthsplit: { name: 'Earthsplitter', el: 'blade', cat: 'off', kind: 'fissure', cd: 9, mana: 26, dmg: 46, len: 19, w: 1.7, launch: 5, price: 300, d: 'Bring the sword down and send the cut running along the floor.' },
  whirlwind: { name: 'Whirlwind', el: 'blade', cat: 'off', kind: 'aura', cd: 11, mana: 26, dmg: 46, dps: 1, r: 3.6, dur: 2.6, spin: 1, haste: 1.2, price: 350, d: 'Spin with the blade out and keep moving. Everything beside you gets cut.' },
  bladehalo: { name: 'Blade Halo', el: 'blade', cat: 'off', kind: 'orbit', cd: 13, mana: 28, dmg: 18, n: 5, rad: 2.7, dur: 8, look: 'sword', block: 1, price: 350, d: 'Five swords circle you. They cut whoever comes close and knock spells out of the air.' },
  parry: { name: 'Parry', el: 'blade', cat: 'def', kind: 'parry', cd: 3.2, mana: 8, dur: .6, price: 0, d: 'For a heartbeat, turn aside everything from the front. Spells fly back at their caster, close attackers stagger, and your next strike hits half again as hard. Ultimates cannot be parried.' },
  runeguard: { name: 'Runed Guard', el: 'blade', cat: 'def', kind: 'shield', cd: 13, mana: 20, amt: 62, dur: 5, reflect: .35, price: 300, d: 'Runes along the blade soak up damage and answer a third of it.' },
  clearcut: { name: 'Clearing Cut', el: 'blade', cat: 'def', kind: 'repulse', cd: 12, mana: 22, dmg: 24, r: 6, kb: 15, price: 300, d: 'One full turn of the sword. Throws everyone back and returns their shots.' },
  dashcut: { name: 'Dash Cut', el: 'blade', cat: 'util', kind: 'dash', cd: 6.5, mana: 14, dmg: 30, spd: 33, time: .32, kb: 5, price: 300, d: 'Be on the other side of them before they notice the cut.' },
  starfall: { name: 'Falling Strike', el: 'blade', cat: 'util', kind: 'leap', cd: 9, mana: 20, dmg: 40, r: 4.4, kb: 9, price: 300, d: 'Leap high and come down sword first.' },
  thousandcuts: { name: 'Thousand Cuts', el: 'blade', cat: 'ult', kind: 'cuts', cd: 40, mana: 45, dmg: 13.5, r: 6.5, n: 18, dur: 2.1, st: ['slow', .6, .55], price: 900, d: 'Pick a spot. The air there fills with the sword.' },
  heavenfall: { name: 'Heavenfall', el: 'blade', cat: 'ult', kind: 'meteor', cd: 40, mana: 45, dmg: 112, r: 6.8, delay: 1.3, kb: 15, st: ['stun', .9, 1], price: 900, d: 'A sword the size of a tower drops out of the sky.' },
  punch: { name: 'Punch', el: 'arcane', cat: 'innate', kind: 'punch', cd: .6, mana: 0, dmg: 10, range: 2.3, kb: 4, price: 0, d: 'A quick left hook.' }
});
// ---- time
Object.assign(SPELLS, {
  secondhand: { name: 'Second Hand', el: 'time', cat: 'pri', kind: 'bolt', cd: .42, mana: 4, dmg: 19, speed: 58, r: .26, look: 'hand', third: ['slow', 1.6, .55], d: 'A fast dart shaped like a clock hand. Every third hit on the same enemy slows them.' },
  echobolt: { name: 'Echo Bolt', el: 'time', cat: 'pri', kind: 'bolt', cd: .85, mana: 7, dmg: 24, speed: 46, r: .3, look: 'hand', echo: 1, price: 200, d: 'Fires, then fires again from the same spot a second later, whether you are still there or not.' },
  pendulum: { name: 'Pendulum', el: 'time', cat: 'pri', kind: 'bolt', cd: .8, mana: 7, dmg: 23, speed: 44, r: .42, boom: .5, pierce: 1, look: 'gear', price: 200, d: 'A brass cog that swings out, cuts through everyone and swings back.' },
  age: { name: 'Age', el: 'time', cat: 'off', kind: 'bolt', cd: 8, mana: 20, dmg: 12, speed: 34, r: .4, home: 3.5, look: 'glass', st: ['age', 4.6, 2.6], price: 300, d: 'A curse that starts gently and hurts more with every tick until it runs out.' },
  delayedblow: { name: 'Delayed Blow', el: 'time', cat: 'off', kind: 'bolt', cd: 10, mana: 24, dmg: 18, speed: 44, r: .4, look: 'gear', st: ['mark', 3, .5], price: 300, d: 'Marks an enemy for three seconds, then deals half of everything they took in that time once more.' },
  hourglass: { name: 'Hourglass', el: 'time', cat: 'off', kind: 'zone', cd: 10, mana: 24, dmg: 15, r: 4.8, dur: 5.5, delay: .3, st: ['slow', .7, .5], slowShots: 1, price: 0, d: 'Falling sand slows enemies to half speed, and their spells to a crawl.' },
  chime: { name: 'Midnight Chime', el: 'time', cat: 'off', kind: 'ring', cd: 9, mana: 24, dmg: 38, r: 11, st: ['slow', 2, .5], price: 300, d: 'The twelfth bell rolls out along the floor and slows whoever it passes. Enemies can jump it.' },
  gears: { name: 'Loose Gears', el: 'time', cat: 'off', kind: 'orbit', cd: 13, mana: 26, dmg: 16, n: 4, rad: 2.6, dur: 8, look: 'gear', block: 1, price: 350, d: 'Four cogs circle you, grinding whoever comes close and stopping spells.' },
  frozenhour: { name: 'Frozen Hour', el: 'time', cat: 'def', kind: 'field', cd: 15, mana: 28, r: 4.6, dur: 3, price: 0, d: 'A dome where nobody can be hurt. Spells that enter hang in the air and fly on when it ends. Everyone inside moves at half speed.' },
  rewind: { name: 'Rewind', el: 'time', cat: 'def', kind: 'rewind', cd: 16, mana: 24, heal: 90, price: 350, d: 'Go back to where you stood three seconds ago, with the health you had then.' },
  borrowed: { name: 'Borrowed Time', el: 'time', cat: 'def', kind: 'borrow', cd: 14, mana: 20, dur: 3, price: 300, d: 'For three seconds, damage waits. Afterwards you pay back three quarters of it slowly, with time to heal.' },
  skip: { name: 'Skip', el: 'time', cat: 'util', kind: 'blink', cd: 6, mana: 14, dist: 8, price: 300, d: 'Miss out half a second and arrive where you were going. Passes through people, not walls.' },
  fastforward: { name: 'Fast Forward', el: 'time', cat: 'util', kind: 'forward', cd: 15, mana: 20, dur: 4, val: 1.35, skip: 2.5, ally: 9, price: 300, d: 'You and nearby allies run faster and take 2.5 seconds off every recharge.' },
  stopworld: { name: 'Stop the World', el: 'time', cat: 'ult', kind: 'stopworld', cd: 42, mana: 45, dmg: 10, r: 11, dur: 2, price: 900, d: 'Every enemy near you, and every spell of theirs, stops for two seconds. Stopped enemies take less than half damage.' },
  paradox: { name: 'Paradox', el: 'time', cat: 'ult', kind: 'paradox', cd: 38, mana: 45, dur: 5, hp: 130, price: 900, d: 'A second you steps out and fights on its own for five seconds, using every spell you carry except ultimates.' }
});
const SPELL_IDS = Object.keys(SPELLS);
SPELL_IDS.forEach((id, i) => { SPELLS[id].id = id; SPELLS[id].i = i; });
Object.assign(GLYPH, {
  ring: 'M12 3a9 9 0 1 0 .1 0zM12 8a4 4 0 1 0 .1 0z', mine: 'M12 6a6 6 0 1 0 .1 0zM12 3V0M12 21v3M3 12H0M21 12h3M12 9v6M9 12h6', curtain: 'M3 3h18M5 3c0 6-2 12 0 18M10 3c0 6-2 12 0 18M15 3c0 6-2 12 0 18M20 3c0 6-2 12 0 18', stream: 'M1 6h6M4 12h8M1 18h6M10 6h4M15 12h4M10 18h4M17 6h6M17 18h6', breath: 'M2 12c6-1 8-8 20-9-4 4-4 6 0 9-4 3-4 5 0 9-12-1-14-8-20-9z', rocket: 'M12 1c4 4 5 9 3 14H9C7 10 8 5 12 1zM9 11l-4 5h4M15 11l4 5h-4M10 18l-1 5M14 18l1 5M12 18v5', rain: 'M4 2v7M10 5v7M16 2v7M21 6v6M3 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM11 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  disc: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM12 10a2 2 0 1 0 .1 0z', dots: 'M6 6a2 2 0 1 0 .1 0zM16 4a2 2 0 1 0 .1 0zM12 11a2.500 2.500 0 1 0 .1 0zM5 16a2 2 0 1 0 .1 0zM18 14a2 2 0 1 0 .1 0z', orbs: 'M12 7a5 5 0 1 0 .1 0zM12 1v3M12 20v3M2 6l3 2M19 16l3 2M2 18l3-2M19 8l3-2', cube: 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10', lift: 'M5 22V11h14v11M3 22h18M12 8V1M8 5l4-4 4 4', fly: 'M12 8v10M12 8c-6-6-10-4-9 0s6 4 9 2c3 2 8 2 9-2s-3-6-9 0zM10 20l2 3 2-3', hook: 'M4 2v3M4 8v3M4 14c0 6 4 8 8 8s8-3 8-8v-2l-4 4M20 12l3 4', ghost: 'M5 21V10a7 7 0 0 1 14 0v11l-3-3-2 3-2-3-2 3-2-3zM9 10v1M15 10v1', lantern: 'M9 5a3 3 0 0 1 6 0M7 5h10l2 4v9l-3 4H8l-3-4V9zM12 10c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 2-3 3-6z',
  giant: 'M9 2h6v5H9zM5 8h14l2 7h-4v7h-4v-5h-2v5H7v-7H3z', bounce: 'M2 6c2 0 4 8 5 14 1-8 3-12 5-12s4 5 5 12c1-5 2-7 5-8', mushroom: 'M2 12C2 6 6 2 12 2s10 4 10 10zM9 12v8c0 2 6 2 6 0v-8M8 7v1M14 5v1M17 9v1', ray: 'M1 23L20 4M14 2l8 8M23 1l-3 3M4 14l6 6', bubble: 'M12 2a10 10 0 1 0 .1 0zM7 9c1-2 2-3 4-3', geyser: 'M12 22V8M8 22c0-8-1-12-5-14M16 22c0-8 1-12 5-14M12 8c-1-3-2-5 0-7 2 2 1 4 0 7M4 22h16', fish: 'M2 12c5-7 12-7 16 0-4 7-11 7-16 0zM18 12l5-5v10zM7 11v.1', moon: 'M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z', planet: 'M12 6a6 6 0 1 0 .1 0zM2 17C-1 14 20 4 22 7c2 2-17 13-20 10z', crown: 'M3 18L1 6l6 5 5-8 5 8 6-5-2 12zM3 21h18'
});
Object.assign(ICON, {
  emberstream: 'stream', dragonbreath: 'breath', firering: 'ring', flamemine: 'mine', magma: 'spikes', immolate: 'storm', firewall: 'curtain', blastoff: 'rocket', rainoffire: 'rain',
  rimedisc: 'disc', hailburst: 'dots', icespikes: 'spikes', frozenorb: 'orbs', coldsnap: 'stasis', iceblock: 'cube', frostarmor: 'shield', icepillar: 'lift', absolutezero: 'clock',
  bonespear: 'lance', graveflies: 'fly', corpseburst: 'spore', soulchains: 'hook', skullring: 'ring', shroud: 'ghost', soullantern: 'lantern', wraithwalk: 'boot', bonelord: 'crown',
  rockshards: 'shard', rollingstone: 'bounce', shatterring: 'ring', slab: 'pillar', quicksand: 'whirl', rampart: 'pillars', elevator: 'lift', golem: 'giant',
  arclash: 'beam', balllightning: 'bounce', thunderbolt: 'pillar', stormorb: 'orbs', shockmine: 'mine', windwall: 'curtain', stormeye: 'whirl', updraft: 'rocket', stormking: 'crown',
  razorleaf: 'disc', bramblebomb: 'dots', brambles: 'spikes', vinelash: 'hook', wasps: 'fly', hedge: 'wall', bouncebloom: 'mushroom', overgrowth: 'spore',
  binary: 'dots', densematter: 'cube', fallingmoon: 'moon', tractor: 'hook', gravitywell: 'whirl', moons: 'ring', foldspace: 'blink', planetfall: 'planet',
  waterjet: 'breath', bubbles: 'bubble', geyser: 'geyser', krakengrasp: 'hook', shoal: 'fish', waterfall: 'curtain', surf: 'boot', kraken: 'root',
  gaze: 'beam', crawlingeye: 'bounce', tendrils: 'root', darkstar: 'orbs', realitytear: 'ray', hunger: 'fang', slither: 'dash', shades: 'ghost',
  blessedhammer: 'hammer', smite: 'bolt', truthring: 'ring', sunbeam: 'ray', blindinglight: 'nova', faithwall: 'curtain', blessing: 'boot', heavenswrath: 'rain'
});
ICON.quake = 'spikes'; ICON.worldbreaker = 'nova'; ICON.landslide = 'dots'; ICON.choir = 'rain'; ICON.overgrowth = 'pillars'; ICON.tsunami = 'nova'; ICON.unmaking = 'hole'; ICON.krakenguard = 'kraken'; ICON.dawntower = 'tower';
Object.assign(GLYPH, {
  tower: 'M8 23l1-13h6l1 13M7 10l2-4h6l2 4M6 23h12M12 6V3M12 1v.1M4 5L2 3M20 5l2-2M3 10H1M21 10h2M12 14v5',
  sword: 'M21 2l-1 5L9 18l-3-3L17 4zM4 13l7 7M7 17l-4 4M2 20l2 2', swords: 'M3 2l12 13-2 2L2 5zM21 2L9 15l2 2L22 5zM3 16l5 5M21 16l-5 5M5 19l-3 3M19 19l3 3', slash: 'M3 20C15 20 21 13 21 3c-4 8-9 13-18 17zM8 22c8-1 13-5 15-11', cross: 'M2 21C10 17 17 10 21 2 19 11 12 19 2 21zM22 21C14 17 7 10 3 2c2 9 9 17 19 19z', flurry: 'M2 7C8 7 14 5 21 1M2 13c7 0 13-2 20-7M3 19c7 0 13-2 20-7M9 23c5-1 9-2 13-5', parry: 'M4 21L18 7l3-5-5 3L2 19zM3 6l6 6M13 16l6 6M2 9l3-4 4-2', fist: 'M5 10V7a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v2a2 2 0 0 1 3 1v6c0 4-3 7-7 7s-8-2-8-6zM5 12h8M9 7v4M13 6v5M17 8v4', skysword: 'M12 23l-3-6V4h6v13zM6 5h12M12 4V0M3 20l3 2M21 20l-3 2'
});
Object.assign(ICON, { bladecombo: 'sword', crescent: 'slash', flurry: 'flurry', moonslash: 'slash', crossslash: 'cross', earthsplit: 'spikes', whirlwind: 'whirl', bladehalo: 'swords', parry: 'parry', runeguard: 'shield', clearcut: 'ring', dashcut: 'dash', starfall: 'leap', thousandcuts: 'swords', heavenfall: 'skysword', punch: 'fist' });
Object.assign(GLYPH, {
  hourglass: 'M5 2h14M5 22h14M7 2c0 6 4 7 5 10-1 3-5 4-5 10M17 2c0 6-4 7-5 10 1 3 5 4 5 10M9 19l3-3 3 3', rewind: 'M3 4v6h6M3.500 10A9 9 0 1 1 3 14M12 7v5l3 3', gear: 'M12 8a4 4 0 1 0 .1 0zM12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M20 4l-3 3M7 17l-3 3', echo: 'M2 12h11M9 7l5 5-5 5M16 5c3 4 3 10 0 14M20 3c4 6 4 12 0 18', forward: 'M3 5l8 7-8 7zM12 5l8 7-8 7zM22 5v14', pausedome: 'M2 20a10 12 0 0 1 20 0zM10 11v6M14 11v6', twin: 'M8 3a3 3 0 1 0 .1 0zM3 21c0-8 2-11 5-11s5 3 5 11M16 3a3 3 0 1 1-.1 6M15 10c4-1 6 3 6 11', pausebig: 'M12 2a10 10 0 1 0 .1 0zM9 8v8M15 8v8', hand: 'M4 20L17 7M20 4l-7 2 5 5zM4 20a2 2 0 1 0 .1 0', bell: 'M5 17c2-2 2-5 2-8a5 5 0 0 1 10 0c0 3 0 6 2 8zM10 20a2 2 0 0 0 4 0M2 8c0-2 1-4 2-5M22 8c0-2-1-4-2-5'
});
Object.assign(ICON, { secondhand: 'hand', echobolt: 'echo', pendulum: 'gear', age: 'hourglass', delayedblow: 'clock', hourglass: 'hourglass', chime: 'bell', gears: 'gear', frozenhour: 'pausedome', rewind: 'rewind', borrowed: 'clock', skip: 'forward', fastforward: 'forward', stopworld: 'pausebig', paradox: 'twin' });
