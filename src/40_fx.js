// ============================================================ EFFECTS
const FX = { dim: 1, shake: 0, kick: 0, waves: [], hurt: 0, chroma: 0, flashA: 0, flashC: new THREE.Color() };
let scene, camera, renderer;

// ---- particles: one instanced draw call, premultiplied so smoke and light share it
const TILE = { glow: 0, spark: 1, smoke: 2, flame: 3, flake: 4, shard: 5, ring: 6, skull: 7, leaf: 8, star: 9, rock: 10, wisp: 11, bone: 12, cross: 13, dot: 14, streak: 15 };
function atlas() {
  return cvTex(1024, 1024, (g, W) => {
    const S = W / 4;
    const at = (i, f) => { g.save(); g.translate((i % 4) * S + S / 2, Math.floor(i / 4) * S + S / 2); g.beginPath(); g.rect(-S / 2, -S / 2, S, S); g.clip(); f(S / 2); g.restore(); };
    const rad = (r, st) => { const a = g.createRadialGradient(0, 0, 0, 0, 0, r); st.forEach(([p, o]) => a.addColorStop(p, `rgba(255,255,255,${o})`)); g.fillStyle = a; g.fillRect(-r, -r, 2 * r, 2 * r); };
    at(0, r => rad(r, [[0, 1], [.15, .7], [.4, .22], [.7, .05], [1, 0]]));
    at(1, r => { g.scale(1, .13); rad(r, [[0, 1], [.35, .9], [1, 0]]); });
    const puff = (r, n, a, sd) => { const R = seeded(sd); for (let i = 0; i < n; i++) { const an = R() * 6.283, d = R() * r * .52, q = r * (.2 + R() * .28); g.save(); g.translate(Math.cos(an) * d, Math.sin(an) * d); rad(q, [[0, a], [.5, a * .6], [1, 0]]); g.restore(); } };
    at(2, r => puff(r, 60, .16, 3));
    at(3, r => { const R = seeded(8); for (let i = 0; i < 70; i++) { const t = R(), y = r * (.62 - 1.35 * t), w = r * .42 * Math.pow(1 - t, .7); g.save(); g.translate((R() - .5) * 2 * w * .7, y); g.scale(1, 1.7); rad(r * (.24 * (1 - t) + .07), [[0, .34], [.5, .16], [1, 0]]); g.restore(); } });
    at(4, r => { g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.lineWidth = r * .07; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, r * .8); for (const q of [.35, .58]) { g.moveTo(0, r * q); g.lineTo(r * .2, r * (q + .2)); g.moveTo(0, r * q); g.lineTo(-r * .2, r * (q + .2)); } g.stroke(); } rad(r * .5, [[0, .6], [1, 0]]); });
    at(5, r => { const f = (p, a) => { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x * r, y * r) : g.moveTo(x * r, y * r)); g.fill(); }; f([[0, -.9], [.3, .1], [0, .9]], .95); f([[0, -.9], [-.24, 0], [0, .9]], .55); });
    at(6, r => rad(r, [[0, 0], [.6, 0], [.8, .9], [.88, .8], [1, 0]]));
    at(7, r => { rad(r, [[0, .5], [.8, .1], [1, 0]]); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, -r * .15, r * .5, r * .5, 0, 0, 7); g.fill(); g.fillRect(-r * .26, r * .2, r * .52, r * .38); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(-r * .2, -r * .08, r * .15, r * .18, .2, 0, 7); g.ellipse(r * .2, -r * .08, r * .15, r * .18, -.2, 0, 7); g.fill(); for (const x of [-.13, 0, .13]) g.fillRect(x * r - r * .018, r * .36, r * .036, r * .3); g.globalCompositeOperation = 'source-over'; });
    at(8, r => { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(0, -r * .85); g.quadraticCurveTo(r * .7, -r * .1, 0, r * .85); g.quadraticCurveTo(-r * .7, -r * .1, 0, -r * .85); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = r * .05; g.beginPath(); g.moveTo(0, -r * .7); g.lineTo(0, r * .8); g.stroke(); });
    at(9, r => { for (let i = 0; i < 2; i++) { g.save(); g.rotate(i * Math.PI / 2); g.scale(1, .1); rad(r, [[0, 1], [.3, .6], [1, 0]]); g.restore(); } rad(r * .4, [[0, 1], [1, 0]]); });
    at(10, r => { g.fillStyle = '#ddd'; g.beginPath();[[.1, -.7], [.65, -.3], [.6, .35], [.05, .7], [-.6, .4], [-.65, -.25]].forEach(([x, y], i) => i ? g.lineTo(x * r, y * r) : g.moveTo(x * r, y * r)); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath();[[.1, -.1], [.6, .35], [.05, .7], [-.6, .4]].forEach(([x, y], i) => i ? g.lineTo(x * r, y * r) : g.moveTo(x * r, y * r)); g.fill(); });
    at(11, r => { const R = seeded(21); g.lineCap = 'round'; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo((R() - .5) * r * .5, r * .8); g.bezierCurveTo((R() - .5) * r * 1.6, r * .2, (R() - .5) * r * 1.6, -r * .2, (R() - .5) * r * .4, -r * .85); g.strokeStyle = 'rgba(255,255,255,.13)'; for (const w of [.26, .14, .05]) { g.lineWidth = r * w; g.stroke(); } } });
    at(12, r => { g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = r * .2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * .5); g.lineTo(0, r * .5); g.stroke(); for (const y of [-.58, .58]) for (const x of [-.14, .14]) { g.beginPath(); g.arc(x * r, y * r, r * .17, 0, 7); g.fill(); } });
    at(13, r => { g.fillStyle = '#fff'; g.fillRect(-r * .17, -r * .6, r * .34, r * 1.2); g.fillRect(-r * .6, -r * .17, r * 1.2, r * .34); });
    at(14, r => rad(r * .8, [[0, 1], [.55, 1], [.75, .3], [1, 0]]));
    at(15, r => { g.scale(1, .05); rad(r, [[0, 1], [.5, .9], [1, 0]]); });
  }, false);
}
const PT = {};
function initParticles() {
  const N = PT.N = QUAL[3].parts; PT.max = QUAL[Q].parts;
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = (n, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  PT.aP = at('iP', 4); PT.aV = at('iV', 4); PT.aC = at('iC', 4); PT.aD = at('iD', 2);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    uniforms: { map: { value: atlas() } },
    vertexShader: `attribute vec4 iP,iV,iC;attribute vec2 iD;varying vec2 vU;varying vec4 vC;varying float vA;
     void main(){vec4 mv=viewMatrix*vec4(iP.xyz,1.);vec2 p=position.xy;float s=iP.w;
      if(iV.w>0.){vec3 d=(viewMatrix*vec4(iV.xyz,0.)).xyz;float L=length(d.xy)+1e-4;vec2 n=d.xy/L;vec2 q=p*vec2(s*(1.+iV.w*L),s);mv.xy+=n*q.x+vec2(-n.y,n.x)*q.y;}
      else{float c=cos(iV.x),k=sin(iV.x);mv.xy+=mat2(c,k,-k,c)*p*s;}
      gl_Position=projectionMatrix*mv;float t=iD.x;vU=(vec2(mod(t,4.),3.-floor(t/4.))+(position.xy*.49+.5))/4.;vC=iC;vA=iD.y;
      vC.a*=smoothstep(.25,1.2,-mv.z);}`,
    fragmentShader: `uniform sampler2D map;varying vec2 vU;varying vec4 vC;varying float vA;void main(){float a=texture2D(map,vU).a*vC.a;if(a<.004)discard;gl_FragColor=vec4(vC.rgb*a,a*(1.-vA));}`
  });
  PT.mesh = new THREE.Mesh(g, m); PT.mesh.frustumCulled = false; PT.mesh.renderOrder = 20; PT.g = g; scene.add(PT.mesh);
  PT.F = 22; PT.d = new Float32Array(N * PT.F); PT.n = 0; g.instanceCount = 0;
}
// fields: 0-2 pos 3-5 vel 6 age 7 life 8 size0 9 size1 10 tile 11 rot 12 spin 13 drag 14 grav 15 add 16 stretch 17-19 rgb 20 alpha 21 fade-in
// how far behind the graphics card is, from 0 to 1. It rises within a few frames of trouble and eases off slowly.
// While it is up, the things nobody misses in a big fight are done less often: shadows, light shafts, some of the sparks
const LOAD = { k: 0, n: 0, avg: .016, shAt: 0, shT: 0 };   // shAt, shT: the frame and the time the shadows were last drawn
const REDRAW = 14;   // ms. Shadows and reflections are drawn again about 60 times a second at most. On a 165 Hz screen that leaves two frames in three without the one or the other
function feelLoad(raw) { if (raw > .5 || document.hidden) return; LOAD.avg += (Math.min(raw, .12) - LOAD.avg) * .2; const want = Math.max(EASE.load[easeNow()], clamp((LOAD.avg - 1 / 52) / (1 / 30 - 1 / 52), 0, 1)); LOAD.k = want > LOAD.k ? Math.min(want, LOAD.k + .12) : Math.max(want, LOAD.k - raw * .22); }
function P(x, y, z, vx, vy, vz, life, s0, s1, tile, c, a, o) { if (DRY.on || (LOAD.k > .3 && Math.random() < LOAD.k * .55)) return;
  if (PT.n >= PT.max) { if (Math.random() < .5) return; PT.n = PT.max - 1; }
  const d = PT.d, i = PT.n++ * PT.F; o = o || P0;
  d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = vx; d[i + 4] = vy; d[i + 5] = vz; d[i + 6] = 0; d[i + 7] = life; d[i + 8] = s0; d[i + 9] = s1; d[i + 10] = tile;
  d[i + 11] = o.rot === undefined ? rnd(6.28) : o.rot; d[i + 12] = o.spin || 0; d[i + 13] = o.drag || 0; d[i + 14] = o.grav || 0; d[i + 15] = o.add === undefined ? 1 : o.add; d[i + 16] = o.str || 0;
  const m = o.hdr || 1; d[i + 17] = c[0] * m; d[i + 18] = c[1] * m; d[i + 19] = c[2] * m; d[i + 20] = a; d[i + 21] = o.fin || 0;
}
const P0 = {};
function stepParticles(dt) {
  const d = PT.d, F = PT.F, p = PT.aP.array, v = PT.aV.array, c = PT.aC.array, q = PT.aD.array; let n = PT.n;
  for (let k = 0; k < n; k++) {
    let i = k * F; d[i + 6] += dt;
    if (d[i + 6] >= d[i + 7]) { n--; if (k < n) d.copyWithin(i, n * F, n * F + F); k--; continue; }
    const dr = Math.exp(-d[i + 13] * dt); d[i + 3] *= dr; d[i + 4] = d[i + 4] * dr - d[i + 14] * dt; d[i + 5] *= dr;
    d[i] += d[i + 3] * dt; d[i + 1] += d[i + 4] * dt; d[i + 2] += d[i + 5] * dt; d[i + 11] += d[i + 12] * dt;
    const t = d[i + 6] / d[i + 7], j = k * 4, e = 1 - (1 - t) * (1 - t);
    p[j] = d[i]; p[j + 1] = d[i + 1]; p[j + 2] = d[i + 2]; p[j + 3] = lerp(d[i + 8], d[i + 9], e);
    if (d[i + 16] > 0) { v[j] = d[i + 3]; v[j + 1] = d[i + 4]; v[j + 2] = d[i + 5]; v[j + 3] = d[i + 16]; } else { v[j] = d[i + 11]; v[j + 3] = 0; }
    c[j] = d[i + 17]; c[j + 1] = d[i + 18]; c[j + 2] = d[i + 19];
    const fi = d[i + 21]; c[j + 3] = d[i + 20] * (fi > 0 && t < fi ? t / fi : 1 - (fi > 0 ? (t - fi) / (1 - fi) : t * t));
    q[k * 2] = d[i + 10]; q[k * 2 + 1] = d[i + 15];
  }
  PT.n = n; PT.g.instanceCount = n;
  for (const [a, s] of [[PT.aP, 4], [PT.aV, 4], [PT.aC, 4], [PT.aD, 2]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * s); a.needsUpdate = true; }
}
// burst of n particles from pos
function burst(pos, n, o) { if (DRY.on) return;
  if (Q === 0) n = Math.ceil(n * .5);
  const { spd = [1, 4], dir, spread = 1, life = [.3, .8], s0 = .2, s1 = 0, tile = 0, c, c2, a = 1, rad = 0, up = 0 } = o;
  for (let i = 0; i < n; i++) {
    let x = rnd(-1, 1), y = rnd(-1, 1), z = rnd(-1, 1); const L = Math.hypot(x, y, z) || 1; x /= L; y /= L; z /= L;
    if (dir) { x = dir.x + x * spread; y = dir.y + y * spread; z = dir.z + z * spread; }
    if (o.flat) y *= o.flat;
    const s = rnd(spd[0], spd[1]), k = rnd(.7, 1.3), r = rad * Math.cbrt(Math.random());
    P(pos.x + x * r, pos.y + y * r, pos.z + z * r, x * s, y * s + up, z * s, rnd(life[0], life[1]), s0 * k, s1 * k, tile, c2 && Math.random() < .5 ? c2 : c, a, o);
  }
}

