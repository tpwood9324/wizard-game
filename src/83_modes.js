// ============================================================ MODES: Team Deathmatch, Capture the Flag, Kill Confirmed
// goal: what the third lobby setting counts. secs: length of a round. resp: seconds until you return
const MODES = {
  tdm: { name: 'Team Deathmatch', key: 'pool', goal: 'Team respawns', opts: [3, 5, 10, 15, 20, 30], def: 10, secs: 210, resp: 4.5, how: n => n + ' respawns a side. Break them first.', d: 'Each team shares one pool of respawns. Empty theirs before they empty yours.' },
  ctf: { name: 'Capture the Flag', key: 'caps', goal: 'Captures to win a round', opts: [1, 2, 3, 4, 5], def: 3, secs: 300, resp: 5.5, how: n => 'Bring their flag to yours. First to ' + n + '.', d: 'Take the enemy flag and carry it back to your own, on foot: no dashes or movement spells while you hold it. Your flag has to be at home to score. Respawns are unlimited.' },
  kc: { name: 'Kill Confirmed', key: 'tags', goal: 'Tags to win a round', opts: [5, 10, 15, 20, 30], def: 15, secs: 240, resp: 3.5, how: n => 'Collect what they drop. First to ' + n + ' tags.', d: 'Fallen wizards leave a soul tag behind. Pick up enemy tags to score, and your own team’s to deny them.' },
  ffa: { name: 'Free For All', key: 'frags', goal: 'Kills to win a round', opts: [5, 10, 15, 20, 25, 30], def: 10, secs: 300, resp: 3, how: n => 'Every wizard for themselves. First to ' + n + ' kills.', d: 'No teams. Everyone is an enemy, and the first to the kill goal takes the round. Respawns are unlimited.' },
  hill: { name: 'King of the Hill', key: 'hold', goal: 'Seconds to hold', opts: [30, 45, 60, 90, 120], def: 60, secs: 300, resp: 4.5, how: n => 'Hold the moving platform for ' + n + ' seconds.', d: 'A glowing platform travels round the arena. Your team scores every second it stands there alone. If both teams are on it, nobody scores. Respawns are unlimited.' },
  swap: { name: 'Class Swap', key: 'steps', goal: 'Kills to win a round', opts: [5, 8, 10, 15, 20], def: 10, secs: 300, resp: 3, how: n => 'Every kill changes your class. First to ' + n + ' kills.', d: 'No teams and no shop. Everyone starts as the same class, and every kill turns you into the next one with a full set of spells. The order is the same for everybody.' },
  last: { name: 'Last Ward', key: 'waves', goal: 'Waves to survive', opts: [5, 10, 15, 20, 30, 99], say: n => n === ENDLESS ? 'Endless' : n, def: 15, secs: 900, resp: 6, how: n => n === ENDLESS ? 'Hold the ward for as long as you can.' : 'Hold the ward for ' + n + ' waves.', d: 'Everyone on one side. Creatures pour out of the rifts to break the crystal, stronger and in greater numbers every wave, with a boss every fifth. You shop between waves. When the crystal breaks, it is over.' }
};
// which side somebody fights for: a team, or in Free For All only themselves. Colours come from the same number
const sideOf = r => noTeams() ? 2 + (r[13] || 0) : r[2];
const sideName = t => { if (t < 2) return TEAMS[t].name; const r = MS.ps.find(q => (q[13] || 0) === t - 2); return r ? r[1] : 'A wizard'; };
const zeros = () => Array(10).fill(0);
const modeOf = () => isMode('range') ? RANGE_MODE : MODES[(MS && MS.cfg.mode) || 'tdm'] || MODES.tdm;
const isMode = k => MS && MS.cfg.mode === k;
const noTeams = () => isMode('ffa') || isMode('swap');   // every wizard for themselves
const goalN = () => MS.cfg[modeOf().key];
// how long a round lasts. Kill Confirmed gets longer when the tag goal is above the default, so the goal can be reached before the clock runs out
function roundSecs() {
  const m = modeOf();
  if (isMode('kc') && goalN() > m.def) return m.secs * goalN() / m.def;
  return m.secs;
}
// flags: st 0 at home, 1 carried, 2 on the ground. FLAGS[0] belongs to Sol, FLAGS[1] to Umbra
const FLAGS = [0, 1].map(t => ({ team: t, st: 0, by: 0, p: v3(), t: 0, g: null }));
const tags = new Map();   // id -> { id, team, p, u, g }
// whoever holds a flag goes on foot: no dash, no movement spells, and speed boosts do nothing until it is delivered or dropped
const MOVERS = new Set(['blink', 'dash', 'leap', 'lift', 'pad', 'light', 'haste', 'rocket', 'rewind', 'grapple', 'mist', 'vault', 'birdform']), flagLocked = (e, sp) => MOVERS.has(sp.kind) && !!carrying(e);
const carrying = e => isMode('ctf') ? FLAGS.find(f => f.st === 1 && f.by === e.id) : null;
let tagN = 1;

