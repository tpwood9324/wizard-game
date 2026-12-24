// ============================================================ THE CARDSHARP: a hand of blackjack, two dice, and a machine in the sky
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], SUITS = ['\u2660', '\u2665', '\u2663', '\u2666'];   // a card is a number from 0 to 51: suit * 13 + rank
const rankOf = k => k % 13, suitOf = k => Math.floor(k / 13), redSuit = k => suitOf(k) % 2 === 1;
// Every throw deals a card, and the hand counts toward 21: pictures are ten, an ace is eleven or one. At 17 it stands and waits.
// The next attack hits harder the closer it got. Over 21 is bust, and a new hand begins
const STAND_ON = 17;
function handTotal(h) {
  let n = 0, aces = 0;
  for (const k of h || []) { const r = rankOf(k); n += r === 12 ? 11 : Math.min(10, r + 2); if (r === 12) aces++; }
  while (n > 21 && aces) { n -= 10; aces--; }
  return n;
}
const handBoost = n => n >= 21 ? 2 : n >= STAND_ON ? 1.3 + (n - STAND_ON) * .1 : 1 + n * .01;
const spends = sp => sp.el === 'card' && !!sp.dmg && (sp.cat === 'off' || sp.kind === 'royalflush');
// how much harder the next attack hits. The caster's machine asks this just before it casts
const handPower = (e, sp) => spends(sp) ? handBoost(handTotal(e.hand)) : 1;
// every machine: what a cast does to the hand. The number that comes with every cast picks the card, so everybody sees the same one
function playHand(e, sp, seed) {
  if (!e.hand) e.hand = [];
  if (sp.deal) {
    if (handTotal(e.hand) >= STAND_ON) return;   // standing
    const was = Math.floor(e.dealt || 0);
    e.dealt = (e.dealt || 0) + sp.deal + 1e-6;
    if (Math.floor(e.dealt) === was) return;
    let k = Math.floor(seeded(seed * 13 + 7)() * 52);
    for (let i = 0; i < 52; i++, k = (k + 17) % 52) {
      if (e.hand.includes(k)) continue;
      const n = handTotal([...e.hand, k]);
      if (e.hand.length < 4 || (n >= STAND_ON && n <= 21)) break;   // a fifth card always finishes the hand
    }
    e.hand.push(k);
    const n = handTotal(e.hand);
    if (n > 21) {
      e.bust = { n, t: T };
      e.hand = [];
      if (e === me) sfx('no', null, .8);
    } else if (n >= STAND_ON) {
      if (n === 21) haWord(e, 'BLACKJACK!', '#ffe27a', '#7a1420');
      if (e === me) sfx(n === 21 ? 'payout' : 'ready', null, n === 21 ? .7 : .6);
    }
    return;
  }
  if (!spends(sp)) return;
  const n = handTotal(e.hand);
  e.hand = [];
  if (n < STAND_ON) return;
  haWord(e, n + '!', '#ffe27a', '#7a1420');
  sfx('chips', e.pos, 1.1, 1 + (n - STAND_ON) * .06);
  if (e === me && n === 21) FX.chroma = Math.max(FX.chroma, .5);
}
const cardName = k => RANKS[rankOf(k)] + SUITS[suitOf(k)];
// the hand in large type above the keys, and a glow on every attack it would make stronger
function drawHand() {
  const on = me && !me.dead && me.school === 'card' && MS && MS.ph === 'fight' && screenNow === 'play';
  show('c21', !!on);
  $('hud').classList.toggle('dealing', !!on);
  if (!on) return;
  const h = me.hand || [], n = handTotal(h), bust = me.bust && T - me.bust.t < 1.1 && !h.length, pct = Math.round((handBoost(n) - 1) * 100);
  const state = bust ? 'bust' : n === 21 ? 'jack' : n >= STAND_ON ? 'stand' : 'low';
  const says = bust ? 'Bust! New hand' : n === 21 ? 'Blackjack! Next attack hits double' : n >= STAND_ON ? `Next attack +${pct}%` : n ? `Next attack +${pct}%. Keep throwing for ${STAND_ON} to 21` : 'Throw cards to build toward 21';
  const cards = h.map(k => `<i class="${redSuit(k) ? 'r' : ''}">${cardName(k)}</i>`).join('');
  fill('c21', `<b class="${state}">${bust ? me.bust.n : n}</b><div><span>${cards}</span><small>${says}</small></div>`);
  for (const k of Object.keys(SLOTS)) { const id = me.build.slots[k], lit = !!id && n >= STAND_ON && spends(SPELLS[id]); for (const el of [$('sl-' + k), $('tb-' + k)]) if (el) { el.classList.toggle('loaded', lit); el.classList.toggle('jack', lit && n === 21); } }
}
EACH_FRAME.push(() => drawHand());

