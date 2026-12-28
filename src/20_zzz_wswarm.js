// ============================================================ THE SWARMCALLER: names, numbers and pictures only
// His creatures are in 66_zzzu_swarm.js, what his spells do is in 86_zzz_swarm.js and his class select scene is in 93_scenes_zswarm.js
Object.assign(EL, { swarm: { c: '#d9b23a', c2: '#fff0b0', dk: '#241c10' } });
{ const e = EL.swarm; e.l = colLin(e.c); e.l2 = colLin(e.c2); e.ld = colLin(e.dk); }

Object.assign(SCHOOLS, {
  swarm: { name: 'Swarmcaller', blurb: 'He takes ground and fills it with teeth. Rats hold the floor, bees hold the air, and crows wait for whoever stands still. Three small swarms can be out at once, and any of them is a place for him to come apart and turn up again.', start: ['stingers', 'rattide', 'scatter'], hp: 30 }
});
SKIN.staff.own.swarm = { n: 'Familiars', o: ['Soot', 'Bone white', 'Rust', 'Ash grey', 'Midnight', 'Gilded'] };

// Swarms are kept small, so that three of them never cover a whole hill or flag stand. r is how far one reaches from its nest, in metres, and it never grows with rank
const SWARMS_MOST = 3;       // putting out one more sends the oldest away
const SWARM_TICK = .5;       // seconds between bites
const NEST_WAKE = .55;       // seconds after it is put down before a swarm can bite
const LURE_FAR = 2;          // how far a swarm leans out of its place after somebody stung by the main spell
const FRENZY = { r: 1.2, dmg: 1.5 };

