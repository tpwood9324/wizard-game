// ============================================================ THE GRAND VISION: the sky as the inside of a crystal ball, with her eye looking down through it
// It is painted on the sky itself, behind everything, so whatever falls or hangs over the arena stays in front of it.
// When another ultimate already has the sky (a full moon, an eclipse, a dome of tea), that one keeps it: only the eye opens, smaller, on a free part of it. See skyShare
const VISION = { u: 0, t0: 0, k: 0, p: 0, o: null };
const VISIONS = [];                      // whose it is, for how long, and whose first death it has already undone
const VISION_IN = 1;                     // seconds until the eye is open
const visionFor = team => VISIONS.find(v => v.team === team && v.u > T && v.e.st && ents.get(v.e.id) === v.e) || null;
const visionGeo = () => lkGeo('dvDm', () => new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI * .54));
// p: how far the lids are open, look: which way the eye is turned. v.y is 0 at the rim and 1 at the top
function visionMat() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: { nz: NZ, t: { value: 0 }, a: { value: 0 }, p: { value: 0 }, look: { value: new THREE.Vector2() }, share: { value: 0 }, at: { value: new THREE.Vector4(0, 0, 1, 0) }, size: { value: 1 } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 w=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*300.,1.);gl_Position=w.xyww;}',
    fragmentShader: `varying vec3 d;uniform float t,a,p,share,size;uniform vec2 look;uniform vec4 at;${RNOISE}
    float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec3 v=normalize(d);float y=clamp(v.y,0.,1.);vec2 q=v.xz/(y+.75);
     float n=fbm(q*1.3+vec2(t*.014,-t*.01),999.),n2=fbm(q*3.1+vec2(n*1.6,t*.02),999.);
     vec3 k=mix(vec3(.012,.007,.05),vec3(.12,.06,.36),smoothstep(.35,.8,n))+vec3(.42,.2,.62)*pow(smoothstep(.45,.9,n2),2.)*.4;
     vec2 g=q*17.,i=floor(g);float r=h1(i+.5);vec2 o=vec2(h1(i),h1(i+7.3))-.5;k+=vec3(1.,.93,.78)*smoothstep(.13,0.,length(fract(g)-.5-o*.6))*step(.8,r)*(.7+.6*sin(t*2.2+r*80.));
     float R=length(q),an=atan(q.y,q.x);
     for(int j=0;j<2;j++){float rr=j==0?1.19:1.31;k+=vec3(.7,.62,1.)*smoothstep(.012,0.,abs(R-rr))*.7;}
     float ti=abs(fract((an+t*.03)/6.28318*36.)-.5);k+=vec3(.7,.62,1.)*smoothstep(.03,0.,abs(ti-.5)*(R*.17*6.28318/6.))*step(1.19,R)*step(R,1.31)*.5;
     vec2 sky=q;q-=at.xy;q=vec2(dot(q,at.zw),dot(q,vec2(-at.w,at.z)))/size;   // at: where the eye is, and which way its long side runs
     // the eye: two lids, an iris with threads of gold in it, and a pupil like a star
     float e=p*p*(3.-2.*p),lid=.56*e*(1.-q.x*q.x/1.21),in0=smoothstep(-.012,.012,lid-abs(q.y))*step(abs(q.x),1.1);
     vec2 c=q-look*.16;float cr=length(c)*1.12,ca=atan(c.y,c.x),f=fbm(vec2(ca*4.2,cr*3.-t*.08),999.),f2=fbm(vec2(ca*11.,cr*5.),999.);
     vec3 white=mix(vec3(.2,.13,.44),vec3(.46,.4,.78),smoothstep(1.1,.42,length(q)))*(.62+.5*n2);
     vec3 iris=mix(vec3(1.5,1.02,.42),vec3(.42,.26,1.35),smoothstep(.16,.42,cr))*(.35+1.1*f*f+.6*f2)+vec3(1.5,1.1,.5)*smoothstep(.05,0.,abs(cr-.2-.05*f))*.6;iris*=smoothstep(.47,.4,cr)*.85+.15;
     float st=pow(abs(cos(ca*2.)),8.)*.1+.075+.012*sin(t*1.4),pu=smoothstep(st+.02,st-.02,cr);
     vec3 eye=mix(white,iris,smoothstep(.47,.44,cr));eye=mix(eye,vec3(.006,.003,.02),pu);eye+=vec3(1.6,1.5,1.3)*smoothstep(.055,.0,length(c-vec2(-.15,.16)));eye*=.55+.45*smoothstep(0.,.22,lid-abs(q.y));
     k*=1.-.55*exp(-max(0.,abs(q.y)-lid)*6.)*e*(1.-in0)*smoothstep(1.3,.8,abs(q.x));k=mix(k,eye,in0);k+=vec3(1.3,.98,.5)*smoothstep(.02,0.,abs(abs(q.y)-lid))*step(abs(q.x),1.1)*e;k+=vec3(.9,.7,1.4)*exp(-max(0.,abs(q.y)-lid)*5.)*(1.-in0)*.22*e*smoothstep(1.4,.6,abs(q.x));
     float glow=exp(-max(0.,abs(q.y)-lid)*7.)*smoothstep(1.35,.7,abs(q.x))*e,only=max(in0*step(.004,e),glow*.75);
     // the glass itself: bright towards the rim, with light sliding along it
     float rim=pow(1.-y,3.5)*(1.-share);k+=mix(vec3(.5,.42,1.),vec3(1.,.95,.9),fbm(vec2(an*1.6+t*.05,y*3.),999.))*rim*.42;k+=vec3(1.)*pow(max(0.,1.-abs(y-.3-.12*sin(an*2.+t*.2))*16.),2.)*smoothstep(.5,.8,fbm(vec2(an*1.2-t*.04,2.),999.))*.3*(1.-share);
     gl_FragColor=vec4(k,a*smoothstep(-.06,.04,v.y)*mix(.97,only,share));}` });
}
const visionShow = () => VISION.o || (VISION.o = Object.assign(new THREE.Mesh(visionGeo(), visionMat()), { frustumCulled: false, renderOrder: -6.8 }));