// ============================================================ THE DECK
const BACKS = [['#a3142a', '#f4e6d0', '#e8b64c'], ['#1b2350', '#cfd8ff', '#7f8fe0'], ['#b8862a', '#fff2c4', '#6a3f0a'], ['#0f5a38', '#d9f2dc', '#e8b64c'], ['#1c1426', '#8dffb0', '#4a2f6a'], ['#d63a8a', '#fff4a8', '#3a9ae0']];
const roundCard = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
// one picture with every face on it, and a second for the backs, the joker and the like
const CW = 128, CH = 180;
function paintFace(g, k) {
  const red = redSuit(k), c = red ? '#c4122c' : '#14141c', r = RANKS[rankOf(k)], s = SUITS[suitOf(k)], n = rankOf(k) + 2;
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, CW, CH);
  g.strokeStyle = '#d8c9a4'; g.lineWidth = 3; g.strokeRect(4, 4, CW - 8, CH - 8);
  g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const f of [0, 1]) { g.save(); if (f) { g.translate(CW, CH); g.rotate(Math.PI); } g.font = '900 28px Georgia,serif'; g.fillText(r, 20, 24); g.font = '24px Georgia,serif'; g.fillText(s, 20, 50); g.restore(); }
  if (n > 10 && n < 14) {
    // a face card: a crowned head, twice
    g.strokeStyle = '#d8a028'; g.lineWidth = 3; g.strokeRect(34, 22, CW - 68, CH - 44);
    for (const f of [0, 1]) { g.save(); g.translate(CW / 2, CH / 2); if (f) g.rotate(Math.PI); g.fillStyle = c; g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(-24, -26, 0, -28); g.quadraticCurveTo(24, -26, 28, 0); g.fill(); g.fillStyle = '#ffcf3a'; for (let i = -2; i <= 2; i++) g.fillRect(i * 11 - 2, -20 + Math.abs(i) * 3, 4, 20); g.fillStyle = '#f0c8a4'; g.beginPath(); g.ellipse(0, -39, 12, 14, 0, 0, 7); g.fill(); g.fillStyle = n === 12 ? '#b5642a' : '#3a2418'; g.fillRect(-14, -44, 5, 17); g.fillRect(9, -44, 5, 17); if (n === 13) { g.beginPath(); g.moveTo(-9, -32); g.lineTo(9, -32); g.lineTo(0, -18); g.fill(); } g.fillStyle = '#ffcf3a'; g.beginPath(); g.moveTo(-15, -50); g.lineTo(-17, -66); g.lineTo(-7, -57); g.lineTo(0, -69); g.lineTo(7, -57); g.lineTo(17, -66); g.lineTo(15, -50); g.fill(); g.fillStyle = '#14141c'; g.fillRect(-6, -42, 3, 3); g.fillRect(3, -42, 3, 3); g.restore(); }
    return;
  }
  if (n === 14) { g.font = '96px Georgia,serif'; g.fillText(s, CW / 2, CH / 2 + 4); return; }
  g.font = '30px Georgia,serif';
  const col = n > 3 ? [44, 84] : [64], rows = n > 8 ? 4 : n > 5 ? 3 : n > 3 ? 2 : n, mid = n - (n > 3 ? rows * 2 : rows);
  for (let i = 0; i < rows; i++) for (const x of col) { const y = rows > 1 ? lerp(38, CH - 38, i / (rows - 1)) : CH / 2; g.save(); g.translate(x, y); if (y > CH / 2 + 2) g.rotate(Math.PI); g.fillText(s, 0, 0); g.restore(); }
  for (let i = 0; i < mid; i++) g.fillText(s, 64, mid > 1 ? lerp(62, CH - 62, i) : n === 5 || n === 9 ? CH / 2 : 64);
}
function paintBack(g, b) {
  const [a, c, d] = BACKS[b];
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, CW, CH);
  g.fillStyle = a; g.fillRect(9, 9, CW - 18, CH - 18);
  g.save(); g.beginPath(); g.rect(9, 9, CW - 18, CH - 18); g.clip();
  g.strokeStyle = c; g.globalAlpha = .5; g.lineWidth = 2; for (let i = -12; i < 24; i++) { g.beginPath(); g.moveTo(i * 13, 0); g.lineTo(i * 13 + CH, CH); g.moveTo(i * 13 + CH, 0); g.lineTo(i * 13, CH); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = a; g.beginPath(); g.arc(CW / 2, CH / 2, 34, 0, 7); g.fill(); g.strokeStyle = d; g.lineWidth = 4; g.stroke();
  g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const q = i * .3927 - 1.571, r = i % 2 ? 11 : 28; g.lineTo(CW / 2 + Math.cos(q) * r, CH / 2 + Math.sin(q) * r); } g.fill();
  g.restore(); g.strokeStyle = d; g.lineWidth = 3; g.strokeRect(13, 13, CW - 26, CH - 26);
}
function paintJoker(g) {
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, CW, CH); g.strokeStyle = '#7a2fd0'; g.lineWidth = 4; g.strokeRect(5, 5, CW - 10, CH - 10);
  g.fillStyle = '#7a2fd0'; g.font = '900 15px Arial Black,Arial'; g.textAlign = 'center'; g.fillText('JOKER', 64, 24); g.save(); g.translate(64, CH - 19); g.rotate(Math.PI); g.fillText('JOKER', 0, 0); g.restore();
  // three horns with bells, a white face and far too many teeth
  for (const [x, y, c] of [[-38, -40, '#d6213a'], [0, -56, '#ffc933'], [38, -40, '#1f8f5a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(64 - 20, 86); g.quadraticCurveTo(64 + x * .7, 92 + y * 1.1, 64 + x, 90 + y); g.quadraticCurveTo(64 + x * .5, 74, 64 + 20, 86); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(64 + x, 92 + y, 7, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; g.strokeStyle = '#14141c'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(64, 106, 28, 32, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#14141c'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64 + s * 11, 88); g.lineTo(64 + s * 17, 98); g.lineTo(64 + s * 11, 108); g.lineTo(64 + s * 5, 98); g.fill(); }
  g.fillStyle = '#c4122c'; g.beginPath(); g.moveTo(41, 110); g.quadraticCurveTo(64, 148, 87, 110); g.quadraticCurveTo(64, 126, 41, 110); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(48 + i * 5.6, 118 + 3 * Math.sin(i * .63), 4, 6); g.fillStyle = '#d6213a'; g.beginPath(); g.arc(64, 107, 5, 0, 7); g.fill();
}
const cardSheet = () => lkMat('cdSheet', () => cvTex(CW * 15, CH * 4, g => { for (let k = 0; k < 60; k++) { const x = k < 52 ? rankOf(k) : 13 + (k - 52) % 2, y = k < 52 ? suitOf(k) : Math.floor((k - 52) / 2); g.save(); g.translate(x * CW, y * CH); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); if (k < 52) paintFace(g, k); else if (k < 58) paintBack(g, k - 52); else paintJoker(g); g.restore(); } }));
const JOKER = 58, cellOf = k => k < 52 ? [rankOf(k), suitOf(k)] : [13 + (k - 52) % 2, Math.floor((k - 52) / 2)];
const cardMat = () => lkMat('cdM', () => new THREE.MeshStandardMaterial({ map: cardSheet(), color: '#b3aea6', roughness: .5, emissive: '#ffffff', emissiveMap: cardSheet(), emissiveIntensity: .1 }));
// a card one unit tall, standing up. It faces +z, with the back of deck b on the other side
const cardGeo = (k, b = 0) => lkGeo('cd' + k + ':' + b, () => {
  const w = .355, h = .5, r = .045, N = 5, out = [];
  for (const [cx, cy, a0] of [[w - r, h - r, 0], [-w + r, h - r, 1.5708], [-w + r, -h + r, 3.1416], [w - r, -h + r, 4.7124]]) for (let i = 0; i <= N; i++) { const a = a0 + i / N * 1.5708; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  const pos = [], uv = [], nor = [], idx = [];
  for (const [side, cell] of [[1, cellOf(k)], [-1, cellOf(52 + b)]]) {
    const base = pos.length / 3, put = (x, y) => { pos.push(x, y, side * .006); nor.push(0, 0, side); uv.push((cell[0] + .5 + side * x / .72) / 15, 1 - (cell[1] + .5 - y / 1.01) / 4); };
    put(0, 0);
    for (const [x, y] of out) put(x, y);
    for (let i = 0; i < out.length; i++) { const p = base + 1 + i, q = base + 1 + (i + 1) % out.length; side > 0 ? idx.push(base, p, q) : idx.push(base, q, p); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
});
const deckOf = e => { const r = e && e.id > 0 && MS ? row(e.id) : null; return weaponIn(r ? r[4] : save.skin, 'card') % BACKS.length; };
const cardMesh = (k, b = 0) => { const o = new THREE.Mesh(cardGeo(k, b), cardMat()); o.castShadow = true; return o; };
const anyCard = () => Math.floor(rnd(52));

LOOK.card = (sp, by) => { const o = cardMesh(by && by.hand && by.hand.length && sp.deal === 1 ? by.hand[by.hand.length - 1] : anyCard(), deckOf(by)); o.scale.setScalar(sp && sp.r < .22 ? .55 : .72); o.rotation.x = -Math.PI / 2 + .12; const g = inGroup([0, 24, 0], o); return g; };
LOOK.joker = (sp, by) => { const o = cardMesh(JOKER, deckOf(by)); o.scale.setScalar(1.7); const g = inGroup([0, 0, 0], o); o.rotation.y = 0; g.userData.wag = 1; return g; };
LOOK.chip = () => { const o = chipMesh(Math.floor(rnd(4))); o.scale.setScalar(.3); o.rotation.x = rnd(3); return inGroup([1, 2, 0], o); };
const CHIP_COLS = ['#c4122c', '#1f8f5a', '#2448b8', '#17171f'];
// a poker chip of radius one, lying flat
function chipMesh(i) {
  const face = lkMat('chF' + i, () => new THREE.MeshStandardMaterial({ roughness: .4, map: cvTex(256, 256, g => { g.fillStyle = CHIP_COLS[i]; g.fillRect(0, 0, 256, 256); g.translate(128, 128); for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * .7854); g.fillStyle = '#fff6e0'; g.fillRect(-17, -128, 34, 30); g.restore(); } g.strokeStyle = '#fff6e0'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 88, 0, 7); g.stroke(); g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.fill(); g.fillStyle = CHIP_COLS[i]; g.font = '90px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SUITS[i === 0 ? 1 : i === 1 ? 2 : i === 2 ? 3 : 0], 0, 6); }) })), edge = lkMat('chE' + i, () => new THREE.MeshStandardMaterial({ roughness: .5, map: cvTex(256, 16, g => { g.fillStyle = CHIP_COLS[i]; g.fillRect(0, 0, 256, 16); g.fillStyle = '#fff6e0'; for (let k = 0; k < 8; k++) g.fillRect(k * 32 - 5, 0, 10, 16); }) }));
  const o = new THREE.Mesh(lkGeo('chG', () => new THREE.CylinderGeometry(1, 1, .16, 48)), [edge, face, face]);
  o.castShadow = o.receiveShadow = true;
  return o;
}

TRAIL.card = (x, y, z, v, big) => { P(x, y, z, rnd(-.4, .4), rnd(-.4, .4), rnd(-.4, .4), rnd(.2, .45), .05 * big, .01, Math.random() < .3 ? 9 : 14, Math.random() < .7 ? EL.card.l : EL.card.l2, .9, { hdr: 2.2 }); };
IMPACT.card = (p, s) => {
  burst(p, 14 * s, { spd: [3, 10 * s], life: [.15, .4], s0: .05, s1: .01, tile: 1, c: EL.card.l, c2: [1, .95, .8], hdr: 4, str: .13, drag: 3 });
  burst(p, 5 * s, { spd: [.5, 2.5], life: [.3, .6], s0: .3 * s, s1: .03, tile: 9, c: EL.card.l, c2: EL.card.l2, hdr: 2.4, spin: 3 });
  spillCards(p, Math.min(7, Math.ceil(1.6 * s)), 2.6 * s, 3, .34, .9);
};
DECALS.card = (g, blot) => { blot('#0a2a1a', 24, 60, 26); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '64px Georgia,serif'; SUITS.forEach((s, i) => { g.fillStyle = i % 2 ? '#c4122c' : '#0c0c12'; g.save(); g.rotate(i * 1.571); g.fillText(s, 0, -58); g.restore(); }); };
RINGS.card = { flow: [.03, '#d89a10', '#fff0b0', .01, 0], look: 'card', n: 9, s: .55 };
LOOK.card0 = LOOK.card;
addLayers({
  card_c: [['n', .07, 'highpass', 3200, 6200, 1, .7], ['n', .05, 'bandpass', 1800, 900, 1.6, .5, .02]],
  card_i: [['n', .05, 'highpass', 2600, 1700, 1, .9], ['n', .1, 'bandpass', 1400, 500, 1.4, .7], ['o', .12, 'sine', 190, 70, 0, .6], ['o', .2, 'triangle', 1760, 1740, 0, .08, .02]],
  shuffle: Array.from({ length: 12 }, (_, i) => ['n', .035, 'bandpass', 2400 + i * 160, 1500, 1.6, .5 + i * .03, i * .03]),
  chips: [['o', .05, 'square', 3100, 2700, 0, .13], ['o', .05, 'square', 3700, 3300, 0, .12, .05], ['o', .06, 'square', 2900, 2500, 0, .12, .11], ['n', .05, 'highpass', 4200, 3800, 1, .4], ['n', .05, 'highpass', 4600, 3800, 1, .4, .06]],
  dicehit: [['n', .1, 'lowpass', 1700, 200, 1, 1.4], ['o', .16, 'sine', 230, 70, 0, 1.1], ['n', .05, 'bandpass', 2100, 1500, 2, .6]],
  reel: Array.from({ length: 16 }, (_, i) => ['o', .03, 'square', 900 + (i % 4) * 120, 800, 0, .1, i * .055]),
  reelstop: [['n', .07, 'lowpass', 1800, 300, 1, 1.2], ['o', .5, 'triangle', 1047, 1047, 0, .3, .02], ['o', .5, 'triangle', 1568, 1568, 0, .2, .06]],
  lever: [['n', .3, 'bandpass', 500, 1400, 2, .8], ['n', .08, 'lowpass', 1400, 200, 1, 1.4, .3], ['o', .3, 'sine', 120, 50, 0, 1, .3]],
  payout: Array.from({ length: 18 }, (_, i) => ['o', .22, i % 2 ? 'triangle' : 'square', [1047, 1319, 1568, 2093][i % 4], [1047, 1319, 1568, 2093][i % 4], 0, i % 2 ? .22 : .06, i * .07])
}, { shuffle: -17, chips: -18, dicehit: -13, reel: -20, reelstop: -13, lever: -13, payout: -13 });

// cards thrown loose, that tumble and settle
function spillCards(p, n, spd = 4, up = 5, size = .6, life = 1.4, rad = .2, faceUp) {
  if (DRY.on) return;
  if (Q === 0) n = Math.ceil(n / 2);
  const g = new THREE.Group(), L = [], y0 = groundAt(p.x, p.z, p.y + .6, .1), floor = y0 > -5 ? y0 - p.y + .03 : -9;
  for (let i = 0; i < n; i++) { const o = cardMesh(anyCard()), a = rnd(6.283), s = rnd(.4, 1) * spd; o.castShadow = n < 12; g.add(o); L.push([o, rnd(-rad, rad), rnd(-rad, rad), Math.cos(a) * s, rnd(.5, 1) * up, Math.sin(a) * s, rnd(6.28), rnd(3, 9), size * rnd(.8, 1.2), rnd(.75, 1)]); }
  g.position.copy(p);
  addLive(g, life, k => { const t = k * life, d = (1 - Math.exp(-2 * t)) / 2; for (const [o, x, z, vx, vy, vz, r, w, s, f] of L) { const y = Math.max(floor, vy * d - 2.4 * t * t), down = y <= floor + .01; o.position.set(x + vx * d, y, z + vz * d); if (down) o.rotation.set(-1.5708, 0, r); else o.rotation.set(r + t * w, r * 2 + t * w * .7, t * w * .5); o.scale.setScalar(Math.max(.001, s * Math.min(1, t * 14) * clamp((f - k) * 7, 0, 1))); } });
}

// ============================================================ WHAT HE HOLDS: nothing up his sleeve, and a hand of cards beside it
const FANNED = [8, 9, 10, 11, 12].map(k => k + 13);
function fanCards(L, hand, b, t) {
  const n = hand.length;
  L.forEach((o, i) => {
    o.visible = i < n;
    if (i >= n) return;
    if (o.k !== hand[i] || o.b !== b) { o.k = hand[i]; o.b = b; o.geometry = cardGeo(hand[i], b); o.t = T; }
    const a = (i - (n - 1) / 2) * .2, fresh = 1 - Math.pow(1 - clamp((T - (o.t || 0)) * 5, 0, 1), 3);
    o.position.set(Math.sin(a) * .62, Math.cos(a) * .62 - .62 + .02 * Math.sin(t * 2 + i) + (1 - fresh) * .3, -i * .012 + (1 - fresh) * .2);
    o.rotation.set(0, (1 - fresh) * 3.1, -a);
    o.scale.setScalar(.38 * (.4 + .6 * fresh));
  });
}
const fanGroup = () => { const g = new THREE.Group(), L = []; for (let i = 0; i < 5; i++) { const o = cardMesh(FANNED[i]); o.castShadow = false; g.add(o); L.push(o); } g.L = L; return g; };
HELD.card = m => {
  noStaff(m);
  const b = m.kit.staff % BACKS.length, fan = fanGroup(), update = m.update, pack = new THREE.Group();
  // the rest of the deck sits in the left hand
  const box = new THREE.Mesh(lkGeo('cdBox', () => new THREE.BoxGeometry(.1, .14, .04)), lkMat('cdSide', () => new THREE.MeshStandardMaterial({ color: '#f2ead8', roughness: .8 }))), top = cardMesh(0, b);
  top.scale.setScalar(.141);
  top.position.z = .022;
  top.rotation.y = Math.PI;
  pack.add(box, top);
  pack.position.set(0, -.09, .045);
  m.arms[1].H.add(pack);
  m.root.add(fan);
  m.fan = fan;
  m.update = function (dt, v, yaw, pitch, g, st) {
    update.call(this, dt, v, yaw, pitch, g, st);
    const c = this.A.cast, r = this.arms[1];
    if (!st.emo) { r.A.rotation.x -= .55; r.E.rotation.x -= .75; }   // the deck is carried in front, ready to deal from
    fan.visible = !st.hidden && !this.ghosted && !this.noFan;
    fan.position.set(.62, 1.42 + .03 * Math.sin(T * 1.7) + c * .08, .42 + c * .12);
    fan.rotation.set(-.12, .35 + Math.PI * (this.cards ? 1 : 0), .1 + c * .2);
    fanCards(fan.L, this.cards || FANNED, b, T);
  };
};
let myFan = null;
EACH_FRAME.push(() => {
  for (const e of ents.values()) if (e.school === 'card' && e.model) {
    e.hand = e.hand || [];
    e.model.cards = e.hand;
  }
  // in first person the hand is held up where I can read it
  const on = me && !me.dead && me.school === 'card' && FPV.on && MS.ph === 'fight' && !has(me, 'hidden');
  if (!on) { if (myFan) myFan.visible = false; return; }
  if (!myFan) { myFan = fanGroup(); myFan.traverse(o => { o.frustumCulled = false; o.receiveShadow = false; }); scene.add(myFan); }
  if (!myFan.parent) scene.add(myFan);
  myFan.visible = true;
  const s = clamp(camera.aspect / 1.6, .5, 1.1);
  myFan.position.set(-.52 * s, -.3 + .008 * Math.sin(T * 1.7), -.95).applyMatrix4(camera.matrixWorld);
  myFan.quaternion.copy(camera.quaternion);
  myFan.scale.setScalar(.62);
  fanCards(myFan.L, me.hand, deckOf(me), T);
});
ON_CLEAR.push(() => { for (const e of ents.values()) { e.hand = []; e.bust = null; } clearLuck(); });

// ============================================================ THE SPELLS
SHOT_STEP.joker = (s, dt) => { if (Math.random() < dt * 30) P(s.p.x + rnd(-.4, .4), s.p.y + rnd(-.5, .5), s.p.z + rnd(-.4, .4), 0, .4, 0, .7, .16, .03, 9, Math.random() < .5 ? EL.card.l : [.5, .1, .9], 1, { hdr: 2, spin: 4 }); if (T > (s.ha || 0)) { s.ha = T + .55; sfx('giggle', s.p, .7, rnd(.9, 1.3)); } };

// ---- Roll the Bones
const pipArt = n => g => { g.fillStyle = '#fff8ea'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(120,80,30,.35)'; g.lineWidth = 8; g.strokeRect(0, 0, 128, 128); g.fillStyle = n === 1 ? '#c4122c' : '#17171f'; const L = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }[n]; for (const [x, y] of L) { g.beginPath(); g.arc(64 + x * 32, 64 + y * 32, n === 1 ? 20 : 13, 0, 7); g.fill(); } };
const dieMesh = () => { const o = new THREE.Mesh(lkGeo('diG', () => { const g = new THREE.BoxGeometry(1, 1, 1, 6, 6, 6), p = g.attributes.position, n = g.attributes.normal, a = v3(), b = v3(); for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); b.set(clamp(a.x, -.38, .38), clamp(a.y, -.38, .38), clamp(a.z, -.38, .38)); a.sub(b); if (a.lengthSq() > 1e-8) { a.normalize(); n.setXYZ(i, a.x, a.y, a.z); b.addScaledVector(a, .12); p.setXYZ(i, b.x, b.y, b.z); } } return g; }), [3, 4, 1, 6, 2, 5].map(n => lkMat('di' + n, () => new THREE.MeshStandardMaterial({ map: cvTex(128, 128, pipArt(n)), roughness: .25, emissive: '#ffffff', emissiveIntensity: .05 })))); o.castShadow = o.receiveShadow = true; return o; };
// how to turn a die so that a number is on top
const DIE_UP = { 1: [0, 0, 0], 6: [Math.PI, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2], 2: [-Math.PI / 2, 0, 0], 5: [Math.PI / 2, 0, 0] };
KIND.bigdice = (c, o, dir, t, R) => {
  const { sp, e } = c, r = sp.r * (1 + .06 * (c.rk - 1)), D = sp.delay, n = [1 + Math.floor(R() * 6), 1 + Math.floor(R() * 6)], sum = n[0] + n[1], twin = n[0] === n[1], f = flatDir(dir), side = v3(f.z, 0, -f.x), end = D + 1.1;
  groundZone(t, r, 'card', D + .1);
  sfx('chips', o, 1.2, .7);
  n.forEach((v, i) => {
    const m = dieMesh(), S = 1.55, p1 = v3(t.x + side.x * (i ? 1.15 : -1.15) + f.x * (i ? .5 : -.3), t.y, t.z + side.z * (i ? 1.15 : -1.15) + f.z * (i ? .5 : -.3)), a = o.clone().addScaledVector(side, i ? .4 : -.4), q1 = _dQt.clone().setFromEuler(_dEu.set(0, R() * 1.2 - .6, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...DIE_UP[v]))), ax = v3(R() - .5, R() - .5, R() - .5).normalize(), q = new THREE.Quaternion();
    let hit = 0;
    addLive(m, end, k => {
      const s = k * end, u = clamp(s / D, 0, 1), out = clamp((s - D - .8) / .3, 0, 1);
      // one long throw, then two bounces that get smaller
      const w = u < .6 ? u / .6 : 1, h = u < .6 ? Math.sin(w * 1.5708) * 0 + (1 - w) * a.y + w * t.y + Math.sin(w * Math.PI) * (3 + a.distanceTo(p1) * .14) : t.y + (u < .85 ? Math.sin((u - .6) / .25 * Math.PI) * 1.5 : Math.sin((u - .85) / .15 * Math.PI) * .4);
      const go = u < .6 ? w * .8 : .8 + (u - .6) / .4 * .2;
      m.position.set(lerp(a.x, p1.x, go), h + S / 2 * Math.min(1, w * 1.2), lerp(a.z, p1.z, go));
      m.quaternion.copy(q1).premultiply(q.setFromAxisAngle(ax, (1 - Math.pow(u, .7)) * 15));
      m.scale.setScalar(Math.max(.01, S * Math.min(1, .25 + u * 2) * (1 - out)));
      if (u >= .6 && !hit) { hit = 1; sfx('dicehit', m.position, 1.2, i ? 1.1 : .95); shakeAt(m.position, .25, 20); burst(v3(m.position.x, t.y + .1, m.position.z), 7, { spd: [1, 4], flat: .2, life: [.4, .8], s0: .3, s1: .9, tile: 2, c: [.5, .44, .36], a: .4, add: 0, drag: 2.5 }); }
    });
  });
  after(D, () => {
    const p = v3(t.x, t.y + .8, t.z), big = sum > 8 || twin;
    haWord({ pos: v3(t.x, t.y + .6, t.z) }, twin ? 'DOUBLE ' + n[0] + '!' : String(sum) + (sum === 7 ? '! LUCKY' : ''), twin ? '#ff8a8a' : '#ffe27a', '#3a0a12');
    fxImpact('card', p, big ? 2.4 : 1.5, true);
    sfx('dicehit', t, 1.8, .7);
    if (big) { sfx('boom', t, 1.1); wave(p, 1, .4); }
    shock(t, r * 1.2, EL.card.c, .45);
    decal(t, r * .8, 'card', 9);
    shakeAt(t, big ? .7 : .35, 34);
    const amt = Math.min((20 + sp.dmg * sum) * (twin ? 1.3 : 1), sp.cap / c.pw);   // c.pw is multiplied in later, so ranks, cards and power-ups cannot push one roll past the cap
    inRadius(c, t, r, u => ctxHurt(c, u, amt, { kb: away(u, t, 4 + sum * .8, 3 + sum * .35) }));
  });
};

// ---- Ace of Spades
BURST_IN.aceofspades = (c, t, r, D) => {
  const m = cardMesh(12, deckOf(c.e)), end = D + .9, yaw = (c.e.yaw || 0) + .5, H = r * 2.3;
  sfx('incoming', t, .9, 1.7);
  addLive(m, end, k => { const s = k * end, f = clamp((s - D * .35) / (D * .65), 0, 1), out = clamp((s - D - .55) / .35, 0, 1), q = Math.max(0, 1 - (s - D) * 4) * Math.sin((s - D) * 60) * .06; m.position.set(t.x, t.y + H * .4 + (1 - f * f) * 24 - out * H, t.z); m.rotation.set(0, yaw + (1 - f) * 9, .22 + (f >= 1 ? q : 0), 'YXZ'); m.scale.set(H, H, H * 3); });
};
BURST_OUT.aceofspades = (c, t, r) => {
  sfx('blade_i', t, 1.8, .7);
  sfx('boom', t, 1);
  shakeAt(t, .7, 34);
  wave(v3(t.x, t.y + 1, t.z), 1, .4);
  debris(t, 12, 8, .22, '#8a7a66');
  decal(t, r * .9, 'card', 12);
  for (const s of [-1, 1]) sweep(v3(t.x, t.y + 1, t.z), v3(Math.sin((c.e.yaw || 0) + .5), 0, Math.cos((c.e.yaw || 0) + .5)).multiplyScalar(s), r * 1.2, 1.35, 1, .3, '#fff0c0', 1.2);
};

// ---- Fifty-Two Pickup
KIND.pickup52 = c => {
  const { sp, e } = c, p = v3(e.pos.x, e.pos.y + 1.1, e.pos.z), r = sp.r * (1 + .06 * (c.rk - 1)), g = new THREE.Group(), L = [], n = Q ? 52 : 26, b = deckOf(e);
  for (let i = 0; i < n; i++) { const o = cardMesh(i, b), h = (i + .5) / n * 1.5 - .45, a = i * 2.39996; o.castShadow = false; g.add(o); L.push([o, Math.cos(a) * Math.sqrt(1 - h * h * .6), h, Math.sin(a) * Math.sqrt(1 - h * h * .6), a, rnd(.8, 1.15)]); }
  g.position.copy(p);
  sfx('shuffle', p, 1.5);
  sfx('card_i', p, 1.6, .8);
  addLive(g, 1.1, k => { const q = 1 - Math.pow(1 - Math.min(1, k * 2.6), 3), f = Math.max(0, k - .35); for (const [o, x, y, z, a, w] of L) { o.position.set(x * r * q * w, y * r * .5 * q * w - f * f * 6, z * r * q * w); o.rotation.set(-1.4 + f * 7, a * 3 + k * 22 * (1 - k), 0); o.scale.setScalar(Math.max(.001, .78 * Math.min(1, k * 9) * Math.min(1, (1 - k) * 3))); } });
  shock(e.pos, r * 1.05, EL.card.c, .45);
  bubble(p, r, EL.card.c, .35);
  wave(p, 1, .45);
  shakeAt(p, .45);
  flash(p, EL.card.c, 130, .35, 16);
  decal(e.pos, r * .6, 'card', 9);
  after(.08, () => inRadius(c, e.pos, r, u => { fxImpact('card', midOf(u), 1); ctxHurt(c, u, sp.dmg, { kb: away(u, e.pos, sp.kb, 4.5) }); }));
};

// ---- Roulette
const wheelArt = () => lkMat('rwT', () => cvTex(1024, 1024, g => {
  g.clearRect(0, 0, 1024, 1024); g.translate(512, 512);
  const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
  disc(508, '#5a3216'); disc(490, '#d8a028'); disc(478, '#3a1e0c');
  for (let i = 0; i < 25; i++) { g.save(); g.rotate(i / 25 * 6.2832); g.fillStyle = i === 0 ? '#12a050' : i % 2 ? '#c4122c' : '#14141c'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 470, -.1257, .1257); g.fill(); g.strokeStyle = '#e8c060'; g.lineWidth = 5; g.beginPath(); g.moveTo(200, 0); g.lineTo(470 * Math.cos(.1257), 470 * Math.sin(.1257)); g.stroke(); g.fillStyle = '#fff6e0'; g.font = '900 46px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(425, 0); g.rotate(1.571); g.fillText(String(i === 0 ? 0 : (i * 7) % 36 + 1), 0, 0); g.restore(); }
  g.strokeStyle = '#e8c060'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 378, 0, 7); g.stroke();
  disc(236, '#d8a028'); disc(222, '#4a2712'); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * .7854); g.fillStyle = '#e8c060'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(0, -205); g.lineTo(14, 0); g.fill(); g.restore(); } disc(56, '#ffe08a');
}));
KIND.roulette = (c, o, dir, t, R) => {
  const { sp } = c, r = sp.r * (1 + .06 * (c.rk - 1)), dur = sp.dur, g = new THREE.Group(), w = new THREE.Mesh(lkGeo('rwG', () => new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2)), lkMat('rwM', () => new THREE.MeshStandardMaterial({ map: wheelArt(), emissiveMap: wheelArt(), emissive: '#ffffff', emissiveIntensity: .3, roughness: .25, metalness: .1, transparent: true, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }))), rim = new THREE.Mesh(lkGeo('rwR', () => new THREE.TorusGeometry(1, .035, 10, 72).rotateX(Math.PI / 2)), ptGold()), hub = new THREE.Mesh(lkGeo('rwH', () => lathe([[0, .16], [.03, .15], [.04, .11], [.02, .08], [.05, .04], [.1, .0]], 24)), ptGold()), ball = new THREE.Mesh(G.sphL, lkMat('rwB', () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .15, emissive: '#ffffff', emissiveIntensity: .5 })));
  w.receiveShadow = true;
  w.position.y = .07;
  rim.position.y = .08;
  rim.castShadow = true;
  g.add(w, rim, hub);
  g.position.copy(t);
  ball.castShadow = true;
  const res = Array.from({ length: sp.n }, () => { const q = R(); return q < .1 ? 2 : q < .55 ? 0 : 1; }), step = dur / sp.n;
  let ang = 0;
  sfx('chips', t, 1);
  addLive(g, dur + .3, (k, dt) => { const s = k * (dur + .3), z = Math.max(.01, r * (1 - Math.pow(1 - Math.min(1, s * 4), 3)) * Math.min(1, (dur + .3 - s) * 4)); ang += dt * (1.6 + 5 * Math.pow(1 - (s % step) / step, 1.5)); g.rotation.y = ang; g.scale.set(z, Math.min(z, r), z); });
  addLive(ball, dur, k => { const s = k * dur, u = (s % step) / step, q = lerp(.9, .8, Math.min(1, u * 1.3)), a = -s * 5 - (1 - u) * (1 - u) * 9; ball.position.set(t.x + Math.cos(a) * r * q, t.y + .24 + Math.abs(Math.sin(u * 22)) * .5 * Math.max(0, u - .55) * (1 - u) * 6, t.z + Math.sin(a) * r * q); ball.scale.setScalar(.17); P(ball.position.x, ball.position.y, ball.position.z, 0, 0, 0, .16, .16, .02, 0, [1, .9, .7], .6, { hdr: 1.6 }); });
  res.forEach((v, i) => {
    for (let j = 1; j < 4; j++) after(step * (i + .7 + j * .07), () => sfx('tick', t, .5));
    after(step * (i + 1) - .02, () => {
      const col = ['#ff2a3c', '#e8e0ff', '#2fff80'][v], L = colLin(col);
      sfx(v === 2 ? 'payout' : 'reelstop', t, 1.1, v ? .8 : 1.1);
      shock(t, r * 1.1, col, .4);
      flash(v3(t.x, t.y + 1.5, t.z), col, 90, .35, 13);
      for (let q = 0; q < (Q ? 40 : 16); q++) { const a = rnd(6.283), d = Math.sqrt(Math.random()) * r; P(t.x + Math.cos(a) * d, t.y + .15, t.z + Math.sin(a) * d, 0, v === 1 ? rnd(5, 9) : rnd(1.5, 4), 0, rnd(.4, .8), v ? .1 : .45, .03, v ? 14 : 3, L, .85, { hdr: 2.2 }); }
      haWord({ pos: v3(t.x, t.y + .4, t.z) }, ['RED', 'BLACK', 'ZERO!'][v], ['#ff6a72', '#f0ecff', '#8dffb0'][v], '#120a08');
      inRadius(c, t, r, u => ctxHurt(c, u, sp.dmg * (v === 2 ? 2.2 : v ? .85 : 1), { st: v === 0 ? ['burn', 2, 7] : null, kb: v === 1 ? v3(0, 10.5, 0) : v === 2 ? away(u, t, 9, 7) : null }), 3);
    });
  });
};

