// ============================================================ THREE MORE SCHOOLS: Riftwalker, Painter and Cardsharp. Names, numbers and pictures only.
// What they do is in 86_zz6rift.js (and 86_zz6window.js for the view through a door), 86_zz7paint.js and 86_zz8cards.js. Their class select scenes are in 93_scenes7.js
Object.assign(EL, {
  rift: { c: '#4dffb8', c2: '#f0d8ff', dk: '#2a1255' },
  paint: { c: '#d57ad0', c2: '#ffe08a', dk: '#4a2a72' },
  card: { c: '#ffc933', c2: '#ff5a66', dk: '#0c4028' }
});
for (const k of ['rift', 'paint', 'card']) {
  EL[k].l = colLin(EL[k].c);
  EL[k].l2 = colLin(EL[k].c2);
  EL[k].ld = colLin(EL[k].dk);
}

Object.assign(SCHOOLS, {
  rift: { name: 'Riftwalker', blurb: 'Tears two doors in the world and joins them. You can see through them, walk through them and shoot through them, and so can everybody else. Fall into one and you come out of the other just as fast.', start: ['riftshard', 'trapdoor', 'riftdoors'], spd: 1.03 },
  paint: { name: 'Painter', blurb: 'Fights with a brush as tall as a wizard. Red, blue and yellow each have a key of their own, and what they spill stays on the floor. Red burns, blue slides, yellow bounces. Paint one over another to mix them: orange sticks, purple blinds, green heals.', start: ['broadstroke_red', 'broadstroke_blue', 'broadstroke_yellow', 'canvas'], hp: 15, spd: 1.03 },
  card: { name: 'Cardsharp', blurb: 'Every throw deals you a card. Build a hand as close to 21 as you can and your next attack hits that much harder, or go over and start again. Then pull the lever on the machine in the sky, and the whole arena turns against the other side.', start: ['cardthrow', 'bigdice', 'doubleup'], spd: 1.03 }
});