KIND.grandvision = c => {
  const { sp, e } = c, D = sp.dur * (1 + .1 * (c.rk - 1));
  setAct(e, 'raise', 1.1);
  sfx('visionrise', null, 1.2); sfx('omenbell', e.pos, 1.4, .6);
  shock(e.pos, 9, EL.divine.c, .8); lightPillar(e.pos, 1.1, 1.1);
  const o = omenRing(4);
  addLive(o, 1.6, k => { o.position.set(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y) + .08, e.pos.z); o.rotation.y = k * 2; o.scale.setScalar(4 * easeOut(k * 3)); o.material.opacity = Math.min(1, (1 - k) * 2.5); });
  if (DRY.on) return;
  if (VISION.u < T) { VISION.t0 = T; VISION.p = 0; }
  VISION.u = Math.max(VISION.u, T + D);
  for (let i = VISIONS.length - 1; i >= 0; i--) if (VISIONS[i].u < T || VISIONS[i].e === e) VISIONS.splice(i, 1);
  VISIONS.push({ e, team: e.team, u: T + D, left: Math.min(.7, sp.left * (.8 + .2 * c.pw)), used: new Set() });
  if (me && me.team === e.team) ui.banner('', me === e ? 'Nobody on your team dies the first time' : e.name + ' sees everything. Your first death will not happen', 2.4);
  // threads of light come down on everybody on her side
  for (const u of [...matesOf(e), e]) { const p = midOf(u); burst(p, 20, { spd: [.4, 1.6], rad: .6, up: 3, life: [.7, 1.3], s0: .16, s1: .03, tile: 9, c: NIGHT, c2: STARGOLD, hdr: 2.6, drag: 1 }); sign(v3(p.x, u.pos.y + 2.3, p.z), 'eye', EL.divine.c2, .6, 1.4, { roll: 0, grow: .2 }); }
  zones.push({ custom: true, u: T + D, step(dt) {
    for (const u of ents.values()) if (u.team === e.team && alive(u) && !seeFp(u) && !has(u, 'hidden') && Math.random() < dt * 9) starMote(u.pos.x + rnd(-.5, .5), u.pos.y + rnd(.1, 1.9), u.pos.z + rnd(-.5, .5));
    return T < this.u;
  } });
};

