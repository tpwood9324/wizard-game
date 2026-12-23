// ============================================================ TIME: the Chronomancer's clocks, the Frozen Hour, Rewind and the Paradox double
const TIMEC = '#8ff0d8', BRASS = '#ffcf8a';
const brassM = () => lkMat('brass', () => gm('#a8641a', .7, { color: '#e8b765', metalness: .7, roughness: .3 })), sandM = () => lkMat('sandM', () => gm('#ffcf7a', 1.900, { color: '#7a5a20' })), mintM = () => lkMat('mintM', () => gm(TIMEC, 3.500, { color: '#0c2a26' }));
LOOK.hand = () => { const g = lkGeo('handG', () => mergeGeometries([new THREE.CylinderGeometry(.03, .05, .9, 4).scale(1, 1, .5), new THREE.ConeGeometry(.12, .34, 4).scale(1, 1, .4).translate(0, .6, 0), new THREE.TorusGeometry(.1, .03, 6, 16).translate(0, -.5, 0)].map(q => q.toNonIndexed())).rotateX(Math.PI / 2)); return inGroup([0, 0, 9], new THREE.Mesh(g, mintM())); };
LOOK.gear = () => { const g = lkGeo('gearG', () => { const L = [new THREE.TorusGeometry(.3, .075, 6, 24), new THREE.CylinderGeometry(.09, .09, .12, 10).rotateX(Math.PI / 2)]; for (let i = 0; i < 10; i++) L.push(new THREE.BoxGeometry(.11, .15, .12).translate(0, .4, 0).rotateZ(i * .6283)); for (let i = 0; i < 4; i++) L.push(new THREE.BoxGeometry(.05, .5, .05).rotateZ(i * .7854)); return mergeGeometries(L.map(q => q.toNonIndexed())).rotateX(Math.PI / 2); }); return inGroup([0, 14, 0], new THREE.Mesh(g, brassM())); };
LOOK.glass = () => { const bulb = lkGeo('glsG', () => mergeGeometries([new THREE.ConeGeometry(.24, .4, 14, 1, true).rotateX(Math.PI).translate(0, .2, 0), new THREE.ConeGeometry(.24, .4, 14, 1, true).translate(0, -.2, 0)].map(q => q.toNonIndexed()))), fr = lkGeo('glfG', () => { const L = [.42, -.42].map(y => new THREE.CylinderGeometry(.3, .3, .06, 14).translate(0, y, 0)); for (let i = 0; i < 3; i++) L.push(new THREE.CylinderGeometry(.022, .022, .84, 6).translate(Math.cos(i * 2.094) * .26, 0, Math.sin(i * 2.094) * .26)); return mergeGeometries(L.map(q => q.toNonIndexed())); }), sd = lkGeo('glnG', () => mergeGeometries([new THREE.ConeGeometry(.17, .28, 12).translate(0, -.26, 0), new THREE.ConeGeometry(.13, .2, 12).rotateX(Math.PI).translate(0, .15, 0)].map(q => q.toNonIndexed()))); return inGroup([4, 0, 0], new THREE.Mesh(fr, brassM()), new THREE.Mesh(sd, sandM()), new THREE.Mesh(bulb, lkMat('glsM', () => new THREE.MeshStandardMaterial({ color: '#cffff2', transparent: true, opacity: .25, roughness: .05, side: THREE.DoubleSide, depthWrite: false })))); };