// ---- lights
const LIGHTS = [];
function initLights() { for (let i = 0; i < QUAL[Q].lights; i++) { const l = new THREE.PointLight(0xffffff, 0, 16, 1.8); l.position.y = -50; scene.add(l); LIGHTS.push({ l, t: 0, d: 1, i: 0, own: null }); } }
function flash(pos, col, int = 60, dur = .4, dist = 16) { if (DRY.on) return; int *= FX.dim;   // dim: the class select camera is close, so flashes there are softer
  let b = null; for (const L of LIGHTS) if (!L.own && (!b || L.l.intensity < b.l.intensity)) b = L;
  if (!b || b.l.intensity > int * 1.5) return; b.l.position.copy(pos); b.l.color.set(col); b.l.distance = dist; b.i = int; b.t = b.d = dur; b.l.intensity = int;
}
function holdLight(own, pos, col, int, dist = 12) { if (DRY.on) return; int *= FX.dim;
  let b = LIGHTS.find(L => L.own === own); if (!b) { b = LIGHTS.find(L => !L.own && L.t <= 0); if (!b) return; if (LIGHTS.filter(L => L.own).length >= LIGHTS.length - 2) return; }
  b.own = own; b.l.position.copy(pos); b.l.color.set(col); b.l.distance = dist; b.l.intensity = int; b.t = 0; b.keep = T;
}
function stepLights(dt) { for (const L of LIGHTS) { if (L.own) { if (T - L.keep > .05) { L.own = null; L.i = L.l.intensity; L.t = L.d = .15; } continue; } if (L.t > 0) { L.t -= dt; const k = Math.max(0, L.t / L.d); L.l.intensity = L.i * k * k; } else L.l.intensity = 0; } }

