// ============================================================ WEIGHT AND BOUNCE. All of it is only for the eye: nothing here changes where anybody is or what a hit does
// past its goal and back again, like the curve cubic-bezier(.34, 1.56, .64, 1)
const easeBack = k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);

// ---- a heavy hit stops the one who takes it, and the one who gives it, for a few frames. The match itself runs on, so nobody gets out of step
function weighty(u, by, amount) {
  u.sqV = (u.sqV || 0) + clamp(amount / 9, .8, 5.5);
  const mine = me && (u === me || by === me);
  if (amount < 25 || !mine) return;
  const hold = clamp(amount / 700, .045, .11);
  u.stopU = T + hold;
  if (by && by !== u) by.stopU = T + hold * .7;
  if (by === me && amount >= 40) FX.stopU = T + hold * .7;
}

// ---- squash and stretch: a spring that landings, jumps, hits and big casts set off. Wider when it is shorter, so nobody seems to gain or lose weight
function springy(e, dt) {
  const m = e.model, A = m.A, vy = e.vel.y;
  if (T < (e.stopU || 0)) A.hit = Math.max(0, A.hit - dt * 9);   // the white flash of a hit still fades while everything else holds
  if (e.g && !e.sqG) e.sqV = (e.sqV || 0) + clamp(-(e.sqY || 0) / 3.2, 0, 5);
  if (!e.g && e.sqG && vy > 3) e.sqV = (e.sqV || 0) - 3.2;
  if (A.cast > .95 && A.castK !== 'pri' && e.sqC !== A.castK) e.sqV = (e.sqV || 0) - 2.2;
  e.sqC = A.cast > .5 ? A.castK : null;
  e.sqG = e.g;
  e.sqY = e.g ? 0 : vy;
  if (!e.sqV && !e.sq) return;
  const d = Math.min(dt, .033);
  e.sqV += (-300 * (e.sq || 0) - 17 * e.sqV) * d;
  e.sq = clamp((e.sq || 0) + e.sqV * d, -.16, .24);
  if (Math.abs(e.sq) < .001 && Math.abs(e.sqV) < .02) { e.sq = e.sqV = 0; m.body.scale.set(1, 1, 1); return; }
  const w = 1 + e.sq * .55;
  m.body.scale.set(w, 1 - e.sq, w);   // always worked out from scratch, never from the size it already has
  if (T < (e.stopU || 0)) m.root.position.x += Math.sin(T * 190) * .035;
}

// ---- the HUD that lives in the arena: a ring around your feet. Outside, your health. Inside, how full your ultimate is; it burns when it is ready
const FEET = { o: null, hp: 1, ult: 0 };
function feetRing() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { nz: NZ, h: { value: 1 }, k: { value: 0 }, r: { value: 0 }, a: { value: 1 }, t: WIND, c: { value: new THREE.Color() } },
    vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float h,k,r,a,t;uniform vec3 c;
     float band(float d,float at,float w){return smoothstep(w,w*.35,abs(d-at));}
     void main(){float d=length(u);if(d>1.)discard;float g=fract(atan(u.x,u.y)/6.28318+.5),n=fract(g*48.);
      vec3 hc=mix(vec3(1.3,.10,.05),vec3(.18,1.1,.42),smoothstep(.2,.65,h));float low=h<.3?.6+.4*sin(t*9.):1.;
      vec3 o=hc*band(d,.93,.035)*(step(g,h)*low+.1);
      float tick=smoothstep(.0,.12,n)*smoothstep(1.,.88,n);
      o+=c*band(d,.82,.045)*tick*(step(g,k)*(1.+r*(1.4+sin(t*6.+g*25.)))+.07);
      o+=c*r*.16*smoothstep(1.,.3,d)*(.7+.3*sin(t*4.));
      gl_FragColor=vec4(o*a,1.);}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), m);
  o.renderOrder = 3;
  o.visible = false;
  scene.add(o);
  return o;
}
EACH_FRAME.push(dt => {
  const o = FEET.o || (FEET.o = feetRing()), on = me && !me.dead && screenNow === 'play' && MS && MS.ph === 'fight' && !save.fp && !has(me, 'hidden') && !REPLAY.on;
  const g = on ? groundAt(me.pos.x, me.pos.z, me.pos.y + .6) : -99;
  o.visible = on && g > me.pos.y - 3;
  if (!o.visible) return;
  const L = ultsOf(me), u = o.material.uniforms, need = L.length ? Math.min(...L.map(id => ultNeed(me, id))) : 0;
  FEET.hp = damp(FEET.hp, clamp(me.hp / me.maxHp, 0, 1), 9, dt);
  FEET.ult = damp(FEET.ult, need ? clamp((me.ult || 0) / need, 0, 1) : 0, 7, dt);
  o.position.set(me.pos.x, g + .04, me.pos.z);
  o.rotation.y = me.yaw;
  o.scale.setScalar(.95);
  u.h.value = FEET.hp;
  u.k.value = FEET.ult;
  u.r.value = damp(u.r.value, need && me.ult >= need ? 1 : 0, 6, dt);
  u.a.value = .5 * clamp(1 - (me.pos.y - g) / 3, 0, 1);
  u.c.value.set(EL[me.school].c);
});

// ---- the health bar shines when you are healed and beats when you are nearly gone
const MOOD = { k: 1, t: 0 };
function barMood(k) {
  const v = $('vit');
  if (k > MOOD.k + .004) MOOD.t = T + .45;
  MOOD.k = k;
  v.classList.toggle('healed', T < MOOD.t);
  v.classList.toggle('low', k < .3 && k > 0);
}
