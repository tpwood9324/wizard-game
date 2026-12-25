// ============================================================ HOW COMPUTER WIZARDS THINK ABOUT GROUND: leading slow spells, closing off routes, and following up
// seconds between casting something on the ground and it doing harm
const landsIn = s => s.delay ?? ({ rain: .9, cuts: .5, kraken: .7, tentacles: .5, blackhole: .4, curtain: .2 }[s.kind] || .3);
const LINGERS = s => (s.kind === 'zone' && !(s.heal && !s.dmg)) || ['curtain', 'mine', 'rain', 'kraken', 'turret'].includes(s.kind);
const spotR = s => s.kind === 'turret' ? 3.5 : s.r || 3;
// where someone on this heading will be, stopping at walls and at the edge of the world
function foresee(p, vel, sec) {
  const L = Math.hypot(vel.x, vel.z) * sec; if (L < .3) return { x: p.x, y: p.y, z: p.z }; const a = v3(p.x, p.y + 1, p.z), b = v3(p.x + vel.x * sec, p.y + 1, p.z + vel.z * sec), k = Math.max(0, ray(a, b, .3) - .4 / L); let q = { x: lerp(p.x, b.x, k), y: p.y, z: lerp(p.z, b.z, k) };
  for (let i = 4; i > 0; i--) { const g = groundAt(q.x, q.z, p.y + 2.5); if (g > p.y - 5) { q.y = g; return q; } q = { x: lerp(p.x, q.x, .7), y: p.y, z: lerp(p.z, q.z, .7) }; } return { x: p.x, y: p.y, z: p.z };
}
// how tight a place is: the fewer ways on from here, the better it is to block
function tightness(n) { if (n.tight === undefined) { let k = 0; const seen = new Set([n.i]); for (const [a] of n.e) { seen.add(a); for (const [b] of W.nodes[a].e) seen.add(b); } k = seen.size; n.tight = clamp(1 - (k - 5) / 20, 0, 1); } return n.tight; }
// nothing is gained by covering ground a teammate already holds
const taken = (e, x, z, r) => zones.some(z2 => z2.c && z2.c.e.team === e.team && z2.p && z2.r && Math.hypot(z2.p.x - x, z2.p.z - z) < Math.max(r, z2.r) * .9);
// the piece of ground worth denying to t. Returns { x, y, z, why } or null
function groundToDeny(e, t, vel, s, from) {
  const r = spotR(s), L = [], add = (p, w, why) => { const d = Math.hypot(p.x - e.pos.x, p.z - e.pos.z); if (d > 30 || d < r * .7 + 1.5 && s.kind !== 'turret') return; L.push([w, p, why]); }, p = from || t.pos, sp = Math.hypot(vel.x, vel.z);
  if (!t.minion && t.hp < t.maxHp * .5) for (const k of W.packs) if (k.up && k.k === 'hp') { const D = k.p.distanceTo(p); if (D > 2.5 && D < 22 && (sp < 1 || (vel.x * (k.p.x - p.x) + vel.z * (k.p.z - p.z)) / (sp * D) > .2)) add(k.p, 3.2 - D * .06, 'flask'); }
  if (isMode('ctf') && carrying(t)) { const R = path(p, W.bases[t.team], true); if (R) { let D = 0; for (let i = 1; i < R.length && D < 13; i++) { D += Math.hypot(R[i].x - R[i - 1].x, R[i].z - R[i - 1].z); if (D > 6) add(R[i], 3 + tightness(R[i]), 'flag'); } } } else if (isMode('ctf') && Math.hypot(FLAGS[e.team].p.x - p.x, FLAGS[e.team].p.z - p.z) < 16) add(FLAGS[e.team].p, 2.6, 'flag');
  if (isMode('kc')) for (const g of tags.values()) { const D = g.p.distanceTo(p); if (D > 2 && D < 12) add(g.p, 2.4 - D * .08, 'tag'); }
  // where they are heading: the tightest place ahead of them
  const i = Math.round(p.x / W.st), j = Math.round(p.z / W.st), far = Math.max(4, r * .8 + 2); for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const G2 = W.grid.get((i + a) + ',' + (j + b)); if (G2) for (const n of G2) { const x = n.x - p.x, z = n.z - p.z, D = Math.hypot(x, z); if (D < far || D > 10.5 || Math.abs(n.y - p.y) > 3.5) continue; const on = sp > 1.5 ? (x * vel.x + z * vel.z) / (D * sp) : (x * (e.pos.x - p.x) + z * (e.pos.z - p.z)) / (D * (Math.hypot(e.pos.x - p.x, e.pos.z - p.z) || 1)); if (on < .55) continue; const w = on * 1.1 + tightness(n) * 1.3 - Math.abs(D - far - 1.5) * .12; if (w > .9) add(n, w, 'route'); } }
  // losing: something between us
  if (e.hp < e.maxHp * .4) { const D = Math.hypot(p.x - e.pos.x, p.z - e.pos.z); if (D > r + 4) { const k = .55, q = { x: lerp(e.pos.x, p.x, k), z: lerp(e.pos.z, p.z, k) }; q.y = groundAt(q.x, q.z, Math.max(e.pos.y, p.y) + 1.5); if (q.y > -5) add(q, 2.3, 'cover'); } }
  L.sort((a, b) => b[0] - a[0]); for (const [, q, why] of L.slice(0, 7)) if (!taken(e, q.x, q.z, r) && seesGround(e, q.x, q.z, q.y)) return { x: q.x, y: q.y, z: q.z, why }; return null;
}
// after closing one way, the way that is left
function wayOut(e, t, vel, hold) {
  let b = null, bs = -9; const sp = Math.hypot(vel.x, vel.z); for (let i = 0; i < 10; i++) { const a = i * .628, x = Math.sin(a), z = Math.cos(a), q = foresee(t.pos, { x: x * 7, z: z * 7 }, .75), D = Math.hypot(q.x - t.pos.x, q.z - t.pos.z); if (D < 2.5 || Math.hypot(q.x - hold.x, q.z - hold.z) < hold.r + .5) continue; const s = D * .2 + (sp > 1 ? (x * vel.x + z * vel.z) / sp : 0) + rnd(-.35, .35); if (s > bs && seesGround(e, q.x, q.z, q.y)) { bs = s; b = q; } } return b;
}
// picks the ground for a placed spell, the way this difficulty would. Null means it is not worth casting
function chooseGround(e, t, s, D, A) {
  if (!A.vis) A.at.copy(t.pos); const vel = A.tv, r = spotR(s), off = q => { const a = rnd(6.283), k = Math.sqrt(Math.random()) * D.spot; return v3(q.x + Math.cos(a) * k, q.y + .2, q.z + Math.sin(a) * k); };
  if (A.hold && T < A.hold.u && A.hold.t === t && !LINGERS(s) && Math.random() < D.follow) { const q = wayOut(e, t, vel, A.hold); if (q) { A.did = 'follow'; return off(q); } }
  if (LINGERS(s) && Math.random() < D.deny) { const q = groundToDeny(e, t, vel, s); if (q) { A.hold = { x: q.x, z: q.z, r, u: T + Math.min(5, s.dur || 3), t }; A.did = q.why; return off(q); } }
  const q = foresee(A.at, vel, D.ahead * (landsIn(s) + .12) * (1 + rnd(-D.lead, D.lead))); A.did = 'lead'; const p = off(q); if (seesGround(e, p.x, p.z, p.y)) return p; const g = off(A.at); return seesGround(e, g.x, g.z, g.y) ? g : null;
}
// just lost sight of someone: hold the way they are most likely to come out. Works from where they were last seen, never from where they are
function denyBlind(e, A, D) {
  const m = A.last; if (!m || T - m.t < .5 || T - m.t > 2.6 || T < (A.sp || 0) || Math.random() > D.deny) { return; } A.sp = T + rnd(.6, 1.2); const S = e.build.slots;
  for (const k of ['rmb', 'f', 'q', 'e']) { const id = S[k], s = id && SPELLS[id]; if (!s || s.cat === 'ult' || !['zone', 'mine', 'curtain'].includes(s.kind) || (s.heal && !s.dmg) || (e.cd[k] || 0) > T) continue; const q = groundToDeny(e, { pos: m.p, hp: 1, maxHp: 1, minion: true, team: m.team, id: -1 }, { x: 0, z: 0 }, s, m.p); if (!q) return; const E = v3(e.pos.x, e.pos.y + 1.4, e.pos.z), p = v3(q.x, q.y + .2, q.z), d = p.clone().sub(E).normalize(); if (Math.abs(angDiff(e.yaw, Math.atan2(d.x, d.z))) > .9) return; if (tryCast(e, k, d, p) > 0) A.did = 'blind'; return; }
}
// ---- aim. A hand that settles while it tracks, is thrown off by fast movement, and never quite the same twice
const wobble = (d, a) => d.clone().add(v3(rnd(-a, a), rnd(-a, a) * .7, rnd(-a, a))).normalize();
function handError(A, D, dist, t) { const sp = Math.hypot(t.vel.x || 0, t.vel.z || 0), fresh = 1 + 1.4 * Math.exp(-A.see / D.settle), change = Math.hypot((t.vel.x || 0) - A.tv.x, (t.vel.z || 0) - A.tv.z); return (D.err * (1 + Math.min(1, dist / 30)) + D.track * Math.min(1.4, sp / 7.4) + D.track * .8 * Math.min(1.5, change / 7.4)) * fresh; }
// a lock-on beam finds anyone near the aim, so a miss has to be a real one: the bot looks the wrong way for that shot
function shotDir(e, t, s, d, D, A) { if (s.kind !== 'beam') return wobble(d, D.scat * (s.kind === 'ray' ? 2 : 1)); const sp = Math.hypot(t.vel.x || 0, t.vel.z || 0), miss = D.whiff * (.35 + .65 * Math.min(1, sp / 7)) * (1 + .6 * Math.exp(-A.see / D.settle)); if (Math.random() > miss) return d; const a = (Math.random() < .5 ? -1 : 1) * rnd(.36, .55); return d.clone().applyAxisAngle(_c.set(0, 1, 0), a); }
