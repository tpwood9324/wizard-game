// ============================================================ SOUND (all synthesised)
const AU = { ctx: null };
function audioStart() {
  if (AU.ctx) { AU.ctx.state === 'suspended' && AU.ctx.resume(); return; }
  try {
    const c = AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); AU.out = c.createGain(); AU.out.gain.value = save.vol; const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -16; cmp.ratio.value = 5; AU.out.connect(cmp).connect(c.destination); AU.mark = c.createGain(); AU.mark.gain.value = save.vol; AU.mark.connect(c.destination); AU.master = c.createGain(); AU.master.connect(c.destination);
    const n = c.sampleRate * 2, b = AU.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 1.8, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const q = ir.getChannelData(ch); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.4); } const rv = c.createConvolver(); rv.buffer = ir; const rg = c.createGain(); rg.gain.value = .32; rv.connect(rg).connect(AU.out); AU.rev = rv;
    // wind bed
    const w = c.createBufferSource(); w.buffer = b; w.loop = true; const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 320; wf.Q.value = .6; const wg = c.createGain(); wg.gain.value = .05; w.connect(wf).connect(wg).connect(AU.out); w.start(); const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .08; lg.gain.value = 170; lfo.connect(lg).connect(wf.frequency); lfo.start();
    musicStart();
  } catch (e) { AU.ctx = null; }
}
// layers: ['n', dur, filter, f0, f1, Q, gain, delay] noise | ['o', dur, wave, f0, f1, 0, gain, delay] tone
const SFX = {
  fire_c: [['n', .35, 'bandpass', 500, 1400, .8, .5], ['o', .2, 'triangle', 170, 90, 0, .25]], fire_i: [['n', .7, 'lowpass', 1800, 120, .5, .9], ['o', .45, 'sine', 130, 38, 0, .8], ['n', .15, 'highpass', 2500, 4000, .5, .25]],
  ice_c: [['o', .22, 'triangle', 1700, 2900, 0, .16], ['n', .16, 'highpass', 5000, 8000, .7, .22]], ice_i: [['n', .22, 'highpass', 3800, 2200, 1.5, .5], ['o', .4, 'sine', 2500, 1700, 0, .14], ['o', .3, 'sine', 3700, 3300, 0, .1, .03], ['o', .14, 'triangle', 240, 80, 0, .3]],
  necro_c: [['o', .4, 'sawtooth', 210, 95, 0, .12], ['n', .4, 'bandpass', 900, 380, 5, .5]], necro_i: [['n', .5, 'bandpass', 700, 220, 4, .8], ['o', .55, 'sawtooth', 130, 58, 0, .18], ['o', .5, 'sine', 420, 200, 0, .15]],
  earth_c: [['n', .25, 'lowpass', 700, 200, .7, .7], ['o', .22, 'sine', 120, 62, 0, .4]], earth_i: [['n', .5, 'lowpass', 1300, 90, .7, 1.1], ['o', .5, 'sine', 95, 28, 0, 1], ['n', .3, 'bandpass', 2300, 900, 1.5, .28, .05]],
  storm_c: [['n', .1, 'highpass', 3000, 6500, .5, .35], ['o', .1, 'square', 1500, 260, 0, .09]], storm_i: [['n', .28, 'highpass', 1600, 700, .8, .6], ['o', .16, 'sawtooth', 850, 60, 0, .24], ['n', .5, 'lowpass', 400, 70, .5, .5, .03]],
  nature_c: [['n', .13, 'bandpass', 2200, 1100, 2, .45], ['o', .1, 'triangle', 520, 260, 0, .16]], nature_i: [['n', .25, 'bandpass', 1500, 450, 1.5, .6], ['o', .18, 'triangle', 220, 85, 0, .3]],
  gravity_c: [['o', .35, 'sine', 240, 70, 0, .35], ['o', .3, 'triangle', 480, 130, 0, .1]], gravity_i: [['o', .6, 'sine', 60, 190, 0, .5], ['o', .5, 'sine', 170, 34, 0, .7, .05], ['n', .4, 'bandpass', 260, 900, 4, .35]],
  holy_c: [['o', .4, 'sine', 784, 1175, 0, .16], ['o', .5, 'sine', 1175, 1568, 0, .1, .04], ['n', .18, 'highpass', 4000, 7000, .6, .12]], holy_i: [['o', .7, 'sine', 392, 392, 0, .2], ['o', .7, 'sine', 587, 587, 0, .16], ['o', .8, 'sine', 988, 988, 0, .1, .03], ['n', .4, 'lowpass', 1500, 160, .6, .6], ['o', .3, 'sine', 120, 45, 0, .5]], clang: [['o', .7, 'triangle', 420, 400, 0, .3], ['o', .6, 'triangle', 1130, 1100, 0, .16], ['n', .7, 'lowpass', 1700, 70, .6, 1.4], ['o', .6, 'sine', 84, 26, 0, 1.2]],
  water_c: [['n', .28, 'bandpass', 700, 1700, 1.2, .5], ['o', .14, 'sine', 320, 620, 0, .16]], water_i: [['n', .55, 'lowpass', 2600, 320, .7, .8], ['o', .16, 'sine', 420, 140, 0, .25], ['n', .3, 'highpass', 2600, 1500, .6, .16, .05]],
  void_c: [['o', .5, 'sawtooth', 74, 52, 0, .2], ['n', .45, 'bandpass', 1400, 300, 6, .5]], void_i: [['o', .7, 'sawtooth', 98, 40, 0, .24], ['o', .7, 'sawtooth', 104, 43, 0, .2], ['n', .6, 'bandpass', 480, 160, 3, .8]], wake: [['o', 3.2, 'sawtooth', 41, 33, 0, .4], ['o', 3.2, 'sawtooth', 43.500, 34, 0, .36], ['n', 3, 'lowpass', 260, 90, 1, 1.4], ['o', 2.600, 'sine', 620, 180, 0, .1, .3]], surf: [['n', 2.200, 'lowpass', 380, 1500, .6, 1.3], ['o', 1.500, 'sine', 52, 34, 0, .6]],
  arcane_c: [['o', .35, 'sine', 620, 1250, 0, .2], ['o', .4, 'sine', 930, 1870, 0, .12, .04]], arcane_i: [['o', .4, 'sine', 1200, 480, 0, .2], ['n', .3, 'bandpass', 2600, 900, 2, .3]],
  boom: [['n', 1.5, 'lowpass', 1500, 50, .5, 1.6], ['o', 1.1, 'sine', 88, 20, 0, 1.6], ['n', .2, 'highpass', 1800, 3000, .5, .4]], ult: [['o', 1.1, 'sawtooth', 65, 190, 0, .28], ['n', 1.1, 'bandpass', 250, 2300, 1.4, .5], ['o', 1, 'sine', 330, 660, 0, .18]],
  // hit markers: short and dry, so they cut through the spell that caused them
  mark_hit: [['o', .05, 'square', 1900, 1500, 0, .16], ['n', .035, 'highpass', 5200, 5200, .6, .5], ['o', .06, 'triangle', 520, 330, 0, .4]],
  mark_big: [['o', .06, 'square', 1500, 1150, 0, .2], ['n', .05, 'highpass', 4200, 4200, .6, .6], ['o', .11, 'triangle', 330, 160, 0, .6], ['o', .05, 'square', 2300, 1900, 0, .12, .055]],
  mark_shield: [['o', .13, 'sine', 2700, 2550, 0, .26], ['o', .16, 'sine', 4050, 3900, 0, .14], ['n', .03, 'highpass', 6500, 6500, .6, .35]],
  mark_tick: [['o', .035, 'square', 1700, 1500, 0, .07], ['n', .025, 'highpass', 5600, 5600, .6, .2]],
  mark_kill: [['o', .09, 'square', 1250, 1000, 0, .2], ['n', .06, 'highpass', 3800, 3800, .6, .6], ['o', .2, 'triangle', 240, 80, 0, .8], ['o', .13, 'triangle', 1320, 1320, 0, .32, .07], ['o', .3, 'triangle', 1980, 1980, 0, .3, .15]],
  blade_c: [['n', .2, 'bandpass', 900, 3600, 1.6, .55], ['n', .12, 'highpass', 4200, 7000, .7, .16]], blade_i: [['n', .09, 'highpass', 2600, 1600, .8, .6], ['o', .2, 'triangle', 1500, 1180, 0, .16], ['o', .12, 'sine', 190, 70, 0, .6]],
  parry: [['o', .6, 'triangle', 2350, 2300, 0, .32], ['o', .75, 'sine', 3530, 3480, 0, .22], ['o', .4, 'triangle', 1180, 1150, 0, .24], ['n', .08, 'highpass', 4500, 4500, .6, .6]], punch: [['n', .13, 'bandpass', 500, 1500, 1.2, .3]], punch_i: [['n', .08, 'lowpass', 1500, 300, .8, .9], ['o', .13, 'sine', 170, 55, 0, .9], ['n', .04, 'highpass', 2500, 2500, .6, .25]],
  time_c: [['o', .12, 'square', 2100, 1700, 0, .1], ['o', .12, 'square', 1500, 1300, 0, .1, .09], ['o', .5, 'triangle', 880, 1320, 0, .2]], time_i: [['o', .5, 'triangle', 1320, 1310, 0, .22], ['o', .07, 'square', 2600, 1800, 0, .16], ['n', .12, 'highpass', 3000, 6000, .6, .16]],
  time_stop: [['o', .9, 'sine', 620, 60, 0, .6], ['o', .09, 'square', 1900, 1500, 0, .2], ['o', .09, 'square', 1500, 1200, 0, .16, .25], ['o', .09, 'square', 1200, 900, 0, .12, .6], ['n', .8, 'lowpass', 3000, 120, .8, .35]], time_go: [['o', .5, 'sine', 80, 700, 0, .5], ['n', .4, 'bandpass', 300, 4000, 1, .3], ['o', .6, 'triangle', 1320, 1320, 0, .2, .3]], time_back: [['o', .55, 'triangle', 300, 1500, 0, .3], ['n', .5, 'bandpass', 500, 5000, 2, .35], ['o', .08, 'square', 2200, 2200, 0, .14, .45]],
  craft_c: [['o', .1, 'square', 320, 180, 0, .16], ['n', .1, 'bandpass', 1800, 900, 1.5, .5], ['o', .16, 'triangle', 1400, 900, 0, .14]], craft_i: [['n', .12, 'highpass', 2200, 1200, .7, .5], ['o', .25, 'triangle', 880, 700, 0, .2], ['o', .15, 'sine', 160, 60, 0, .6]],
  gun: [['n', .07, 'lowpass', 3600, 700, .8, .7], ['o', .08, 'square', 260, 90, 0, .25]], cannon: [['n', .3, 'lowpass', 1800, 160, .7, 1], ['o', .35, 'sine', 140, 38, 0, 1], ['n', .06, 'highpass', 2500, 2500, .6, .3]], build: [['o', .09, 'square', 900, 700, 0, .16], ['o', .09, 'square', 1200, 950, 0, .16, .09], ['n', .16, 'bandpass', 2400, 1200, 2, .5, .16], ['o', .2, 'sine', 130, 70, 0, .7, .16]],
  blood_c: [['o', .22, 'sine', 220, 90, 0, .5], ['n', .2, 'bandpass', 700, 260, 2.2, .5], ['o', .3, 'triangle', 330, 196, 0, .12]], blood_i: [['n', .2, 'lowpass', 900, 200, 1.2, .8], ['o', .22, 'sine', 150, 55, 0, .7]],
  mark_death: [['o', .9, 'sine', 190, 38, 0, .9], ['n', .5, 'lowpass', 900, 90, .7, .8], ['o', .7, 'sawtooth', 220, 104, 0, .13, .05], ['o', .8, 'triangle', 311, 147, 0, .3, .12], ['o', 1.1, 'triangle', 196, 98, 0, .3, .34]],
  kill: [['o', .16, 'triangle', 660, 660, 0, .25], ['o', .35, 'triangle', 990, 990, 0, .25, .09]], hurt: [['n', .16, 'lowpass', 900, 200, .7, .6], ['o', .13, 'sine', 170, 75, 0, .5]],
  heal: [['o', .4, 'sine', 523, 523, 0, .16], ['o', .4, 'sine', 659, 659, 0, .16, .08], ['o', .6, 'sine', 784, 784, 0, .16, .16]], buy: [['o', .1, 'triangle', 880, 880, 0, .2], ['o', .25, 'triangle', 1318, 1318, 0, .2, .07]], no: [['o', .15, 'square', 180, 140, 0, .09]], jump: [['n', .13, 'bandpass', 500, 950, 1, .22]], dodge: [['n', .22, 'bandpass', 600, 2100, 1.2, .35]], land: [['n', .1, 'lowpass', 420, 120, .7, .4]], die: [['o', .9, 'sawtooth', 240, 42, 0, .28], ['n', .9, 'bandpass', 1300, 180, 1.5, .7]],
  horn: [['o', 1.300, 'sawtooth', 146.800, 146.800, 0, .15], ['o', 1.300, 'sawtooth', 220, 220, 0, .13, .04], ['o', 1.200, 'sawtooth', 293.700, 293.700, 0, .1, .1]], tick: [['o', .08, 'square', 740, 740, 0, .08]], ui: [['o', .05, 'triangle', 620, 700, 0, .09]], wall: [['n', .8, 'lowpass', 900, 140, .8, .9], ['o', .6, 'sine', 70, 40, 0, .7]]
};
let sfxN = 0;
function sfx(name, pos, g = 1, pitch = 1) { if (DRY.on) return;
  const mark = name.startsWith('mark_');
  const c = AU.ctx, L = SFX[name]; if (!c || c.state !== 'running' || !L || (sfxN > 40 && !mark)) return; let pan = 0;
  if (pos) { const d = camera.position.distanceTo(pos); g *= 1 / (1 + d * d * .006); if (g < .03) return; _a.copy(pos).applyMatrix4(camera.matrixWorldInverse); pan = clamp(_a.x / (Math.abs(_a.z) + 4), -.8, .8); }
  const o = c.createGain(); o.gain.value = g; let e = o; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; o.connect(p); e = p; } if (mark) e.connect(AU.mark); else { e.connect(AU.out); e.connect(AU.rev); } pitch *= rnd(.94, 1.06);
  for (const [k, d, t, f0, f1, q, v, dl = 0] of L) { const t0 = c.currentTime + dl, a = c.createGain(); a.gain.setValueAtTime(.0001, t0); a.gain.linearRampToValueAtTime(v, t0 + .008); a.gain.exponentialRampToValueAtTime(.0008, t0 + d); let s; if (k === 'n') { s = c.createBufferSource(); s.buffer = AU.noise; const f = c.createBiquadFilter(); f.type = t; f.Q.value = q; f.frequency.setValueAtTime(f0 * pitch, t0); f.frequency.exponentialRampToValueAtTime(f1 * pitch, t0 + d); s.connect(f).connect(a); s.start(t0, Math.random()); } else { s = c.createOscillator(); s.type = t; s.frequency.setValueAtTime(f0 * pitch, t0); s.frequency.exponentialRampToValueAtTime(Math.max(18, f1 * pitch), t0 + d); s.connect(a); s.start(t0); } a.connect(o); s.stop(t0 + d + .05); sfxN++; s.onended = () => sfxN--; }
}