// ---- how they look
function emblemTex(t) { return emblemTex[t] || (emblemTex[t] = cvTex(256, 256, (g, w) => { g.fillStyle = t ? '#5b2f96' : '#c98a1c'; g.fillRect(0, 0, w, w); g.strokeStyle = g.fillStyle = t ? '#eadcff' : '#fff3cf'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, w - 28); g.translate(w / 2, w / 2); if (t) { g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill(); g.fillStyle = '#5b2f96'; g.beginPath(); g.arc(27, -13, 54, 0, 7); g.fill(); } else { g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-8, -43); g.lineTo(8, -43); g.lineTo(0, i % 2 ? -66 : -84); g.fill(); } } })); }
function beam(col, r, h) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: WIND, c: { value: new THREE.Color(col) } }, vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec4 m=modelMatrix*vec4(position,1.);f=abs(dot(normalize(mat3(modelMatrix)*normal),normalize(cameraPosition-m.xyz)));gl_Position=projectionMatrix*viewMatrix*m;}', fragmentShader: 'varying vec2 u;varying float f;uniform float t;uniform vec3 c;void main(){gl_FragColor=vec4(c*f*f*pow(max(0.,1.-u.y),1.6)*(.55+.2*sin(u.y*26.-t*5.)),1.);}' }); const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20, 1, true).translate(0, h / 2, 0), m); o.renderOrder = 11; return o; }
function flagMesh(t) {
  const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, 3.200, 10).translate(0, 1.600, 0), pbr('metal', '#e2b45a')), tip = new THREE.Mesh(new THREE.OctahedronGeometry(.16).scale(.8, 1.500, .8), new THREE.MeshStandardMaterial({ color: '#221400', emissive: TEAMS[t].col, emissiveIntensity: 3 })), pg = new THREE.PlaneGeometry(1.700, 1.150, 14, 6); pg.translate(.9, 0, 0);
  const cm = new THREE.MeshStandardMaterial({ map: emblemTex(t), side: THREE.DoubleSide, roughness: .8, emissive: TEAMS[t].col, emissiveIntensity: .16, normalMap: TEX.cloth.normalMap }); cm.onBeforeCompile = s => { s.uniforms.wt = WIND; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float wt;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{float k=position.x/1.75;transformed.z+=k*(.2*sin(wt*6.-k*5.)+.07*sin(wt*11.-k*9.+position.y*3.));transformed.y-=k*k*.16;}'); };
  const cl = new THREE.Mesh(pg, cm); cl.position.y = 2.500; tip.position.y = 3.350; pole.castShadow = cl.castShadow = true; const b = beam(TEAMS[t].col, .7, 16); g.add(pole, tip, cl, b); g.userData.beam = b; return g;
}
function tagMesh(t) { const g = new THREE.Group(), q = new THREE.Group(), c = TEAMS[t].col, r = new THREE.Mesh(lkGeo('tgR', () => new THREE.TorusGeometry(.36, .06, 8, 28)), lkMat('tgM', () => pbr('metal', '#e2b45a'))), d = new THREE.Mesh(lkGeo('tgD', () => new THREE.CylinderGeometry(.33, .33, .05, 28).rotateX(Math.PI / 2)), lkMat('tgE' + t, () => new THREE.MeshStandardMaterial({ map: emblemTex(t), emissiveMap: emblemTex(t), emissive: '#ffffff', emissiveIntensity: .7, roughness: .4 }))), b = beam(c, .3, 5); r.castShadow = true; q.add(r, d); q.position.y = 1; g.add(q, b); g.userData.q = q; return g; }
function dropMesh(o) { if (!o) return; scene.remove(o); o.traverse(m => { if (m.isMesh && m.material.isShaderMaterial) { m.material.dispose(); m.geometry.dispose(); } }); }
function clearModes() { for (const f of FLAGS) { dropMesh(f.g); f.g = null; f.st = 0; f.by = 0; } for (const t of tags.values()) dropMesh(t.g); tags.clear(); dropHill(); dropSiege(); }
function setupModes() { clearModes(); if (isMode('ctf')) for (const f of FLAGS) { f.p.copy(W.bases[f.team]); f.g = flagMesh(f.team); scene.add(f.g); } if (isMode('hill')) raiseHill(); if (isMode('last')) raiseSiege(); }

