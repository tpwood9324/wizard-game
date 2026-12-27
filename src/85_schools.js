// ============================================================ GRAVITY, WATER AND BLACK MAGIC
const inTeam = (c, u) => u.team === c.e.team;
// draws enemies toward p while the area lasts; added to their movement on whichever machine controls them
const pullForce = (c, p, r, s, dy = 5) => (u, o) => { if (inTeam(c, u) || !alive(u)) return; const x = p.x - u.pos.x, z = p.z - u.pos.z, L = Math.hypot(x, z); if (L > r || L < .05 || Math.abs(u.pos.y - p.y) > dy) return; const k = s * Math.min(1, L / 1.2) / L; o.x += x * k; o.z += z * k; };
const flatDir = d => { const f = v3(d.x, 0, d.z); return f.lengthSq() < 1e-6 ? f.set(0, 0, 1) : f.normalize(); };

// ---- delayed bursts: Stasis and Hungering Maw
KIND.burst = (c, o, dir, t) => {
  if (c.sp.self) t = c.e.pos.clone(); const { sp } = c, el = EL[sp.el], r = sp.r * (1 + .08 * (c.rk - 1)), mid = v3(t.x, t.y + 1.3, t.z); groundZone(t, r, sp.el, sp.delay + .2); let teeth = null, shell = null;
  if (sp.id === 'fallingmoon') BURST_IN.moon(c, t, r, sp.delay);
  else if (BURST_IN[sp.id]) BURST_IN[sp.id](c, t, r, sp.delay, mid);
  else if (sp.el === 'holy') { runeCircle(t, el.c, r, sp.delay + .3); }
  else if (sp.el === 'void') { teeth = mawTeeth(t, r, sp.delay); decal(t, r, 'void', 9); }
  else if (BURST_IN[sp.el]) BURST_IN[sp.el](c, t, r, sp.delay, mid);
  else { shell = new THREE.Mesh(G.sph, shellMat(el.c, 1.8)); shell.position.copy(mid); shell.renderOrder = 12; addLive(shell, sp.delay + sp.st[1], k => { const s = k * (sp.delay + sp.st[1]), a = clamp(s / sp.delay, 0, 1); shell.scale.setScalar(r * a * a); shell.material.uniforms.t.value = T; shell.material.uniforms.a.value = Math.min(.55, (1 - k) * 2) * (s > sp.delay ? .6 : 1); }); }
  zones.push({ c, custom: true, end: T + sp.delay, step() {
    if (T < this.end) { if (Math.random() < .7) { const a = rnd(6.28), q = Math.sqrt(Math.random()) * r; P(t.x + Math.cos(a) * q, t.y + .1, t.z + Math.sin(a) * q, 0, rnd(1.500, 4), 0, .6, .12, .03, sp.el === 'void' ? 14 : 10, sp.el === 'void' ? el.l : [.4, .34, .5], 1, { hdr: sp.el === 'void' ? 3 : 1, add: sp.el === 'void' ? 1 : 0, spin: 4 }); } return true; }
    const sz = sp.cat === 'pri' ? .9 : sp.self ? 1.8 : sp.el === 'holy' ? 1.2 : 2; fxImpact(sp, mid, sz, sp.cat !== 'pri'); sfx(sp.el + '_i', mid, sp.cat === 'pri' ? .8 : 1.5); if (BURST_OUT[sp.id] || BURST_OUT[sp.el]) (BURST_OUT[sp.id] || BURST_OUT[sp.el])(c, t, r, mid); if (sp.id === 'fallingmoon') { decal(t, r, 'earth', 12); debris(t, 16, 8, .26, '#8a8298'); shakeAt(t, .8); sfx('boom', t, 1.200); } else if (sp.el === 'gravity') for (let i = 0; i < 26; i++) { const a = rnd(6.28), q = Math.sqrt(Math.random()) * r; P(t.x + Math.cos(a) * q, t.y + .1, t.z + Math.sin(a) * q, 0, rnd(1, 2.400), 0, sp.st[1] + .2, rnd(.08, .2), .06, 10, [.42, .36, .4], 1, { add: 0, drag: 1.600, spin: 1.500 }); }
    if (sp.el === 'holy') { if (sp.id !== 'smite') lightPillar(t, r, .75); decal(t, r, 'holy', 8); shakeAt(t, .5); }
    inRadius(c, t, r, u => ctxHurt(c, u, sp.dmg, { st: sp.st, kb: sp.launch ? v3(0, sp.launch, 0) : sp.kb ? away(u, t, sp.kb, 5) : null }), 4); return false;
  } });
};
function mawTeeth(p, r, delay) {
  const g = new THREE.Group(), m = mawTeeth.m || (mawTeeth.m = new THREE.MeshStandardMaterial({ color: '#d8c9b4', roughness: .4, emissive: '#5a0010', emissiveIntensity: .5 })), T0 = [];
  const pit = new THREE.Mesh(G.plane, mawTeeth.p || (mawTeeth.p = new THREE.MeshBasicMaterial({ map: decalTex('void'), color: '#000000', transparent: true, depthWrite: false }))); pit.position.y = .06; pit.renderOrder = 9; g.add(pit);
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, q = new THREE.Group(), s = new THREE.Mesh(G.shard, m), h = 1.500 + (i % 3) * .45; s.scale.set(.42, h, .42); s.castShadow = true; q.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); q.rotation.y = -a; q.add(s); g.add(q); T0.push(s); } g.position.copy(p);
  addLive(g, delay + 1.500, k => { const s = k * (delay + 1.500), up = clamp(s / delay * 1.500, 0, 1), bite = clamp((s - delay) * 9, 0, 1), out = clamp((k - .88) / .12, 0, 1); pit.scale.setScalar(r * 1.15 * up * (1 - out)); for (const q of T0) { q.position.y = -2.200 * (1 - up) - 2.600 * out; q.rotation.z = lerp(-.45, 1.05, bite); } }); return g;
}

// ---- Repulse
KIND.repulse = c => {
  const { sp, e } = c, p = e.pos.clone(), q = v3(p.x, p.y + 1, p.z), r = sp.r, el = EL[sp.el]; sfx(sp.el + '_i', p, 1.5); if (sp.el === 'tickle') twirl(e, r); if (sp.el === 'blade') for (const k of [0, 2.1, 4.2]) sweep(q, v3(Math.sin(k), 0, Math.cos(k)), r * .95, .05, 1, .4, el.c, 1.3); bubble(q, r, el.c, .4); shock(p, r * 1.1, el.c, .5); shock(p, r * .7, el.c2, .35); wave(q, 1.400, .55); flash(q, el.c, 140, .5, 18); shakeAt(p, .5); debris(p, 12, 7, .16, '#8a7a94');
  burst(q, 60, { spd: [10, 24], flat: .4, life: [.25, .55], s0: .06, s1: .01, tile: 1, c: el.l2, c2: el.l, hdr: 4, str: .12, drag: 2 });
  for (const s of shots) if (s.team !== e.team && s.p.distanceTo(q) < r) { const from = s.c.e, v = v3(from.pos.x, from.pos.y + 1.1, from.pos.z).sub(s.p).normalize(); s.v.copy(v).multiplyScalar(s.sp.speed * 1.1); s.team = e.team; s.c = Object.assign({}, s.c, { e, own: c.own }); s.own = c.own; s.home = 0; s.life = 2; s.hit.clear(); s.blocked = false; }
  inRadius(c, p, r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, p, sp.kb, 6) }), 4);
};
KIND.light = c => { const { sp, e } = c; e.st.light = { u: T + sp.dur * (.85 + .15 * c.rk), v: sp.val }; const q = v3(e.pos.x, e.pos.y + 1, e.pos.z); bubble(q, 1.800, EL.gravity.c, .4); shock(e.pos, 2.200, EL.gravity.c, .45); burst(e.pos, 20, { spd: [.2, .8], rad: 1, up: 3, life: [.6, 1.3], s0: .1, s1: .03, tile: 10, c: [.5, .42, .55], add: 0, spin: 3 }); };

