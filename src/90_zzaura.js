// ============================================================ WHAT IS ON ME, SHOWN AROUND THE EDGE OF THE SCREEN
// Every boost and every ailment has its own shape, colour and way of moving. Help rises or pushes outward, harm sinks.
// A strong burst when it lands, a few quiet ones for as long as it lasts, and nothing in its last moments.
// Only for the eye. It reads what is already on me and changes none of it.

// move: up, down, out (away from the middle) or stay. deep: how strongly the edge itself is tinted. word: what a teammate is thanked for
// path: drawn in a box from -10 to 10. line: drawn as strokes instead of filled in
const AURAS = {
  heal: { col: '#4dff8a', move: 'up', deep: .5, word: 'Healing', path: 'M-3-9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z' },
  power: { col: '#ff3527', move: 'up', deep: 0, word: 'Damage up', path: 'M0-10 9 0H4V9H-4V0H-9Z' },   // no tint: a red edge already means you are hurt
  speed: { col: '#ffe14a', move: 'out', deep: .12, word: 'Speed', path: 'M-8 0 0-8 8 0V5L0-3-8 5ZM-8 8 0 0 8 8V13L0 5-8 13Z' },
  ward: { col: '#8fc8ff', move: 'stay', deep: .28, word: 'Protection', path: 'M0-10 8-7V0C8 5 4 8 0 10-4 8-8 5-8 0V-7Z' },
  quick: { col: '#4de8d0', move: 'up', deep: .12, word: 'Fast hands', line: 1, path: 'M7-5A8.500 8.500 0 1 0 8.500 1M8.500-10V-4H2.500M0-4V1L4 3' },
  unseen: { col: '#cfc6ff', move: 'stay', deep: .4, word: 'Hidden', line: 1, path: 'M-9-2C-5 5 5 5 9-2M-6 2-8 6M0 4V8M6 2 8 6' },
  sight: { col: '#ffe6a6', move: 'stay', deep: .12, word: 'Third eye', line: 1, path: 'M-10 0C-5-7 5-7 10 0 5 7-5 7-10 0ZM0-2.500A2.500 2.500 0 1 0 0 2.500 2.500 2.500 0 1 0 0-2.500' },
  light: { col: '#ead6ff', move: 'up', deep: .12, word: 'Light feet', line: 1, path: 'M-6 9C-6-2 0-8 8-9 8 0 3 5-4 5M-4 5 4-4' },

  slow: { col: '#5f9dff', move: 'down', deep: .3, path: 'M-8 0 0 8 8 0V-5L0 3-8-5ZM-8-8 0 0 8-8V-13L0-5-8-13Z' },
  burn: { col: '#ff8a3c', move: 'up', deep: .4, path: 'M0-10C1-5 7-3 7 3 7 7 4 10 0 10-4 10-7 7-7 3-7 0-5-2-4-5-3-3-2-2-1-2 0-4-1-7 0-10Z' },
  toxic: { col: '#b6f05a', move: 'down', deep: .35, path: 'M0-9C6-9 9-5 9-1 9 2 7 4 5 5V9H-5V5C-7 4-9 2-9-1-9-5-6-9 0-9ZM-6-1A2.500 2.500 0 1 0-1-1 2.500 2.500 0 1 0-6-1ZM1-1A2.500 2.500 0 1 0 6-1 2.500 2.500 0 1 0 1-1Z' },
  bleed: { col: '#e0284a', move: 'down', deep: 0, path: 'M0-10C3-4 7-1 7 4 7 8 4 10 0 10-4 10-7 8-7 4-7-1-3-4 0-10Z' },
  root: { col: '#a3d060', move: 'stay', deep: .25, line: 1, path: 'M0-5A3.500 5 0 1 0 0 5 3.500 5 0 1 0 0-5M0-10V-5M0 5V10' },
  frost: { col: '#c8f1ff', move: 'stay', deep: .6, line: 1, path: 'M0-9V9M-8-4.500 8 4.500M-8 4.500 8-4.500M-3-8 0-5 3-8M-3 8 0 5 3 8' },
  held: { col: '#fff0a8', move: 'stay', deep: .2, path: 'M0-10 2.600-3.500 9.500-3 4.200 1.400 5.900 8.100 0 4.400-5.900 8.100-4.200 1.400-9.500-3-2.600-3.500Z' },
  drowsy: { col: '#c9a6ff', move: 'down', deep: .28, line: 1, path: 'M-9-8H-1L-9 1H-1M2-1H9L2 7H9' },
  mute: { col: '#b9b9e6', move: 'down', deep: .25, line: 1, path: 'M-8-7H8V4H0L-4 8V4H-8ZM-3-4 3 1M3-4-3 1' },
  weak: { col: '#a79aa8', move: 'down', deep: .2, path: 'M0 10 9 0H4V-9H-4V0H-9Z' },
  piece: { col: '#ffd84a', move: 'stay', deep: .22, path: 'M-8-6H-2.500C-5-11 5-11 2.500-6H8V-1C13-3.500 13 6 8 3.500V9H2.500C5 4 -5 4 -2.500 9H-8V3.500C-3 6-3-3.500-8-1Z' },
  mixed: { col: '#b9a4ff', move: 'stay', deep: .22, line: 1, path: 'M-9-5H-5C1-5 0 5 6 5H9M6 2 9 5 6 8M-9 5H-5C-3 5-2 4-1 2M2-3C3-4 4-5 6-5H9M6-8 9-5 6-2' },
  shown: { col: '#ffb13d', move: 'stay', deep: .2, line: 1, path: 'M0-6A6 6 0 1 0 0 6 6 6 0 1 0 0-6M0-10V-3M0 3V10M-10 0H-3M3 0H10' }
};
// which one each state belongs to. Blindness has the whole screen already, and what is stacked on you or built by your class has a meter: see 90_zmeters.js
const AURA_OF = {
  haste: 'speed', boots: 'speed', firm: 'ward',
  spice: 'power', edge: 'power', frenzy: 'power', masq: 'power', beast: 'power', moonwolf: 'power',
  mend: 'heal', rivets: 'heal', hunger: 'heal',
  guard: 'ward', burden: 'ward', candle: 'ward', flies: 'ward', patch: 'ward', vigil: 'ward', ribs: 'ward', foretold: 'ward', snapback: 'ward', thirdeye: 'sight', encase: 'ward', parry: 'ward', borrow: 'ward', twirl: 'ward', refract: 'ward', mirror: 'ward', colossal: 'ward',
  quick: 'quick', hidden: 'unseen', flat: 'unseen', sunk: 'unseen', light: 'light', glide: 'light',
  slow: 'slow', heavy: 'slow', burn: 'burn', poison: 'toxic', venom: 'toxic', age: 'toxic', bleed: 'bleed', root: 'root', pinned: 'root', freeze: 'frost',
  stun: 'held', float: 'held', dance: 'held', laugh: 'held', grab: 'held', roll: 'held', baby: 'held', puzzled: 'piece', riddle: 'piece', scramble: 'mixed',
  drowsy: 'drowsy', silence: 'mute', shushed: 'mute', jinx: 'mute', robbed: 'mute', wither: 'weak', lit: 'shown', glow: 'shown', mark: 'shown', starmark: 'shown', doom: 'shown'
};
const AURA_CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);   // then they fade in and out where they are
const AUR = { on: {}, motes: [], who: 0, armour: 0, hp: 0, healed: 0, mendK: 0, drip: 0, blank: true, w: 0, h: 0 };