// ---- House of Cards
KIND.cardhouse = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 3, 9), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .1 * (c.rk - 1)), dur = sp.dur, g = new THREE.Group(), L = [], b = deckOf(e), rows = [4, 3, 2], S = sp.h / 3 * 1.09, cw = w / 4;
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  if (!DRY.on) W.temp.push(Object.assign(boxCol(p.x, p.y - .5, p.z, w, sp.h * .86 + .5, .7), { u: T + dur, c: Math.cos(yaw), s: Math.sin(yaw) }));
  let k = 3;
  const add = (x, y, rz, flat, z = 0) => { const q = cardMesh((k = (k * 7 + 5) % 52), b); g.add(q); L.push([q, x, y, rz, flat, z, rnd(-3, 3), rnd(-2.5, 2.5), rnd(2, 6), L.length * .012]); };
  rows.forEach((n, y) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * cw; for (const s of [-1, 1]) add(x + s * cw * .24, (y + .47) * sp.h / 3, s * .42, 0, s * .02); if (i < n - 1) for (const z of [-.3, .3]) add(x + cw / 2, (y + 1) * sp.h / 3 - .05, 0, 1, z); } });
  g.position.copy(p);
  g.rotation.y = yaw;
  sfx('shuffle', p, 1.6, .7);
  shakeAt(p, .25);
  const fall = 1.1;
  addLive(g, dur + fall, q => {
    const s = q * (dur + fall), d = s - dur;
    for (const [m, x, y, rz, flat, z, vx, vz, w2, lag] of L) {
      const inn = 1 - Math.pow(1 - clamp((s - lag) * 5, 0, 1), 3), sway = d < 0 ? Math.sin(s * 3 + x) * .012 * (1 + Math.max(0, s - dur + 1.2) * 6) : 0;
      m.scale.set(S * (flat ? 1.05 : 1), S * (flat ? cw / S * .95 : 1), S);
      if (d <= 0) { m.position.set(x, y + (1 - inn) * 5, z); if (flat) m.rotation.set(-1.5708, 0, 1.5708); else m.rotation.set(0, 1.5708, 0, 'ZYX'), m.rotation.z = rz + sway; }
      else { const h = Math.max(.04, y - 9 * d * d + 1.2 * d); m.position.set(x + vx * d, h, z + vz * d); if (h > .05) { m.rotation.x += .02 * w2; m.rotation.y += .013 * w2; } else m.rotation.set(-1.5708, 0, w2); m.scale.multiplyScalar(Math.max(.01, Math.min(1, (fall - d) * 4))); }
    }
  });
  after(dur + .35, () => {
    sfx('shuffle', p, 1.8, .8);
    sfx('dicehit', p, 1.5, .6);
    shakeAt(p, .5, 26);
    const sx = Math.cos(yaw), sz = -Math.sin(yaw), hit = new Set();
    for (let i = -1; i <= 1; i++) { const q = v3(p.x + sx * i * w * .33, p.y, p.z + sz * i * w * .33); shock(q, 3.2, EL.card.c, .4); burst(v3(q.x, q.y + .2, q.z), 9, { spd: [2, 6], flat: .15, life: [.5, 1], s0: .4, s1: 1.3, tile: 2, c: [.5, .45, .38], a: .4, add: 0, drag: 2.5 }); inRadius(c, q, 3, u => { if (!hit.has(u)) { hit.add(u); ctxHurt(c, u, sp.dmg, { kb: away(u, q, 7, 4) }); } }); }
  });
  for (const u of ents.values()) if (u.local && !u.dead) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
};