// ---- Singularity
KIND.blackhole = (c, o, dir, t) => {
  const { sp } = c, r = sp.r * (1 + .06 * (c.rk - 1)), p = v3(t.x, t.y + 2.200, t.z), el = EL.gravity, D = sp.dur; blackSphere(p, 1.150, D); groundZone(t, r, 'gravity', D); runeCircle(t, el.c, r * .8, D); FX.lens = { p, r: 1.700, k: 0, u: T + D }; sfx('ult', p, 1.3); const lens = FX.lens;
  zones.push({ c, custom: true, t0: T, tick: T + .4, force: pullForce(c, t, r, sp.pull, 7), step(dt) {
    const s = T - this.t0; lens.k = Math.min(1, s * 3) * 1.300; holdLight(this, p, el.c, 60, 16); shakeAt(p, dt * 2.300, 30);
    for (let i = 0; i < (Q ? 5 : 2); i++) { const a = rnd(6.28), q = rnd(3, r), x = Math.cos(a) * q, z = Math.sin(a) * q, l = rnd(.5, .9); P(p.x + x, p.y + rnd(-1.800, 2), p.z + z, -x / l + z * .9, 0, -z / l - x * .9, l, .1, .03, i % 2 ? 1 : 10, i % 2 ? el.l2 : [.4, .34, .42], 1, { hdr: i % 2 ? 3 : 1, add: i % 2 ? 1 : 0, str: i % 2 ? .1 : 0, spin: 6 }); }
    if (T > this.tick && s < D - .2) { this.tick = T + .5; inRadius(c, t, r * .75, u => ctxHurt(c, u, sp.tick * .5, {}), 5); }
    if (s < D) return true;
    fxImpact('gravity', p, 3.200, false); bubble(p, r * .8, el.c, .5); shock(t, r * 1.2, el.c, .7); shock(t, r * .7, el.c2, .45); wave(p, 2.300, .8); shakeAt(p, 1.2, 60); flash(p, el.c, 520, .8, 36); sfx('boom', p, 1.5); decal(t, r * .6, 'gravity', 16); debris(t, 18, 9, .26, '#8a7a94'); FX.flashA = .16 * clamp(1 - camera.position.distanceTo(p) / 45, 0, 1); FX.flashC.set(el.c2);
    inRadius(c, t, r * .75, (u, d) => ctxHurt(c, u, sp.dmg * lerp(1, .55, d / r), { kb: away(u, t, 9, 8) }), 6); return false;
  } });
};
function blackSphere(p, r, dur) {
  const g = new THREE.Group(), b = new THREE.Mesh(G.sph, blackSphere.m || (blackSphere.m = new THREE.MeshBasicMaterial({ color: '#000000', fog: false }))), rim = new THREE.Mesh(G.sph, shellMat('#c79bff', 3.200, { plain: 1 })); rim.scale.setScalar(1.120); g.add(b, rim);
  const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { nz: NZ, t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t;${RNOISE}void main(){float d=length(u);if(d>1.||d<.3)discard;float a=atan(u.y,u.x);vec2 q=vec2(cos(a+t*5.-5./(d+.2)),sin(a+t*5.-5./(d+.2)));float n=fbm(q*2.*d+vec2(d*7.,0.),999.);float k=smoothstep(.3,.38,d)*(1.-smoothstep(.45,1.,d));gl_FragColor=vec4(mix(vec3(.5,.18,1.),vec3(1.,.85,.8),smoothstep(.6,.33,d))*k*smoothstep(.25,.75,n)*4.5,1.);}` }); dm.own = true;
  const disc = new THREE.Mesh(G.plane, dm); disc.scale.setScalar(3.300); disc.rotation.set(.32, 0, .18); g.add(disc); g.position.copy(p); g.renderOrder = 13; addLive(g, dur, k => { const s = Math.min(1, k * dur * 3) * (1 - Math.pow(clamp((k - .9) * 10, 0, 1), 2) * .97); g.scale.setScalar(Math.max(.001, r * s * (1 + .04 * Math.sin(T * 19)))); dm.uniforms.t.value = T; }); return g;
}

// ---- waves
const WAVE_V = `uniform float t,H,W;varying vec3 wP;varying vec2 q;varying float cr,fz;
 void main(){float u=uv.x*2.-1.,v=uv.y;float e=1.-pow(abs(u),6.);float h=H*(.35+.65*e)*(1.+.07*sin(u*7.+t*3.)+.05*sin(u*15.-t*5.));vec2 z;
  if(v<.5){float k=v/.5;z=vec2(-1.5*h*pow(max(0.,1.-k),1.5),h*(k*k*(3.-2.*k)));}
  else if(v<.7){float a=(v-.5)/.2*2.5;z=vec2(sin(a)*.42*h,h*(.74+.26*cos(a)));}
  else{float k=(v-.7)/.3;vec2 a=vec2(sin(2.5)*.42*h,h*(.74+.26*cos(2.5))),b=vec2(-.12*h,h*.5),c=vec2(.5*h,0.);z=mix(mix(a,b,k),mix(b,c,k),k);}
  vec3 p=vec3(u*W*.5,z.y+.02,z.x+.35*sin(u*4.+t*2.)-abs(u)*abs(u)*H*.5);q=vec2(u*W*.5,v);cr=v;fz=p.z;vec4 m=modelMatrix*vec4(p,1.);wP=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`;
function waveMesh(w, h, dur) {
  const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { nz: NZ, t: { value: 0 }, H: { value: h }, W: { value: w }, D: { value: 0 }, cutN: { value: 0 }, cut: { value: new Array(16).fill(1e5) }, sd: { value: W.sunDir }, sc: { value: sun.color.clone().multiplyScalar(sun.intensity) }, sk: { value: new THREE.Color(MAPS[W.map].sky.mid) } }, vertexShader: WAVE_V,
    fragmentShader: `uniform float t,H,W,D,cutN,cut[16];uniform vec3 sd,sc,sk;varying vec3 wP;varying vec2 q;varying float cr,fz;${RNOISE}
    void main(){if(cutN>0.){float i=clamp((q.x/W+.5)*cutN,0.,cutN);if(fz+D>max(cut[int(floor(i))],cut[int(ceil(i))]))discard;}vec3 V=normalize(cameraPosition-wP);vec3 n=normalize(cross(dFdx(wP),dFdy(wP)));if(dot(n,V)<0.)n=-n;vec2 s=vec2(q.x*.5,cr*3.-t*1.6);float a=fbm(s,999.),b=fbm(s*2.3+4.,999.);n=normalize(n+vec3(a-.5,(b-.5)*.6,b-a)*.9);
     float f=pow(max(0.,1.-max(dot(n,V),0.)),4.);float lit=max(dot(n,sd),0.);float thin=smoothstep(.25,.62,cr)*(1.-smoothstep(.8,1.,cr));
     vec3 c=mix(vec3(.004,.07,.1),vec3(.02,.34,.36),thin)*(.5+lit*1.6)+vec3(.03,.5,.45)*thin*(.35+pow(max(dot(-V,sd),0.),3.)*2.);c=mix(c,sk*.9+.08,f*.75);
     c+=sc*.35*pow(max(dot(reflect(-sd,n),V),0.),70.);
     float fo=smoothstep(.5,.66,a*.6+b*.4+.42*smoothstep(.42,.6,cr)*(1.-smoothstep(.72,.86,cr))+.4*smoothstep(.93,1.,cr)+.18*smoothstep(.08,.0,cr));c=mix(c,vec3(.82,.95,.96)*(.45+lit*.9),fo);gl_FragColor=vec4(c,mix(.9,1.,max(fo,f)));}` }); m.own = true;
  const g = waveMesh.g || (waveMesh.g = new THREE.PlaneGeometry(1, 1, 56, 34)), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; const L = addLive(o, dur, () => { m.uniforms.t.value = T; }); return { o, m, L };
}
// A wave that walls and shields can stop. It is followed in strips about a metre wide, each running along the ground at just over head height. It rolls up stairs and off ledges, but anything taller than a step breaks it, low cover included.
// A strip that meets something solid ends there, and the others go on
const WAVE_EYE = 2;
function waveStrips(team, start, f, w, ahead) {
  const n = Math.min(15, Math.ceil(w)), side = v3(f.z, 0, -f.x), from = v3(start.x, start.y + WAVE_EYE, start.z), S = [];
  for (let i = 0; i <= n; i++) {
    const x = (i / n - .5) * w, at = from.clone().addScaledVector(side, x);
    S.push({ x, at, d: 0, stop: los(from, at) ? 1e5 : -1e5, splashed: false });
  }
  const intoDome = (a, b) => domes.some(D => D.team !== team && D.u > T && a.distanceTo(D.p) > D.r && b.distanceTo(D.p) <= D.r);
  // how far along the next half metre the ground rises by more than a step, or -1. Looked at every 10 cm, so that stairs count one step at a time
  const lowCover = (at, f) => {
    let foot = at.y - WAVE_EYE;
    for (let q = .1; q < .55; q += .1) {
      const g = groundAt(at.x + f.x * q, at.z + f.z * q, at.y, .1);
      if (g > foot + STEP) return q - .1;
      if (g > foot) foot = g;
    }
    return -1;
  };
  return {
    n, S,
    // the strip nearest the middle that is still going: the wave stands on the ground there, and does not climb what it broke on
    lane(d) {
      let x = 0, best = 1e9;
      for (const s of S) if (s.stop > d + .2 && Math.abs(s.x) < best) { best = Math.abs(s.x); x = s.x; }
      return x;
    },
    // look ahead of the wave, because it touches people a little before it gets to them
    grow(d) {
      for (const s of S) while (s.stop === 1e5 && s.d < d + ahead) {
        const to = s.at.clone().addScaledVector(f, .5), k = ray(s.at, to, .05);
        if (k < .999) { s.stop = s.d + .5 * k; break; }
        if (intoDome(s.at, to)) { s.stop = s.d; break; }
        const low = lowCover(s.at, f);
        if (low >= 0) { s.stop = s.d + low; break; }
        const g = groundAt(to.x, to.z, to.y, .1);
        to.y = Math.max(g + WAVE_EYE, to.y - .5);
        s.at = to;
        s.d += .5;
      }
    },
    // a shielded wizard ends the strips that run into them
    block(along, across) {
      for (const s of S) if (Math.abs(s.x - across) < 1.2) s.stop = Math.min(s.stop, along - .6);
    },
    // someone is covered only if both strips beside them were stopped before reaching them
    limit(across) {
      const i = clamp((across / w + .5) * n, 0, n);
      return Math.max(S[Math.floor(i)].stop, S[Math.ceil(i)].stop);
    },
    end() { return Math.max(...S.map(s => s.stop)); }
  };
}
KIND.wave = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), big = sp.cat === 'ult', w = sp.w * (1 + .1 * (c.rk - 1)), p = e.pos.clone().addScaledVector(f, -(big ? 6 : .5)), sx = f.z, sz = -f.x, hit = new Set(), M = waveMesh(w, sp.h, sp.len / sp.speed + .6); M.o.rotation.y = Math.atan2(f.x, f.z); M.o.scale.y = .01; sfx('surf', p, big ? 1.800 : 1.1); shakeAt(p, big ? .9 : .35, 50);
  const strips = sp.stops ? waveStrips(e.team, p.clone(), f, w, sp.h * .75 + 1.2) : null, shielded = new Set();
  if (strips) { strips.grow(0); M.m.uniforms.cutN.value = strips.n; }
  const Z = { c, custom: true, d: 0, y: e.pos.y, up: 0,
    has(u) { const x = u.pos.x - p.x, z = u.pos.z - p.z, a = x * f.x + z * f.z, b = x * sx + z * sz; if (strips && this.d + a > strips.limit(b)) return false; return a > -sp.h * .7 && a < sp.h * .75 + .6 && Math.abs(b) < w / 2 && u.pos.y < this.y + sp.h * .95 && u.pos.y > this.y - 3.500; },
    force(u, F) { if (!inTeam(c, u) && !shielded.has(u) && this.up > .4 && this.has(u)) { F.x += f.x * sp.speed * .94; F.z += f.z * sp.speed * .94; } },
    step(dt) {
      this.d += sp.speed * dt; p.addScaledVector(f, sp.speed * dt); const lane = strips ? strips.lane(this.d) : 0, g = groundAt(p.x + sx * lane, p.z + sz * lane, this.y + Math.min(2.600, sp.h * .8), .1); this.y = g > -5 ? damp(this.y, g, 7, dt) : this.y - 7 * dt * (this.off = (this.off || 0) + dt * 3); this.up = Math.min(1, this.d / (big ? 7 : 3)) * clamp((sp.len - this.d) / 5, 0, 1); if (strips) this.meet(); M.o.position.set(p.x, this.y - .1, p.z); M.o.scale.y = Math.max(.01, this.up);
      const n = Math.ceil(w * (Q ? .55 : .25) * dt * 60 / 2); for (let i = 0; i < n; i++) { const b = rnd(-.5, .5) * w; if (strips && this.d + sp.h * .5 > strips.limit(b)) continue; const x = p.x + sx * b, z = p.z + sz * b, top = this.y + sp.h * this.up; P(x + f.x * sp.h * .35, top - rnd(0, .3) * sp.h, z + f.z * sp.h * .35, f.x * sp.speed * rnd(.8, 1.250), rnd(0, 4), f.z * sp.speed * rnd(.8, 1.250), rnd(.4, .9), rnd(.1, .24), .06, 14, [.6, .88, .9], .75, { add: .25, grav: 13 }); if (i % 2) P(x + f.x * sp.h * .6, this.y + .3, z + f.z * sp.h * .6, f.x * sp.speed * .8, rnd(.5, 2), f.z * sp.speed * .8, rnd(.5, 1), .5, rnd(1.2, 2.200) * (big ? 1.500 : 1), 2, [.6, .82, .85], .34, { add: .1, drag: .8 }); }
      if (this.up > .3) { for (const u of foes(e.team)) if (!hit.has(u) && this.has(u)) { hit.add(u); fxImpact('water', v3(u.pos.x, u.pos.y + 1, u.pos.z), 1.500); ctxHurt(c, u, sp.dmg, { kb: v3(f.x * 5, big ? 7 : 4.500, f.z * 5) }); } }
      if (big) shakeAt(p, dt * 2.200, 40); if (Math.floor(this.d / 3) !== this.dc) { this.dc = Math.floor(this.d / 3); if (g > -5 && !(strips && this.d > strips.limit(0))) decal(v3(p.x, g, p.z), Math.min(6, w * .5), 'water', 7); } return this.d < sp.len && !(strips && this.d > strips.end() + sp.h * 1.6);
    },
    // what the wave runs into: walls and domes end the strips that hit them, and so do shields, which take the blow without the push
    meet() {
      strips.grow(this.d);
      if (this.up > .3) for (const u of foes(e.team)) {
        if (hit.has(u) || !body(u) || !(u.shield > 0 && u.shieldU > T)) continue;
        const x = u.pos.x - p.x, z = u.pos.z - p.z, a = x * f.x + z * f.z, b = x * sx + z * sz;
        if (a < -sp.h * .7 || a > sp.h * .75 + 1.6 || Math.abs(b) > w / 2 || u.pos.y > this.y + sp.h * .95 || u.pos.y < this.y - 3.5 || this.d + a > strips.limit(b)) continue;
        hit.add(u);
        shielded.add(u);
        strips.block(this.d + a, b);
        fxImpact('water', v3(u.pos.x, u.pos.y + 1, u.pos.z), 1.5);
        ctxHurt(c, u, sp.dmg);
      }
      M.m.uniforms.D.value = this.d;
      strips.S.forEach((s, i) => {
        M.m.uniforms.cut.value[i] = s.stop;
        if (s.splashed || s.stop < 0 || this.d + sp.h * .5 < s.stop) return;
        s.splashed = true;
        const q = v3(p.x + sx * s.x + f.x * (s.stop - this.d - .2), this.y + sp.h * .5, p.z + sz * s.x + f.z * (s.stop - this.d - .2));
        burst(q, 10, { spd: [2, 7], up: 3, life: [.4, .9], s0: .3, s1: .9, tile: 2, c: [.6, .85, .88], a: .5, add: .1, drag: 1.5 });
      });
    } }; zones.push(Z);
};
function waterDisc(p, r, dur) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { nz: NZ, t: { value: 0 }, a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;float d=length(u);vec3 p=position;p.y-=.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(p+vec3(0.,.03+.05*d,0.),1.);}', fragmentShader: `varying vec2 u;uniform float t,a;${RNOISE}void main(){float d=length(u);if(d>1.)discard;float an=atan(u.y,u.x)+t*2.6-3.2/(d+.25);vec2 q=vec2(cos(an),sin(an))*d;float n=fbm(q*4.+vec2(t*.2),999.),k=fbm(q*9.,999.);float fo=smoothstep(.55,.7,n+.18*smoothstep(.8,1.,d)+.25*smoothstep(.2,.05,d)+.15*(k-.5));vec3 c=mix(vec3(.004,.06,.09),vec3(.03,.36,.38),smoothstep(.1,.95,d)*n*1.5);c=mix(c,vec3(.75,.95,.95),fo*.9);gl_FragColor=vec4(c,a*.93*(1.-smoothstep(.94,1.,d)));}` }); m.own = true; const o = new THREE.Mesh(G.plane, m); o.position.copy(p); o.position.y += .08; o.scale.set(r, 1, r); o.renderOrder = 9; addLive(o, dur, k => { m.uniforms.t.value = T; m.uniforms.a.value = Math.min(1, k * dur * 3) * Math.min(1, (1 - k) * dur * 2); }); }

// ---- tentacles, bent along a curve on the GPU
const TENT = `uniform float tG,tK,tP,tL,wt;uniform vec2 tD;
 vec3 tc(float t){float L=tL*tG,s=wt*1.7+tP;vec2 sw=vec2(sin(s+t*3.4),cos(s*.83+t*2.8))*.26*L*t*t*(1.-tK*.7);vec2 h=sw+tD*L*t*(.1+.95*tK);return vec3(h.x,L*(t*(1.-.86*tK)+.42*tK*sin(t*3.14)-.1*pow(t,5.)),h.y);}
 void tf(vec3 p,vec3 n,out vec3 P,out vec3 N){float t=clamp(p.y,.0,1.);vec3 T=normalize(tc(t+.02)-tc(t-.02)),X=normalize(cross(T,vec3(.13,.02,1.))),Z=cross(X,T);float r=(.2*pow(max(0.,1.-t),.75)+.02+.13*exp(-t*13.))*tL*.27*(.4+.6*tG);P=tc(p.y)+(X*p.x+Z*p.z)*r;N=normalize(X*n.x+Z*n.z+T*n.y);}`;
function tentGeo() { const c = new THREE.CylinderGeometry(1, 1, 1, 12, 26, true).toNonIndexed(); c.translate(0, .5, 0); const L = [c]; for (let i = 0; i < 15; i++) for (const s of [-1, 1]) { const q = new THREE.SphereGeometry(1, 6, 4).toNonIndexed(), k = 1 - i / 22; q.scale(.27 * k, .017 * k, .17); q.translate(s * .42, .12 + i * .054, .93); L.push(q); } const first = L.length; for (let i = 0; i < 13; i++) { const q = new THREE.SphereGeometry(1, 5, 4).toNonIndexed(), k = 1 - i / 18, a = -1.571 + (i % 2 ? .45 : -.45); q.scale(.15 * k, .013 * k, .15 * k); q.translate(Math.cos(a) * .98, .1 + i * .062, Math.sin(a) * .98); L.push(q); } const g = mergeGeometries(L), n = g.attributes.position.count, a = new Float32Array(n * 3), m = c.attributes.position.count; let spots = 0; for (let i = 0; i < first; i++) spots += L[i].attributes.position.count; const pos = g.attributes.position; for (let i = 0; i < n; i++) { const under = clamp(pos.getZ(i) * 1.6, 0, 1); a.set(i < m ? [1 + 1.7 * under, 1 + 1.1 * under, 1 + under] : i < spots ? [3.400, 2.600, 2.500] : [9, 9, 9], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
function makeTentacle(el, p, L, dur, ph = 0) {
  const U = { tG: { value: 0 }, tK: { value: 0 }, tP: { value: ph }, tL: { value: L }, tD: { value: new THREE.Vector2(1, 0) }, wt: WIND }; const inj = (m, nrm) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + TENT); if (nrm) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if(vColor.r>6.)totalEmissiveRadiance+=normalize(emissive+vec3(.001))*4.5;'); if (nrm) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 tPos,objectNormal;tf(position,normal,tPos,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=tPos;'); else s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 tPos,tNor;tf(position,vec3(0.,1.,0.),tPos,tNor);vec3 transformed=tPos;'); }; m.customProgramCacheKey = () => 'tent' + (nrm ? 1 : 0); m.own = true; return m; };
  const m = inj(new THREE.MeshStandardMaterial(el === 'void' ? { color: '#160609', roughness: .22, emissive: '#5a0410', emissiveIntensity: .5, vertexColors: true, side: THREE.DoubleSide } : { color: '#124a54', roughness: .16, emissive: '#04262c', emissiveIntensity: .6, vertexColors: true, side: THREE.DoubleSide }), true), o = new THREE.Mesh(makeTentacle.g || (makeTentacle.g = tentGeo()), m); o.customDepthMaterial = inj(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), false); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.position.copy(p);
  let k = 0; addLive(o, dur, (q, dt) => { const s = q * dur; U.tG.value = (1 - Math.pow(1 - clamp(s * 2.200, 0, 1), 3)) * clamp((dur - s) * 2.500, 0, 1); k = Math.max(0, k - dt * 2.300); U.tK.value = Math.sin(Math.min(1, (1 - k) * 3.200) * Math.PI / 2) * Math.min(1, k * 2.200); });
  return { p, strike(to) { const x = to.x - p.x, z = to.z - p.z, l = Math.hypot(x, z) || 1; U.tD.value.set(x / l, z / l); k = 1; }, get busy() { return k > .25; } };
}
KIND.tentacles = (c, o, dir, t) => {
  const { sp, e } = c, p = t.clone(), D = sp.dur * (1 + .15 * (c.rk - 1)), A = []; waterDisc(p, 3.400, D); groundZone(p, sp.r, 'water', D); sfx('water_i', p, 1.5); sfx('wall', p, .8); decal(p, 3.600, 'water', D + 4);
  for (let i = 0; i < sp.n; i++) { const a = i / sp.n * 6.283 + .3, q = v3(p.x + Math.cos(a) * 2.300, p.y, p.z + Math.sin(a) * 2.300), g = groundAt(q.x, q.z, p.y + 1); if (g > p.y - 2) q.y = g; A.push(makeTentacle('water', q, 4.300, D, i * 1.900)); fxImpact('water', q, 1.2); }
  const near = q => A.slice().sort((a, b) => (a.busy - b.busy) * 50 + Math.hypot(a.p.x - q.x, a.p.z - q.z) - Math.hypot(b.p.x - q.x, b.p.z - q.z))[0];
  guards.push({ team: e.team, p: v3(p.x, p.y + 1.2, p.z), u: T + D, block: 0, swat(q) { near(q).strike(q); } });
  zones.push({ c, custom: true, u: T + D - .3, next: T + .6, q: [], step() {
    if (T > this.next) { let b = null, bd = sp.r; for (const u of foes(e.team)) { const d = Math.hypot(u.pos.x - p.x, u.pos.z - p.z); if (d < bd && Math.abs(u.pos.y - p.y) < 4) { bd = d; b = u; } } if (b) { this.next = T + .8; near(b.pos).strike(b.pos); this.q.push([T + .2, b]); sfx('water_c', p, .9); } }
    while (this.q.length && this.q[0][0] < T) { const u = this.q.shift()[1]; if (alive(u) && Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < sp.r + 1.500) { const v = v3(u.pos.x, u.pos.y + .9, u.pos.z); fxImpact('water', v, 1.300); shakeAt(v, .25); ctxHurt(c, u, sp.dmg, { kb: away(u, p, sp.kb, 4) }); } } return T < this.u;
  } });
};

// ---- the Watcher Below: corrupted stone, spires and pits
const clearSpot = (x, z, r) => { for (const c of W.cols) if (!c.floor && c.y1 > .05 && c.y0 < 5 && inside(c, x, z, r)) return false; return Math.abs(groundAt(x, z, .4, 0)) < .05; };
const voidRock = () => pillar.m || (pillar.m = weathered(pbr('rock', '#4a3338'), .3)), pitRock = () => pit.m || (pit.m = Object.assign(weathered(pbr('rock', '#5a3a40'), .2), { side: THREE.BackSide }));
function pillar(x, z, y, h, r, t0, until, el = 'void') {
  zones.push({ custom: true, step() {
    if (T < t0) return true; const g = new THREE.CylinderGeometry(r * .88, r * 1.080, h + 1, 7, 4), p = g.attributes.position, R = seeded(Math.round(x * 91 + z * 37)); const ph = R() * 9; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = p.getY(i) < h / 2 ? 1 + .13 * Math.sin(a * 3 + p.getY(i) * 1.7 + ph) : 1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * h * .35); g.own = true;
    const o = new THREE.Mesh(g, el === 'ice' ? (KIND.iceM || (KIND.iceM = new THREE.MeshPhysicalMaterial({ color: '#5cb4e4', roughness: .07, transparent: true, opacity: .84, clearcoat: 1, flatShading: true, emissive: '#1877b8', emissiveIntensity: .6 }))) : el === 'earth' ? (pillar.e || (pillar.e = weathered(pbr('rock', '#c0a27e'), .6))) : voidRock()); o.castShadow = o.receiveShadow = true; o.rotation.y = ph; const c = Object.assign(cylCol(x, y - 1, z, r, h + 1), { u: until }); W.temp.push(c); const D = until - T; addLive(o, D, k => { const s = k * D; o.position.set(x, y + (h - 1) / 2 - (1 - (1 - Math.pow(1 - clamp(s * 3.300, 0, 1), 3))) * (h + 1) - clamp((s - D + .5) * 2, 0, 1) * (h + 1), z); });
    for (const e of [...ents.values()]) if (e.local && !e.dead && inside(c, e.pos.x, e.pos.z, .2) && e.pos.y < c.y1 && e.pos.y > y - 1) { e.pos.y = c.y1 + .05; e.vel.y = Math.max(e.vel.y, 3); }
    const q = v3(x, y + .3, z); fxImpact(el, q, 1.500); debris(q, 8, 6, .2, el === 'void' ? '#3a2a2e' : el === 'ice' ? '#a8dcf4' : '#9a8064'); shakeAt(q, .35); sfx('wall', q, .8, .7); return false;
  } });
}
KIND.warp = (c, o, dir, t) => {
  const { sp } = c, D = sp.dur * (1 + .15 * (c.rk - 1)), f = flatDir(dir), sx = f.z, sz = -f.x; W.cor.push({ x: t.x, z: t.z, r: sp.r + 1.500, t0: T, in: .9, u: T + D + 1 }); groundZone(t, sp.r, 'void', 1.2); sfx('void_i', t, 1.5); runeCircle(t, EL.void.c, sp.r, 2);
  [-3.700, -1.900, 0, 1.900, 3.700].forEach((b, i) => { const h = [1.400, 2.600, 3.900, 2.600, 1.400][i], x = t.x + sx * b - f.x * Math.abs(b) * .28, z = t.z + sz * b - f.z * Math.abs(b) * .28, g = groundAt(x, z, t.y + 1.2, .1); if (g > t.y - 1.500) pillar(x, z, g, h, 1.080, T + .12 + Math.abs(i - 2) * .09, T + D); });
  zones.push({ c, p: t, r: sp.r, u: T + D, on: T + .8, tick: T + .8, fx: 0 });
};
KIND.unmake = (c, o, dir, t, R) => {
  const { sp } = c, D = sp.dur * (1 + .1 * (c.rk - 1)), end = T + D, S = [...W.spawns[0], ...W.spawns[1]], used = []; FX.darkU = end - .5; W.cor.push({ x: t.x, z: t.z, r: sp.r + 2.500, t0: T, in: 2.600, u: end + 2 }); sfx('wake', null, 1.4); shakeAt(t, 1, 90); watcherEye(v3(t.x * .4, 25, t.z * .4), D, 11); if (!DRY.on) EYES.push({ p: v3(t.x * .4, 25, t.z * .4), u: end }); wave(v3(t.x, t.y + 1, t.z), 2, .9);
  const spot = (r, gap) => { for (let i = 0; i < 40; i++) { const a = R() * 6.283, d = 2.500 + Math.sqrt(R()) * (sp.r - 3), x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, l = Math.hypot(x, z); if (l > W.fallR - r - 2.500 || (W.kind === 'spire' && l < 10.500 + r)) continue; if (S.some(s => Math.hypot(s.x - x, s.z - z) < 8.500) || used.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + gap) || W.packs.some(q => Math.hypot(q.p.x - x, q.p.z - z) < r + 1) || !clearSpot(x, z, r + .3)) continue; used.push([x, z, r]); return [x, z]; } return null; };
  for (let i = 0; i < 4 && W.holes.length < 10; i++) { const r = 2.200 + R() * .9, s = spot(r, 1.600); if (s) pit(s[0], s[1], r, T + 1.500 + i * .3, end); }
  for (let i = 0; i < 8; i++) { const flat = i < 2, r = flat ? 1.900 : .9 + R() * .4, h = flat ? 1.650 : 2.400 + R() * 3.300, s = spot(r, .9); if (s) pillar(s[0], s[1], 0, h, r, T + .9 + i * .16, end - R() * .6); }
  zones.push({ c, p: v3(t.x, Math.min(t.y, 1), t.z), r: sp.r, u: end, on: T + 1.2, tick: T + 1.2, fx: 0 });
};
function pit(x, z, r, t0, end) {
  const p = v3(x, 0, z); W.holes.push({ x, z, r, t0, in: .55, u: end }); const h = W.holes[W.holes.length - 1]; groundZone(p, r, 'void', t0 - T + .2); runeCircle(p, EL.void.c, r, t0 - T + .2);
  zones.push({ custom: true, step() {
    if (T < t0) { shakeAt(p, .02, 20); return true; } if (!W.holes.includes(h)) return false; const D = end - T, g = new THREE.Group(); const wall = new THREE.Mesh(pit.g || (pit.g = new THREE.CylinderGeometry(1, .93, 3.300, 40, 3, true)), pitRock()); wall.position.y = -1.660; const dark = voidPit(.93, true); g.add(wall, dark); g.position.copy(p); const fang = []; for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, q = new THREE.Group(), s = new THREE.Mesh(G.shard, voidRock()); s.scale.set(.5, .9 + (i % 4) * .28, .5); s.rotation.z = .55; s.position.y = -.25; q.position.set(Math.cos(a) * 1.040, 0, Math.sin(a) * 1.040); q.rotation.y = -a; s.castShadow = true; q.add(s); g.add(q); fang.push(q); }
    addLive(g, D, () => { const k = Math.max(.001, openK(h)); wall.scale.set(r * k, 1, r * k); dark.scale.set(r * k, 3.3, r * k); fang.forEach((q, i) => { const a = i / 15 * 6.283; q.position.set(Math.cos(a) * r * k * 1.060, 0, Math.sin(a) * r * k * 1.060); q.scale.setScalar(Math.max(.001, Math.min(1, k * 1.200))); }); });
    for (let i = 0; i < 2; i++) { const a = x + i * 3.300; makeTentacle('void', v3(x + Math.cos(a) * r * .8, -2.200, z + Math.sin(a) * r * .8), 6, D, a * 3); } fxImpact('void', v3(x, .4, z), 2.200, true); debris(p, 16, 7, .28, '#4a3438'); shakeAt(p, .6); sfx('boom', p, .8, .8); return false;
  } });
}
// the eye that opens in the sky
function watcherEye(p, dur, s) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { nz: NZ, t: { value: 0 }, k: { value: 0 }, a: { value: 0 }, l: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,k,a;uniform vec2 l;${RNOISE}void main(){vec2 p=u*vec2(1.35,1.35);float d=length(p),an=atan(p.y,p.x);float n=fbm(vec2(an*2.2+t*.12,d*2.4-t*.35),999.),n2=fbm(p*3.+t*.1,999.);
     float cloud=smoothstep(1.3,.35,d+.5*(n-.5)*1.3);vec3 c=vec3(.012,.002,.006)+vec3(.35,.01,.03)*pow(n,3.)*smoothstep(1.25,.5,d);float al=cloud;
     float ray=pow(abs(sin(an*7.+n*5.+t*.2)),14.)*smoothstep(1.2,.6,d)*smoothstep(.35,.7,d);c+=vec3(1.4,.06,.1)*ray*.9*k;
     float lid=.46*k*(1.-pow(abs(p.x)/.95,2.));float in_=smoothstep(.0,.025,lid-abs(p.y));if(abs(p.x)<.95&&k>.01){vec2 q=p-l*.16;float r=length(q);vec3 e=vec3(.32,.1,.08)*(.5+n2)+vec3(.9,.05,.05)*pow(max(0.,1.-abs(2.*fbm(p*4.,999.)-1.)),9.);float ir=smoothstep(.33,.31,r);float st=.5+.5*fbm(vec2(atan(q.y,q.x)*6.,r*3.),999.);vec3 ic=mix(vec3(3.2,.5,.1),vec3(1.4,.02,.06),smoothstep(.08,.32,r))*st*1.6;e=mix(e,ic,ir);float pu=smoothstep(.012,-.012,abs(q.x)-.055*(1.-pow(min(1.,abs(q.y)/.3),2.)));e=mix(e,vec3(0.),pu*ir);e*=smoothstep(.0,.16,lid-abs(p.y))*.8+.2;c=mix(c,e,in_);al=max(al,in_);}
     float rim=smoothstep(.05,.0,abs(lid-abs(p.y)))*step(abs(p.x),.95)*k;c+=vec3(2.2,.12,.14)*rim*.6;gl_FragColor=vec4(c,al*a);}` }); m.own = true;
  const g = watcherEye.g || (watcherEye.g = new THREE.PlaneGeometry(2, 2)), o = new THREE.Mesh(g, m); o.position.copy(p); o.scale.set(s * 1.500, s * 1.500, s); o.renderOrder = 4; addLive(o, dur, k => { const q = k * dur, U = m.uniforms; U.t.value = T; U.a.value = Math.min(1, q * 1.2) * Math.min(1, (dur - q) * 1.300); const bl = Math.abs((q % 4.300) - 4.100) < .13 ? .15 : 1; U.k.value = damp(U.k.value, clamp((q - .8) * 1.100, 0, 1) * clamp((dur - q - .6) * 1.500, 0, 1) * bl, 14, .016); U.l.value.set(Math.sin(T * .7) * .7 + Math.sin(T * 2.900) * .15, -.35 + .25 * Math.sin(T * 1.100)); o.lookAt(camera.position); });
}