// ---- pictures: each shape and each tint is drawn once and then only copied
const auraPic = k => AURAS[k].pic || (AURAS[k].pic = cv(112, 112, g => {
  const a = AURAS[k], p = new Path2D(a.path);
  g.translate(56, 56);
  g.scale(3.2, 3.2);
  g.lineJoin = g.lineCap = 'round';
  g.shadowColor = a.col;
  g.shadowBlur = 20;
  g.strokeStyle = 'rgba(26,6,12,.85)';
  g.lineWidth = a.line ? 5 : 3;
  g.stroke(p);   // a dark rim, so it can be read against a bright sky
  g.shadowBlur = 0;
  if (a.line) { g.strokeStyle = a.col; g.lineWidth = 2.4; g.stroke(p); return; }
  g.fillStyle = a.col;
  g.fill(p, 'evenodd');
  g.clip(p, 'evenodd');
  const s = g.createLinearGradient(0, -10, 0, 10);
  s.addColorStop(0, 'rgba(255,255,255,.55)');
  s.addColorStop(.55, 'rgba(255,255,255,0)');
  g.fillStyle = s;
  g.fillRect(-14, -14, 28, 28);
}));
const auraTint = k => AURAS[k].tint || (AURAS[k].tint = cv(128, 128, g => {
  const s = g.createRadialGradient(64, 64, 44, 64, 64, 90);
  s.addColorStop(0, AURAS[k].col + '00');
  s.addColorStop(1, AURAS[k].col);
  g.fillStyle = s;
  g.fillRect(0, 0, 128, 128);
}));