// ---- Double or Nothing
CAST_FX.doubleup = c => {
  const { sp, e } = c, g = new THREE.Group(), L = [];
  for (let i = 0; i < 8; i++) { const o = i % 2 ? chipMesh(i >> 1) : cardMesh(anyCard(), deckOf(e)); g.add(o); L.push(o); }
  sfx('chips', e.pos, 1.2, .8);
  addLive(g, sp.dur, k => { const s = k * sp.dur, inn = Math.min(1, s * 5); g.visible = e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e); g.position.copy(e.model.root.position); L.forEach((o, i) => { const a = T * 1.9 + i * .7854; o.position.set(Math.cos(a) * 1.05, 1 + .45 * Math.sin(T * 1.3 + i * .7854 * 2), Math.sin(a) * 1.05); if (i % 2) { o.rotation.set(1.5708, 0, -a + 1.571, 'ZXY'); o.rotation.set(Math.PI / 2, 0, 0); o.rotation.z = a; o.scale.setScalar(.2 * inn + .001); } else { o.rotation.set(0, 1.5708 - a, .15 * Math.sin(T * 2 + i)); o.scale.setScalar(.55 * inn + .001); } }); });
  // is it still up at the end?
  after(sp.dur - .06, () => {
    if (e.dead) return;
    const won = e.shieldSp === sp && e.shieldU > T && e.shield > 0;
    haWord(e, won ? 'DOUBLE!' : 'NOTHING', won ? '#8dffb0' : '#d8d0c8', won ? '#0c4a24' : '#2a2622');
    if (!won) return;
    sfx('payout', e.pos, 1.1);
    healFx(e);
    for (let i = 0; i < 14; i++) { const a = i * .449; P(e.pos.x + Math.cos(a) * .7, e.pos.y + .3, e.pos.z + Math.sin(a) * .7, 0, rnd(3, 6), 0, .9, .16, .1, 14, EL.card.l, 1, { hdr: 2.4, grav: 7 }); }
    if (c.own) giveHeal(e, e, sp.win * c.pw);
  });
};