// a clock face lying on the floor or standing in the air. speed: turns of the minute hand per second
const clockTex = () => lkMat('clockT', () => cvTex(256, 256, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.strokeStyle = g.fillStyle = '#fff'; for (const [r, w] of [[122, 3], [104, 1.5], [44, 1.5]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); g.lineWidth = i % 5 ? 1 : 3; g.beginPath(); g.moveTo(0, -104); g.lineTo(0, i % 5 ? -110 : -120); g.stroke(); g.restore(); } g.font = '700 20px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { g.save(); g.rotate(i * Math.PI / 6); g.fillText(n, 0, -86); g.restore(); }); }));
function clockFace(p, r, dur, speed = 1, dir = null, bright = 1) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ map: clockTex(), color: new THREE.Color(TIMEC).multiplyScalar(bright), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), h = new THREE.MeshBasicMaterial({ color: new THREE.Color(BRASS).multiplyScalar(1.300 * bright), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); m.own = h.own = true;
  const f = new THREE.Mesh(lkGeo('clkP', () => new THREE.PlaneGeometry(2, 2)), m), hand = (L, w) => { const o = new THREE.Mesh(lkGeo('clkH' + L, () => { const q = new THREE.PlaneGeometry(w, L).translate(0, L / 2 - .05, .002), a = q.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > .1) a.setX(i, a.getX(i) * .25); return q; }), h); g.add(o); return o; }; g.add(f); const a = hand(.78, .07), b = hand(.5, .1); g.renderOrder = 11;
  g.position.copy(p); if (dir) g.lookAt(_a.copy(p).add(dir)); else { g.rotation.x = -Math.PI / 2; g.position.y += .1; } let t = 0;
  return addLive(g, dur, (k, dt) => { t += dt; a.rotation.z = -t * speed * 6.283; b.rotation.z = -t * speed * .52 - 1; m.opacity = h.opacity = Math.min(1, k * dur * 6) * Math.min(1, (1 - k) * dur * 4); g.scale.setScalar(r * Math.min(1, .6 + k * dur * 4)); });
}
const sands = (p, r, n, up = 0) => { for (let i = 0; i < n; i++) { const a = rnd(6.283), q = Math.sqrt(Math.random()) * r; P(p.x + Math.cos(a) * q, p.y + rnd(.1, 2.500), p.z + Math.sin(a) * q, 0, up || rnd(-.4, .4), 0, rnd(.5, 1.200), .055, .02, 14, i % 3 ? EL.time.l2 : EL.time.l, 1, { hdr: 2, fin: .2 }); } };

// ---- the Frozen Hour. Nothing inside can be hurt and every spell that enters hangs in the air until it ends
const fields = [];
const inField = p => { for (const F of fields) if (F.u > T && Math.hypot(p.x - F.p.x, p.y + (p.y < F.p.y ? 1 : 0) - F.p.y, p.z - F.p.z) < F.r) return F; return null; };
const REACH = ['beam', 'swing', 'punch', 'cone', 'breath', 'nova', 'ray', 'dash', 'aura', 'repulse', 'orbit', 'swat', 'tickle'];   // attacks that come straight from the body, so they do nothing from inside either
KIND.field = c => {
  const { sp, e } = c, p = v3(e.pos.x, e.pos.y + .9, e.pos.z), r = sp.r * (1 + .06 * (c.rk - 1)), F = { p, r, u: T + sp.dur }; fields.push(F); sfx('time_stop', p, 1.4); wave(p, 1.2, .6); clockFace(v3(p.x, e.pos.y, p.z), r * .96, sp.dur, .08, null, 1.1);
  const m = shellMat(TIMEC, 2.200), o = new THREE.Mesh(G.sph, m); o.position.copy(p); o.renderOrder = 13; addLive(o, sp.dur, k => { const s = k * sp.dur; o.scale.setScalar(r * Math.min(1, 1 - Math.pow(1 - Math.min(1, s * 4), 3))); m.uniforms.t.value = T * .15; m.uniforms.a.value = .75 * Math.min(1, (sp.dur - s) * 5); });
  zones.push({ c, custom: true, step(dt) { if (Math.random() < dt * 40) { const a = rnd(6.283), q = rnd(r * .9); P(p.x + Math.cos(a) * q, p.y + rnd(-.8, 2.500), p.z + Math.sin(a) * q, 0, 0, 0, 1.2, .06, .05, 14, Math.random() < .5 ? EL.time.l2 : EL.time.l, 1, { hdr: 2, fin: .2 }); } if (T < F.u) return true; fields.splice(fields.indexOf(F), 1); sfx('time_go', p, 1.3); bubble(p, r * 1.150, TIMEC, .4); sands(p, r, 30); return false; } });
};
// is this shot standing still, and how fast is it going otherwise
const shotHeld = s => s.hold > T || inFieldP(s.p);
const inFieldP = p => { for (const F of fields) if (F.u > T && p.distanceTo(F.p) < F.r) return true; return false; };
const shotPace = s => { for (const z of zones) if (z.c && z.c.sp.slowShots && z.c.e.team !== s.team && T < (z.u || 0) && Math.hypot(s.p.x - z.p.x, s.p.z - z.p.z) < z.r && s.p.y < z.p.y + 5 && s.p.y > z.p.y - 1) return .3; return 1; };