// ---- the light under it
const VIS_S = new THREE.Color('#c9b8ff'), VIS_H = new THREE.Color('#7a68d8'), VIS_G = new THREE.Color('#4a3a78'), VIS_F = new THREE.Color('#1a1238');
function visionLight(k) {
  if (MOON.k === 0 && ECL.k === 0 && STORM.k === 0) { const s = skyNow(); sun.color.set(s.sun); hemi.color.set(s.top).lerp(MOON_W, .3); hemi.groundColor.set(s.fog); scene.fog.color.set(s.fog); skyMesh.material.uniforms.sunC.value.set(s.sun); if (seaMesh) seaMesh.material.uniforms.f.value.set(s.low); }
  sun.color.lerp(VIS_S, k); hemi.color.lerp(VIS_H, k); hemi.groundColor.lerp(VIS_G, k); scene.fog.color.lerp(VIS_F, k * .8);
  sun.intensity *= 1 - .5 * k;
  hemi.intensity *= 1 + .25 * k;
  scene.environmentIntensity *= 1 - .35 * k;
  skyMesh.material.uniforms.sunC.value.multiplyScalar(Math.max(0, 1 - k * 1.2));
}
// ---- sharing the sky. Fills in where the eye goes and how large it is, away from whatever else is up there, and returns how much of the sky is taken
const EYES = [];                         // other eyes over the arena: the Watcher's. { p, u }
const _sk = v3(), SKYAT = { x: 0, z: 0, size: 1, a: 0, way: null };
const onSky = v => { const L = v.length() || 1; return [v.x / L / (Math.max(0, v.y / L) + .75), v.z / L / (Math.max(0, v.y / L) + .75)]; };   // the same flat map of the sky as in the shader
function skyShare(dt) {
  let x = 0, z = 0, n = 0, room = 0;
  const from = (v, k, need) => { if (k < .02) return; const [a, b] = onSky(v); x += a * k; z += b * k; n += k; room = Math.max(room, need * k); };
  from(MOON.dir, MOON.k, .12);
  if (ECL.k > .02 && ECL.o) from(_sk.copy(ECL.o.position).sub(camera.position), ECL.k, .5);
  for (let i = EYES.length - 1; i >= 0; i--) { const q = EYES[i]; if (T > q.u) EYES.splice(i, 1); else from(_sk.copy(q.p).sub(camera.position), clamp((q.u - T) * 2, 0, 1), .75); }
  const L = Math.hypot(x, z), taken = clamp(n, 0, 1), full = Math.max(MOON.k, ECL.k, STORM.k);
  // straight away from it, and with the long side of the eye across that line. With something right overhead there is no best way, so it keeps the last one
  if (n && L > .06) SKYAT.way = [-x / L, -z / L];
  const w = SKYAT.way || [0, 1], k = 1 - Math.exp(-4 * dt), size = 1 - .36 * Math.max(taken, .6 * STORM.k);
  SKYAT.x += ((n ? w[0] * room : 0) - SKYAT.x) * k;
  SKYAT.z += ((n ? w[1] * room : 0) - SKYAT.z) * k;
  SKYAT.size += (size - SKYAT.size) * k;
  if (n) { let d = (Math.atan2(-w[0], w[1]) - SKYAT.a) % Math.PI; if (d > Math.PI / 2) d -= Math.PI; if (d < -Math.PI / 2) d += Math.PI; SKYAT.a += d * k; }   // the eye is the same either way up, so never turn it more than a quarter
  return full;
}
function stepVision(dt) {
  const on = VISION.u > T && (screenNow === 'play' || REPLAY.on), o = VISION.o;
  if (on && VISION.k === 0) { skyShare(9); }   // already in place when it opens
  VISION.k = damp(VISION.k, on ? 1 : 0, on ? 3 : 3.4, dt);
  if (VISION.k < .004) { VISION.k = 0; if (o && o.visible && o.parent === scene) { o.visible = false; visionLight(0); } return; }
  const m = visionShow(), u = m.material.uniforms, sky = skyShare(dt);
  if (m.parent !== scene) scene.add(m);
  // the lids close again just before the end
  VISION.p = clamp((T - VISION.t0) / VISION_IN, 0, 1) * clamp((VISION.u - T) * 2.2, 0, 1);
  m.visible = true;
  u.t.value = T % 600; u.p.value = VISION.p;
  u.a.value = Math.min(1, VISION.k * 1.5);
  u.share.value = smooth01(sky, 0, .85);
  u.at.value.set(SKYAT.x, SKYAT.z, Math.cos(SKYAT.a), Math.sin(SKYAT.a));
  u.size.value = SKYAT.size;
  u.look.value.set(Math.sin(T * .7) + .5 * Math.sin(T * 1.9), Math.cos(T * .53)).multiplyScalar(.55);
  visionLight(VISION.k * (1 - .85 * sky) * (1 - .6 * FX.dark));   // whoever has the sky also has the light, and night never gets darker than night
}
ON_CLEAR.push(() => { VISION.u = 0; VISIONS.length = 0; EYES.length = 0; });