// unit: the kind of nest. dmg: for each bite, not each second. For the crows, still: how long somebody has to dawdle, slow: the speed that counts as dawdling, and linger: how long is too long at any speed
Object.assign(SPELLS, {
  // ---- main spells
  stingers: { name: 'Stinger Stream', el: 'swarm', cat: 'pri', kind: 'bolt', cd: .14, mana: 0, dmg: 7, speed: 68, r: .3, jit: .012, life: .37, look: 'wasp', price: 200, d: 'Hold to pour out a stream of wasps, out to 25 metres. They fly where you aim. Whoever they sting draws your nearest rats or crows a couple of metres toward them.' },
  crowdart: { name: 'Crow Dart', el: 'swarm', cat: 'pri', kind: 'bolt', cd: .92, mana: 0, dmg: 35, speed: 84, r: .32, life: 1, look: 'crowdart', price: 200, d: 'One crow, wings folded, straight at them. Slow to call and hard to forget, and it flies much further than the wasps.' },
  rattoss: { name: 'Rat Toss', el: 'swarm', cat: 'pri', kind: 'bolt', cd: .86, mana: 0, dmg: 29, speed: 52, r: .38, g: 10, zero: 30, lob: 1, splash: 2.5, st: ['slow', .8, .8], look: 'ratball', price: 200, d: 'Throw an armful of rats. They burst where they land, biting and slowing everybody close by.' },

  // ---- swarms that hold a place
  rattide: { name: 'Rat Tide', el: 'swarm', cat: 'off', kind: 'nest', unit: 'swrats', cd: 9, mana: 0, dmg: 14, r: 1.7, dur: 9, reach: 24, st: ['slow', .7, .72], price: 300, d: 'Rats cover a small patch of floor, biting and slowing enemies who stand in it. Jumping keeps you clear of them. Break the nest in the middle and they scatter.' },
  hive: { name: 'Hive', el: 'swarm', cat: 'off', kind: 'hive', unit: 'swhive', cd: 11, mana: 0, dmg: 11, ramp: 3, most: 20, r: 1.7, dur: 9, reach: 24, price: 300, d: 'Sticks to a wall, a ceiling or the floor and fills the air around it with bees. The longer somebody stays among them, the worse the stings get.' },
  murder: { name: 'Murder of Crows', el: 'swarm', cat: 'off', kind: 'nest', unit: 'swcrows', cd: 11, mana: 0, dmg: 25, still: .3, slow: 4.5, linger: .8, again: .9, r: 1.7, tall: 4.4, dur: 8, reach: 24, price: 300, d: 'Crows wheel round a small spot, thick enough to be hard to see through. They dive at any enemy under them who stops, slows down or lingers.' },
  spidernest: { name: 'Spider Nest', el: 'swarm', cat: 'off', kind: 'nest', unit: 'swwebs', cd: 10, mana: 0, dmg: 32, r: 1.2, dur: 25, reach: 24, st: ['root', 1.3, 1], price: 300, d: 'A web across the floor of a doorway. The first enemy through is bitten and held to the spot, and the web is used up.' },
  frenzy: { name: 'Frenzy', el: 'swarm', cat: 'off', kind: 'swfrenzy', cd: 12, mana: 0, dur: 3, price: 350, d: 'Every swarm you have out swells a little and bites half again as hard for three seconds.' },

  // ---- defences
  locusts: { name: 'Locust Curtain', el: 'swarm', cat: 'def', kind: 'locusts', cd: 13, mana: 0, w: 3.8, h: 2.8, hp: 120, dur: 6, price: 300, d: 'A narrow wall of locusts that eats enemy shots. People can walk through it. It thins out as it feeds, and is gone once it has eaten 120 damage.' },
  beetleshell: { name: 'Beetle Shell', el: 'swarm', cat: 'def', kind: 'shield', cd: 13, mana: 0, amt: 52, dur: 5, burst: 26, br: 3, kb: 8, price: 300, d: 'Beetles lock together over you and soak up damage. When the shell breaks or runs out, they burst off in every direction.' },
  mothshroud: { name: 'Moth Shroud', el: 'swarm', cat: 'def', kind: 'moths', cd: 15, mana: 0, dur: 3.5, range: 26, price: 300, d: 'Moths cover the teammate you are looking at, or you if there is nobody. Enemies cannot see them until they attack, but a few loose moths give a careful eye a clue.' },

  // ---- movement
  scatter: { name: 'Scatter', el: 'swarm', cat: 'util', kind: 'scatter', cd: 11, mana: 0, dur: 2, val: 1.5, price: 300, d: 'Burst into rats. For two seconds you are fast, very low to the ground and free of whatever was holding you. You come back together where you stop, or as soon as you cast.' },
  tradeplaces: { name: 'Trade Places', el: 'swarm', cat: 'util', kind: 'tradeplaces', cd: 11, mana: 0, reach: 45, price: 350, d: 'Come apart, and step out of whichever of your swarms is closest to where you are looking. The swarm stays where it is, so nobody knows which one you will use.' },

  // ---- ultimates
  greatswarm: { name: 'The Great Swarm', el: 'swarm', cat: 'ult', kind: 'greatswarm', cd: 42, mana: 0, dmg: 19, r: 2.5, left: 10, lr: 1, stay: 3, dur: 8, val: 1.22, price: 900, d: 'The sky goes dark and for eight seconds you are all of them at once: a living cloud that you steer. It tears at everybody inside and takes half damage, and the ground it crosses stays infested for three seconds.' },
  ratking: { name: 'Rat King', el: 'swarm', cat: 'ult', kind: 'summon', cd: 42, mana: 0, dmg: 36, unit: 'ratking', n: 1, dur: 10.2, price: 900, d: 'Every rat you have climbs onto the next until they are one enormous rat with a crown. It hunts by itself for nine seconds and pounces on whoever is closest.' }
});