// ---- everyone's last few seconds, for Rewind
function remember(e) { const L = e.past || (e.past = []); if (e.dead || MS.ph !== 'fight') { L.length = 0; return; } if (L.length && T - L[L.length - 1].t < .1) return; L.push({ t: T, x: e.pos.x, y: e.pos.y, z: e.pos.z, hp: e.hp, g: e.g }); while (T - L[0].t > 3.1) L.shift(); }
const pastOf = e => (e.past || []).find(q => q.g) || null;   // the oldest moment with ground underfoot
KIND.rewind = (c, o, dir, t) => {
  const { sp, e } = c, L = e.past || [], was = L.length ? L[0].hp : e.hp; let n = 0; for (let i = L.length - 1; i > 0; i -= 2) { const q = L[i], k = n++; P(q.x, q.y + 1, q.z, 0, 0, 0, .35 + k * .03, .5, .05, 0, EL.time.l, .45, { hdr: 1.500 }); }
  clockFace(v3(e.pos.x, e.pos.y + 1, e.pos.z), 1.3, .7, -3, dir, 1.2); sfx('time_back', e.pos, 1.3); e.pos.copy(t); e.vel.set(0, 0, 0); e.buf.length = 0; e.dash = null; e.leap = null; for (const s of ['burn', 'poison', 'bleed', 'age', 'mark', 'slow', 'root', 'float', 'heavy', 'blind', 'laugh', 'grab']) delete e.st[s];
  if (e === me) { CAM.jump = 1; FX.chroma = 1; } const p = v3(t.x, t.y + 1, t.z); clockFace(p, 1.600, .8, -3, dir, 1.2); sands(t, 1.200, 24, 1); flash(p, TIMEC, 70, .4, 10); e.past = []; if (isHost()) { e.debt = 0; if (was > e.hp) EV.hl([e.id, e.id, Math.min(was - e.hp, sp.heal * c.pw)]); }
};

// ---- Borrowed Time: hits land later, and softer
KIND.borrow = c => { const { sp, e } = c; e.st.borrow = { u: T + sp.dur, v: 1 }; clockFace(v3(e.pos.x, e.pos.y, e.pos.z), 1.8, .9, 2); bubble(v3(e.pos.x, e.pos.y + 1, e.pos.z), 1.700, BRASS, .4); sfx('time_c', e.pos, 1, .7); };
// host: what is owed comes due once it runs out
function timeDebts() {
  for (const u of [...allUnits()]) {
    if (!alive(u)) { u.debt = 0; continue; }
    if (u.debt > 0 && !has(u, 'borrow') && T > (u.debtT || 0)) { u.debtT = T + .5; const a = Math.min(u.debt, Math.max(3, u.debt0 / 10)); u.debt -= a; const l = u.lastHit || {}; EV.hit([l.by || u.id, u.id, l.si >= 0 ? l.si : SPELLS.borrowed.i, a, 0, 0, 0, 0, 0, 0, 0, 2]); if (!alive(u)) continue; }
    const s = u.st.age; if (s && s.u > T && T > s.tk) { s.n = (s.n || 0) + 1; s.tk = T + .75; EV.hit([s.by, u.id, s.si, s.v * s.n, 0, 0, 0, 0, 0, 0, 0, 1]); if (!alive(u)) continue; }
    const m = u.st.mark; if (m && T >= m.u) { delete u.st.mark; if (m.sum > 0) EV.hit([m.by, u.id, m.si, Math.min(60, m.sum * m.v), 0, 3, 0, 0, 0, 0, 0, 1]); }
  }
}

// ---- Fast Forward: quicker feet, and seconds off every recharge
KIND.forward = c => { const { sp, e } = c; for (const u of ents.values()) if (u.team === e.team && !u.dead && u.pos.distanceTo(e.pos) < sp.ally) { u.st.haste = { u: T + sp.dur, v: sp.val }; clockFace(v3(u.pos.x, u.pos.y, u.pos.z), 1.500, .8, 4); if (u.local) for (const k in u.cd) if (!k.endsWith('L')) u.cd[k] -= sp.skip * (.8 + .2 * c.rk); } sfx('time_c', e.pos, 1, 1.5); };

// ---- Stop the World: enemies and their spells hold still, but time stopped is also a kind of armour
const stopped = u => has(u, 'stun') && u.st.stun.si === SPELLS.stopworld.i;
KIND.stopworld = c => {
  const { sp, e } = c, p = e.pos.clone(), q = v3(p.x, p.y + 1, p.z), r = sp.r * (1 + .05 * (c.rk - 1)); sfx('time_stop', p, 1.8, .7); clockFace(p, r, sp.dur, .03, null, 1); bubble(q, r, TIMEC, .6); shock(p, r, BRASS, .5); wave(q, 1.8, .7); shakeAt(p, .4); sands(p, r, 60);
  for (const s of shots) if (s.team !== e.team && s.p.distanceTo(q) < r) s.hold = T + sp.dur; inRadius(c, p, r, u => { clockFace(v3(u.pos.x, u.pos.y + 1, u.pos.z), 1.1, sp.dur, .03, away(u, p, 1, 0), .9); ctxHurt(c, u, sp.dmg, { st: ['stun', sp.dur, 1] }); }, 6);
};

