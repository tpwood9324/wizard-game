// ============================================================ STORM IN A TEACUP: a dome of tea over the whole arena, and what rains out of the middle of it
// Every machine works out the same rain from the seed that came with the cast, so nothing about it has to be sent
const STORM = { u: 0, t0: 0, k: 0, p: 0, big: 0, R: 40, H: 34, o: null };
// col: what it looks like. bad: what it does to enemies. good: what it does for her team
const RAIN = [
  { n: 'scald', col: '#ff3a24', bad: { k: 1 } },
  { n: 'mend', col: '#38f07a', good: { heal: 1 } },
  { n: 'honey', col: '#ffb71c', bad: { k: .16, st: ['slow', .8, .5] } },
  { n: 'mint', col: '#38c8ff', good: { st: 'haste', v: 1.3 } },
  { n: 'bitter', col: '#a548ff', bad: { k: .3, st: ['poison', 2, 5] } },
  { n: 'chai', col: '#ff7a1e', good: { st: 'spice', v: 1.15 } }
];
for (const q of RAIN) q.l = colLin(q.col);
const RAIN_NEAR = [0, .34, .66, .97];   // where the three arms begin and end, as a share of the way to the edge
const RAIN_MOST = 96, PUD_FOR = 5, DROP_FOR = .95, CLOSES = 1.7;   // CLOSES: seconds until the dome meets at the top and it starts to rain
const glslCols = RAIN.map(q => `vec3(${q.l.map(x => x.toFixed(4)).join()})`);

