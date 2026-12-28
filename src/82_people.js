// ============================================================ WHAT MAKES A COMPUTER WIZARD PLAY LIKE A PERSON
// They only know what a player could: who is in front of them, who just hit them, and where somebody was last seen.
// They see it late, aim with a hand that has to catch up, and think about one spell at a time. The numbers are in DIFF, in 80_game.js

const SIGHT = 1.05;     // how far to each side they see, in radians: about what fits on a player's screen
const HEARS = 6;        // metres: close enough to hear footsteps behind them
const REMEMBER = 5;     // seconds they keep looking where somebody was last seen

// a new mind for a computer wizard. No two of the same difficulty are quite alike
function newMind(D) {
  return {
    t: null, see: 0, dec: 0, rp: 0, path: null, pi: 1, sd: pick([-1, 1]), sdT: 0, err: v3(), errTo: v3(), errT: 0, jump: 0, stuck: 0, lp: v3(), want: rnd(9, 16),
    slow: rnd(.85, 1.2),      // reactions: above 1 is slower than usual
    shaky: rnd(.8, 1.25),     // aim: above 1 is worse than usual
    nerve: rnd(.3, .6),       // the share of health at which they stop fighting and look for a flask
    order: shuffled(['q', 'rmb', 'f', 'e']),   // the spells they reach for first
    trail: [], at: v3(), ready: {}, sp: 0
  };
}
function shuffled(L) {
  for (let i = L.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [L[i], L[j]] = [L[j], L[i]];
  }
  return L;
}

// ---- who they know about
function notices(e, A, D, u, d) {
  if (u === A.t && A.vis) return true;   // already watching them
  if (d < HEARS) return true;
  const h = e.lastHit;
  if (h && h.by === u.id && T - h.t > D.react * A.slow && T - h.t < 3) return true;   // hit from behind: it takes a moment to turn round
  return Math.abs(angDiff(e.yaw, Math.atan2(u.pos.x - e.pos.x, u.pos.z - e.pos.z))) < SIGHT;
}
// players on a team do not all pick the same victim at once
function alsoOn(e, u) {
  let n = 0;
  for (const m of ents.values()) if (m !== e && m.team === e.team && m.bot && !m.dead && m.ai && m.ai.t === u && m.ai.vis) n++;
  return n;
}
// nobody in sight: first where they last saw somebody, then toward wherever there were enemies a while ago
function searchFor(e, A) {
  if (A.last && T - A.last.t < REMEMBER) {
    if (Math.hypot(A.last.p.x - e.pos.x, A.last.p.z - e.pos.z) > 2.5) return A.last.p;
    A.last = null;
  }
  const there = A.roam && Math.hypot(A.roam.x - e.pos.x, A.roam.z - e.pos.z) < 3;
  if (!A.roam || there || T > A.roamU) {
    const L = SPAR.on ? [me] : [...foes(e.team)].filter(u => body(u) && !!u.dream === !!e.dream);
    A.roam = L.length && L[0] ? pick(L).pos.clone() : null;
    A.roamU = T + rnd(4, 8);
  }
  return A.roam;
}
// looking left and right while walking somewhere
function glance(A) {
  if (T > (A.glT || 0)) {
    A.glT = T + rnd(.6, 1.8);
    A.gl = Math.random() < .4 ? rnd(-1.3, 1.3) : 0;
  }
  return A.gl;
}

// ---- what they see. Everything about a target reaches them D.lag seconds late, so a quick change of direction fools them
function watch(A, D, t, dt) {
  const L = A.trail;
  if (A.trailOf !== t) { L.length = 0; A.trailOf = t; }
  L.push({ t: T, x: t.pos.x, y: t.pos.y, z: t.pos.z, vx: t.vel.x || 0, vy: t.vel.y || 0, vz: t.vel.z || 0 });
  const then = T - D.lag * A.slow;
  while (L.length > 1 && L[1].t <= then) L.shift();
  const q = L[0], k = 1 - Math.exp(-5 * dt);
  A.tv.x += (q.vx - A.tv.x) * k;
  A.tv.z += (q.vz - A.tv.z) * k;
  A.tvy = q.vy;
  // they make up for the delay by carrying the movement on, as anybody tracking a target does
  const late = T - q.t;
  A.at.set(q.x + A.tv.x * late, q.y, q.z + A.tv.z * late);
}

// ---- the hand on the mouse
function moveHand(A, D, dist, t, dt) {
  if (T > A.errT) {
    A.errT = T + rnd(.25, .6);
    const s = handError(A, D, dist, t) * A.shaky;
    A.lk = 1 + rnd(-D.lead, D.lead);
    A.errTo.set(rnd(-s, s), rnd(-s, s) * .6, rnd(-s, s));
  }
  A.err.lerp(A.errTo, 1 - Math.exp(-7 * dt));   // it drifts rather than jumps
}
// holding the button down for a while, then letting go
function trigger(A, D) {
  if (T > (A.burstU || 0)) {
    A.resting = !A.resting;
    A.burstU = T + (A.resting ? rnd(...D.rest) : rnd(...D.hold));
  }
  return !A.resting;
}

// ---- the other hand, on the spell keys
// a spell that has come back is not noticed at once, and an ultimate waits for a moment that looks right
function noticed(e, A, D, k) {
  const s = SPELLS[e.build.slots[k]], since = s.cat === 'ult' ? 'full' : e.cd[k] || 0, r = A.ready[k];   // botSpells clears it after a cast
  if (!r || r.since !== since) {
    A.ready[k] = { since, at: T + rnd(...D.notice) * (s.cat === 'ult' ? 2 : 1) };
    return false;
  }
  return T > r.at;
}

// hurt: a player's reflex is to dash sideways. Only over ground that is there
function flinch(e, A, D) {
  if (!e.lastHit || e.lastHit.t === A.flT) return;
  const fresh = T - e.lastHit.t;
  if (fresh < D.react * .6) return;
  A.flT = e.lastHit.t;
  if (fresh > 1 || !e.g || Math.random() > D.flinch || dashLeft(e) < 1) return;
  const side = Math.random() < .5 ? -1 : 1, x = Math.cos(e.yaw) * side, z = -Math.sin(e.yaw) * side;
  if ([2, 4].every(k => groundAt(e.pos.x + x * k, e.pos.z + z * k, e.pos.y + 1) > e.pos.y - W.drop)) dodge(e, x, z);
}