// ---- events. The host decides, everyone sees and hears
const FLAG_TXT = { take: 'took the', drop: 'dropped the', ret: 'returned the', cap: 'captured the' };
EV.flag = d => { // [flag team, what, player id, x, y, z]
  const f = FLAGS[d[0] ? 1 : 0], e = ents.get(d[2]), what = d[1]; if (!isMode('ctf')) return; const p = v3(d[3], d[4], d[5]), col = TEAMS[f.team].col, nm = TEAMS[f.team].name + ' flag', mine = me && me.team === f.team;
  if (what === 'take') { f.st = 1; f.by = d[2]; if (e) delete e.st.safe; shock(p, 3, col, .5); burst(v3(p.x, p.y + 1, p.z), 26, { spd: [1, 5], life: [.4, .9], s0: .14, s1: .02, tile: 14, c: colLin(col), hdr: 3, drag: 2 }); sfx(mine ? 'no' : 'kill', null, mine ? 1.500 : 1, mine ? .7 : 1.200); if (e === me) ui.banner('You have the flag', 'Get it home on foot. Dashes and movement spells are off.', 2.200); else ui.banner(mine ? 'Your flag is taken' : 'Your team has the flag', e ? e.name + (mine ? ' has it' : ' is carrying it') : '', 2.200); }
  if (what === 'drop') { f.st = 2; f.by = 0; f.p.copy(p); f.t = T; shock(p, 2.400, col, .4); sfx('land', p, 2, .7); ui.banner('', 'The ' + nm + ' is on the ground', 1.800); }
  if (what === 'ret') { f.st = 0; f.by = 0; f.p.copy(W.bases[f.team]); lightPillar(p, 1, .6); lightPillar(f.p, 1.200, .7); sfx('heal', null, 1.200); ui.banner('', e ? e.name + ' returned the ' + nm : 'The ' + nm + ' went home', 1.900); }
  if (what === 'cap') { f.st = 0; f.by = 0; f.p.copy(W.bases[f.team]); const b = W.bases[1 - f.team]; if (e) { const c = TEAMS[e.team].col; for (let i = 0; i < 4; i++) shock(b, 4 + i * 3, c, .5 + i * .15); bubble(v3(b.x, b.y + 1, b.z), 6, c, .6); burst(v3(b.x, b.y + 1, b.z), 90, { spd: [3, 12], up: 7, life: [.8, 1.900], s0: .16, s1: .04, tile: 14, c: colLin(c), c2: [1, 1, .9], hdr: 3, grav: 9, drag: 1 }); flash(v3(b.x, b.y + 3, b.z), c, 220, .9, 26); shakeAt(b, .5, 40); } const good = me && e && me.team === e.team; sfx('horn', null, 1, good ? 1.500 : .8); ui.banner(good ? 'Flag captured' : 'They scored', e ? e.name + ' brought it home' : '', 2.600); }
  if (e && FLAG_TXT[what]) feedText(e, FLAG_TXT[what] + ' ' + nm);
};
EV.tag = d => { if (!isMode('kc') || tags.has(d[0])) return; addTag(d[0], d[1] ? 1 : 0, v3(d[2], d[3], d[4])); };
function addTag(id, team, p) { const g = tagMesh(team); g.position.copy(p); scene.add(g); tags.set(id, { id, team, p, u: T + 30, g, t0: T }); }
EV.tagx = d => { // [tag id, player id, 1 when confirmed]
  const t = tags.get(d[0]), e = ents.get(d[1]); if (!t) return; const q = v3(t.p.x, t.p.y + 1, t.p.z), c = e ? TEAMS[e.team].col : '#ffffff'; dropMesh(t.g); tags.delete(d[0]); burst(q, 22, { spd: [1, 5], life: [.4, .9], s0: .14, s1: .02, tile: d[2] ? 14 : 9, c: colLin(c), hdr: 3, up: 2, drag: 2 }); shock(t.p, 1.800, c, .35); if (!e) return; const near = me && me.pos.distanceTo(t.p) < 26;
  if (e === me) { ui.banner('', d[2] ? 'Kill confirmed' : 'Tag denied', 1.200); sfx(d[2] ? 'kill' : 'heal', null, 1); ui.num(me, d[2] ? '+1' : 'Denied', d[2] ? '#ffe27a' : '#9fd8ff', true); } else if (near) sfx('buy', q, .9);
};
EV.say = d => ui.banner(String(d[0]).slice(0, 40), String(d[1]).slice(0, 80), 3);
function feedText(e, txt) { const d = document.createElement('div'), n = document.createElement('span'), s = document.createElement('span'); n.textContent = e.name; n.style.color = TEAMS[e.team].col; s.textContent = txt; d.append(n, s); $('feed').append(d); setTimeout(() => d.remove(), 5500); while ($('feed').children.length > 5) $('feed').firstChild.remove(); }