// ---- the dome. y is 0 at the rim and 1 at the top. Six bands climb it, wind tighter as they go and meet in the middle
function domeMat() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: { nz: NZ, t: { value: 0 }, a: { value: 0 }, p: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float t,a,p;${RNOISE}
    vec3 pick(float i){i=mod(i,6.);return i<.5?${glslCols[0]}:i<1.5?${glslCols[1]}:i<2.5?${glslCols[2]}:i<3.5?${glslCols[3]}:i<4.5?${glslCols[4]}:${glslCols[5]};}
    void main(){vec3 v=normalize(d);float y=clamp(v.y,0.,1.),r=length(v.xz);vec2 e=v.xz/max(r,1e-4);
     float an=atan(e.y,e.x),tw=t*.16+pow(y,2.2)*5.5;float c0=cos(tw),s0=sin(tw);vec2 q=mat2(c0,-s0,s0,c0)*e;
     float w=fbm(q*2.1+vec2(0.,y*3.5-t*.32),999.),w2=fbm(q*5.3+vec2(y*7.-t*.7,w*2.),999.);
     float x=(an+tw)/6.28318*6.+(w-.5)*2.6+(w2-.5)*.7;float i=floor(x),f=x-i,g=smoothstep(.0,.16,f)*smoothstep(1.,.84,f);
     vec3 k=mix(pick(i),pick(i+(f<.5?-1.:1.)),.5*(1.-smoothstep(0.,.12,min(f,1.-f))));
     float ed=fbm(q*2.1+vec2(.05,y*3.5-t*.32),999.)-w,gl=smoothstep(.55,.95,w2+ed*6.);
     k*=.07+.3*w*g+.17*w2*w2;k+=pick(i)*pow(max(0.,1.-abs(w2-.55)*7.),3.)*.35;k+=vec3(1.,.95,.85)*gl*gl*.3;
     k*=mix(.55,1.,smoothstep(0.,.5,y));float eye=smoothstep(.93,1.,y);k+=mix(pick(i),vec3(1.,.93,.8),.45)*eye*(.5+.3*sin(t*6.+an*3.));
     float rim=p*1.12-.06+(w2-.5)*.12,al=smoothstep(rim,rim-.035,y);k+=vec3(1.,.9,.75)*smoothstep(.09,0.,abs(y-rim))*step(p,.995)*.8;
     al*=smoothstep(-.06,.04,v.y)*.955;gl_FragColor=vec4(k,al*a);}` });
}
const domeGeo = () => lkGeo('tsDm', () => new THREE.SphereGeometry(1, 64, 28, 0, Math.PI * 2, 0, Math.PI * .54));
// ---- puddles: one draw for all of them. iP: where and how large, iC: colour, iT: when it landed, when it dries, its own shape
function rainPuds() {
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv);
  for (const [k, n] of [['iP', 4], ['iC', 3], ['iT', 3]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(RAIN_MOST * n), n).setUsage(THREE.DynamicDrawUsage));
  g.instanceCount = RAIN_MOST;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, uniforms: { nz: NZ, t: { value: 0 } },
    vertexShader: 'attribute vec4 iP;attribute vec3 iC,iT;varying vec2 u;varying vec3 c,V;varying float s,o,l;uniform float t;void main(){u=uv*2.-1.;c=iC;s=iT.z;float b=max(0.,t-iT.x);o=(1.-exp(-b*9.))*smoothstep(0.,.5,iT.y-t);l=b;vec4 w=vec4(position*vec3(iP.w)+iP.xyz,1.);V=cameraPosition-w.xyz;gl_Position=o<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec2 u;varying vec3 c,V;varying float s,o,l;uniform float t;${RNOISE}
    float H(vec2 q){float r=length(q);vec2 d=q/(r+1e-4);float e=min(.98,.5+.62*fbm(d*.9+s,999.)+.2*(fbm(d*2.7+s*1.7,999.)-.5))*o;return smoothstep(e,e-.12,r);}
    void main(){float h=H(u);if(h<.03)discard;float r=length(u);vec2 g=vec2(H(u+vec2(.02,0.))-h,H(u+vec2(0.,.02))-h)*50.;float w=fbm(u*2.2+t*.12+s,999.),rp=sin(r*26.-l*13.)*exp(-l*1.8);
     vec3 N=normalize(vec3(-g.x*.05+(w-.5)*.5+u.x*rp*.3,1.,g.y*.05+(w-.5)*.4+u.y*rp*.3)),v=normalize(V),R=reflect(-v,N);
     float sp=pow(max(0.,dot(R,normalize(vec3(.1,1.,.1)))),40.)*.9,F=pow(1.-max(0.,dot(N,v)),4.);
     float rim=smoothstep(.0,.4,h)*smoothstep(1.,.5,h);vec3 k=c*(.42+.5*w+.75*rim)+vec3(1.,.95,.85)*sp+c*F*.5;gl_FragColor=vec4(k,smoothstep(.03,.2,h)*.93);}` });
  const o = new THREE.Mesh(g, m);
  o.frustumCulled = false; o.renderOrder = 5;
  return o;
}
function stormParts() {
  const dome = new THREE.Mesh(domeGeo(), domeMat()), puds = rainPuds(), drops = new THREE.InstancedMesh(lkGeo('tsDr', () => new THREE.SphereGeometry(.2, 12, 9).scale(.95, .95, 2.2)), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .05, emissive: '#ffffff', emissiveIntensity: .25 }), RAIN_MOST);
  drops.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat dr=1.-abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance*=diffuseColor.rgb*(1.2+5.*dr*dr);'); };
  drops.setColorAt(0, new THREE.Color('#ffffff'));
  drops.frustumCulled = dome.frustumCulled = false;
  drops.count = 0;
  dome.renderOrder = -7;
  return { dome, puds, drops, n: 0 };
}
const stormShow = () => STORM.o || (STORM.o = stormParts());