// ============================================================ NETWORK
// Every peer publishes the same small set of fields:
//   h  1 when hosting          m  my lobby card (name, school, skin, team wish, max health bonus)
//   r  the match record (host) s  fast state, about 25 times a second      e  recent events, numbered
// Three carriers move those fields: the Claude page's live room, a direct browser-to-browser link, or nothing (solo).
const NET = { mode: 'solo', id: 'me', host: true, peers: new Map(), out: {}, seq: 0, ev: [], q: [], onEvent: null, onLeave: null, t: 0, room: null, code: '', hostId: null };
const EVMAX = 1700;
function netEmit(type, data) { if (NET.mode === 'solo') return; NET.ev.push([++NET.seq, type, data, performance.now(), 0]); }
function netSet(k, v) { NET.out[k] = v; }

// ---- What other players' browsers send is never trusted as it arrives. Only the host may publish the match, and there is only ever one host:
// the one whose code was entered. From everyone else just their lobby card, their own position and their events are kept
const LIMIT = { conns: 12, events: 200, eventSize: 1500, card: 400, rate: 250, burst: 1500, messages: 3000 };
function fromHost(id, d) {
  if (NET.host) return false;
  if (!NET.hostId && d.h) NET.hostId = id;   // the live room has no fixed address for the host, so the first one seen is kept
  return NET.hostId === id;
}
function goodEvent(e) {
  if (!Array.isArray(e) || !Number.isSafeInteger(e[0]) || typeof e[1] !== 'string' || !Array.isArray(e[2])) return false;
  return JSON.stringify(e[2]).length <= LIMIT.eventSize;
}
function guestData(d) {
  const o = {};
  if (Array.isArray(d.m) && JSON.stringify(d.m).length <= LIMIT.card) o.m = d.m;
  if (d.s && Array.isArray(d.s.e) && Array.isArray(d.s.e[0])) {
    const a = d.s.e[0].slice(0, 10);
    if (a.length === 10 && a.every(n => Number.isFinite(n) && Math.abs(n) < 1e6)) o.s = { e: [a] };
  }
  if (Array.isArray(d.e)) o.e = d.e.slice(0, LIMIT.events).filter(goodEvent).map(e => e.slice(0, 3));
  return o;
}
// each player has an allowance of events that refills all the time, so nobody can bury the match in them
function allowance(p) {
  const now = performance.now();
  if (p.left === undefined) { p.left = LIMIT.burst; p.leftAt = now; }
  p.left = Math.min(LIMIT.burst, p.left + (now - p.leftAt) / 1000 * LIMIT.rate);
  p.leftAt = now;
  if (p.left < 1) return false;
  p.left--;
  return true;
}
function peerData(id, d) {
  if (!d || typeof d !== 'object') return; if (!fromHost(id, d)) d = guestData(d);
  let p = NET.peers.get(id); if (!p) { p = { id, d: {}, seq: -1, at: 0 }; NET.peers.set(id, p); } Object.assign(p.d, d); p.at = performance.now(); NET.onData && NET.onData(id, d);
  if (Array.isArray(d.e)) for (const e of d.e) if (Array.isArray(e) && e[0] > p.seq && (NET.hostId === id || allowance(p))) { if (p.seq >= 0 || e[0] <= 2 || NET.joined) { try { NET.onEvent && NET.onEvent(e[1], e[2], id); } catch (x) { console.warn('event', x); } } p.seq = e[0]; }
  if (d.s && NET.onState) try { NET.onState(id, d.s); } catch (x) { console.warn('state', x); }
}
function dropPeer(id) { if (NET.peers.delete(id) && NET.onLeave) NET.onLeave(id); }
function netFlush(dt) {
  if (NET.mode === 'solo') return; NET.t -= dt; if (NET.t > 0) return; NET.t = NET.mode === 'room' ? .038 : .042; const now = performance.now();
  if (NET.mode === 'room') { // the room keeps only the newest state, so each event rides along in several consecutive updates
    NET.ev = NET.ev.filter(e => e[4] < 9 && now - e[3] < 3000); let len = 2; const e = []; for (const v of NET.ev) { const j = JSON.stringify(v.slice(0, 3)).length + 1; if (len + j > EVMAX) break; len += j; v[4]++; e.push(v.slice(0, 3)); }
    NET.room.presence(Object.assign({}, NET.out, { e })).catch(() => { });
  } else { const m = {}; let any = false; for (const k in NET.out) { const j = JSON.stringify(NET.out[k]); if (k === 's' || NET.last[k] !== j) { m[k] = NET.out[k]; NET.last[k] = j; any = true; } } if (NET.ev.length) { m.e = NET.ev.map(v => v.slice(0, 3)); NET.ev = []; any = true; } if (any) p2pSend(NET.id, m); }
}
async function claudeRoom() { if (NET.lobby !== undefined) return NET.lobby; if (!window.claude || !window.claude.use) return NET.lobby = null; return NET.lobby = await Promise.race([window.claude.use('room'), new Promise(r => setTimeout(() => r(null), 15000))]).catch(() => null); }
const CODE_LEN = 6;   // long enough that strangers cannot find a match by trying codes
const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(CODE_LEN)), n => 'ABCDEFGHJKMNPQRSTUVWXYZ'[n % 23]).join('');
async function netStart(host, code) {
  netStop(); Object.assign(NET, { host, code, peers: new Map(), out: {}, ev: [], seq: 0, last: {}, joined: false, hostId: null }); const lob = await claudeRoom();
  if (lob) {
    const room = await lob.join('ley-' + code.toLowerCase()); NET.room = room; const me = () => room.peers().find(p => p.sameTab); for (let i = 0; i < 60 && !me(); i++) await new Promise(r => setTimeout(r, 100)); if (!me()) throw new Error('No connection'); NET.id = me().peer; NET.mode = 'room';
    if (host && room.peers().some(p => !p.sameTab && p.presence.h)) { netStop(); throw new Error('taken'); }
    if (host) netSet('h', 1);
    NET.unsub = room.onPeers(ch => { for (const p of [...ch.joined, ...ch.updated]) if (!p.sameTab && p.kind === 'viewer') peerData(p.peer, p.presence || {}); for (const p of ch.left) if (!p.sameTab) dropPeer(p.peer); }, () => NET.onLost && NET.onLost());
  } else await p2pStart(host, code);
  if (!host) { for (let i = 0; i < 80; i++) { if (hostPeer()) break; await new Promise(r => setTimeout(r, 100)); } if (!hostPeer()) { netStop(); throw new Error('nohost'); } }
  NET.joined = true;
}
const hostPeer = () => { const p = NET.hostId && NET.peers.get(NET.hostId); return p && p.d.h ? p : null; };
function netStop() { try { NET.unsub && NET.unsub(); NET.room && NET.room.leave && NET.room.leave(); NET.peer && NET.peer.destroy(); } catch (e) { } Object.assign(NET, { mode: 'solo', id: 'me', host: true, room: null, peer: null, unsub: null, conns: null, peers: new Map(), out: {}, ev: [], hostId: null }); }
// direct link through PeerJS: guests connect to the host, the host passes everything on
const P2P_PREFIX = 'leybreak-arena-v3-';
function loadPeer() { return window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'; s.integrity = 'sha256-rV2IcNHjiZFPnLqNNb4xPEMnxp7goiHkgum/diETb+U='; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => no(new Error('The connection library did not load')); document.head.append(s); }); }
// host: whom to let in, and what to pass on. A guest is always known by the address of their own link, whatever they claim to be
function welcome(c) { return !!NET.conns && c.serialization === 'json' && !NET.conns.has(c.peer) && c.peer !== NET.id && NET.conns.size < LIMIT.conns; }
function hostGot(c, d) {
  if (!NET.conns || NET.conns.get(c.peer) !== c) return;
  const clean = guestData(d);
  peerData(c.peer, clean);
  for (const [id, o] of NET.conns) if (id !== c.peer && o.open) o.send([c.peer, clean]);
}
function flooding(c) {
  const now = performance.now();
  if (!c.since || now - c.since > 1000) { c.since = now; c.got = 0; }
  c.got++;
  return NET.host && c.got > LIMIT.messages;
}
async function p2pStart(host, code) {
  await loadPeer(); const opt = window.LEYBREAK_PEER || {}; NET.conns = new Map(); NET.mode = 'p2p';
  const peer = NET.peer = host ? new Peer(P2P_PREFIX + code, opt) : new Peer(opt);
  await new Promise((ok, no) => { peer.on('open', ok); peer.on('error', e => no(new Error(e.type === 'unavailable-id' ? 'taken' : e.type))); setTimeout(() => no(new Error('timeout')), 12000); }); NET.id = peer.id; if (host) netSet('h', 1); else NET.hostId = P2P_PREFIX + code;
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { } });
  const wire = c => { const open = () => { NET.conns.set(c.peer, c); if (host) { c.send([NET.id, NET.out]); for (const p of NET.peers.values()) if (p.id !== c.peer) c.send([p.id, Object.assign({}, p.d, { e: undefined })]); } else c.send([NET.id, NET.out]); }; c.open ? open() : c.on('open', open); c.on('data', m => { if (flooding(c)) { c.close(); return; } if (!Array.isArray(m) || !m[1] || typeof m[1] !== 'object') return; if (host) { hostGot(c, m[1]); return; } if (m[2] === 'gone') return dropPeer(m[0]); peerData(m[0], m[1]); }); const bye = () => { if (!NET.conns || !NET.conns.delete(c.peer)) return; if (host) { dropPeer(c.peer); for (const o of NET.conns.values()) o.send([c.peer, {}, 'gone']); } else dropPeer(c.peer); }; c.on('close', bye); c.on('error', bye); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') bye(); }); };
  if (host) peer.on('connection', c => { if (welcome(c)) wire(c); else c.close(); }); else { const c = peer.connect(P2P_PREFIX + code, { reliable: true, serialization: 'json' }); wire(c); await new Promise((ok, no) => { c.on('open', ok); peer.on('error', e => no(new Error(e.type === 'peer-unavailable' ? 'nohost' : e.type))); setTimeout(() => no(new Error('timeout')), 15000); }); }
}
function p2pSend(from, m) { if (NET.conns) for (const c of NET.conns.values()) if (c.open) { if (c.dataChannel && c.dataChannel.bufferedAmount > 200000 && !m.e && !m.r) continue; c.send([from, m]); } }