// ---- host rules
const solid = e => e.lastG || v3(0, 0, 0);
const pay = (t, n, why) => { for (const e of ents.values()) if (e.team === t) bcast('gold', [e.id, n, why]); };
function credit(e) { const r = row(e.id); if (r) r[11] = (r[11] || 0) + 1; }
function dropFlag(e, at) { const f = carrying(e); if (!f) return; const g = W.movers.length && moverUnder(at) ? -99 : groundAt(at.x, at.z, at.y + 1); if (g < -5) { const s = solid(e), h = groundAt(s.x, s.z, s.y + 1); if (h < -5) return bcast('flag', [f.team, 'ret', 0, r2(at.x), 0, r2(at.z)]); return bcast('flag', [f.team, 'drop', e.id, r2(s.x), r2(h), r2(s.z)]); } bcast('flag', [f.team, 'drop', e.id, r2(at.x), r2(g), r2(at.z)]); }
function modeDeath(u, by) { // called by the host as a wizard falls
  if (isMode('ctf')) dropFlag(u, u.pos); if (!isMode('kc')) return; const at = u.dream ? u.dream.back : u.pos, g = W.movers.length && moverUnder(at) ? -99 : groundAt(at.x, at.z, at.y + 1), p = g > -5 ? v3(at.x, g, at.z) : solid(u);   // whoever falls in a Dreamscape leaves their tag where they went in
  if (tags.size > 13) { const o = tags.values().next().value; bcast('tagx', [o.id, 0, 0]); } bcast('tag', [tagN++, u.team, r2(p.x), r2(p.y), r2(p.z)]);
}
function modeTick(E) { // host, every step of a fight
  if (isMode('hill')) hillTick(E);
  for (const e of E) if (!e.dead && !e.dream && e.pos.y > -2) { const g = groundAt(e.pos.x, e.pos.z, e.pos.y + .6, .05); if (g > e.pos.y - 1.500 && !(W.movers.length && moverUnder(e.pos)) && !(W.holes.length && inHole(e.pos.x, e.pos.z))) (e.lastG || (e.lastG = v3())).set(e.pos.x, g, e.pos.z); }
  if (isMode('ctf')) for (const f of FLAGS) {
    const home = W.bases[f.team]; if (f.st === 1) { const c = ents.get(f.by); if (!c || c.dead) { f.st = 2; f.t = T; bcast('flag', [f.team, 'drop', 0, r2(f.p.x), r2(f.p.y), r2(f.p.z)]); continue; } f.p.copy(solid(c)); const own = FLAGS[c.team], b = W.bases[c.team]; if (Math.hypot(c.pos.x - b.x, c.pos.z - b.z) < 2.200 && Math.abs(c.pos.y - b.y) < 2.500) { if (own.st === 0) { MS.sc[c.team]++; credit(c); bcast('flag', [f.team, 'cap', c.id, 0, 0, 0]); bcast('gold', [c.id, 200, 'cap']); pay(c.team, 75, 'team'); pushRoster(); } else if (T > (c.tellT || 0)) { c.tellT = T + 4; if (c === me) ui.banner('', 'Your own flag must be home first', 2); } } continue; }
    if (f.st === 2 && T - f.t > 22) { bcast('flag', [f.team, 'ret', 0, r2(f.p.x), r2(f.p.y), r2(f.p.z)]); continue; }
    for (const e of E) { if (e.dead || untouchable(e) || Math.hypot(e.pos.x - f.p.x, e.pos.z - f.p.z) > 1.500 || Math.abs(e.pos.y - f.p.y) > 2.200) continue; if (e.team !== f.team) { if (T - f.t < .8 && f.st === 2) continue; bcast('flag', [f.team, 'take', e.id, r2(f.p.x), r2(f.p.y), r2(f.p.z)]); break; } if (f.st === 2) { credit(e); bcast('flag', [f.team, 'ret', e.id, r2(f.p.x), r2(f.p.y), r2(f.p.z)]); bcast('gold', [e.id, 75, 'ret']); break; } }
  }
  if (isMode('kc')) for (const t of [...tags.values()]) { if (T > t.u) { bcast('tagx', [t.id, 0, 0]); continue; } if (T - t.t0 < .35) continue; for (const e of E) if (!e.dead && !untouchable(e) && Math.hypot(e.pos.x - t.p.x, e.pos.z - t.p.z) < 1.500 && Math.abs(e.pos.y - t.p.y) < 2) { const c = e.team !== t.team; if (c) { MS.sc[e.team]++; pushRoster(); } credit(e); bcast('tagx', [t.id, e.id, c ? 1 : 0]); bcast('gold', [e.id, 50, c ? 'tag' : 'deny']); break; } }
}
// which team has won the round, or -1. A tie on the clock goes to one minute of next score wins, then to takedowns
function modeWinner() {
  if (noTeams()) {
    const L = MS.ps.map(r => [sideOf(r), MS.sc[sideOf(r)] || 0, r[9]]).sort((a, b) => b[1] - a[1] || b[2] - a[2]), a = L[0], b = L[1] || [0, -1]; if (!a) return -1;
    if (a[1] >= goalN() || (a[1] > b[1] && (MS.ot || phLeft <= 0))) return a[0]; if (phLeft > 0) return -1;
    if (!MS.ot) { MS.ot = 1; phLeft = 60; pushRoster(); bcast('say', ['Overtime', 'The next kill to break the tie takes the round']); return -1; } return a[0];
  }
  const s = MS.sc, n = goalN(); if (s[0] >= n) return 0; if (s[1] >= n) return 1; if (MS.ot && s[0] !== s[1]) return s[0] > s[1] ? 0 : 1; if (phLeft > 0) return -1; if (s[0] !== s[1]) return s[0] > s[1] ? 0 : 1;
  if (!MS.ot) { MS.ot = 1; phLeft = 60; pushRoster(); bcast('say', ['Overtime', isMode('ctf') ? 'The next capture takes the round' : isMode('hill') ? 'The next second on the hill takes the round' : 'The next tag takes the round']); return -1; } const k = t => MS.ps.filter(r => r[2] === t).reduce((a, r) => a + r[6], 0); return k(0) === k(1) ? pick([0, 1]) : k(0) > k(1) ? 0 : 1;
}