// ---- transient meshes
const live = [];   // {o, t, d, f(k,dt), end}
function addLive(o, d, f, end) { scene.add(o); const L = { o, t: 0, d, f, end }; live.push(L); f && f(0, 0); return L; }
function stepLive(dt) {
  for (let i = live.length - 1; i >= 0; i--) {
    const L = live[i]; L.t += dt; const k = L.t / L.d;
    if (k >= 1 || L.dead) { scene.remove(L.o); L.o.traverse(m => { if (m.geometry && m.geometry.own) m.geometry.dispose(); if (m.material && m.material.own) m.material.dispose(); }); L.end && L.end(); live.splice(i, 1); } else L.f && L.f(k, dt);
  }
}
const FRES = `varying vec3 vN,vV,vP;void main(){vec4 m=modelMatrix*vec4(position,1.);vP=position;vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-m.xyz);gl_Position=projectionMatrix*viewMatrix*m;}`;
// The first material made from each piece of shader code is kept for good, so the graphics card never has to rebuild that code mid-fight
// It has to be one that was drawn: an effect that came and went out of sight never had its code built, so keeping that one would keep nothing
const keptCode = new Map(), dropMat = THREE.ShaderMaterial.prototype.dispose;
THREE.ShaderMaterial.prototype.dispose = function () { const k = this.vertexShader + this.fragmentShader, m = keptCode.get(k); if (!m && renderer.properties.has(this)) keptCode.set(k, this); else if (m !== this) dropMat.call(this); };
function shellMat(col, pow = 2.5, o = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: o.side || THREE.FrontSide, uniforms: { nz: NZ, c: { value: new THREE.Color(col) }, a: { value: 1 }, t: { value: 0 }, p: { value: pow }, hit: { value: 0 } }, vertexShader: FRES,
    fragmentShader: `varying vec3 vN,vV,vP;uniform vec3 c;uniform float a,t,p,hit;${RNOISE}
     void main(){float f=pow(max(0.,1.-abs(dot(normalize(vN),normalize(vV)))),p);vec3 q=normalize(vP);vec3 v=vor(vec2(atan(q.x,q.z)*3.8,q.y*4.+t*.25),999.);float cell=1.-smoothstep(.0,.09,v.y);float band=smoothstep(.75,1.,sin(q.y*9.-t*4.)*.5+.5);
     float i=${o.plain ? 'f' : 'f*1.3+cell*(.22+.5*f+hit)+band*.12+hit*.35'};gl_FragColor=vec4(c*i*a*2.2,1.);}` });
  m.own = true; return m;
}
const G = {};
function initGeo() {
  G.sph = new THREE.SphereGeometry(1, 40, 24); G.sphL = new THREE.SphereGeometry(1, 16, 10); G.plane = new THREE.PlaneGeometry(2, 2); G.plane.rotateX(-Math.PI / 2);
  G.rock = []; for (let i = 0; i < 4; i++) { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, R = seeded(i + 3), o = [R() * 9, R() * 9, R() * 9]; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k); const s = .78 + .2 * Math.sin(x * 2.6 + o[0]) * Math.sin(y * 3.1 + o[1]) + .16 * Math.sin(z * 4.3 + o[2]) + .07 * Math.sin(x * 9 + y * 7); p.setXYZ(k, x * s, y * s, z * s); } g.computeVertexNormals(); G.rock.push(g); }
  G.shard = new THREE.ConeGeometry(.5, 1, 6, 1).toNonIndexed(); G.shard.translate(0, .5, 0); G.shard.computeVertexNormals();
  G.lance = mergeGeometries([new THREE.ConeGeometry(.16, 1.5, 6).toNonIndexed().rotateX(Math.PI / 2).translate(0, 0, .75), new THREE.ConeGeometry(.16, .5, 6).toNonIndexed().rotateX(-Math.PI / 2).translate(0, 0, -.25)]); G.lance.computeVertexNormals();
  G.thorn = new THREE.ConeGeometry(.07, .7, 5).rotateX(Math.PI / 2);
}
function shock(pos, r, col, dur = .45, flat = true) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { nz: NZ, c: { value: new THREE.Color(col) }, k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform vec3 c;uniform float k;${RNOISE}void main(){float d=length(u),e=.12+k*.86;float r=smoothstep(e-.3*(1.-k)-.05,e,d)*(1.-smoothstep(e,e+.03,d));float n=.55+.8*fbm(vec2(atan(u.y,u.x)*3.,d*4.-k*3.),999.);gl_FragColor=vec4(c*r*n*(1.-k)*3.,1.);}` }); m.own = true;
  const o = new THREE.Mesh(G.plane, m); o.position.copy(pos); if (flat) o.position.y += .08; o.scale.setScalar(r); o.renderOrder = 12; addLive(o, dur, k => { m.uniforms.k.value = 1 - Math.pow(1 - k, 2.2); });
}
function bubble(pos, r, col, dur = .35) { const m = shellMat(col, 1.6, { plain: 1 }); const o = new THREE.Mesh(G.sph, m); o.position.copy(pos); o.renderOrder = 13; addLive(o, dur, k => { o.scale.setScalar(r * (.25 + .75 * (1 - Math.pow(1 - k, 3)))); m.uniforms.a.value = (1 - k) * (1 - k) * 1.3; }); }
const runeTex = {};
const runeMap = () => runeTex.t || (runeTex.t = cvTex(512, 512, g => {
    g.translate(256, 256); g.strokeStyle = g.fillStyle = '#fff'; const ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }; ring(246, 5); ring(204, 3); ring(120, 4);
    g.lineWidth = 4; for (const o of [0, Math.PI / 3]) { g.beginPath(); for (let i = 0; i < 3; i++) { const a = o + i * 2.0944; g.lineTo(Math.cos(a) * 204, Math.sin(a) * 204); } g.closePath(); g.stroke(); }
    const R = seeded(4); for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * Math.PI / 12); g.translate(0, -225); g.lineWidth = 4; g.beginPath(); let x = -9 + R() * 18, y = -12; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x = -9 + R() * 18; y += 6; g.lineTo(x, y); } g.stroke(); g.restore(); }
    for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.arc(0, -160, 17, 0, 7); g.stroke(); g.restore(); }
  }));
function runeCircle(pos, col, r, dur) {
  const t = runeMap();
  const m = new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(col).multiplyScalar(2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); m.own = true;
  const o = new THREE.Mesh(G.plane, m); o.position.copy(pos); o.position.y += .07; o.renderOrder = 11;
  return addLive(o, dur, k => { o.rotation.y = k * dur * 1.2; o.scale.setScalar(r * Math.min(1, .5 + k * 5)); m.opacity = Math.min(1, k * 8) * Math.min(1, (1 - k) * 5); });
}
function castCircle(pos, dir, col, r, dur) {
  runeCircle.p || (runeCircle.p = new THREE.PlaneGeometry(2, 2)); const m = new THREE.MeshBasicMaterial({ map: runeTex.t, color: new THREE.Color(col).multiplyScalar(2.600), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); m.own = true; const g = new THREE.Group(), a = new THREE.Mesh(runeCircle.p, m), b = new THREE.Mesh(runeCircle.p, m); b.scale.setScalar(.58); b.position.z = .3; g.add(a, b); g.position.copy(pos).addScaledVector(dir, .45); g.lookAt(_c.copy(g.position).add(dir)); g.renderOrder = 14;
  addLive(g, dur, k => { a.rotation.z = k * 2.400; b.rotation.z = -k * 4; g.scale.setScalar(r * (k < .2 ? .35 + k / .2 * .65 : 1 + (k - .2) * .35)); m.opacity = k < .35 ? 1 : Math.pow(1 - (k - .35) / .65, 1.500); });
}
// ground danger zone
function groundZone(pos, r, el, dur) {
  const e = EL[el]; const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { nz: NZ, c: { value: new THREE.Color(e.c) }, c2: { value: new THREE.Color(e.c2) }, t: { value: 0 }, a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform vec3 c,c2;uniform float t,a;${RNOISE}void main(){float d=length(u);if(d>1.)discard;vec2 p=u*4.;float n=fbm(p+vec2(t*.35,-t*.25)+fbm(p*1.4-t*.3,999.)*1.6,999.);float vein=pow(max(0.,1.-abs(2.*n-1.)),6.);float rim=smoothstep(.9,.985,d)*(1.-smoothstep(.985,1.,d));vec3 k=c*(.12+vein*.9)*(1.-d*.45)+c2*rim*1.3+c*smoothstep(.72,1.,d)*.35;gl_FragColor=vec4(k*a,1.);}` }); m.own = true;
  const o = new THREE.Mesh(G.plane, m); o.position.copy(pos); o.position.y += .09; o.scale.setScalar(r); o.renderOrder = 10;
  const L = addLive(o, dur, (k, dt) => { m.uniforms.t.value += dt; m.uniforms.a.value = Math.min(1, k * dur * 4) * Math.min(1, (1 - k) * dur * 2); });
  if (dur > 2) sfxLoop('bed_' + el, L, r);
  return L;
}