// ============================================================ HOLY MAGIC
const after = (sec, f) => zones.push({ custom: true, at: T + sec, step() { if (T < this.at) return true; f(); return false; } });
function lightPillar(p, r, dur) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { nz: NZ, t: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec4 m=modelMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelMatrix)*normal);f=abs(dot(n,normalize(cameraPosition-m.xyz)));gl_Position=projectionMatrix*viewMatrix*m;}', fragmentShader: `varying vec2 u;varying float f;uniform float t,a;${RNOISE}void main(){float n=fbm(vec2(u.x*12.,u.y*2.5+t*2.2),999.);float k=f*f*(.35+1.3*smoothstep(.35,.7,n))*pow(max(0.,1.-u.y),.7);gl_FragColor=vec4(mix(vec3(1.,.72,.3),vec3(1.,.97,.86),f)*k*a*1.05,1.);}` }); m.own = true;
  const g = lightPillar.g || (lightPillar.g = new THREE.CylinderGeometry(1, 1, 1, 36, 1, true).translate(0, .5, 0)), o = new THREE.Group(), a = new THREE.Mesh(g, m), b = new THREE.Mesh(g, m); b.scale.set(.5, 1, .5); o.add(a, b); o.position.copy(p); o.renderOrder = 14; flash(v3(p.x, p.y + 2, p.z), EL.holy.c, 60, dur, 14);
  for (let i = 0; i < 26; i++) { const q = rnd(6.28), d = rnd(r); P(p.x + Math.cos(q) * d, p.y + .2, p.z + Math.sin(q) * d, 0, rnd(3, 9), 0, rnd(.6, 1.300), .1, .02, i % 3 ? 14 : 9, i % 2 ? EL.holy.l : EL.holy.l2, 1, { hdr: 3, drag: 1.500 }); }
  return addLive(o, dur, k => { m.uniforms.t.value = T; m.uniforms.a.value = Math.min(1, k * 12) * (1 - k) * (1 - k) * 1.400; const w = r * (k < .12 ? k / .12 : 1 - (k - .12) * .55); o.scale.set(w, 26, w); });
}
// the ring a guardian defends
function guardRing(p, r, col, dur) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0 }, c: { value: new THREE.Color(col) } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t,a;uniform vec3 c;void main(){float d=length(u);if(d>1.)discard;float an=atan(u.y,u.x);float k=smoothstep(.965,.978,d)*(1.-smoothstep(.985,1.,d))+.45*smoothstep(.925,.93,d)*(1.-smoothstep(.935,.94,d));float s=abs(fract(an/6.28318*24.+t*.06)-.5);k+=.7*smoothstep(.93,.935,d)*(1.-smoothstep(.965,.97,d))*smoothstep(.12,.07,s);k+=.10*smoothstep(.4,1.,d)*(.6+.4*sin(d*26.-t*2.5));gl_FragColor=vec4(mix(c,vec3(1.,.9,.6),.4)*k*a*1.7,1.);}` }); m.own = true;
  const o = new THREE.Mesh(G.plane, m); o.position.set(p.x, p.y + .1, p.z); o.scale.setScalar(r); o.renderOrder = 10; return addLive(o, dur, k => { m.uniforms.t.value = T; m.uniforms.a.value = Math.min(1, k * dur) * Math.min(1, (1 - k) * dur); });
}
// ---- the Tower of Dawn: white stone, gold ribs and a burning crystal that watches everyone in its ring at once
const sunBanner = col => lkMat('snB' + col, () => cvTex(128, 448, g => {
  g.fillStyle = col; g.fillRect(0, 0, 128, 448); g.globalAlpha = .45; g.fillStyle = '#1a1208'; g.fillRect(0, 0, 128, 448); g.globalAlpha = 1;
  g.strokeStyle = g.fillStyle = '#f2c35a'; g.lineWidth = 7; g.strokeRect(9, 9, 110, 430);
  for (const y of [120, 330]) { g.beginPath(); g.arc(64, y, 19, 0, 7); g.fill(); g.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i * .5236, L = i % 2 ? 36 : 45; g.beginPath(); g.moveTo(64 + Math.cos(a) * 25, y + Math.sin(a) * 25); g.lineTo(64 + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } }
}));
function makeTower(col) {
  const U = { uSw: { value: v3() }, wt: WIND, uRim: { value: new THREE.Color(col).lerp(new THREE.Color('#ffd98a'), .5).multiplyScalar(.35) }, uHit: { value: 0 }, uTint: { value: new THREE.Color() }, uTA: { value: 0 } };
  const stone = charMat(pbr('rock', '#efe6d2', { emissive: '#6b5a30', emissiveIntensity: .25 }), U), trim = charMat(pbr('metal', '#e2a93f', { envMapIntensity: 1.700, emissive: '#7a4a08', emissiveIntensity: .5 }), U), cloth = charMat(new THREE.MeshStandardMaterial({ map: sunBanner(col), roughness: .8, side: THREE.DoubleSide, emissive: col, emissiveIntensity: .1 }), U), lit = new THREE.MeshStandardMaterial({ color: '#221400', emissive: '#ffd873', emissiveIntensity: 4.500 });
  const root = new THREE.Group(), me = (g, m, p, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o; }, oct = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 8).rotateY(Math.PI / 8);
  me(oct(1.150, 1.3, .3), stone, root, 0, .15, 0); me(oct(.95, 1.050, .3), stone, root, 0, .45, 0); me(oct(.98, .98, .07), trim, root, 0, .62, 0); me(oct(.46, .8, 3.1), stone, root, 0, 2.150, 0); me(oct(.66, .66, .09), trim, root, 0, 1.900, 0); me(oct(.8, .48, .42), stone, root, 0, 3.850, 0); me(oct(.86, .86, .1), trim, root, 0, 4.080, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, x = Math.sin(a), z = Math.cos(a); if (i % 2 === 0) { me(new RoundedBoxGeometry(.13, 3, .16, 2, .03), trim, root, x * .62, 2.050, z * .62, -.112 * z, 0, .112 * x); me(new RoundedBoxGeometry(.07, 1.050, .05, 2, .02), lit, root, x * .59, 3.050, z * .59, -.112 * z, a, .112 * x); const h = me(new THREE.ConeGeometry(.1, .95, 5).scale(1, 1, .5), trim, root, x * .76, 4.500, z * .76); h.rotation.set(z * .28, a, 0); h.rotation.order = 'YXZ'; h.rotation.set(-.3, a, 0); } else { const b = me(new THREE.PlaneGeometry(.42, 1.500, 1, 4), cloth, root, x * .76, 2.950, z * .76); b.rotation.order = 'YXZ'; b.rotation.set(-.05, a, 0); me(new RoundedBoxGeometry(.5, .05, .05, 1, .015), trim, root, x * .76, 3.700, z * .76, 0, a, 0); } }
  const eye = new THREE.Group(); eye.position.y = 5.050; root.add(eye); const cr = me(new THREE.OctahedronGeometry(.36).scale(.8, 1.5, .8), lit, eye); cr.castShadow = false; const rings = [0, 1].map(i => { const g = new THREE.Group(); eye.add(g); const o = me(new THREE.TorusGeometry(.72 + i * .2, .03, 8, 48), trim, g); o.castShadow = false; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; me(new THREE.OctahedronGeometry(.055), lit, g, Math.cos(a) * (.72 + i * .2), Math.sin(a) * (.72 + i * .2), 0).castShadow = false; } g.userData.keep = true; o.userData.keep = true; return g; });
  // a stepped base with a buttress at each corner, wings of gold behind the crystal, and shards of light that circle it
  me(oct(1.5, 1.62, .16), stone, root, 0, .06, 0); me(oct(1.34, 1.34, .05), trim, root, 0, .31, 0); me(new THREE.TorusGeometry(1.42, .025, 6, 8).rotateX(Math.PI / 2).rotateY(Math.PI / 8), lit, root, 0, .16, 0);
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785, x = Math.sin(a), z = Math.cos(a); me(curveTube([[x * 1.22, .2, z * 1.22], [x * 1.12, 1, z * 1.12], [x * .82, 1.7, z * .82], [x * .56, 2.1, z * .56]], .13, .06, 16, 6), stone, root); me(new THREE.ConeGeometry(.09, .5, 6), trim, root, x * 1.18, 1.25, z * 1.18); me(new THREE.OctahedronGeometry(.07).scale(1, 1.6, 1), lit, root, x * 1.18, 1.6, z * 1.18); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const L = 1.75 - i * .17, f = me(new THREE.ConeGeometry(.13, L, 5).scale(1, 1, .22).translate(0, L / 2, 0), i % 2 ? stone : trim, root, s * (.5 + i * .03), 4.15 + i * .02, -.42 - i * .015); f.rotation.set(-.12, s * .3, -s * (.42 + i * .2)); }
  const shards = new THREE.Group(); shards.position.y = 5.05; root.add(shards); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, o = me(new THREE.OctahedronGeometry(.1).scale(.6, 2, .6), lit, shards, Math.cos(a) * 1.5, Math.sin(a * 2) * .18, Math.sin(a) * 1.5); o.castShadow = false; }
  bake(root); const core = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2c4').multiplyScalar(3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), haze = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb840').multiplyScalar(.7), transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false }), bg = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true).translate(0, .5, 0), beams = []; let hit = 0, heat = 0;
  const M = {
    root, h: 4.900, r: .95, eye: 5.050, attack() { }, hit() { hit = 1; },
    // one beam from the crystal to every target
    aim(list) { while (beams.length < list.length) { const g = new THREE.Group(); g.add(new THREE.Mesh(bg, core), new THREE.Mesh(bg, haze)); g.renderOrder = 14; g.traverse(o => { o.frustumCulled = false; }); scene.add(g); beams.push(g); } heat = list.length; beams.forEach((g, i) => { g.visible = i < list.length; if (!g.visible) return; const a = _a.set(root.position.x, root.position.y + 5.050, root.position.z), d = v3().subVectors(list[i], a), L = d.length(), w = .8 + .2 * Math.sin(T * 40 + i * 2); g.position.copy(a); g.quaternion.setFromUnitVectors(UPV, d.multiplyScalar(1 / (L || 1))); g.children[0].scale.set(.045 * w, L, .045 * w); g.children[1].scale.set(.17 * w, L, .17 * w); }); },
    update(dt) { hit = Math.max(0, hit - dt * 6); U.uHit.value = hit * .5; const s = heat ? 5 : 1.1; rings[0].rotation.y += dt * s; rings[0].rotation.x = 1.2 + Math.sin(T) * .25; rings[1].rotation.y -= dt * s * .7; rings[1].rotation.x = .5; cr.rotation.y += dt * 2; shards.rotation.y += dt * (heat ? 3.2 : .7); shards.position.y = eye.position.y - .1; eye.position.y = 5.050 + Math.sin(T * 1.700) * .07; lit.emissiveIntensity = damp(lit.emissiveIntensity, heat ? 9 : 4 + Math.sin(T * 2.6), 8, dt); if (Math.random() < dt * 16) P(root.position.x + rnd(-1, 1), root.position.y + rnd(.2, 5), root.position.z + rnd(-1, 1), 0, rnd(.4, 1.400), 0, 1.200, .07, .02, 14, EL.holy.l, 1, { hdr: 3, fin: .2 }); },
    dispose() { root.parent && root.parent.remove(root); for (const g of beams) scene.remove(g); beams.length = 0; bg.dispose(); core.dispose(); haze.dispose(); }
  };
  return M;
}
// who the tower can see right now. Every machine works this out for its own drawing; only the host deals the damage
function towerSees(m) { const o = v3(m.pos.x, m.pos.y + m.model.eye, m.pos.z), R = []; if (['freeze', 'stun', 'blind'].some(n => has(m, n))) return R; for (const u of foes(m.team)) if (alive(u) && Math.hypot(u.pos.x - m.pos.x, u.pos.z - m.pos.z) < UNIT.tower.area && Math.abs(u.pos.y - m.pos.y) < 9 && los(o, v3(u.pos.x, u.pos.y + chestY(u), u.pos.z))) R.push(u); return R; }
function towerAI(m) { if (T < m.at) return; m.at = T + UNIT.tower.cd; for (const u of towerSees(m)) minionHit([m.id, u.id, m.sp.i, m.dmg, 0, 0, 0, 0, 0, 0, 0]); }
function towerBeams(m) {
  if (T - m.born < .9 || MS.ph !== 'fight') { m.model.aim([]); return; } if (T > (m.lookT || 0)) { m.lookT = T + .1; const was = m.on || []; m.on = towerSees(m); for (const u of m.on) if (!was.includes(u)) sfx('holy_c', u.pos, .9, 1.5); }
  const L = m.on.filter(alive); m.model.aim(L.map(u => v3(u.pos.x, u.pos.y + chestY(u), u.pos.z))); if (!L.length) return; holdLight(m, v3(m.pos.x, m.pos.y + 5, m.pos.z), EL.holy.c, 90, 16); if (T > (m.fxT || 0)) { m.fxT = T + .2; for (const u of L) { const q = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z); burst(q, 5, { spd: [1, 4], life: [.2, .5], s0: .07, s1: .01, tile: 14, c: EL.holy.l2, c2: EL.holy.l, hdr: 4, up: 2 }); } }
}
const UNIT = {
  skel: { make: makeSkeleton, el: 'necro', hp: 105, spd: 6.300, reach: 1.600, cd: 1.250, wind: .42, kb: 2.500, up: 1, ahead: 2.600, shoot: 24 },
  treant: { make: makeTreant, el: 'nature', hp: 460, cd: 1.9, wind: .46, ahead: 4, aim: 15, range: 27, fixed: 1, solid: 1.35 },
  tower: { make: makeTower, el: 'holy', hp: 420, cd: .4, ahead: 4, area: 12, fixed: 1, solid: 1.25 },
  turret: { make: c => makeTurret('turret', c), el: 'craft', hp: 105, cd: .5, area: 12, fixed: 1, solid: .85, turn: 4.5 },
  burner: { make: c => makeTurret('burner', c), el: 'craft', hp: 130, cd: .28, area: 6.5, fixed: 1, solid: .85, turn: 5 },
  bastion: { make: c => makeTurret('bastion', c), el: 'craft', hp: 340, cd: .85, area: 16, fixed: 1, solid: 1.2, turn: 2.2 },
  echo: { make: (col, by) => makeEcho(col, by), el: 'time', hp: 130 }
};
const UNIT_IDS = Object.keys(UNIT);

// ============================================================ HOW EACH ELEMENT OPENS AND FINISHES A DELAYED BURST
const BURST_IN = {
  ice: (c, t, r, D, mid) => { zones.push({ custom: true, u: T + D, step() { for (let i = 0; i < (c.sp.self ? 9 : 4); i++) { const a = rnd(6.28), q = r * rnd(.7, 1.100), y = rnd(0, 3), l = rnd(.25, .5); P(t.x + Math.cos(a) * q, t.y + y, t.z + Math.sin(a) * q, -Math.cos(a) * q / l * .85, -(y - 1) / l * .8, -Math.sin(a) * q / l * .85, l, .16, .06, i % 2 ? 4 : 5, EL.ice.l2, .95, { hdr: 1.800, spin: 8 }); } return T < this.u; } }); if (c.sp.self) runeCircle(t, EL.ice.c, r, D); },
  necro: (c, t, r, D) => { const g = new THREE.Mesh(G.rock[2], lkMat('cbM', () => new THREE.MeshStandardMaterial({ color: '#4a6a3a', roughness: .35, emissive: '#1f7a30', emissiveIntensity: .7 }))); g.position.copy(t); g.castShadow = true; addLive(g, D, k => { const s = r * .42 * (.3 + .7 * k) * (1 + .09 * Math.sin(k * k * 60)); g.scale.set(s, s * .8, s); }); },
  earth: (c, t, r, D) => { const g = new THREE.Group(), m = pillar.e || (pillar.e = weathered(pbr('rock', '#c0a27e'), .6)), b = new THREE.Mesh(lkGeo('mono', () => { const q = new THREE.CylinderGeometry(.8, 1, 1, 4, 5).rotateY(.785); q.computeVertexNormals(); return q; }), m), w = new THREE.Mesh(lkGeo('monoR', () => new THREE.PlaneGeometry(.5, .8)), lkMat('monoM', () => new THREE.MeshBasicMaterial({ map: runeTex.t || null, color: new THREE.Color('#ffb04a').multiplyScalar(2.500), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))); b.scale.set(1.700, 6, 1.700); b.castShadow = true; w.scale.setScalar(2.200); w.position.z = 1.220; g.add(b, w); addLive(g, D + 1.800, k => { const s = k * (D + 1.800), f = clamp((s - D + .32) / .32, 0, 1); g.position.set(t.x, t.y + 2.400 + (1 - f * f) * 26 - clamp((s - D - 1.100) / .7, 0, 1) * 6.500, t.z); g.visible = s > D - .34; }); },
  storm: (c, t, r, D) => { runeCircle(t, EL.storm.c, r, D); runeCircle(v3(t.x, t.y + 11, t.z), EL.storm.c, r * 1.400, D + .25); zones.push({ custom: true, u: T + D, step() { if (Math.random() < .5) lightning(v3(t.x + rnd(-r, r), t.y + 11, t.z + rnd(-r, r)), v3(t.x + rnd(-.5, .5) * r, t.y + 8, t.z + rnd(-.5, .5) * r), EL.storm.c, .06, .12, .2); return T < this.u; } }); },
  water: (c, t, r, D) => { waterDisc(t, r, D + 1.200); zones.push({ custom: true, u: T + D, step() { for (let i = 0; i < 3; i++) { const a = rnd(6.28), q = rnd(r * .7); P(t.x + Math.cos(a) * q, t.y + .1, t.z + Math.sin(a) * q, 0, rnd(1, 3.500), 0, .5, rnd(.1, .35), .05, i ? 14 : 6, [.6, .92, .95], .8, { add: .3, grav: 5 }); } return T < this.u; } }); },
  moon: (c, t, r, D) => { const g = new THREE.Mesh(G.sph, lkMat('moM', () => pbr('rock', '#d8d2e6', { emissive: '#5a3a8a', emissiveIntensity: .35 }))); g.castShadow = true; runeCircle(t, EL.gravity.c, r, D); g.scale.setScalar(r * .62); const s = v3(t.x - 6, t.y + 34, t.z + 5); addLive(g, D + .5, k => { const q = Math.min(1, k * (D + .5) / D); g.position.lerpVectors(s, t, q * q); if (q >= 1) g.scale.setScalar(r * .62 * Math.max(.01, 1 - (k * (D + .5) - D) * 2)); else fxTrail('gravity', g.position, _n.set(0, -9, 0), 5); g.rotation.y += .02; }); }
};
const BURST_OUT = {
  ice: (c, t, r) => { const n = c.sp.self ? 34 : 13; for (let i = 0; i < n; i++) { const a = rnd(6.28), q = Math.sqrt(Math.random()) * r; spike(v3(t.x + Math.cos(a) * q, t.y, t.z + Math.sin(a) * q), rnd(.7, 2.100), 'ice', q / r * .14, 1.600, a); } decal(t, r, 'ice', 11); shock(t, r * 1.050, EL.ice.c, .6); if (c.sp.self) { bubble(v3(t.x, t.y + 1, t.z), r, EL.ice.c, .6); shakeAt(t, 1, 60); sfx('boom', t, 1); FX.flashA = .05; FX.flashC.set('#dff6ff'); } },
  necro: (c, t, r, m) => { burst(m, 30, { spd: [3, 10], up: 4, life: [.6, 1.300], s0: .16, s1: .1, tile: 12, c: [.75, .7, .55], add: 0, grav: 14, spin: 9 }); burst(m, 16, { spd: [1, 4], life: [1, 2.200], s0: .8, s1: 2.400, tile: 2, c: [.18, .4, .08], a: .45, add: .15, drag: 2 }); decal(t, r, 'necro', 11); },
  earth: (c, t, r) => { decal(t, r, 'earth', 13); debris(t, 18, 8, .24, '#9a8064'); shakeAt(t, .9, 40); sfx('boom', t, 1.100); shock(t, r * 1.300, EL.earth.c, .5); },
  storm: (c, t, r, m) => { for (let i = 0; i < 4; i++) lightning(v3(t.x + rnd(-1, 1), t.y + 24, t.z + rnd(-1, 1)), v3(t.x + rnd(-.3, .3), t.y, t.z + rnd(-.3, .3)), EL.storm.c, i ? .22 : .7, .4, .045); for (let i = 0; i < 6; i++) { const a = i * 1.047; lightning(v3(t.x, t.y + .2, t.z), v3(t.x + Math.cos(a) * r, t.y + .1, t.z + Math.sin(a) * r), EL.storm.c2, .1, .35, .16); } flash(v3(t.x, t.y + 4, t.z), EL.storm.c, 320, .4, 34); decal(t, r, 'storm', 10); shakeAt(t, .6); sfx('boom', t, .8, 1.400); },
  water: (c, t, r) => { const p = v3(t.x, t.y + .3, t.z); for (let i = 0; i < (Q ? 110 : 45); i++) { const a = rnd(6.28), q = rnd(r * .4); P(p.x + Math.cos(a) * q, p.y, p.z + Math.sin(a) * q, Math.cos(a) * rnd(.3, 2.500), rnd(9, 20), Math.sin(a) * rnd(.3, 2.500), rnd(.8, 1.500), rnd(.15, .5), .1, i % 3 ? 14 : 2, i % 3 ? [.16, .64, .7] : [.7, .92, .95], i % 3 ? .8 : .35, { add: .2, grav: 19 }); } decal(t, r, 'water', 9); shakeAt(t, .5); }
};
// scenery conjured by a few of the larger spells
function growTrees(t, r, dur) { const m = lkMat('trB', () => pbr('wood', '#a98a68')), lf = lkMat('trL', () => new THREE.MeshStandardMaterial({ color: '#6fae34', roughness: .8, side: THREE.DoubleSide, emissive: '#2c5a10', emissiveIntensity: .35 })); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .4, q = r * (i % 2 ? .86 : .5), x = t.x + Math.cos(a) * q, z = t.z + Math.sin(a) * q, g = groundAt(x, z, t.y + 2, .1); if (g < t.y - 3) continue; const G2 = new THREE.Group(), tr = new THREE.Mesh(lkGeo('trG' + i % 3, () => mergeGeometries([curveTube([[0, -.3, 0], [.15, 1, .1], [-.1, 2.200, 0], [.2, 3.400, .1]], .26, .1, 20, 8), curveTube([[-.05, 1.800, 0], [.6, 2.600, .2], [1, 3.300, .1]], .11, .03, 12, 6), curveTube([[0, 2.300, 0], [-.6, 3, -.3], [-.8, 3.700, -.2]], .1, .03, 12, 6)])), m), L = new THREE.InstancedMesh(lkGeo('trLf', () => new THREE.CircleGeometry(.24, 5).scale(.62, 1.1, 1)), lf, 260), R = seeded(i + 2), e = new THREE.Euler(); for (let k = 0; k < 260; k++) { const c = [[.2, 3.700, .1], [1, 3.500, .1], [-.8, 3.900, -.2]][k % 3]; e.set(R() * 6, R() * 6, R() * 6); L.setMatrixAt(k, _m.compose(_a.set(c[0] + (R() - .5) * 1.500, c[1] + (R() - .5) * 1.100, c[2] + (R() - .5) * 1.500), _q.setFromEuler(e), _s.setScalar(.8 + R() * .6))); } tr.castShadow = L.castShadow = true; G2.add(tr, L); G2.position.set(x, g, z); G2.rotation.y = i * 2; const dl = i * .07; addLive(G2, dur, k => { const s = k * dur - dl; G2.scale.setScalar(Math.max(.01, (1 - Math.pow(1 - clamp(s * 1.500, 0, 1), 3)) * clamp((dur - k * dur) * 2, 0, 1) * (.9 + (i % 3) * .12))); }, () => L.dispose()); } }
function sandDisc(p, r, dur) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { nz: NZ, t: { value: 0 }, a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t,a;${RNOISE}void main(){float d=length(u);if(d>1.)discard;float an=atan(u.y,u.x)+t*.7-2.2*d;vec2 q=vec2(cos(an),sin(an))*d;float n=fbm(q*5.,999.),rp=.5+.5*sin(d*34.+t*3.+n*7.);vec3 c=mix(vec3(.2,.12,.05),vec3(.55,.38,.18),n*.7+rp*.3)*(.55+.5*d);gl_FragColor=vec4(c,a*.95*smoothstep(1.,.82,d+.14*(n-.5)));}` }); m.own = true; const o = new THREE.Mesh(G.plane, m); o.position.copy(p); o.position.y += .075; o.scale.setScalar(r * 1.080); o.renderOrder = 9; addLive(o, dur, k => { m.uniforms.t.value = T; m.uniforms.a.value = Math.min(1, k * dur * 2) * Math.min(1, (1 - k) * dur * 2); }); }
function planetMesh() { const g = new THREE.Group(), b = new THREE.Mesh(G.sph, lkMat('plM', () => { const t = cvTex(512, 256, q => { const R = seeded(12); for (let y = 0; y < 256; y++) { const k = .5 + .5 * Math.sin(y * .09 + Math.sin(y * .31) * 1.500); q.fillStyle = `hsl(${268 + k * 34} ${45 + k * 25}% ${22 + k * 34}%)`; q.fillRect(0, y, 512, 1); } q.globalAlpha = .25; for (let i = 0; i < 60; i++) { q.fillStyle = R() < .5 ? '#f2dcff' : '#24103f'; q.beginPath(); q.ellipse(R() * 512, R() * 256, 30 + R() * 60, 2 + R() * 4, 0, 0, 7); q.fill(); } }); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .12, roughness: .7 }); })), s = new THREE.Mesh(G.sph, lkMat('plS', () => shellMat('#b98bff', 3, { plain: 1 }))), r = new THREE.Mesh(lkGeo('plR', () => new THREE.RingGeometry(1.350, 2.100, 64).rotateX(-1.300)), lkMat('plRM', () => new THREE.MeshBasicMaterial({ color: new THREE.Color('#c9a6ff').multiplyScalar(1.300), transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }))); s.scale.setScalar(1.060); b.castShadow = true; g.add(b, s, r); return g; }