// ---- keeping guests in step: the host's fast state always carries the truth, events only add the show
const packModes = s => { if (isMode('last')) s.lw = [SIEGE.left, SIEGE.queue.length ? 1 : 0]; if (isMode('hill')) s.hl = [HILL.owner, HILL.both ? 1 : 0]; if (isMode('ctf')) s.f = FLAGS.map(f => [f.st, f.by, Math.round(f.p.x * 20), Math.round(f.p.y * 20), Math.round(f.p.z * 20)]); if (isMode('kc')) s.g = [...tags.values()].map(t => [t.id, t.team, Math.round(t.p.x * 20), Math.round(t.p.y * 20), Math.round(t.p.z * 20)]); };
function readModes(s) {
  if (isMode('last') && Array.isArray(s.lw)) { SIEGE.left = num(s.lw[0]); SIEGE.open = !!s.lw[1]; }
  if (isMode('hill') && Array.isArray(s.hl)) { HILL.owner = s.hl[0] === 0 || s.hl[0] === 1 ? s.hl[0] : -1; HILL.both = !!s.hl[1]; }
  if (isMode('ctf') && Array.isArray(s.f)) s.f.forEach((a, i) => { const f = FLAGS[i]; if (!f || !a.every(Number.isFinite)) return; f.st = a[0]; f.by = a[1]; f.p.set(a[2] / 20, a[3] / 20, a[4] / 20); });
  if (isMode('kc') && Array.isArray(s.g)) { const seen = new Set(); for (const a of s.g) { seen.add(a[0]); if (!tags.has(a[0]) && a.every(Number.isFinite)) addTag(a[0], a[1] ? 1 : 0, v3(a[2] / 20, a[3] / 20, a[4] / 20)); } for (const t of [...tags.values()]) if (!seen.has(t.id) && T - t.t0 > 1) { dropMesh(t.g); tags.delete(t.id); } }
}
function stepModes(dt) {
  stepHill(dt);
  stepSiege(dt);
  for (const f of FLAGS) { if (!f.g) continue; const c = f.st === 1 ? ents.get(f.by) : null; if (c && !c.dead) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); f.g.position.set(c.pos.x - s * .42, c.pos.y + (c.sy || 0) + .35, c.pos.z - k * .42); f.g.rotation.set(-.22 * k, c.yaw + Math.PI, .22 * s); f.g.scale.setScalar(.8); f.g.userData.beam.visible = c !== me; f.g.visible = !seeFp(c); if (Math.random() < dt * 24) P(c.pos.x + rnd(-.5, .5), c.pos.y + rnd(.2, 2.500), c.pos.z + rnd(-.5, .5), 0, rnd(.5, 1.500), 0, .8, .1, .02, 14, colLin(TEAMS[f.team].col), 1, { hdr: 3 }); } else { f.g.position.copy(f.p); f.g.rotation.set(f.st === 2 ? .3 : 0, .6, 0); f.g.visible = true; f.g.scale.setScalar(1); f.g.userData.beam.visible = true; } }
  for (const t of tags.values()) { const q = t.g.userData.q; q.rotation.y = T * 2.400; q.position.y = 1 + Math.sin(T * 3 + t.id) * .1; t.g.visible = t.u - T > 5 || !isHost() || Math.sin(T * 14) > -.3; if (Math.random() < dt * 6) P(t.p.x + rnd(-.4, .4), t.p.y + .2, t.p.z + rnd(-.4, .4), 0, rnd(.5, 1.300), 0, 1, .07, .02, 14, colLin(TEAMS[t.team].col), 1, { hdr: 2.500 }); }
  if (me && !me.dead && me.local) for (const d of W.pads) if (me.g && Math.hypot(me.pos.x - d.p.x, me.pos.z - d.p.z) < 1.150 && Math.abs(me.pos.y - d.p.y) < .5) launch(me, d);
}
function launch(e, d) { e.vel.y = d.up; e.g = false; e.gT = -9; e.jumps = 0; sfx('jump', e.pos, 1.500, .7); burst(d.p, 16, { spd: [1, 3], up: 7, life: [.4, .8], s0: .5, s1: 1.200, tile: 2, c: PAD_L, a: .4, add: .2, drag: 1 }); shock(d.p, 2, PAD_C, .35); }