// ---- where it can rain: ground you can walk to, but never a spawn platform
function rainGround() {
  if (STORM.of !== W.nodes) { STORM.of = W.nodes; STORM.L = mainGround().map(n => v3(n.x, n.y, n.z)).filter(p => !onSpawn(p)); STORM.R = Math.max(24, Math.min(W.fallR, STORM.L.reduce((a, p) => Math.max(a, Math.hypot(p.x, p.z)), 0) + 4)); }
  return STORM.L;
}
// the floor closest to a spot. Where floors lie above each other, pick (0 to 1) decides which one
function rainSpot(L, x, z, pick) {
  let bd = 1e9;
  for (const q of L) bd = Math.min(bd, Math.hypot(q.x - x, q.z - z));
  const near = L.filter(q => Math.hypot(q.x - x, q.z - z) < bd + .8);
  return near[Math.floor(pick * near.length)] || null;
}
KIND.teastorm = (c, o, dir, t, R) => {
  const { sp, e } = c, L = rainGround(), far = STORM.R, D = sp.dur * (1 + .08 * (c.rk - 1)), t0 = T, end = T + D, r = sp.r * (1 + .05 * (c.rk - 1)), gap = clamp(.13 * Math.pow(38 / far, 1.3), .06, .19), P2 = [], fly = [], top = v3();
  STORM.wet = { L: P2, r };
  if (STORM.u < T) { STORM.t0 = T; STORM.p = 0; }
  STORM.u = Math.max(STORM.u, end);
  sfx('teadome', null, 1.3); sfx('kettle', e.pos, 1.2, .7);
  shakeAt(e.pos, .5, 80);
  // she throws the first of it herself
  for (let i = 0; i < 6; i++) { const a = i * 1.047, q = RAIN[i]; after(i * .06, () => { const p = v3(e.pos.x, e.pos.y + 1.4, e.pos.z); burst(p, 14, { dir: v3(Math.cos(a) * .7, 1, Math.sin(a) * .7).normalize(), spread: .15, spd: [16, 28], life: [.6, 1.1], s0: .3, s1: .1, tile: 14, c: q.l, hdr: 2, grav: 6 }); }); }
  let n = 0, next = T + CLOSES, tick = T + CLOSES;
  zones.push({ c, custom: true, step(dt) {
    if (REPLAY.on ? false : ents.get(e.id) !== e) return false;
    // the sprinkler: three arms go round. One waters the middle, where most of the fighting is, one the ground around it and one the edge
    while (T >= next && next < end - .8) {
      const arm = n % 3, ang = (next - t0) * 1.15 + arm * 2.094, out = far * lerp(RAIN_NEAR[arm], RAIN_NEAR[arm + 1], R()), x = Math.cos(ang) * out, z = Math.sin(ang) * out;
      const b = rainSpot(L, x, z, R());
      const k = RAIN[(n + Math.floor(R() * 3)) % 6], sd = R() * 90, jx = (R() - .5) * 1.4, jz = (R() - .5) * 1.4;
      if (b) { const g = groundAt(b.x + jx, b.z + jz, b.y + .8, .1), ok = Math.abs(g - b.y) < .6; fly.push({ k, sd, t: next, p: ok ? v3(b.x + jx, g, b.z + jz) : b.clone() }); }
      n++;
      next += gap;
    }
    top.set(0, STORM.H * .95, 0);
    for (let i = fly.length - 1; i >= 0; i--) {
      const q = fly[i];
      if (T - q.t < DROP_FOR) { stormDrop(q, top); continue; }
      fly.splice(i, 1);
      q.u = q.t + DROP_FOR + PUD_FOR;
      tileSurface(q.p);
      P2.push(q);
      layPuddle(q, r, (me && me.team !== e.team) === !!q.k.bad);
      const near = camera.position.distanceTo(q.p) < 34;
      if (near) { splashTea(v3(q.p.x, q.p.y + .15, q.p.z), q.k.l, Q ? 14 : 6, 6); sfx('teadrop', q.p, .8, rnd(.85, 1.2)); }
    }
    for (let i = P2.length - 1; i >= 0; i--) if (T > P2[i].u) P2.splice(i, 1);
    if (T > tick) { tick += .4; rainOn(c, P2, r, .4); }
    // a little of what each one does, rising out of it
    for (const q of P2) if (Math.random() < dt * 5 && camera.position.distanceToSquared(q.p) < 700) {
      const a = rnd(6.283), s = Math.sqrt(Math.random()) * r * .8, x = q.p.x + Math.cos(a) * s, z = q.p.z + Math.sin(a) * s;
      if (q.k.n === 'mend') P(x, q.p.y + .1, z, 0, rnd(.7, 1.4), 0, 1.1, .15, .07, 13, q.k.l, 1, { hdr: 1.9, rot: 0, fin: .2 });
      else if (q.k.n === 'scald') teaSteam(x, q.p.y + .1, z, .22, 1.6, .3);
      else P(x, q.p.y + .08, z, 0, rnd(.4, 1.6), 0, rnd(.5, 1), .1, .03, 14, q.k.l, 1, { hdr: 2, fin: .2 });
    }
    return T < end || P2.length > 0 || fly.length > 0;
  } });
};
// who is standing in what. Two puddles of one kind count once
function rainOn(c, L, r, dt) {
  const { sp, e } = c, under = (u, bad) => { const S = new Set(); for (const q of L) if ((bad ? q.k.bad : q.k.good) && Math.abs(u.pos.y - q.p.y) < 1.1 && Math.hypot(u.pos.x - q.p.x, u.pos.z - q.p.z) < r * .95 + .2) S.add(q.k); return S; };
  if (!L.length || !MS || MS.ph !== 'fight') return;
  if (c.own) for (const u of [...foes(e.team)]) for (const k of under(u, true)) ctxHurt(c, u, sp.dmg * dt * k.bad.k, { st: k.bad.st });
  for (const u of [...matesOf(e), e]) if (alive(u)) for (const k of under(u, false)) {
    if (k.good.heal) { if (c.own) giveHeal(e, u, sp.heal * dt * c.pw); continue; }
    const s = u.st[k.good.st];
    if (s && s.u > T && s.v > k.good.v) continue;   // never swap a stronger one for this
    u.st[k.good.st] = { u: T + 1.6, v: k.good.v, el: 'tea', by: e.id };
  }
}
const _drM = new THREE.Matrix4(), _drC = new THREE.Color();
function stormDrop(q, top) {
  const D = stormShow().drops;
  if (D.at !== T) { D.at = T; D.count = 0; }   // listed afresh every frame
  for (let i = 0; i < 3 && D.count < RAIN_MOST; i++) {
    const s = clamp((T - q.t) / DROP_FOR - i * .035, 0, 1), y = lerp(top.y, q.p.y, s * s);
    _a.set(lerp(top.x, q.p.x, s), y, lerp(top.z, q.p.z, s));
    _b.set(q.p.x - top.x, 2 * s * (q.p.y - top.y), q.p.z - top.z).normalize();
    _drM.compose(_a, _q.setFromUnitVectors(_c.set(0, 0, 1), _b), _s.setScalar(1.7 - i * .4));
    D.setMatrixAt(D.count, _drM); D.setColorAt(D.count, _drC.setRGB(...q.k.l)); D.count++;
  }
  D.instanceMatrix.needsUpdate = D.instanceColor.needsUpdate = true;
}
// mine: it does something to me. The others are drawn duller, so the bright ones are the ones to watch
function layPuddle(q, r, mine) {
  const S = stormShow(), g = S.puds.geometry, i = q.at = S.n = (S.n + 1) % RAIN_MOST;
  g.attributes.iP.setXYZW(i, q.p.x, q.p.y + .04 + i % 9 * .004, q.p.z, r * 1.12); g.attributes.iC.setXYZ(i, ...q.k.l.map(x => x * (mine ? 1 : .34))); g.attributes.iT.setXYZ(i, T, q.u, q.sd);
  for (const k of ['iP', 'iC', 'iT']) g.attributes[k].needsUpdate = true;
}