// ---- decals
const DEC = { list: [], i: 0, tex: {} };
function decalTex(k) {
  if (DEC.tex[k]) return DEC.tex[k]; const R = seeded(k.length * 7);
  return DEC.tex[k] = cvTex(256, 256, g => {
    g.translate(128, 128); const blot = (c, n, r0, sz) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r0, q = sz * (.4 + R()); const G2 = g.createRadialGradient(Math.cos(a) * d, Math.sin(a) * d, 0, Math.cos(a) * d, Math.sin(a) * d, q); G2.addColorStop(0, c + '99'); G2.addColorStop(1, c + '00'); g.fillStyle = G2; g.fillRect(-128, -128, 256, 256); } };
    const cracks = (c, n, w) => { g.strokeStyle = c; g.lineCap = 'round'; for (let i = 0; i < n; i++) { let a = i / n * 6.283 + R() * .4, x = 0, y = 0; for (let k = 0; k < 9; k++) { g.lineWidth = w * (1 - k / 9) + .6; g.beginPath(); g.moveTo(x, y); a += (R() - .5) * 1; x += Math.cos(a) * 13; y += Math.sin(a) * 13; g.lineTo(x, y); g.stroke(); if (R() < .35) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + 1) * 18, y + Math.sin(a + 1) * 18); g.stroke(); } } } };
    if (k === 'fire') { blot('#0b0605', 60, 78, 34); cracks('#1a0a05', 8, 4); }
    if (k === 'ice') { blot('#d8f2ff', 50, 80, 26); cracks('#ffffff', 11, 5); }
    if (k === 'necro') { blot('#06140c', 50, 74, 30); cracks('#1d5a38', 9, 3); }
    if (k === 'earth') { blot('#2a1c12', 26, 60, 26); cracks('#0d0806', 12, 7); }
    if (k === 'storm') { blot('#0a0a14', 30, 50, 24); cracks('#c9d4ff', 13, 2.500); }
    if (k === 'nature') { blot('#253a12', 44, 78, 26); cracks('#4b2f16', 10, 6); }
    if (k === 'gravity') { blot('#1a0a2e', 40, 70, 30); cracks('#7a48c8', 14, 3); }
    if (k === 'water') { blot('#0c2f38', 46, 78, 30); }
    if (k === 'holy') { blot('#ffe9b0', 34, 74, 26); cracks('#fff6d8', 12, 4); }
    if (k === 'void') { blot('#050104', 70, 78, 32); cracks('#8a0f22', 11, 4); }
    if (k === 'craft') { blot('#120d0a', 34, 58, 26); cracks('#050403', 9, 3); }
    if (k === 'blood') { blot('#3a0410', 30, 66, 24); cracks('#8a0a20', 13, 4); }
    if (k === 'time') { blot('#123330', 26, 60, 26); g.strokeStyle = g.fillStyle = '#ffe2b0'; for (const r of [100, 84]) { g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * .5236); g.fillRect(-2, -100, 4, i % 3 ? 10 : 20); g.restore(); } g.lineWidth = 5; g.beginPath(); g.moveTo(-30, -52); g.lineTo(0, 0); g.lineTo(50, -20); g.stroke(); }
    if (k === 'blade') { blot('#1a1e28', 14, 50, 20); g.strokeStyle = '#eef4ff'; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = R() * 6.283, x = (R() - .5) * 90, y = (R() - .5) * 90, L = 40 + R() * 50; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } }
    if (DECALS[k]) DECALS[k](g, blot, cracks, R);
    if (k === 'arcane') { blot('#2a0f24', 30, 60, 26); }
    if (k === 'tickle') { blot('#4a0c3a', 24, 60, 24); g.fillStyle = '#ff9ae4'; g.strokeStyle = '#ff9ae4'; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 24, 34, 32, 0, 0, 7); g.fill(); g.lineWidth = 17; [[-26, 4, -38, -50], [-9, -4, -13, -68], [9, -4, 13, -66], [26, 6, 36, -46], [28, 34, 62, 8]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }); }
  });
}
const glowTex = () => DEC.glow || (DEC.glow = cvTex(256, 256, g => { const R = seeded(31); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.lineCap = 'round'; g.shadowColor = '#fff'; g.shadowBlur = 7; g.strokeStyle = '#fff'; for (let i = 0; i < 13; i++) { let a = i / 13 * 6.283 + R() * .3, x = Math.cos(a) * 8, y = Math.sin(a) * 8; for (let k = 0; k < 8; k++) { g.globalAlpha = 1 - k / 9; g.lineWidth = 3.500 * (1 - k / 8) + .5; g.beginPath(); g.moveTo(x, y); a += (R() - .5) * 1.100; x += Math.cos(a) * 12; y += Math.sin(a) * 12; g.lineTo(x, y); g.stroke(); } } g.globalAlpha = .5; const q = g.createRadialGradient(0, 0, 0, 0, 0, 60); q.addColorStop(0, '#fff'); q.addColorStop(1, 'transparent'); g.shadowBlur = 0; g.fillStyle = q; g.fillRect(-60, -60, 120, 120); }));
function initDecals() { for (let i = 0; i < 48; i++) { const m = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, roughness: .8 }); const o = new THREE.Mesh(G.plane, m); o.visible = false; o.renderOrder = 2; o.receiveShadow = true; scene.add(o); DEC.list.push({ o, t: 0 }); } }
function decal(pos, r, k, dur = 14) { if (DRY.on) return;
  const g = groundAt(pos.x, pos.z, pos.y + .8, .1); if (g < pos.y - 1.6) return;
  const up = TILES.length ? tileAt({ x: pos.x, y: g, z: pos.z }, .1) : null; if (up) r = Math.min(r, up.w * .5);   // no wider than the tile it is on
  markGround(pos.x, g, pos.z, r, k);
  const D = DEC.list[DEC.i = (DEC.i + 1) % DEC.list.length]; D.o.visible = true; if (D.o.material.map !== decalTex(k)) { D.o.material.map = decalTex(k); D.o.material.needsUpdate = true; }
  D.o.material.roughness = k === 'ice' ? .15 : k === 'water' ? .05 : .85; const hot = { blood: '#c80a28', fire: '#ff5a14', holy: '#ffc24a', storm: '#6f8cff', gravity: '#8a3cff', void: '#c00a20', necro: '#1fae50', tickle: '#e0309c', music: '#22b8e0', venom: '#8ac000', lore: '#2f7bff', bomb: '#ff7a14', rift: '#20d890', card: '#d89a10' }[k]; D.hot = hot ? 1 : 0; D.o.material.emissiveMap = hot ? glowTex() : null; if (!!D.wasHot !== !!hot) D.o.material.needsUpdate = true; D.wasHot = !!hot; if (hot) D.o.material.emissive.set(hot); else D.o.material.emissive.set(0); D.o.position.set(pos.x, g + .02 + DEC.i * .0006, pos.z); D.ro = W.rotors.length ? rotorUnder(D.o.position) : null; D.o.rotation.y = rnd(6.28); D.o.scale.setScalar(r); D.t = D.d = dur;
}
function stepDecals(dt) { for (const D of DEC.list) if (D.t > 0) { D.t -= dt; if (D.ro) { spinPoint(D.o.position, D.ro.da, D.ro.cx, D.ro.cz); D.o.rotation.y += D.ro.da; } D.o.material.opacity = clamp(D.t / 3, 0, 1); if (D.hot) { D.hot = Math.max(0, D.hot - dt / 2.800); D.o.material.emissiveIntensity = 5 * D.hot * D.hot; } if (D.t <= 0) D.o.visible = false; } }