// ---- computer wizards play the objective. Returns { p, push } or null; push means keep moving instead of circling a target
function botGoal(e, A) {
  if (e.minion) return null;   // a Chronomancer's double cannot carry flags or collect tags, so it goes after people
  if (isMode('kc')) { let b = null, bd = 24; for (const t of tags.values()) { const d = t.p.distanceTo(e.pos) + Math.abs(t.p.y - e.pos.y) * 2; if (d < bd) { bd = d; b = t; } } return b ? { p: b.p, push: true } : null; }
  if (isMode('hill')) return hillGoal(e);
  if (isMode('last')) return siegeGoal(e);
  if (!isMode('ctf')) return null; const own = FLAGS[e.team], foe = FLAGS[1 - e.team], base = W.bases[e.team], mates = [...ents.values()].filter(q => q.team === e.team && q.bot).sort((a, b) => a.id - b.id), role = mates.indexOf(e) % 3;
  if (carrying(e)) return { p: base, push: base.distanceTo(e.pos) > 3 || own.st === 0 };
  const dOwn = own.p.distanceTo(e.pos); if (own.st === 2 && dOwn < (role === 2 ? 99 : 30)) return { p: own.p, push: true }; if (own.st === 1 && dOwn < (role === 2 ? 99 : foe.st === 1 ? 60 : 24)) { const c = ents.get(own.by); return { p: c ? c.pos : own.p, push: dOwn > 9 }; }
  if (role === 2 && mates.length > 1) return dOwn > 11 ? { p: base, push: dOwn > 20 } : null; if (foe.st === 1) { const c = ents.get(foe.by); return c && c.pos.distanceTo(e.pos) > 7 ? { p: c.pos, push: false } : null; } const d = foe.p.distanceTo(e.pos); return { p: foe.p, push: d < 16 || (e.id + Math.floor(T / 5)) % 3 > 0 };
}