// pud: the paint a spell leaves, as [colour, radius, seconds]. col 'brush' means whichever colour it was cast in
Object.assign(SPELLS, {
  // ---- rift
  riftshard: { name: 'Rift Shard', el: 'rift', cat: 'pri', kind: 'bolt', cd: .52, mana: 5, dmg: 21, speed: 60, r: .32, look: 'riftshard', price: 200, d: 'A splinter of somewhere else. Like every shot, it goes in one of your doors and out of the other.' },
  shortcut: { name: 'Shortcut', el: 'rift', cat: 'pri', kind: 'bolt', cd: .7, mana: 6, dmg: 24, speed: 46, r: .34, skip: .16, skipR: 34, look: 'riftshard', price: 200, d: 'It leaves the world just past your hand and comes back beside the enemy you were aiming at. Your aim has to be close.' },
  papersky: { name: 'Cut the Air', el: 'rift', cat: 'pri', kind: 'slit', cd: .82, mana: 7, dmg: 30, range: 30, w: .4, price: 200, d: 'One thin cut, all the way across the room. It is there before they are.' },
  trapdoor: { name: 'Trapdoor', el: 'rift', cat: 'off', kind: 'burst', cd: 10, mana: 26, dmg: 34, r: 2.8, delay: .6, up: 13, price: 300, d: 'The floor opens under them, and it comes out a long way up. Gravity does the rest.' },
  manydoors: { name: 'From All Sides', el: 'rift', cat: 'off', kind: 'manydoors', cd: 10, mana: 26, dmg: 11.5, n: 7, r: 4.6, speed: 40, price: 350, d: 'Seven small doors open in a ring around the spot you point at. Something comes out of every one of them.' },
  longarm: { name: 'Long Arm', el: 'rift', cat: 'off', kind: 'longarm', cd: 9, mana: 22, dmg: 44, range: 38, kb: 16, price: 300, d: 'Punch into a door. Your fist comes out behind them, and knocks them toward you.' },
  swapplaces: { name: 'Swap Places', el: 'rift', cat: 'off', kind: 'swapplaces', cd: 12, mana: 22, dmg: 24, range: 36, price: 350, d: 'You are there now, and they are here. Best done while standing somewhere terrible.' },
  slamdoor: { name: 'Slam the Door', el: 'rift', cat: 'off', kind: 'burst', cd: 10, mana: 28, dmg: 56, r: 3, delay: .75, st: ['stun', .6, 1], price: 350, d: 'A door the size of a house opens flat above them, and shuts.' },
  swallow: { name: 'Swallow', el: 'rift', cat: 'def', kind: 'swallow', cd: 13, mana: 24, r: 1.9, dur: 2.6, most: 8, price: 300, d: 'Hold a door in front of you. It eats every enemy shot that reaches it, then you give them all back at once.' },
  elsewhere: { name: 'Elsewhere', el: 'rift', cat: 'def', kind: 'elsewhere', cd: 17, mana: 24, dur: 1.5, heal: 34, price: 300, d: 'Step out of the world for a moment. Nothing can find you there, and you come back mended.' },
  foldedspace: { name: 'Folded Space', el: 'rift', cat: 'def', kind: 'shield', cd: 13, mana: 22, amt: 60, dur: 6, back: ['float', .7, 1], price: 300, d: 'Soaks up damage. Whoever strikes it finds that the floor is not where they left it.' },
  riftdoors: { name: 'Two Doors', el: 'rift', cat: 'util', kind: 'riftdoors', cd: 2.2, mana: 12, range: 48, dur: 45, price: 300, d: 'Put a door on the wall, floor or ceiling you point at. The next one is its other end. People and attacks go through, from either side and on either team. Summons do not attack through them.' },
  sidestep: { name: 'Sidestep', el: 'rift', cat: 'util', kind: 'blink', cd: 8.5, mana: 18, dist: 12, dmg: 24, r: 3.8, price: 300, d: 'Out here, in there. The edges are sharp for anyone standing too close.' },
  wrongtrain: { name: 'The Wrong Train', el: 'rift', cat: 'ult', kind: 'wrongtrain', cd: 42, mana: 45, dmg: 108, w: 4.4, h: 5, len: 60, speed: 34, delay: .9, price: 900, d: 'Open a door onto a railway, somewhere else, at exactly the wrong moment.' },
  nowhere: { name: 'Nowhere', el: 'rift', cat: 'ult', kind: 'nowhere', cd: 42, mana: 45, dmg: 46, dmg2: 58, r: 7.5, delay: .9, away: 1.7, up: 17, price: 900, d: 'Everyone in the circle stops being here. A little later they come back, a very long way up.' },

  // ---- paint
  broadstroke: { name: 'Broad Stroke', el: 'paint', cat: 'pri', kind: 'stroke', family: 1, cd: .56, mana: 6, dmg: 27, range: 4.4, ang: 1.05, kb: 3, throws: 'flungpaint', price: 200, d: 'A full swing of the brush. It hits hard up close and flings a blade of paint at everyone further away. All three colours use it, but yellow throws people up instead of hurting them.' },
  flick: { name: 'Flick', el: 'paint', cat: 'pri', kind: 'bolt', family: 1, cd: .6, mana: 6, dmg: 7.5, speed: 52, r: .26, g: 5, count: 3, spread: .035, pud: ['brush', 1.3, 2], look: 'gob', price: 200, d: 'Three fat drops off the end of the brush, and one small puddle where they land. All three colours use it, but yellow throws people up instead of hurting them.' },
  splatterjet: { name: 'Splatter', el: 'paint', cat: 'pri', kind: 'bolt', family: 1, cd: .16, mana: 2, dmg: 6.6, speed: 62, r: .2, g: 3, jit: .03, look: 'gob', price: 200, d: 'Hold to shake paint everywhere. Mostly over them. All three colours use it, but yellow throws people up instead of hurting them.' },
  redbucket: { name: 'Bucket of Red', el: 'paint', cat: 'off', kind: 'bolt', cd: 8.5, mana: 24, dmg: 40, speed: 29, r: .42, g: 14, zero: 14, lob: 1, splash: 3.2, st: ['burn', 2.5, 7], pud: ['red', 3.4, 6], look: 'bucketR', price: 300, d: 'Hot red, bucket and all. Whoever stands in it burns.' },
  bluebucket: { name: 'Bucket of Blue', el: 'paint', cat: 'off', kind: 'bolt', cd: 8.5, mana: 22, dmg: 32, speed: 29, r: .42, g: 14, zero: 14, lob: 1, splash: 3.4, st: ['slow', 1.6, .55], pud: ['blue', 3.8, 7], look: 'bucketB', price: 300, d: 'Slippery blue. Enemies slide about in it and your friends skate across it. Over red it blinds, over yellow it heals your team.' },
  yellowbucket: { name: 'Bucket of Yellow', el: 'paint', cat: 'off', kind: 'bolt', cd: 8.5, mana: 22, dmg: 0, popup: 1, speed: 29, r: .42, g: 14, zero: 14, lob: 1, splash: 3.2, pud: ['yellow', 3.4, 7], look: 'bucketY', price: 300, d: 'Bouncy yellow. It does no damage, but throws every enemy it hits straight up, and your friends jump much higher in it. Over red it turns to glue.' },
  stilllife: { name: 'Still Life', el: 'paint', cat: 'off', kind: 'burst', cd: 11, mana: 28, dmg: 38, r: 2.7, delay: .7, st: ['stun', 1.3, 1], price: 350, d: 'A gold frame drops over them, and for a moment they are a picture. They do not get to choose the pose.' },
  underline: { name: 'Underline', el: 'paint', cat: 'off', kind: 'fissure', cd: 9, mana: 24, dmg: 42, len: 20, w: 1.8, launch: 7, price: 300, d: 'One long wet line across the floor that throws up everyone standing on it. It leaves three puddles of three colours.' },
  canvas: { name: 'Blank Canvas', el: 'paint', cat: 'def', kind: 'canvas', cd: 13, mana: 22, w: 8.5, h: 4, dur: 7.5, price: 300, d: 'Stand a huge canvas on the floor. Enemy shots splash on it and stay there. The longer it lasts, the better it looks.' },
  touchup: { name: 'Touch Up', el: 'paint', cat: 'def', kind: 'touchup', cd: 15, mana: 28, heal: 21, r: 4.8, dur: 6, price: 300, d: 'Pour out a pool of good green. It heals you and every ally who stands in it.' },
  thickcoat: { name: 'Thick Coat', el: 'paint', cat: 'def', kind: 'shield', cd: 13, mana: 22, amt: 62, dur: 6, burst: 24, br: 4.6, price: 300, d: 'Three coats, still wet. It soaks up damage and splashes all over everyone close when it goes.' },
  painteddoor: { name: 'Painted Door', el: 'paint', cat: 'util', kind: 'blink', cd: 9, mana: 18, dist: 12, price: 300, d: 'Paint a door. Go through it. Nobody else can, because it is only a painting.' },
  longstroke: { name: 'Long Stroke', el: 'paint', cat: 'util', kind: 'dash', cd: 8, mana: 16, dmg: 26, spd: 33, time: .38, kb: 9, price: 300, d: 'Lean on the brush and go. It leaves a slippery blue trail behind you.' },
  masterpiece: { name: 'Masterpiece', el: 'paint', cat: 'ult', kind: 'masterpiece', cd: 42, mana: 45, dmg: 104, w: 8, len: 50, delay: 1, speed: 46, price: 900, d: 'A brush the size of a tower comes down out of the clouds and does the whole floor in one stroke.' },
  dripwork: { name: 'Action Painting', el: 'paint', cat: 'ult', kind: 'rain', cd: 40, mana: 45, dmg: 19, n: 18, r: 9.5, splash: 3, dur: 4.5, price: 900, d: 'It is about the feeling. Eighteen buckets of feeling, from a great height, in every colour.' },

  // ---- card
  cardthrow: { name: 'Card Throw', el: 'card', cat: 'pri', kind: 'bolt', cd: .5, mana: 5, dmg: 21, speed: 64, r: .3, deal: 1, look: 'card', price: 200, d: 'A steel-edged playing card, thrown flat. Every throw also deals one to your hand, until it stands at 17 or more.' },
  cardfan: { name: 'Fan Them Out', el: 'card', cat: 'pri', kind: 'bolt', cd: .76, mana: 7, dmg: 6.8, speed: 52, r: .24, count: 5, spread: 0, fly: [[0, 0], [-.025, 0], [.025, 0], [-.05, 0], [.05, 0]], deal: 1, look: 'card', price: 200, d: 'Five cards in a flat fan. All of them hit up close. Each fan deals you one card.' },
  riffle: { name: 'Riffle', el: 'card', cat: 'pri', kind: 'bolt', cd: .17, mana: 2.1, dmg: 7, speed: 66, r: .2, jit: .024, deal: .34, look: 'card', price: 200, d: 'Hold to empty the deck at somebody. It deals you a card for every three you throw.' },
  bigdice: { name: 'Roll the Bones', el: 'card', cat: 'off', kind: 'bigdice', cd: 9, mana: 26, dmg: 5, rolls: [35, 104], cap: 120, r: 3.8, delay: .85, price: 300, d: 'Two dice as tall as you are. The higher they land, the harder they hit, and doubles hit harder still.' },
  aceofspades: { name: 'Ace of Spades', el: 'card', cat: 'off', kind: 'burst', cd: 9.5, mana: 28, dmg: 60, r: 2.9, delay: .7, launch: 6, price: 350, d: 'It comes down edge first.' },
  pickup52: { name: 'Fifty-Two Pickup', el: 'card', cat: 'off', kind: 'pickup52', cd: 10, mana: 26, dmg: 44, r: 6.8, kb: 13, price: 300, d: 'Want to see a trick? The whole deck goes off in every direction at once.' },
  roulette: { name: 'Roulette', el: 'card', cat: 'off', kind: 'roulette', cd: 13, mana: 28, dmg: 26, r: 5.2, dur: 5.6, n: 4, price: 350, d: 'A wheel spins under their feet. Every time the ball drops, red burns them and black throws them. Now and then it is green.' },
  joker: { name: 'The Joker', el: 'card', cat: 'off', kind: 'bolt', cd: 11, mana: 26, dmg: 36, speed: 46, r: .5, st: ['dance', 1.3, 1], look: 'joker', price: 350, d: 'One big card, thrown dead straight and laughing all the way. Whoever it hits has to dance.' },
  cardhouse: { name: 'House of Cards', el: 'card', cat: 'def', kind: 'cardhouse', cd: 13, mana: 22, w: 8, h: 4.2, dur: 7, dmg: 30, price: 300, d: 'Three storeys of giant cards. It stops everything, right up to the moment that it falls down on somebody.' },
  doubleup: { name: 'Double or Nothing', el: 'card', cat: 'def', kind: 'shield', cd: 13, mana: 22, amt: 56, dur: 5, win: 42, price: 300, d: 'A shield, and a bet. If it is still standing when time runs out, you win the same again as health.' },
  fold: { name: 'Fold', el: 'card', cat: 'def', kind: 'fold', cd: 16, mana: 22, dur: 3, val: 1.2, heal: 26, price: 300, d: 'Turn into a card, turn sideways, and be very hard to see. You mend a little, and you keep your hand.' },
  cutdeck: { name: 'Cut the Deck', el: 'card', cat: 'util', kind: 'blink', cd: 9, mana: 18, dist: 12, price: 300, d: 'The card you were is on the floor. The card you are is over there.' },
  highroller: { name: 'High Roller', el: 'card', cat: 'util', kind: 'dash', cd: 8, mana: 16, dmg: 28, spd: 32, time: .42, kb: 11, price: 300, d: 'Ride a poker chip the size of a cartwheel straight through them.' },
  jackpot: { name: 'Jackpot', el: 'card', cat: 'ult', kind: 'jackpot', cd: 44, mana: 45, dmg: 30, dur: 11, splash: 3, heal: 9, price: 900, d: 'A slot machine opens in the sky. The picture that comes up twice changes the whole arena in your favour: enemies float, slide, go dark or get chips dropped on them, or your side speeds up or gets paid. Three of a kind lasts nearly twice as long.' },
  royalflush: { name: 'Royal Flush', el: 'card', cat: 'ult', kind: 'royalflush', cd: 40, mana: 45, dmg: 34, last: 78, r: 4.2, n: 5, gap: .34, delay: .7, price: 900, d: 'Ten, jack, queen, king. Then the ace.' },

  // ---- the leavings of other spells. Nobody can buy or equip these
  spitback: { name: 'Swallow', el: 'rift', cat: 'innate', kind: 'bolt', cd: .2, mana: 0, dmg: 20, speed: 58, r: .34, jit: .02, look: 'riftshard', d: 'What Swallow gives back.' },
  flungpaint: { name: 'Broad Stroke', el: 'paint', cat: 'innate', kind: 'bolt', cd: .5, mana: 0, dmg: 19, speed: 40, r: .55, life: .62, look: 'paintblade', pud: ['brush', 1.7, 4], d: 'The paint that leaves the brush.' },
  wetpaint: { name: 'Wet Paint', el: 'paint', cat: 'innate', kind: 'zone', cd: 1, mana: 0, dmg: 14, r: 3, dur: 5, d: 'Paint on the floor.' }
});