// ---- the light under it
const TEA_S = new THREE.Color('#ffd0a0'), TEA_H = new THREE.Color('#9a78b8'), TEA_G = new THREE.Color('#8a5a34'), TEA_F = new THREE.Color('#2a1622');
function teaLight(k) {
  if (MOON.k === 0 && ECL.k === 0) { const s = skyNow(); sun.color.set(s.sun); hemi.color.set(s.top).lerp(MOON_W, .3); hemi.groundColor.set(s.fog); scene.fog.color.set(s.fog); skyMesh.material.uniforms.sunC.value.set(s.sun); if (seaMesh) seaMesh.material.uniforms.f.value.set(s.low); }
  sun.color.lerp(TEA_S, k); hemi.color.lerp(TEA_H, k); hemi.groundColor.lerp(TEA_G, k); scene.fog.color.lerp(TEA_F, k * .8);
  sun.intensity *= 1 - .74 * k;
  hemi.intensity *= 1 + .12 * k;
  scene.environmentIntensity *= 1 - .45 * k;
  skyMesh.material.uniforms.sunC.value.multiplyScalar(Math.max(0, 1 - k * 1.2));
}
function stepStorm(dt) {
  const on = STORM.u > T && (screenNow === 'play' || REPLAY.on), S = STORM.o;
  STORM.k = damp(STORM.k, on ? 1 : 0, on ? 1.9 : 3, dt);
  if (STORM.k < .004) { STORM.k = 0; if (S && S.dome.visible) { S.dome.visible = false; teaLight(0); } }
  else {
    const { dome } = stormShow(), u = dome.material.uniforms;
    if (dome.parent !== scene) scene.add(dome);
    STORM.p = on ? clamp((T - STORM.t0) / CLOSES, 0, 1) : STORM.p;
    dome.visible = true;
    dome.position.set(0, Math.min(-1, W.low || 0), 0);
    // A Marrowmender who is Looming stands outside it. The dome swells until he is inside as well, so nobody loses sight of him.
    // From above he looks straight down through it, because only its inner side is ever drawn
    STORM.big = damp(STORM.big, [...ents.values()].some(looming) ? 1 : 0, 2.6, dt);
    const wide = STORM.R * lerp(1.35, 2.3, STORM.big), sky = Math.max(ECL.k, MOON.k);
    STORM.H = Math.max(26, STORM.R * lerp(.85, 2.3, STORM.big));
    dome.scale.set(wide, STORM.H - dome.position.y, wide);
    // an eclipse or a full moon shines through the tea, and does not darken the arena a second time
    u.t.value = T % 600; u.a.value = Math.min(1, STORM.k * 1.6) * (1 - .3 * sky); u.p.value = STORM.p;
    teaLight(STORM.k * smooth01(STORM.p, .1, 1) * (1 - .85 * sky));
  }
  if (S) {
    if (S.puds.parent !== scene) scene.add(S.puds, S.drops);
    S.puds.material.uniforms.t.value = T;
    S.puds.visible = T < STORM.u + PUD_FOR + 1;
    S.drops.visible = S.drops.at === T && S.drops.count > 0;
  }
}
ON_CLEAR.push(() => { STORM.u = 0; if (!STORM.o) return; const g = STORM.o.puds.geometry; g.attributes.iT.array.fill(0); g.attributes.iT.needsUpdate = true; STORM.o.drops.count = 0; });
// puddles on a raised tile go up and down with it
function stormOn(q) {
  const S = STORM.wet;
  if (!S || !S.L.length || !fits(q, S.r)) return;
  const a = stormShow().puds.geometry.attributes.iP;
  for (const w of S.L) if (T < w.u && carryOn(q, w.p)) { a.setXYZW(w.at, w.p.x, w.p.y + .04 + w.at % 9 * .004, w.p.z, a.getW(w.at)); a.needsUpdate = true; }
}