// ---- tumbling debris
const DEB = { n: 160, i: 0 };
function initDebris() {
  DEB.m = new THREE.InstancedMesh(G.rock[1], pbr('rock', '#ffffff'), DEB.n); DEB.m.castShadow = true; DEB.m.receiveShadow = true; DEB.m.frustumCulled = false; scene.add(DEB.m);
  DEB.a = []; const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < DEB.n; i++) { DEB.a.push({ p: v3(), v: v3(), r: new THREE.Euler(), s: 0, t: 0 }); DEB.m.setMatrixAt(i, z); DEB.m.setColorAt(i, new THREE.Color(1, 1, 1)); }
}
function debris(pos, n, spd, size, col) { if (DRY.on) return; if (Q === 0) n >>= 1; const c = new THREE.Color(col); for (let k = 0; k < n; k++) { const i = DEB.i = (DEB.i + 1) % DEB.n, d = DEB.a[i]; const a = rnd(6.28), s = rnd(.3, 1) * spd; d.p.set(pos.x + rnd(-.3, .3), pos.y + .2, pos.z + rnd(-.3, .3)); d.v.set(Math.cos(a) * s, rnd(.6, 1.5) * spd, Math.sin(a) * s); d.s = size * rnd(.4, 1.2); d.t = rnd(1.4, 2.600); d.g = groundAt(pos.x, pos.z, pos.y + 1, .1); DEB.m.setColorAt(i, c); } DEB.m.instanceColor.needsUpdate = true; }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = v3();
function stepDebris(dt) {
  let ch = false; DEB.a.forEach((d, i) => { if (d.t <= 0) return; ch = true; d.t -= dt; d.v.y -= 20 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < d.g + d.s * .6 && d.v.y < 0 && d.g > -5) { d.p.y = d.g + d.s * .6; d.v.y *= -.35; d.v.x *= .6; d.v.z *= .6; } d.r.x += d.v.z * dt * 3; d.r.z -= d.v.x * dt * 3; const s = d.t <= 0 ? 0 : d.s * Math.min(1, d.t * 3); DEB.m.setMatrixAt(i, _m.compose(d.p, _q.setFromEuler(d.r), _s.setScalar(s))); });
  if (ch) DEB.m.instanceMatrix.needsUpdate = true;
}