// ---- Paradox. A second you, driven like any computer wizard, with the spells you carry
KIND.paradox = (c, o, dir) => {
  const { sp, e } = c; runeCircle(e.pos, TIMEC, 2, 1); clockFace(v3(e.pos.x, e.pos.y + 1.1, e.pos.z), 2.200, 1, -2, dir, 1.2); sands(e.pos, 1.500, 40, 1.500);
  if (!c.own) return; const s = blinkTo(e, v3(-dir.z, 0, dir.x).normalize(), 1.8), S = ['pri', 'rmb', 'q', 'e', 'f', 'r'].map(k => { const id = e.build.slots[k]; return id && SPELLS[id].cat !== 'ult' ? [SPELLS[id].i, e.build.own[id] || 1] : 0; }), d = [e.id, r2(s.x), r2(s.y), r2(s.z), r2(e.yaw), S, Object.keys(PASSIVES).map(k => e.build.pas[k] || 0), c.pw]; if (isHost()) EV.echo(d); else netEmit('echo', d);
};
EV.echo = d => { // host only
  if (!isHost() || MS.ph !== 'fight') return; const e = ents.get(d[0]); if (!e || e.dead || e.school !== 'time' || !Array.isArray(d[5]) || ![d[1], d[2], d[3], d[4]].every(Number.isFinite) || Math.hypot(d[1] - e.pos.x, d[3] - e.pos.z) > 8) return;
  for (const m of [...minions.values()]) if (m.kind === 'echo' && m.by === e.id) killMinion(m); const sp = SPELLS.paradox, b = newBuild('time'); b.own = {}; ['pri', 'rmb', 'q', 'e', 'f', 'r'].forEach((k, i) => { const a = d[5][i], id = a && SPELL_IDS[a[0]]; b.slots[k] = null; if (id && canLearn(e, id) && SPELLS[id].cat !== 'ult') { b.slots[k] = id; b.own[id] = clamp(Math.floor(a[1]) || 1, 1, 3); } }); Object.keys(PASSIVES).forEach((k, i) => { b.pas[k] = clamp(Math.floor((d[6] || [])[i]) || 0, 0, PASSIVES[k].max); }); if (!b.slots.pri) { b.slots.pri = 'secondhand'; b.own.secondhand = 1; }
  const id = H.minId++, m = new Minion(id, 'echo', e.team, v3(d[1], d[2], d[3]), d[4], { hp: sp.hp, by: e.id, u: T + sp.dur, sp }); m.build = b; m.local = true; minions.set(id, m);
};
const body = u => !u.minion || u.kind === 'echo';   // wizards and their doubles, as opposed to summoned creatures
const echoes = new Map();   // doubles that are gone, so a spell of theirs still in the air is credited properly
function makeEcho(col, by) {
  const r = row(by), m = makeWizard(r ? r[4] : '0', col, false); m.U.uRim.value.set(col).multiplyScalar(2.200); return m;
}
// what a double needs in order to be driven and drawn like a wizard
function asWizard(m) { Object.assign(m, { school: 'time', build: newBuild('time'), jumps: 0, cd: {}, mana: 100, gcd: 0, pitch: 0, g: true, shield: 0, shieldU: 0, dash: null, dodgeT: 0, diff: 2, assist: new Map(), h: 1.900, r: .48, local: false }); m.name = ((row(m.by) || [])[1] || 'Wizard') + "'s double"; }
function stepEcho(m, dt) {
  if (isHost()) m.mana = Math.min(100, m.mana + 14 * dt); else follow(m, dt); if (m.shieldU && (T > m.shieldU || m.shield <= 0)) { m.shieldU = 0; m.shield = 0; } remember(m);
  const w = m.model, sh = m.shieldU > T; w.shield.visible = sh; if (sh) w.shield.material.uniforms.a.value = .8; w.root.position.copy(m.pos); w.root.visible = true; w.update(stopped(m) ? 0 : dt, m.vel, m.yaw, m.pitch || 0, m.g !== false, { freeze: has(m, 'freeze'), slow: has(m, 'slow') }); jiggle(m, dt); w.U.uTA.value = .5 + .12 * Math.sin(T * 9); w.U.uTint.value.set(sideCol(m.team) === ENEMY ? '#ff8f80' : '#7fe8d2');
  if (Math.random() < dt * 30) P(m.pos.x + rnd(-.4, .4), m.pos.y + rnd(.1, 1.900), m.pos.z + rnd(-.4, .4), 0, rnd(.3, 1), 0, .6, .07, .02, 14, Math.random() < .5 ? EL.time.l : EL.time.l2, 1, { hdr: 2.500 });
}