// ---- one shape. at: 0 to 1 across and down the screen
function addMote(k, big, wait = 0) {
  if (AUR.motes.length >= (Q ? 80 : 40)) return;
  const a = AURAS[k], side = Math.random() < .5 ? -1 : 1;
  const m = { k, t: -wait, life: rnd(1.1, 1.7) * (a.move === 'out' ? .7 : 1), s: rnd(.75, 1.15) * (big ? 1.35 : 1), a: big ? 1 : .72, x: .5 + side * (.5 - rnd(.025, .115)), y: 0, rot: 0, w: rnd(6.28) };
  if (a.move === 'up') m.y = rnd(.32, .76);   // the bottom corners belong to the health bar and the meters
  else if (a.move === 'down') m.y = rnd(-.02, .5);
  else if (a.move === 'stay') m.y = rnd(.1, .72);
  else do m.w = rnd(6.283); while (Math.sin(m.w) > Math.abs(Math.cos(m.w)) * .5);
  AUR.motes.push(m);
}
function auraBurst(k, n = 16) { for (let i = 0; i < n; i++) addMote(k, true, i / n * .4); }

// ---- who to thank, above the health bar. Several heals in a row from one person add up in one line
const THANKS = new Map();
function thank(id, k, amt = 0) {
  const by = ents.get(id);
  if (!by || by === me || by.team !== me.team) return;
  const key = id + k;
  let o = THANKS.get(key);
  if (!o) {
    if (THANKS.size >= 3) { const [k0, o0] = THANKS.entries().next().value; o0.el.remove(); THANKS.delete(k0); }
    const el = document.createElement('div');
    el.style.setProperty('--c', AURAS[k].col);
    $('aidBy').append(el);
    THANKS.set(key, o = { el, sum: 0 });
  }
  o.sum += amt;
  o.u = T + 2.2;
  o.el.innerHTML = `${o.sum ? '+' + Math.round(o.sum) + ' health' : AURAS[k].word} <small>from ${esc(by.name)}</small>`;
}
function clearAuras() {
  AUR.on = {};
  AUR.motes.length = 0;
  AUR.mendK = AUR.drip = AUR.healed = AUR.armour = 0;
  for (const o of THANKS.values()) o.el.remove();
  THANKS.clear();
}

{ const was = EV.heal;
  EV.heal = d => {
    was(d);
    if (!me || d[0] !== me.id || me.dead || REPLAY.on || !(d[1] > 0)) return;
    AUR.healed += d[1];
    feelHeal(d[1]);
    thank(d[2], 'heal', d[1]);
  }; }
// a big heal fills the edges, a small one sends up a few
function feelHeal(n) {
  AUR.mendK = Math.min(1, AUR.mendK + clamp(n / 45, .25, 1));
  auraBurst('heal', Math.round(clamp(n / 3, 3, 18)));
}

// what is on me now: aura -> { left: seconds, by: who gave it }
function aurasOn(u) {
  const L = {}, put = (k, left, by) => { const o = L[k]; if (!o) L[k] = { left, by }; else if (left > o.left) { o.left = left; o.by = by; } };
  for (const n in AURA_OF) if (has(u, n)) put(AURA_OF[n], u.st[n].u - T, u.st[n].by);
  if (u.shieldU > T && u.shield > 0) put('ward', u.shieldU - T, u.shieldBy);
  if (luckHelps('bolt', u)) put('speed', LUCK.bolt.u - T, 0);
  if (luckHelps('pay', u)) put('power', LUCK.pay.u - T, 0);
  return L;
}