// ---- ribbons and lightning
function ribbonMat(col, k = 2.2) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { nz: NZ, c: { value: new THREE.Color(col).multiplyScalar(k) }, a: { value: 1 } }, vertexShader: 'attribute float al;attribute float sd;varying float A,S;void main(){A=al;S=sd;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying float A,S;uniform vec3 c;uniform float a;void main(){float e=1.-abs(S);float core=smoothstep(.55,1.,e);gl_FragColor=vec4((c*e*e+vec3(core)*dot(c,vec3(.4)))*A*a,1.);}' }); m.own = true; return m; }
function ribbonGeo(n) { const g = new THREE.BufferGeometry(); g.own = true; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const al = new Float32Array(n * 2), sd = new Float32Array(n * 2), ix = []; for (let i = 0; i < n; i++) { al[i * 2] = al[i * 2 + 1] = 1; sd[i * 2] = -1; sd[i * 2 + 1] = 1; if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } g.setAttribute('al', new THREE.BufferAttribute(al, 1)); g.setAttribute('sd', new THREE.BufferAttribute(sd, 1)); g.setIndex(ix); return g; }
const _a = v3(), _b = v3(), _c = v3();
function layRibbon(g, pts, n, w) { const p = g.attributes.position; for (let i = 0; i < n; i++) { const q = pts[i], r = pts[Math.min(n - 1, i + 1)], l = pts[Math.max(0, i - 1)]; _a.subVectors(r, l); _b.subVectors(camera.position, q); _c.crossVectors(_a, _b).normalize().multiplyScalar(typeof w === 'function' ? w(i / (n - 1)) : w); p.setXYZ(i * 2, q.x - _c.x, q.y - _c.y, q.z - _c.z); p.setXYZ(i * 2 + 1, q.x + _c.x, q.y + _c.y, q.z + _c.z); } p.needsUpdate = true; }
function lightning(a, b, col, w = .16, dur = .28, jag = .09) {
  a = a.clone(); b = b.clone(); const L = a.distanceTo(b), n = clamp(Math.ceil(L * 1.4), 6, 40), g = ribbonGeo(n), m = ribbonMat(col, 3), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 15; let next = 0; const pts = Array.from({ length: n }, () => v3());
  addLive(o, dur, k => { if (k >= next) { next = k + .16; for (let i = 0; i < n; i++) { const t = i / (n - 1), e = Math.sin(t * Math.PI) * L * jag; pts[i].lerpVectors(a, b, t).add(_a.set(rnd(-e, e), rnd(-e, e), rnd(-e, e))); } layRibbon(g, pts, n, w); } m.uniforms.a.value = 1 - k * k; });
}
class Trail {
  constructor(col, w, n = 16) { this.n = n; this.w = w; this.g = ribbonGeo(n); this.m = ribbonMat(col, 1.8); this.o = new THREE.Mesh(this.g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 14; this.p = null; const al = this.g.attributes.al; for (let i = 0; i < n; i++) { const t = 1 - i / (n - 1); al.array[i * 2] = al.array[i * 2 + 1] = t * t; } scene.add(this.o); }
  step(pos) { if (!this.p) this.p = Array.from({ length: this.n }, () => pos.clone()); const l = this.p.pop(); l.copy(pos); this.p.unshift(l); layRibbon(this.g, this.p, this.n, t => this.w * (1 - t * .8)); }
  end() { const o = this.o, m = this.m; scene.remove(o); addLive(o, .25, k => { m.uniforms.a.value = 1 - k; }); }
}
function shakeAt(pos, amt, r = 26) { if (DRY.on) return; if (!save.shake) return; const d = camera.position.distanceTo(pos); FX.shake = Math.min(1.1, FX.shake + amt * clamp(1 - d / r, 0, 1)); }
function wave(pos, str = 1, dur = .5) { if (DRY.on) return; FX.waves.push({ p: pos.clone(), s: str, t: 0, d: dur }); if (FX.waves.length > 3) FX.waves.shift(); }

// ---- per-element vocabulary
function fxTrail(el, p, v, big = 1) {
  const e = EL[el], q = Q ? 1 : .5; if (Math.random() > q) return; const j = .12 * big;
  const x = p.x + rnd(-j, j), y = p.y + rnd(-j, j), z = p.z + rnd(-j, j);
  if (el === 'fire') { P(x, y, z, v.x * .12 + rnd(-.5, .5), rnd(.2, 1.4), v.z * .12 + rnd(-.5, .5), rnd(.2, .45), .34 * big, .05, 3, e.l, .9, { hdr: 2.2, spin: 2 }); if (Math.random() < .35) P(x, y, z, rnd(-1, 1), rnd(0, 2), rnd(-1, 1), rnd(.4, .9), .045, .01, 14, e.l2, 1, { hdr: 4, drag: 1 }); if (Math.random() < .3) P(x, y, z, 0, .7, 0, .8, .2 * big, .6 * big, 2, [.06, .04, .04], .35, { add: 0 }); }
  else if (el === 'ice') { P(x, y, z, rnd(-.4, .4), rnd(-.6, .3), rnd(-.4, .4), rnd(.35, .7), .16 * big, .3 * big, 2, [.5, .75, .95], .28, { add: .4 }); P(x, y, z, rnd(-1, 1), rnd(-1.2, .4), rnd(-1, 1), rnd(.3, .7), .1 * big, .03, Math.random() < .5 ? 4 : 5, e.l2, .95, { hdr: 1.6, spin: 5 }); }
  else if (el === 'necro') { P(x, y, z, rnd(-.4, .4), rnd(.1, .8), rnd(-.4, .4), rnd(.35, .75), .28 * big, .1, 11, e.l, .8, { hdr: 1.8, spin: 1 }); if (Math.random() < .4) P(x, y, z, 0, .4, 0, .8, .15 * big, .45 * big, 2, [.02, .07, .04], .5, { add: 0 }); }
  else if (el === 'earth') { P(x, y, z, rnd(-.6, .6), rnd(-.6, .6), rnd(-.6, .6), rnd(.4, .9), .2 * big, .55 * big, 2, [.36, .27, .19], .4, { add: 0 }); if (Math.random() < .4) P(x, y, z, rnd(-1, 1), 0, rnd(-1, 1), .7, .07 * big, .04, 10, [.4, .3, .22], 1, { add: 0, grav: 9, spin: 6 }); }
  else if (el === 'storm') { P(x, y, z, rnd(-2.500, 2.500), rnd(-2.500, 2.500), rnd(-2.500, 2.500), rnd(.1, .28), .05 * big, .01, 1, e.l2, 1, { hdr: 3, str: .3 }); P(x, y, z, 0, 0, 0, .16, .3 * big, .08, 0, e.l, .5, { hdr: 1.6 }); }
  else if (el === 'nature') { P(x, y, z, rnd(-.8, .8), rnd(-.5, .8), rnd(-.8, .8), rnd(.4, .8), .11 * big, .05, 8, e.l, .95, { hdr: .9, spin: 7, add: .2, grav: 1 }); if (Math.random() < .5) P(x, y, z, 0, .2, 0, .4, .14 * big, .02, 0, e.l2, .6, { hdr: 1.4 }); }
  else if (el === 'gravity') { const a = T * 22 + Math.random() * 3, r = .34 * big; P(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, p.z + Math.sin(a) * r * .6, -Math.cos(a) * 1.2, -Math.sin(a) * 1.2, 0, .32, .1 * big, .02, 14, e.l, 1, { hdr: 2.6 }); if (Math.random() < .4) P(x, y, z, 0, 0, 0, .4, .3 * big, .05, 2, [.03, .01, .07], .7, { add: 0 }); }
  else if (el === 'water') { P(x, y, z, v.x * .1 + rnd(-.7, .7), rnd(-.4, .8), v.z * .1 + rnd(-.7, .7), rnd(.3, .6), .16 * big, .05, 14, [.12, .62, .66], .75, { add: .25, grav: 7 }); if (Math.random() < .45) P(x, y, z, rnd(-.3, .3), .2, rnd(-.3, .3), .5, .16 * big, .42 * big, 2, [.6, .9, .92], .22, { add: .2 }); }
  else if (el === 'holy') { P(x, y, z, rnd(-.6, .6), rnd(-.4, .8), rnd(-.6, .6), rnd(.3, .6), .08 * big, .02, 14, e.l2, 1, { hdr: 3 }); if (Math.random() < .5) P(x, y, z, 0, 0, 0, .25, .3 * big, .06, 9, e.l, .8, { hdr: 2, spin: 2 }); }
  else if (el === 'void') { P(x, y, z, rnd(-.3, .3), rnd(0, .6), rnd(-.3, .3), rnd(.4, .8), .3 * big, .7 * big, 2, [.012, .002, .006], .8, { add: 0 }); if (Math.random() < .6) P(x, y, z, rnd(-.5, .5), rnd(-.2, .7), rnd(-.5, .5), rnd(.3, .6), .2 * big, .04, 11, e.l, .9, { hdr: 2.2, spin: 2 }); }
  else if (el === 'craft') { if (Math.random() < .5) P(x, y, z, rnd(-1, 1), rnd(-.5, 1), rnd(-1, 1), rnd(.12, .3), .035 * big, .01, 1, e.l, 1, { hdr: 4, str: .15, grav: 6 }); if (Math.random() < .2) P(x, y, z, 0, .3, 0, .5, .12 * big, .3 * big, 2, [.12, .11, .1], .35, { add: 0 }); }
  else if (el === 'blood') { P(x, y, z, rnd(-.4, .4), rnd(-.4, .4), rnd(-.4, .4), rnd(.25, .5), .1 * big, .02, 14, Math.random() < .8 ? e.l : e.l2, .95, { add: .3, hdr: 1.400, grav: 4 }); }
  else if (el === 'time') { P(x, y, z, rnd(-.3, .3), rnd(-.8, .1), rnd(-.3, .3), rnd(.3, .7), .06 * big, .02, 14, Math.random() < .6 ? e.l2 : e.l, 1, { hdr: 2.300, grav: 1.500 }); }
  else if (el === 'blade') { P(x, y, z, rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), rnd(.12, .3), .04 * big, .01, 1, e.l2, 1, { hdr: 3, str: .2 }); if (Math.random() < .3) P(x, y, z, 0, 0, 0, .2, .18 * big, .02, 9, e.l, .7, { hdr: 2 }); }
  else if (el === 'tickle') { P(x, y, z, rnd(-.6, .6), rnd(-.3, .7), rnd(-.6, .6), rnd(.3, .7), .1 * big, .03, Math.random() < .5 ? 9 : 14, Math.random() < .6 ? e.l : e.l2, .95, { hdr: 2, spin: 4 }); }
  else if (TRAIL[el]) TRAIL[el](x, y, z, v, big);
  else { P(x, y, z, rnd(-.5, .5), rnd(-.5, .5), rnd(-.5, .5), .4, .16 * big, .02, 9, e.l, .9, { hdr: 2 }); }
}
const DOMED = new Set(['gravity', 'holy', 'time', 'arcane', 'music', 'rift']);   // whose big blasts are a dome of light. The others leave it at the ring along the floor
// el: the name of an element, or a whole spell, so that spells with a look of their own can use it
function fxImpact(el, p, s = 1, big = false) {
  if (!DRY.on) ripple(p, clamp(.8 * s, .5, 2), 1.4);
  const own = el.id && HIT_LOOK[el.id], calm = el.calm;   // calm: does not bend or shake the picture
  if (el.id) el = el.el;
  const e = EL[el]; flash(p, e.c, (own ? 24 : 55) * s, .3 + .15 * s, 9 + 6 * s);
  if (own) { own(p, s, big); if (big) { shock(p, 4 * s, e.c, .5); if (!calm) { wave(p, .5 * s, .45); shakeAt(p, .5 * s, 30); } } return; } burst(p, 1, { spd: [0, 0], life: [.14, .18], s0: .6 * s, s1: 1.9 * s, tile: 0, c: e.l2, hdr: 2.4 });
  if (el === 'fire') { burst(p, 14 * s, { spd: [1, 5 * s], life: [.3, .65], s0: .7 * s, s1: .1, tile: 3, c: e.l, c2: e.l2, hdr: 2, drag: 3, up: 1.2, spin: 1 }); burst(p, 18 * s, { spd: [4, 11 * s], life: [.3, .8], s0: .05, s1: .01, tile: 1, c: e.l2, c2: e.l, hdr: 5, str: .12, grav: 9, drag: 1.5 }); burst(p, 8 * s, { spd: [.5, 2.500 * s], life: [.8, 1.7], s0: .5 * s, s1: 1.7 * s, tile: 2, c: [.05, .035, .035], a: .55, add: 0, drag: 2, up: 1.3 }); }
  if (el === 'ice') { burst(p, 16 * s, { spd: [3, 9 * s], life: [.35, .8], s0: .16 * s, s1: .06, tile: 5, c: e.l2, c2: e.l, hdr: 1.5, add: .3, grav: 12, spin: 9, drag: 1 }); burst(p, 9 * s, { spd: [.6, 3 * s], life: [.5, 1.2], s0: .5 * s, s1: 1.4 * s, tile: 2, c: [.55, .8, 1], a: .3, add: .4, drag: 2.500 }); burst(p, 10 * s, { spd: [.6, 3], life: [.7, 1.500], s0: .1, s1: .05, tile: 4, c: e.l2, hdr: 1.8, grav: 1.500, spin: 3, drag: 1.500 }); }
  if (el === 'necro') { burst(p, 12 * s, { spd: [1, 4 * s], life: [.5, 1.1], s0: .55 * s, s1: .1, tile: 11, c: e.l, hdr: 1.9, up: 2, drag: 2, spin: 1.500 }); burst(p, 2 + 2 * s, { spd: [.6, 2], life: [.7, 1.2], s0: .3 * s, s1: .6 * s, tile: 7, c: e.l, a: .8, hdr: 1.4, up: 2, drag: 1, rot: 0 }); burst(p, 8 * s, { spd: [.5, 3], life: [.7, 1.3], s0: .4 * s, s1: 1.2 * s, tile: 2, c: [.015, .06, .035], a: .6, add: 0, drag: 2 }); }
  if (el === 'earth') { burst(p, 12 * s, { spd: [1, 4 * s], life: [.7, 1.500], s0: .5 * s, s1: 1.6 * s, tile: 2, c: [.4, .31, .22], c2: [.28, .21, .15], a: .6, add: 0, drag: 2.500, up: .8 }); burst(p, 14 * s, { spd: [3, 8 * s], life: [.4, .9], s0: .1 * s, s1: .06, tile: 10, c: [.45, .35, .26], add: 0, grav: 16, spin: 9 }); debris(p, 4 + 4 * s, 3.500 + 1.500 * s, .13 * s, '#9a8064'); }
  if (el === 'storm') { burst(p, 18 * s, { spd: [5, 14 * s], life: [.12, .35], s0: .045, s1: .01, tile: 1, c: e.l2, c2: e.l, hdr: 5, str: .14, drag: 4 }); for (let i = 0; i < 2 + s; i++) lightning(p, _s.copy(p).add(_c.set(rnd(-1, 1), rnd(-.2, 1), rnd(-1, 1)).multiplyScalar(1.1 * s)).clone(), e.c, .05 * s, .2, .2); }
  if (el === 'nature') { burst(p, 14 * s, { spd: [2, 6 * s], life: [.6, 1.3], s0: .15 * s, s1: .07, tile: 8, c: e.l, c2: [.2, .4, .06], hdr: .9, add: .15, grav: 4, spin: 8, drag: 2 }); burst(p, 8 * s, { spd: [.6, 3], life: [.5, 1], s0: .4 * s, s1: 1.1 * s, tile: 2, c: [.35, .5, .12], a: .35, add: .2, drag: 2 }); }
  if (el === 'gravity') { for (let i = 0; i < 26 * s; i++) { const a = rnd(6.28), b = rnd(-1, 1), r = rnd(1.200, 2.200) * s, l = rnd(.25, .5), x = Math.cos(a) * r, y = b * r * .7, z = Math.sin(a) * r; P(p.x + x, p.y + y, p.z + z, -x / l * .9, -y / l * .9, -z / l * .9, l, .1, .03, 1, Math.random() < .5 ? e.l : e.l2, 1, { hdr: 3, str: .16 }); } burst(p, 5 * s, { spd: [.2, 1], life: [.4, .8], s0: .9 * s, s1: .2, tile: 2, c: [.025, .008, .06], a: .8, add: 0 }); }
  if (el === 'water') { burst(p, 26 * s, { spd: [2, 7 * s], life: [.4, .9], s0: .16 * s, s1: .05, tile: 14, c: [.12, .6, .66], c2: [.55, .92, .95], a: .8, add: .25, grav: 13, up: 2.500 }); burst(p, 9 * s, { spd: [.6, 3 * s], life: [.5, 1.1], s0: .4 * s, s1: 1.4 * s, tile: 2, c: [.55, .85, .88], a: .3, add: .2, drag: 2.500, up: .6 }); }
  if (el === 'holy') { burst(p, 22 * s, { spd: [2, 7 * s], life: [.4, 1], s0: .12 * s, s1: .02, tile: 14, c: e.l, c2: e.l2, hdr: 3, drag: 2.500, up: 2 }); burst(p, 5 * s, { spd: [.4, 2], life: [.3, .6], s0: .5 * s, s1: .1, tile: 9, c: e.l2, hdr: 2.500, spin: 2 }); burst(p, 14 * s, { spd: [5, 13 * s], life: [.2, .45], s0: .05, s1: .01, tile: 1, c: e.l2, c2: e.l, hdr: 4.500, str: .14, drag: 3 }); }
  if (el === 'void') { burst(p, 14 * s, { spd: [.6, 3.500 * s], life: [.7, 1.500], s0: .5 * s, s1: 1.600 * s, tile: 2, c: [.012, .002, .006], a: .85, add: 0, drag: 2.200 }); burst(p, 12 * s, { spd: [1, 5 * s], life: [.4, .9], s0: .5 * s, s1: .05, tile: 11, c: e.l, hdr: 2, drag: 3, spin: 2 }); burst(p, 10 * s, { spd: [3, 8 * s], life: [.3, .6], s0: .05, s1: .01, tile: 1, c: e.l, hdr: 4, str: .15, drag: 2 }); }
  if (el === 'craft') { burst(p, 20 * s, { spd: [3, 11 * s], life: [.2, .55], s0: .05, s1: .01, tile: 1, c: e.l, c2: [1, .9, .6], hdr: 5, str: .13, drag: 2, grav: 10 }); burst(p, 4 * s, { spd: [.4, 2], life: [.5, 1], s0: .35 * s, s1: 1 * s, tile: 2, c: [.12, .1, .09], a: .5, add: 0, drag: 2, up: .8 }); if (big) burst(p, 12 * s, { spd: [1, 6 * s], life: [.25, .5], s0: .8 * s, s1: .1, tile: 3, c: EL.fire.l, c2: EL.fire.l2, hdr: 2, drag: 3, spin: 1 }); }
  if (el === 'blood') { burst(p, 20 * s, { spd: [1.500, 7 * s], life: [.35, .8], s0: .1 * s, s1: .02, tile: 14, c: e.l, c2: e.l2, hdr: 1.500, add: .3, drag: 1.500, grav: 11 }); burst(p, 5 * s, { spd: [.3, 1.800], life: [.4, .8], s0: .4 * s, s1: 1.100 * s, tile: 2, c: [.3, .01, .04], a: .4, add: .15, drag: 2 }); }
  if (el === 'time') { burst(p, 22 * s, { spd: [1.500, 6 * s], life: [.4, .9], s0: .075, s1: .02, tile: 14, c: e.l2, c2: e.l, hdr: 2.500, drag: 3, grav: 3 }); burst(p, 3 * s, { spd: [.1, .5], life: [.25, .4], s0: .3 * s, s1: 1.100 * s, tile: 0, c: e.l, a: .5, hdr: 1.400 }); }
  if (el === 'blade') { burst(p, 20 * s, { spd: [5, 15 * s], life: [.15, .4], s0: .055, s1: .01, tile: 1, c: e.l2, c2: [1, .8, .45], hdr: 5, str: .15, drag: 3, grav: 7 }); burst(p, 1, { spd: [0, .3], life: [.12, .2], s0: .6 * s, s1: .1, tile: 9, c: e.l, hdr: 1.500, spin: 3 }); }
  if (el === 'tickle') { burst(p, 12 * s, { spd: [2, 6 * s], life: [.3, .7], s0: .2 * s, s1: .03, tile: 9, c: e.l2, c2: e.l, hdr: 2.2, drag: 3, spin: 5 }); burst(p, 7 * s, { spd: [1, 3.500 * s], life: [.7, 1.4], s0: .13 * s, s1: .08, tile: 8, c: e.l2, c2: e.l, hdr: 1.200, add: .2, drag: 1.500, grav: 1.500, up: 1.200, spin: 5 }); }
  if (el === 'arcane') { burst(p, 16 * s, { spd: [2, 6 * s], life: [.3, .8], s0: .2 * s, s1: .02, tile: 9, c: e.l, c2: e.l2, hdr: 2.500, drag: 3, spin: 4 }); }
  if (IMPACT[el]) IMPACT[el](p, s);
  if (big) { if (DOMED.has(el)) bubble(p, 3.2 * s, e.c, .35); shock(p, 4.500 * s, e.c, .55); wave(p, .5 * s, .45); shakeAt(p, .5 * s, 30); }
}
function fxMuzzle(el, p, dir, s = 1) { const e = EL[el]; flash(p, e.c, 26 * s, .16, 8); burst(p, 1, { spd: [0, 0], life: [.1, .13], s0: .3 * s, s1: .8 * s, tile: 9, c: e.l2, hdr: 2.500 }); burst(p, 6 * s, { spd: [3, 8], dir, spread: .5, life: [.12, .3], s0: .05, s1: .01, tile: 1, c: e.l2, c2: e.l, hdr: 3.500, str: .15 }); }