Object.assign(SCH_ICON, { swarm: 'swBee' });
Object.assign(GLYPH, {
  swDart: 'M22 12L9 9 2 4l4 7-4 1 4 1-4 7 7-5zM17 11.500v.1',
  swToss: 'M15 8a4 4 0 1 0 .1 0zM2 20c2-7 5-11 9-12M12 17l-3 4M16 18v4M19 16l3 3M18 7l3-3',
  swKing: 'M6 9L4 2l4 3 4-4 4 4 4-3-2 7zM4 21c0-6 3-10 8-10s8 4 8 10zM9 16v.1M15 16v.1M11 19h2',
  swBee: 'M12 8c4 0 5 3 5 7s-2 7-5 7-5-3-5-7 1-7 5-7zM7.500 13h9M7.500 17h9M9.500 8a2.500 2.500 0 0 1 5 0M8 11C2 12 1 5 5 4s4 4 5 5M16 11c6 1 7-6 3-7s-4 4-5 5M10 4L8.500 2M14 4l1.500-2',
  swStream: 'M2 17h5M4 12h4M2 7h5M10 9l5 3-5 3zM18 5l4 2-4 2zM18 15l4 2-4 2z',
  swRat: 'M3 16c0-5 4-8 9-8 4 0 6 2 9 6l-3 3H5c-1 0-2 0-2-1zM15 8.500a2 2 0 1 1 3 2M17.500 13v.1M3 16c-2 1-2 4 1 4h6M9 17v2M15 17v2',
  swHive: 'M12 2v2M8 4h8l3 5H5zM4 9h16v5H4zM5 14h14l-2 4H7zM8 18h8l-2 4h-4zM12 10.500a1.500 1.500 0 1 0 .1 0',
  swCrow: 'M2 8c4-3 7-2 10 3 3-5 6-6 10-3-3 0-4 1-5 4-1 2-3 3-5 3s-4-1-5-3C6 9 5 8 2 8zM12 15l-2 6h4zM12 11V8l2-2',
  swWeb: 'M12 2v20M2 12h20M5 5l14 14M19 5L5 19M12 7l3.500 1.500L17 12l-1.500 3.500L12 17l-3.500-1.500L7 12l1.500-3.500zM12 3.500l6 2.500 2.500 6-2.500 6-6 2.500L6 18l-2.500-6L6 6z',
  swFrenzy: 'M3 5l4 5 2-6 3 6 3-6 2 6 4-5M3 19l4-5 2 6 3-6 3 6 2-6 4 5',
  swWall: 'M4 3v18M20 3v18M7 6l4 1-4 1zM13 5l4 1-4 1zM9 11l4 1-4 1zM15 12l3 1-3 1zM7 16l4 1-4 1zM13 18l4 1-4 1z',
  swBeetle: 'M12 7c5 0 7 3 7 8s-3 7-7 7-7-2-7-7 2-8 7-8zM12 7v15M9 7c0-4 6-4 6 0M10 4L8 2M14 4l2-2M5 12l-3-2M5 17l-3 2M19 12l3-2M19 17l3 2',
  swMoth: 'M12 6v13M12 8C8 2 2 3 2 7c0 5 5 6 10 5 5 1 10 0 10-5 0-4-6-5-10 1zM12 12c-4 0-6 3-5 6 2 2 5 0 5-3 0 3 3 5 5 3 1-3-1-6-5-6zM12 6l-2-3M12 6l2-3',
  swScatter: 'M12 12L4 4M12 12l8-8M12 12L4 20M12 12l8 8M4 9V4h5M15 4h5v5M9 20H4v-5M20 15v5h-5',
  swTrade: 'M5 8a3 3 0 1 0 .1 0zM19 10a3 3 0 1 0 .1 0zM7 6c4-4 8-3 10 1M17 3v4h-4M17 20c-4 3-8 1-10-2M7 21v-4h4',
  swGreat: 'M12 12m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 4C5 4 3 10 5 14M20 12c0-7-7-9-11-6M12 20c7 0 9-6 7-10M4 12c0 7 7 9 11 6M2 4v.1M22 5v.1M21 20v.1M3 21v.1'
});
Object.assign(ICON, {
  stingers: 'swStream', crowdart: 'swDart', rattoss: 'swToss', rattide: 'swRat', hive: 'swHive', murder: 'swCrow', spidernest: 'swWeb', frenzy: 'swFrenzy', locusts: 'swWall',
  beetleshell: 'swBeetle', mothshroud: 'swMoth', scatter: 'swScatter', tradeplaces: 'swTrade', greatswarm: 'swGreat', ratking: 'swKing'
});