// The Painter's main spells are ways of using the brush. Each comes in three colours, and each colour is an attack with a key of its own.
// of: the brushwork it belongs to, which is what is bought and ranked. hue: its colour
const HUES = {
  red: { n: 'Red', c: '#ff2436', c2: '#ffd0c8', dk: '#6a0a18', hit: 'A close hit burns.', d: 'Puddles burn whoever stands in them.' },
  blue: { n: 'Blue', c: '#2f6bff', c2: '#d4e2ff', dk: '#0c2470', hit: 'A close hit slows.', d: 'Enemies slide about in the puddles and your friends skate across them.' },
  yellow: { n: 'Yellow', c: '#ffcf00', c2: '#fff6c4', dk: '#6e5200', hit: 'No damage, but whoever it hits is thrown straight up.', d: 'Puddles bounce enemies and let your friends jump higher.' }
};
const HUE_MIX = { red: 'Over yellow it sticks them down, over blue it blinds.', blue: 'Over red it blinds, over yellow it heals your team.', yellow: 'Over red it sticks them down, over blue it heals your team.' };
const HUE_OF = { broadstroke: 'Stroke', flick: 'Flick', splatterjet: 'Splatter' };
for (const of in HUE_OF) for (const hue in HUES) SPELLS[of + '_' + hue] = Object.assign({}, SPELLS[of], { name: HUES[hue].n + ' ' + HUE_OF[of], family: 0, of, hue, d: (of === 'broadstroke' || hue === 'yellow' ? HUES[hue].hit + ' ' : '') + HUES[hue].d + ' ' + HUE_MIX[hue] });
// yellow does no damage: it throws whoever it hits into the air (see popUp in 86_zz7paint.js)
SPELLS.flungpaint_yellow = Object.assign({}, SPELLS.flungpaint, { of: 'flungpaint' });
for (const id of ['broadstroke_yellow', 'flick_yellow', 'splatterjet_yellow', 'flungpaint_yellow']) { SPELLS[id].dmg = 0; SPELLS[id].popup = 1; }