// ---- markers over the objectives
const marks = [];
function drawMarks() {
  const L = []; if (isMode('ctf') && MS.ph === 'fight' && me) for (const f of FLAGS) { const c = f.st === 1 ? ents.get(f.by) : null; if (c === me) { const b = W.bases[me.team]; L.push([b.x, b.y + 3.800, b.z, TEAMS[me.team].col, 'Bring it here']); continue; } const own = f.team === me.team; if (own && f.st === 0 && carrying(me)) continue; const p = c ? c.pos : f.p; L.push([p.x, p.y + 4, p.z, TEAMS[f.team].col, own ? (f.st === 0 ? 'Defend' : f.st === 1 ? 'Stop them' : 'Return') : (f.st === 1 ? 'Escort' : 'Take')]); }
  if (isMode('kc') && MS.ph === 'fight' && me) for (const t of [...tags.values()].sort((a, b) => a.p.distanceTo(me.pos) - b.p.distanceTo(me.pos)).slice(0, 5)) L.push([t.p.x, t.p.y + 2.200, t.p.z, TEAMS[t.team].col, t.team === me.team ? 'Deny' : 'Confirm']);
  if (isMode('hill') && MS.ph === 'fight' && me) hillMarks(L);
  if (isMode('last') && MS.ph === 'fight' && me) siegeMarks(L);
  while (marks.length < L.length) { const d = document.createElement('div'); d.className = 'mk'; d.append(document.createElement('i'), document.createElement('span'), document.createElement('small')); $('plates').append(d); marks.push(d); }
  marks.forEach((d, i) => { const m = L[i]; d.style.display = m ? '' : 'none'; if (!m) return; wp.set(m[0], m[1], m[2]); const dist = me ? Math.round(me.pos.distanceTo(wp)) : 0; wp.applyMatrix4(camera.matrixWorldInverse); const behind = wp.z > 0; wp.set(m[0], m[1], m[2]).project(camera); let x = wp.x, y = wp.y; if (behind) { x = -x; y = -1; const k = Math.max(Math.abs(x), .001); x = x / k; } const edge = Math.abs(x) > .9 || Math.abs(y) > .8 || behind; x = clamp(x, -.9, .9); y = clamp(y, -.62, .72); d.style.transform = `translate(-50%,-100%) translate(${((x * .5 + .5) * innerWidth).toFixed(1)}px,${((-y * .5 + .5) * innerHeight).toFixed(1)}px)`; d.style.setProperty('--c', m[3]); d.classList.toggle('edge', edge); if (d.children[1].textContent !== m[4]) d.children[1].textContent = m[4]; const t = dist + ' m'; if (d.children[2].textContent !== t) d.children[2].textContent = t; });
}