// ---- Fold
KIND.fold = c => {
  const { sp, e } = c, m = cardMesh(e.hand && e.hand.length ? e.hand[0] : JOKER, deckOf(e)), p = v3(e.pos.x, e.pos.y + 1, e.pos.z);
  e.st.hidden = { u: T + sp.dur, v: 1 };
  e.st.haste = { u: T + sp.dur, v: sp.val, el: 'card' };
  healFx(e);
  sfx('shuffle', p, 1.1, 1.3);
  if (c.own) giveHeal(e, e, sp.heal * c.pw);
  m.position.copy(p);
  addLive(m, .55, k => { m.scale.setScalar(1.95 * (1 - k * k)); m.rotation.y = e.yaw + Math.min(1, k * 2.4) * 1.571 + Math.PI; m.position.y = p.y - k * .4; });
  spillCards(p, 5, 3, 3, .5, 1.1);
};

// ---- Cut the Deck, and High Roller
CAST_FX.cutdeck = (c, o, dir, t) => {
  const yaw = c.e.yaw || 0, b = deckOf(c.e);
  for (const [p, late] of [[c.e.pos.clone(), 0], [t.clone(), 1]]) {
    const m = cardMesh(anyCard(), b);
    addLive(m, .7, k => { const f = late ? 1 - k : k; m.position.set(p.x, p.y + (late ? 1 : lerp(1, .04, clamp((k - .2) * 2, 0, 1))), p.z); m.rotation.set(late ? 0 : -1.571 * clamp((k - .2) * 2, 0, 1), yaw + (late ? k * 6.283 : 0), 0, 'YXZ'); m.scale.setScalar(Math.max(.01, 2 * (late ? Math.min(1, k * 8) * Math.min(1, (1 - k) * 4) : Math.min(1, (1 - k) * 4)))); void f; });
    spillCards(v3(p.x, p.y + 1, p.z), 7, 3.5, 3.5, .5, 1.1, .4);
  }
  sfx('shuffle', c.e.pos, 1.3, 1.2);
};
CAST_FX.highroller = c => {
  const { sp, e } = c, m = chipMesh(Math.floor(rnd(4)));
  let a = 0;
  sfx('chips', e.pos, 1.4, .6);
  addLive(m, sp.time + .25, (k, dt) => { const v = e.vel, s = k * (sp.time + .25), out = clamp((s - sp.time) / .25, 0, 1); a += dt * 17; m.position.set(e.pos.x, e.pos.y + .95, e.pos.z); if (Math.hypot(v.x, v.z) > 1) m.yaw = Math.atan2(v.x, v.z); m.rotation.set(a, 0, 0); m.quaternion.setFromEuler(_dEu.set(0, (m.yaw || e.yaw) + 1.571, 0)).multiply(_dQt.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(UPV, a)); m.scale.setScalar(Math.max(.01, .98 * Math.min(1, s * 14) * (1 - out)) * (seeFp(e) ? .6 : 1)); m.visible = !e.dead; if (!out && Math.random() < .8) P(e.pos.x + rnd(-.3, .3), e.pos.y + .1, e.pos.z + rnd(-.3, .3), -v.x * .1, rnd(1, 3), -v.z * .1, .5, .05, .01, 1, EL.card.l, 1, { hdr: 4, str: .1, grav: 8 }); });
};