function stepAuras(dt) {
  const L = aurasOn(me), n = Object.keys(L).length;
  for (const k in L) {
    const o = AUR.on[k], q = L[k];
    if (!o) { AUR.on[k] = { t0: T, seen: T, left: q.left, next: T + .5 }; auraBurst(k); thank(q.by, k); continue; }
    if (q.left > o.left + 1.5) { o.t0 = T; auraBurst(k, 10); thank(q.by, k); }   // given again while it was still on
    o.seen = T;
    o.left = q.left;
    if (T < o.next || q.left < .7) continue;
    o.next = T + (T - o.t0 < 1.5 ? .12 : .2 + .07 * n) * rnd(.7, 1.3);   // the more there is on you, the less of each
    addMote(k, false);
  }
  // some are given again every few frames, like a puddle you stand in, so a short gap is not an end
  for (const k in AUR.on) if (T - AUR.on[k].seen > .4) delete AUR.on[k];
  const arm = me.shieldU > T ? me.shield : 0;
  if (arm > AUR.armour + 4 && AUR.on.ward && T - AUR.on.ward.t0 > .5) { AUR.on.ward.t0 = T; auraBurst('ward', 8); thank(me.shieldBy, 'ward'); }
  AUR.armour = arm;
  // healing that comes in drops too small to be announced one by one
  AUR.drip = Math.max(0, AUR.drip + Math.max(0, me.hp - AUR.hp - AUR.healed) - dt * 1.5);
  AUR.healed = 0;
  AUR.hp = me.hp;
  if (AUR.drip > 4) { AUR.drip = 0; feelHeal(5); }
  AUR.mendK = Math.max(0, AUR.mendK - dt * 1.1);
}

function drawAuras(dt) {
  const c = $('aura'), tints = Object.keys(AUR.on).filter(k => AURAS[k].deep);
  const blank = !AUR.motes.length && !tints.length && !AUR.mendK;
  if (blank !== AUR.blank) { AUR.blank = blank; show('aura', !blank); }
  if (blank) return;
  const W0 = innerWidth, H0 = innerHeight;
  if (AUR.w !== W0 || AUR.h !== H0) { AUR.w = c.width = W0; AUR.h = c.height = H0; }
  const g = AUR.g || (AUR.g = c.getContext('2d'));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W0, H0);
  for (const k of tints) {
    const o = AUR.on[k], a = AURAS[k].deep * (.3 + .7 * Math.exp(-(T - o.t0) * 1.6)) * clamp((T - o.t0) * 8, 0, 1) * clamp(o.left * 2, 0, 1);
    g.globalAlpha = a / Math.sqrt(tints.length);
    g.drawImage(auraTint(k), 0, 0, W0, H0);
  }
  if (AUR.mendK) { g.globalAlpha = AURAS.heal.deep * AUR.mendK; g.drawImage(auraTint('heal'), 0, 0, W0, H0); }
  const size = clamp(Math.min(W0, H0) * .058, 26, 60);
  for (let i = AUR.motes.length - 1; i >= 0; i--) {
    const m = AUR.motes[i], how = AURAS[m.k].move;
    m.t += dt;
    if (m.t >= m.life) { AUR.motes.splice(i, 1); continue; }
    if (m.t < 0) continue;
    const k = m.t / m.life, go = AURA_CALM ? .4 : k;
    let x = m.x, y = m.y, rot = 0;
    if (how === 'out') {
      const a = Math.cos(m.w), b = Math.sin(m.w), r = (.37 + .13 * go) / Math.max(Math.abs(a), Math.abs(b));
      x = .5 + a * r;
      y = .5 + b * r;
      rot = Math.atan2(b * H0, a * W0) + Math.PI / 2;
    } else if (how === 'up') y -= go * .3;
    else if (how === 'down') y += go * .24;
    if (how !== 'out' && !AURA_CALM) x += Math.sin(m.w + m.t * 2.4) * .006;
    const pop = Math.min(1, m.t * 7), s = size * m.s * (how === 'stay' ? .8 + .25 * Math.sin(k * Math.PI) : 1) * (.5 + .5 * pop);
    g.globalAlpha = m.a * pop * Math.min(1, (1 - k) * 2.6);
    g.setTransform(Math.cos(rot), Math.sin(rot), -Math.sin(rot), Math.cos(rot), x * W0, y * H0);
    g.drawImage(auraPic(m.k), -s * .85, -s * .85, s * 1.7, s * 1.7);
  }
  g.globalAlpha = 1;
}

EACH_FRAME.push(dt => {
  const on = !!me && !me.dead && !!MS && MS.ph === 'fight' && screenNow === 'play' && !REPLAY.on;
  if (!on) { if (!AUR.blank || THANKS.size || AUR.who) { clearAuras(); drawAuras(dt); AUR.who = 0; } return; }
  if (AUR.who !== me.id) { clearAuras(); AUR.who = me.id; AUR.hp = me.hp; }
  stepAuras(dt);
  drawAuras(dt);
  for (const [k, o] of THANKS) {
    o.el.classList.toggle('off', T > o.u - .35);
    if (T > o.u) { o.el.remove(); THANKS.delete(k); }
  }
});