Object.assign(SCH_ICON, { rift: 'door', paint: 'brush', card: 'cards' });
Object.assign(GLYPH, {
  door: 'M12 1c4 3 6 7 6 11s-2 8-6 11c-4-3-6-7-6-11s2-8 6-11zM12 6v12M9 12h6', slit: 'M21 2L3 22M14 3l3 3M8 14l3 3', hatch: 'M3 9h18L17 5H7zM7 12v3M12 11v5M17 12v3M8 21l4-4 4 4', ringin: 'M12 9a3 3 0 1 0 .1 0zM12 1v5M12 18v5M1 12h5M18 12h5M4 4l4 4M20 4l-4 4M4 20l4-4M20 20l-4-4', arm: 'M2 9h9V6h5l5 4v5l-3 3h-7v-3H2zM15 10h4', swap: 'M3 8h14M17 8l-4-4M17 8l-4 4M21 16H7M7 16l4-4M7 16l4 4', slam: 'M3 3h18v5H3zM12 9v6M8 12l4 4 4-4M3 21h18', gulp: 'M12 3a9 9 0 1 0 .1 0zM12 8a4 4 0 1 0 .1 0zM22 12h-5M20 9l-3 3 3 3', gone: 'M12 2a10 10 0 0 1 10 10M12 22A10 10 0 0 1 2 12M8 9v.1M16 9v.1M9 16h6', doors2: 'M5 3c3 3 3 15 0 18-3-3-3-15 0-18zM19 3c3 3 3 15 0 18-3-3-3-15 0-18zM9 12h6M13 9l3 3-3 3', train: 'M5 4h14v12H5zM5 10h14M8 13v.1M16 13v.1M7 16l-3 5M17 16l3 5M6 19h12',
  brush: 'M21 2L10 13M10 13l-4-1c-3 1-2 6-5 8 5 2 10 1 10-4zM13 10l3 3', strokeA: 'M2 18c6-14 14-15 20-12-7 1-10 5-12 12z', gobs: 'M6 4c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6zM17 2c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6zM12 12c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6z', bucket: 'M4 8h16l-2 13H6zM4 8a8 3 0 0 1 16 0M8 8c0 5 3 5 3 9', frame: 'M2 3h20v18H2zM6 7h12v10H6zM6 15l4-4 3 3 2-2 3 3', line3: 'M2 17c6-3 12 2 20-3M2 12c6-3 12 2 20-3M2 7c6-3 12 2 20-3', easel: 'M4 3h16v11H4zM8 14L5 22M16 14l3 8M12 14v5M8 11l3-4 2 3 2-1 1 2', bigbrush: 'M9 1h6v9H9zM7 10h10v3H7zM7 13c0 5-3 6-5 9h20c-3-3-5-4-5-9', drip: 'M2 3h20v4c-2 0-2 5-4 5s-1-3-3-3-1 9-3 9-1-6-3-6-1 3-3 3-2-8-4-8z',
  cards: 'M3 6l9-3 4 13-9 3zM12 4l8 2-3 14-7-2M9 9v.1', card1: 'M6 2h12v20H6zM12 8l3 4-3 4-3-4z', fan: 'M12 22L3 8l4-3zM12 22L9 3h5zM12 22l5-18 4 3z', dice: 'M2 9l8-3 3 8-8 3zM13 3h8v8h-7M7 10v.1M8 13v.1M17 7v.1M12 21l5-7 5 3-3 5z', spade: 'M12 2c3 5 9 7 9 12a4 4 0 0 1-7 2l2 6H8l2-6a4 4 0 0 1-7-2c0-5 6-7 9-12z', deckburst: 'M10 9h4v6h-4zM12 1v5M12 18v5M2 5l5 4M22 5l-5 4M2 19l5-4M22 19l-5-4', wheel: 'M12 2a10 10 0 1 0 .1 0zM12 8a4 4 0 1 0 .1 0zM12 2v6M12 16v6M2 12h6M16 12h6M5 5l4 4M15 15l4 4', jest: 'M4 14C2 8 4 4 7 3c0 4 3 6 5 8 2-2 5-4 5-8 3 1 5 5 3 11zM4 14h16v4H4zM7 3v.1M17 3v.1', house: 'M3 21L8 12l4 9M12 21l4-9 5 9M6 12h12M8 12l4-9 4 9', bet: 'M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5zM9 9h2v6M15 9l-3 6h4', slots: 'M2 5h17v14H2zM8 5v14M13 5v14M19 9h3V3M5 12v.1M10 12v.1M16 12v.1', crown: 'M3 19h18l1-12-6 5-4-8-4 8-6-5z', chip: 'M12 2a10 10 0 1 0 .1 0zM12 7a5 5 0 1 0 .1 0zM12 2v5M12 17v5M2 12h5M17 12h5'
});
Object.assign(ICON, {
  riftshard: 'shard', shortcut: 'skip', papersky: 'slit', trapdoor: 'hatch', manydoors: 'ringin', longarm: 'arm', swapplaces: 'swap', slamdoor: 'slam', swallow: 'gulp', elsewhere: 'gone', foldedspace: 'shield', riftdoors: 'doors2', sidestep: 'blink', wrongtrain: 'train', nowhere: 'hole', spitback: 'gulp',
  broadstroke: 'strokeA', flick: 'gobs', splatterjet: 'gobs', redbucket: 'bucket', bluebucket: 'bucket', yellowbucket: 'bucket', stilllife: 'frame', underline: 'line3', canvas: 'easel', touchup: 'drop', thickcoat: 'shield', painteddoor: 'door', longstroke: 'dash', masterpiece: 'bigbrush', dripwork: 'drip', flungpaint: 'strokeA', wetpaint: 'drip',
  cardthrow: 'card1', cardfan: 'fan', riffle: 'cards', bigdice: 'dice', aceofspades: 'spade', pickup52: 'deckburst', roulette: 'wheel', joker: 'jest', cardhouse: 'house', doubleup: 'bet', fold: 'gone', cutdeck: 'cards', highroller: 'chip', jackpot: 'slots', royalflush: 'crown'
});

for (const of in HUE_OF) for (const hue in HUES) ICON[of + '_' + hue] = ICON[of];

Object.assign(SKIN.staff.own, {
  rift: { n: 'Key', o: ['Rift key', 'Broken mirror', 'Compass ring', 'Skeleton key'] },
  paint: { n: 'Brush', o: ['Round brush', 'House painter’s brush', 'Fan brush', 'Paint roller', 'Palette knife', 'Giant crayon'] },
  card: { n: 'Deck', o: ['Red deck', 'Midnight deck', 'Gold deck', 'Green felt', 'Haunted deck', 'Rainbow deck'] }
});