// ---- Royal Flush
KIND.royalflush = (c, o, dir, t, R) => {
  const { sp, e } = c, suit = Math.floor(R() * 4), b = deckOf(e), yaw = Math.atan2(e.pos.x - t.x, e.pos.z - t.z), end = sp.delay + sp.n * sp.gap;
  groundZone(t, sp.r * 1.7, 'card', end);
  sfx('shuffle', t, 1.6, .7);
  for (let i = 0; i < sp.n; i++) {
    const last = i === sp.n - 1, a = yaw + (i - 1.5) * .95 + .5, q = last ? 0 : sp.r * .85, x = t.x + Math.sin(a) * q, z = t.z + Math.cos(a) * q, g = groundAt(x, z, t.y + 3, .1), p = v3(x, g > -5 ? g : t.y, z), at = sp.delay + i * sp.gap + (last ? .25 : 0), H = last ? 8.2 : 5.4, r = last ? sp.r * 1.25 : sp.r * .8, m = cardMesh(suit * 13 + 8 + i, b), stay = end - at + 1.1, whole = at + stay;
    after(at - .4, () => runeCircle(p, EL.card.c, r, .5));
    addLive(m, whole, k => { const s = k * whole, f = clamp((s - at + .42) / .42, 0, 1), out = clamp((s - whole + .4) / .4, 0, 1), w = Math.max(0, 1 - (s - at) * 4) * Math.sin((s - at) * 45) * .05; m.visible = f > 0; m.position.set(p.x, p.y + H * .46 + (1 - f * f) * 32 - out * out * H, p.z); m.rotation.set(-.06, yaw + (1 - f) * 5, (last ? 0 : (i - 1.5) * .09) + (f >= 1 ? w : 0), 'YXZ'); m.scale.set(H, H, H * 3); });
    after(at, () => {
      const q = v3(p.x, p.y + 1, p.z);
      sfx('dicehit', p, 1.6 + (last ? .8 : 0), last ? .55 : .8 + i * .06);
      sfx('note', p, 1.2, [1, 1.122, 1.335, 1.498, 2][i]);
      fxImpact('card', q, last ? 2.6 : 1.6, true);
      shock(p, r * 1.2, EL.card.c, .45);
      decal(p, r * .7, 'card', 12);
      shakeAt(p, last ? 1.1 : .4, last ? 60 : 30);
      if (last) { sfx('boom', p, 1.7); sfx('payout', p, 1.4); wave(q, 1.8, .7); flash(v3(p.x, p.y + 3, p.z), EL.card.c, 400, .7, 30); spillCards(q, 26, 9, 11, .8, 2.4, .8); }
      inRadius(c, p, r, u => ctxHurt(c, u, last ? sp.last : sp.dmg, { kb: away(u, p, last ? 13 : 3, last ? 8 : 4) }), 4.5);
    });
  }
};

// ============================================================ JACKPOT: a machine in the sky, and an arena that has to live with it
// Three reels, and always at least two of a kind. That picture, and only that one, changes the arena for a while. It always favours the side that pulled the lever.
// us: what it says to that side. them: what it says to everybody else
const REEL = [
  { k: 'moon', n: 'Zero gravity', us: 'Enemies keep floating off the floor', them: 'You keep floating off the floor', c: '#b9c8ff' },
  { k: 'ice', n: 'Slick floors', us: 'Enemies cannot stop sliding', them: 'You cannot stop sliding', c: '#8fe4ff' },
  { k: 'bolt', n: 'Double time', us: 'Your side runs and recharges faster', them: 'The enemy runs and recharges faster', c: '#ffe14a' },
  { k: 'dark', n: 'Lights out', us: 'Enemies can only see a small patch ahead', them: 'You can only see a small patch ahead', c: '#b79af0' },
  { k: 'comet', n: 'Falling chips', us: 'Burning chips drop on every enemy', them: 'Burning chips are aimed at you. Keep moving', c: '#ff7a3a' },
  { k: 'pay', n: 'Payday', us: 'Your side heals and hits harder', them: 'The enemy heals and hits harder', c: '#6bff9a' }
];
const LUCK = { moon: null, ice: null, bolt: null, dark: null, comet: null, pay: null };
function clearLuck() { for (const k in LUCK) LUCK[k] = null; }
const luckOn = k => LUCK[k] && LUCK[k].u > T;
const luckHelps = (k, e) => !!luckOn(k) && LUCK[k].team === e.team, luckHurts = (k, e) => !!luckOn(k) && LUCK[k].team !== e.team;
const reelPic = i => lkMat('rlPic' + i, () => ({ url: cv(256, 256, g => reelArt(i)(g)).toDataURL('image/jpeg', .85) })).url;
// what the machine is doing right now, from my side of it, with the time that is left
function drawLuck() {
  const i = me && MS && MS.ph === 'fight' && screenNow === 'play' ? REEL.findIndex(q => luckOn(q.k)) : -1;
  show('luck', i >= 0);
  if (i < 0) return;
  const q = REEL[i], L = LUCK[q.k], mine = L.team === me.team;
  $('luck').className = mine ? 'good' : 'bad';
  fill('luck', `<img src="${reelPic(i)}" alt=""><div><b>${q.n}</b><small>${mine ? q.us : q.them}</small><u><i></i></u></div>`);
  $('luck').querySelector('i').style.width = clamp((L.u - T) / L.dur * 100, 0, 100).toFixed(1) + '%';
}
EACH_FRAME.push(dt => {
  if (luckOn('dark') && me && luckHurts('dark', me)) FX.darkU = Math.max(FX.darkU || 0, T + .3);
  drawLuck();
  if (DRY.on) return;
  // whoever is touched by it shows it
  for (const e of ents.values()) {
    if (e.dead || has(e, 'hidden')) continue;
    const p = e.pos, some = r => Math.random() < dt * r;
    if (luckHurts('moon', e) && some(26)) P(p.x + rnd(-.6, .6), p.y + rnd(0, 1.6), p.z + rnd(-.6, .6), 0, rnd(.8, 1.8), 0, 1.1, .09, .03, 14, [.7, .78, 1], .9, { hdr: 2, fin: .2 });
    if (luckHurts('ice', e) && e.g && Math.hypot(e.vel.x, e.vel.z) > 2 && some(34)) P(p.x + rnd(-.3, .3), p.y + .06, p.z + rnd(-.3, .3), e.vel.x * .3, rnd(.4, 1.4), e.vel.z * .3, .5, .09, .03, 4, [.7, .92, 1], 1, { hdr: 1.7, spin: 5, grav: 3 });
    if (luckHelps('bolt', e) && some(26)) P(p.x + rnd(-.4, .4), p.y + rnd(.1, 1.6), p.z + rnd(-.4, .4), -e.vel.x * .1, .2, -e.vel.z * .1, .35, .05, .01, 1, [1, .88, .3], 1, { hdr: 4, str: .16 });
    if (luckHurts('dark', e) && some(16)) P(p.x + rnd(-.3, .3), p.y + rnd(1.5, 2.1), p.z + rnd(-.3, .3), 0, .3, 0, .8, .3, .6, 2, [.05, .02, .1], .7, { add: 0 });
    if (luckHelps('pay', e) && some(16)) P(p.x + rnd(-.6, .6), p.y + 3.2, p.z + rnd(-.6, .6), 0, -2.4, 0, 1.1, .13, .1, 14, [1, .8, .25], 1, { hdr: 2, spin: 6 });
  }
});

