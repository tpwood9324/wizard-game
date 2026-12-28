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
    // and where the summons they run are
    if (o.s && Array.isArray(d.s.n)) o.s.n = d.s.n.slice(0, SUMMONS_EACH).filter(q => Array.isArray(q) && q.length === 7 && q.every(n => Number.isFinite(n) && Math.abs(n) < 1e6));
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
function netStop() { try { NET.unsub && NET.unsub(); NET.room && NET.room.leave && NET.room.leave(); const old = NET.peer; NET.peer = null; old && old.destroy(); } catch (e) { } Object.assign(NET, { mode: 'solo', id: 'me', host: true, room: null, peer: null, unsub: null, conns: null, peers: new Map(), out: {}, ev: [], hostId: null }); }
// direct link through PeerJS: guests connect to the host, the host passes everything on
const P2P_PREFIX = 'leybreak-arena-v3-gfx-';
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
  // only while it is still in use: leaving a match must not connect again
  peer.on('disconnected', () => { if (NET.peer !== peer) return; try { peer.reconnect(); } catch (e) { } });
  const wire = c => { const open = () => { NET.conns.set(c.peer, c); if (host) { c.send([NET.id, NET.out]); for (const p of NET.peers.values()) if (p.id !== c.peer) c.send([p.id, Object.assign({}, p.d, { e: undefined })]); } else c.send([NET.id, NET.out]); }; c.open ? open() : c.on('open', open); c.on('data', m => { if (flooding(c)) { c.close(); return; } if (!Array.isArray(m) || !m[1] || typeof m[1] !== 'object') return; if (host) { hostGot(c, m[1]); return; } if (m[2] === 'gone') return dropPeer(m[0]); peerData(m[0], m[1]); }); const bye = () => { if (!NET.conns || !NET.conns.delete(c.peer)) return; if (host) { dropPeer(c.peer); for (const o of NET.conns.values()) o.send([c.peer, {}, 'gone']); } else dropPeer(c.peer); }; c.on('close', bye); c.on('error', bye); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') bye(); }); };
  if (host) peer.on('connection', c => { if (welcome(c)) wire(c); else c.close(); }); else { const c = peer.connect(P2P_PREFIX + code, { reliable: true, serialization: 'json' }); wire(c); await new Promise((ok, no) => { c.on('open', ok); peer.on('error', e => no(new Error(e.type === 'peer-unavailable' ? 'nohost' : e.type))); setTimeout(() => no(new Error('timeout')), 15000); }); }
}
function p2pSend(from, m) { if (NET.conns) for (const c of NET.conns.values()) if (c.open) { if (c.dataChannel && c.dataChannel.bufferedAmount > 200000 && !m.e && !m.r) continue; c.send([from, m]); } }