// ---- the six pictures
const reelArt = i => g => {
  const s = g.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#fffdf4'); s.addColorStop(1, '#efe2c2'); g.fillStyle = s; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#d8a028'; g.lineWidth = 4; g.strokeRect(-4, 2, 264, 252);
  g.translate(128, 128); g.lineJoin = g.lineCap = 'round'; const O = (c, w = 9) => { g.strokeStyle = c; g.lineWidth = w; };
  if (i === 0) { g.fillStyle = '#7d93f0'; O('#2a3a90'); g.beginPath(); g.arc(-6, 0, 84, .95, 5.33); g.arc(30, 0, 66, 4.95, 1.33, true); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd84a'; for (const [x, y, r] of [[52, -38, 20], [72, 22, 13], [40, 48, 9]]) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * .6283 - 1.571, q = k % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } }
  if (i === 1) { g.fillStyle = '#9fe6ff'; O('#1f78a8'); g.beginPath(); g.moveTo(-72, -34); g.lineTo(0, -76); g.lineTo(72, -34); g.lineTo(72, 44); g.lineTo(0, 86); g.lineTo(-72, 44); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-72, -34); g.lineTo(0, 6); g.lineTo(72, -34); g.moveTo(0, 6); g.lineTo(0, 86); g.stroke(); O('#ffffff', 11); g.beginPath(); g.moveTo(-52, -8); g.lineTo(-52, 26); g.moveTo(22, 22); g.lineTo(48, 6); g.stroke(); }
  if (i === 2) { g.fillStyle = '#ffd21f'; O('#8a5a00'); g.beginPath(); g.moveTo(24, -92); g.lineTo(-54, 14); g.lineTo(-8, 14); g.lineTo(-26, 92); g.lineTo(58, -22); g.lineTo(8, -22); g.closePath(); g.fill(); g.stroke(); }
  if (i === 3) { g.fillStyle = '#3a2a5e'; O('#1a1030'); g.beginPath(); g.moveTo(-40, 40); g.quadraticCurveTo(-78, -4, -46, -52); g.quadraticCurveTo(0, -98, 46, -52); g.quadraticCurveTo(78, -4, 40, 40); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#a89ac0'; g.fillRect(-30, 46, 60, 12); g.fillRect(-26, 62, 52, 12); g.fillRect(-14, 78, 28, 10); O('#8f7fc0', 7); g.beginPath(); g.moveTo(-20, 34); g.lineTo(-14, -14); g.lineTo(0, 6); g.lineTo(14, -14); g.lineTo(20, 34); g.stroke(); O('#d6213a', 15); g.beginPath(); g.moveTo(-78, 78); g.lineTo(78, -78); g.stroke(); }
  if (i === 4) { for (const [c, k] of [['#d6213a', 1], ['#ff7a1f', .74], ['#ffd84a', .46]]) { g.fillStyle = c; g.beginPath(); g.moveTo(84, -92); g.quadraticCurveTo(20 * k, -50, -46 - 40 * k, 0); g.quadraticCurveTo(-60, 90 * k, 20 * k, 74 * k); g.quadraticCurveTo(50, 20, 84, -92); g.fill(); } g.fillStyle = '#c4122c'; O('#3a0a12', 6); g.beginPath(); g.arc(-24, 28, 44, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(-24, 28, 24, 0, 7); g.fill(); for (let k = 0; k < 6; k++) { g.save(); g.translate(-24, 28); g.rotate(k * 1.047); g.fillRect(-7, -44, 14, 12); g.restore(); } }
  if (i === 5) { O('#7a0a18', 14); g.fillStyle = '#e8203a'; g.beginPath(); g.moveTo(-62, -78); g.lineTo(66, -78); g.lineTo(66, -50); g.quadraticCurveTo(8, 10, 2, 88); g.lineTo(-42, 88); g.quadraticCurveTo(-34, 10, 18, -40); g.lineTo(-62, -40); g.closePath(); g.stroke(); g.fill(); O('#ffd84a', 6); g.beginPath(); g.moveTo(-50, -66); g.lineTo(52, -66); g.stroke(); }
};
const NSYM = 6;
function slotMachine() {
  return lkGeo('jkM', () => {
    const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: '#ffc23a', metalness: .9, roughness: .24, emissive: '#7a4a08', emissiveIntensity: .75, fog: false }), red = new THREE.MeshStandardMaterial({ color: '#c4142c', roughness: .28, metalness: .3, emissive: '#5a0612', emissiveIntensity: .8, fog: false }), dark = new THREE.MeshStandardMaterial({ color: '#1a0a10', roughness: .5, emissive: '#12040a', emissiveIntensity: 1, fog: false }), ball = new THREE.MeshStandardMaterial({ color: '#ff2a44', roughness: .12, emissive: '#c00a20', emissiveIntensity: .9, fog: false });
    const add = (q, m, x = 0, y = 0, z = 0, p = g) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); p.add(o); return o; };
    // the cabinet, eleven across
    add(new RoundedBoxGeometry(10.4, 7.6, 2.6, 5, .5), red, 0, 0, -.6);
    add(new RoundedBoxGeometry(11, .7, 3, 4, .2), gold, 0, -3.9, -.5); add(new RoundedBoxGeometry(11.4, .8, 3.3, 4, .25), gold, 0, -4.6, -.5);
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.34, .34, 7.4, 20), gold, s * 5.1, 0, .7);
    add(new RoundedBoxGeometry(9.3, 4.1, .4, 4, .2), gold, 0, .15, .72); add(new RoundedBoxGeometry(8.7, 3.5, .5, 3, .15), dark, 0, .15, .76);
    for (const x of [-1.45, 1.45]) add(new RoundedBoxGeometry(.22, 3.6, .3, 2, .06), gold, x, .15, 1.1);
    // a crown of light on top, with the word on it
    const arch = new THREE.Shape(); arch.moveTo(-5, 0); arch.lineTo(-5, .8); arch.quadraticCurveTo(0, 4.3, 5, .8); arch.lineTo(5, 0); arch.closePath();
    add(new THREE.ExtrudeGeometry(arch, { depth: 1.4, bevelEnabled: true, bevelSize: .18, bevelThickness: .18, bevelSegments: 3, curveSegments: 30 }), gold, 0, 3.7, -1);
    const sign = add(new THREE.PlaneGeometry(8.6, 2.2), new THREE.MeshBasicMaterial({ transparent: true, fog: false, map: cvTex(1024, 260, c => { c.clearRect(0, 0, 1024, 260); c.font = '900 190px Arial Black,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 34; c.strokeStyle = '#5a0612'; c.strokeText('JACKPOT', 512, 138, 960); c.fillStyle = '#fff3c0'; c.fillText('JACKPOT', 512, 138, 960); }) }), 0, 4.95, .64);
    // reels: drums with the six pictures round them
    const strip = cvTex(256, 256 * NSYM, c => { for (let i = 0; i < NSYM; i++) { c.save(); c.translate(0, i * 256); c.beginPath(); c.rect(0, 0, 256, 256); c.clip(); reelArt(i)(c); c.restore(); } }), R = 2.62, drums = [-1, 0, 1].map(i => { const m = new THREE.MeshStandardMaterial({ map: strip, emissiveMap: strip, emissive: '#ffffff', emissiveIntensity: .3, roughness: .5, fog: false }), o = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 2.6, 60, 1, true, 0, 6.2832).rotateZ(Math.PI / 2), m); const u = o.geometry.attributes.uv; for (let k = 0; k < u.count; k++) { const a = u.getX(k), b = u.getY(k); u.setXY(k, b, a); } o.position.set(i * 2.88, .15, -1.25); g.add(o); return o; });
    const lit = [0, 1].map(q => new THREE.MeshBasicMaterial({ color: '#fff0b0', fog: false })), bulbs = [];
    const bulb = (x, y, z) => bulbs.push(add(new THREE.SphereGeometry(.17, 12, 8), lit[bulbs.length % 2], x, y, z));
    for (let i = 0; i <= 14; i++) { const x = -4.7 + i * .671; bulb(x, -2.1, 1); bulb(x, 2.42, 1); } for (let i = 1; i < 6; i++) for (const s of [-1, 1]) bulb(s * 4.7, -2.1 + i * .753, 1); for (let i = 0; i <= 12; i++) { const t = i / 12, x = -4.7 + t * 9.4; bulb(x, 4.42 + 1.78 * (1 - (x / 5) ** 2), .75); }
    add(new RoundedBoxGeometry(6.4, .9, 1.2, 3, .2), gold, 0, -3.05, 1); add(new RoundedBoxGeometry(5.8, .5, 1.3, 2, .1), dark, 0, -3.0, 1.05);
    // and the lever
    const lev = new THREE.Group(); lev.position.set(5.75, -.6, 0); g.add(lev); add(new THREE.CylinderGeometry(.75, .75, .7, 28).rotateZ(1.5708), gold, 0, 0, 0, lev); add(new THREE.CylinderGeometry(.17, .2, 4.2, 16), gold, .25, 2.1, 0, lev); add(new THREE.SphereGeometry(.62, 26, 18), ball, .25, 4.4, 0, lev);
    bake(g);
    g.traverse(o => { o.frustumCulled = false; });
    return { g, drums, lev, lit, sign };
  });
}
// turning a drum so that picture i is in the window
const reelAt = i => -((i + .5) / NSYM) * 6.2832;
KIND.jackpot = (c, o, dir, t, R) => {
  if (DRY.on) { addLive(slotMachine().g.clone(), 1); return; }
  const { sp, e } = c, win = Math.floor(R() * NSYM), all = R() < .25, odd = Math.floor(R() * 3), other = (win + 1 + Math.floor(R() * (NSYM - 1))) % NSYM, got = [0, 1, 2].map(i => !all && i === odd ? other : win), stop = [1.1, 1.8, 2.6], end = 4.6, dur = sp.dur * (1 + .1 * (c.rk - 1)) * (all ? 1.8 : 1);
  sfx('lever', null, 1.1);
  after(.45, () => { sfx('reel', null, 1); });
  after(1.25, () => { sfx('reel', null, 1); });
  after(1.9, () => { sfx('reel', null, 1, 1.1); });
  ui.banner('', (e === me ? 'You' : e.name) + ' pulled the lever. Two of a kind decides', 1.8);
  const M = slotMachine(), g = M.g;
  // it hangs in front of whoever is looking, so nobody misses it. Under a roof it comes closer, and smaller to match
  const f = camDirV(v3()).setY(0).normalize(), at = v3(camera.position.x + f.x * 58, camera.position.y + 17, camera.position.z + f.z * 58), k0 = Math.max(.12, ray(camera.position, at, .5) * .92), S = 2.3 * k0;
  at.lerpVectors(camera.position, at, k0);
  g.rotation.set(0, Math.atan2(camera.position.x - at.x, camera.position.z - at.z), 0);
  g.rotateX(.24);
  const turn = [4, 5, 6];
  addLive(g, end, k => {
    const s = k * end, inn = 1 - Math.pow(1 - clamp(s / .5, 0, 1), 3), out = Math.pow(clamp((s - end + .5) / .5, 0, 1), 2), hit = stop.reduce((q, x) => q + (s > x ? Math.max(0, 1 - (s - x) * 5) * Math.sin((s - x) * 60) : 0), 0);
    g.position.copy(at); g.position.y += (1 - inn) * 26 * k0 + out * 34 * k0 + hit * .25 * k0;
    g.scale.setScalar(S * (1 + .03 * Math.abs(hit)));
    M.lev.rotation.x = s < .5 ? Math.sin(clamp((s - .15) / .35, 0, 1) * 1.571) * 1.7 : 1.7 * Math.pow(Math.max(0, 1 - (s - .5) * 3), 2);
    M.drums.forEach((d, i) => { const u = clamp((s - .45) / (stop[i] - .45), 0, 1), over = s > stop[i] ? Math.max(0, 1 - (s - stop[i]) * 5) * Math.sin((s - stop[i]) * 28) * .08 : 0; d.rotation.x = reelAt(got[i]) + (1 - Math.pow(u, 1.25)) * turn[i] * 6.2832 + over; });
    const fast = all && s > stop[2] ? 14 : 5;
    M.lit.forEach((m, i) => { const q = Math.sin(s * fast * 2 + i * Math.PI) > 0; m.color.set(q ? '#fff4c0' : '#a05a10').multiplyScalar(q ? 3.4 : 1); });
    M.sign.material.color.setScalar(1.4 + (all && s > stop[2] ? 1.4 * Math.abs(Math.sin(s * 12)) : .3 * Math.sin(s * 6)));
    if (s > stop[2] && s < end - .6 && Math.random() < (all ? .9 : .35)) { const q = v3(rnd(-2.6, 2.6), -2.9, 1.7).applyMatrix4(g.matrixWorld); P(q.x, q.y, q.z, rnd(-4, 4), rnd(1, 7), rnd(-4, 4), 1.8, .5 * k0, .4 * k0, 14, [1, .78, .2], 1, { hdr: 2.2, grav: 14 }); }
  });
  runeCircle(e.pos, EL.card.c, 3, 3);
  stop.forEach((s, n) => after(s, () => sfx('reelstop', null, 1.1, 1 + n * .12)));
  after(stop[2] + .15, () => {
    const L = REEL[win], mine = !!me && me.team === e.team;
    sfx('payout', null, all ? 1.4 : .8);
    FX.flashA = all ? .3 : .14;
    FX.flashC.set(L.c);
    if (all && save.shake) FX.shake = Math.max(FX.shake, .5);
    ui.banner((all ? 'JACKPOT! ' : '') + L.n, (mine ? L.us : L.them) + (all ? ', for twice as long' : ''), 2.6);
    startLuck(c, L.k, dur);
  });
};
// one thing at a time: a new pull puts an end to whatever the last one started, whoever pulled it
function startLuck(c, k, dur) {
  const { sp, e } = c;
  clearLuck();
  const L = LUCK[k] = { u: T + dur, dur, team: e.team, spare: true };
  // every machine moves its own people. next: when the next lift, heal or blindness is due
  let next = T;
  if (k === 'comet') chipStorm(c, L);
  else if (k !== 'ice' && k !== 'bolt') zones.push({ custom: true, step() {
    if (LUCK[k] !== L || T > L.u) return false;
    if (T < next) return true;
    next = T + (k === 'pay' ? 1 : 2.4);
    for (const w of ents.values()) {
      if (w.dead || has(w, 'safe')) continue;
      const foe = w.team !== e.team;
      if (k === 'moon' && foe && w.local && w.g) { w.vel.y = Math.max(w.vel.y, 5.5); w.g = false; w.gT = -9; }
      if (k === 'dark' && foe && w.bot && w.local) w.st.blind = { u: T + 1.1, v: 1 };   // the dark means nothing to a computer, so now and then it is made to miss you
      if (k === 'pay' && !foe && c.own && w.hp < w.maxHp) giveHeal(e, w, sp.heal * c.pw);
    }
    return true;
  } });
}
// burning chips, one at a time over the head of every enemy. The ring on the floor gives them a second to step out of it
function chipStorm(c, L) {
  const { sp, e } = c;
  let next = T + .3;
  zones.push({ custom: true, step() {
    if (LUCK.comet !== L || T > L.u - .8) return false;
    if (T < next) return true;
    next = T + 1.25;
    for (const w of ents.values()) {
      if (w.dead || w.team === e.team || has(w, 'safe')) continue;
      const g = groundAt(w.pos.x, w.pos.z, w.pos.y + .5, .1);
      if (g < -5) continue;
      const p = v3(w.pos.x, g, w.pos.z), i = Math.floor(rnd(4)), fall = .95;
      runeCircle(p, '#ff7a3a', sp.splash * .8, fall + .1);
      const m = chipMesh(i), a = v3(p.x - 7, p.y + 30, p.z + 4), tr = new Trail('#ff8a3a', 1, 12);
      m.scale.setScalar(1.15);
      addLive(m, fall, k => { m.position.lerpVectors(a, p, k * k * .4 + k * .6); m.rotation.set(k * 14, k * 9, 0); tr.step(m.position); if (Math.random() < .7) P(m.position.x, m.position.y, m.position.z, rnd(-1, 1), rnd(0, 2), rnd(-1, 1), .5, .8, .1, 3, EL.fire.l, .8, { hdr: 2 }); }, () => {
        tr.end();
        const o = v3(p.x, p.y + .4, p.z);
        fxImpact('fire', o, 1.3, true);
        sfx('dicehit', p, 1.2, .8);
        shock(p, sp.splash, '#ff7a3a', .35);
        decal(p, 1.7, 'fire', 7);
        shakeAt(p, .3, 18);
        if (MS && MS.ph === 'fight') inRadius(c, p, sp.splash, (u, D) => ctxHurt(c, u, sp.dmg * lerp(1, .6, D / sp.splash), { kb: away(u, p, 5, 5), st: ['burn', 1.5, 5] }));
      });
    }
    return true;
  } });
}

Object.assign(BOT_USE, {
  bigdice: (e, t, s, dist) => dist < 28,
  pickup52: (e, t, s, dist) => dist < s.r * .85,
  roulette: (e, t, s, dist) => dist < 28,
  cardhouse: (e, t, s, dist, low) => low && dist > 7,
  fold: (e, t, s, dist, low) => low,
  royalflush: (e, t, s, dist) => dist < 28,
  jackpot: () => true
});
for (const k of ['bigdice', 'roulette', 'royalflush']) { GROUNDED.add(k); PLACED.add(k); }
for (const k of ['manydoors', 'wrongtrain', 'nowhere', 'masterpiece']) PLACED.add(k);
