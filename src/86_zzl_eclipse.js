// ============================================================ THE ECLIPSE: the sky behind the giant while the Marrowmender is Looming
// The sun hangs behind his head. A black disc slides over it as he climbs, the sky goes dark and only the ring of light around the edge is left
const ECL = { u: 0, t0: 0, k: 0, p: 0, o: null, at: v3(), head: v3(), R: 40 };
const ECL_SIZE = .3;                                     // how large the black disc is, beside how far away it hangs
// side: which way he stands from the middle of the arena. R: the size of the arena. D: seconds
function eclipse(side, R, D) {
  if (DRY.on) return;
  if (ECL.u < T) { ECL.t0 = T; ECL.p = 0; }
  ECL.u = T + D - .5;
  ECL.R = R;
  // on the line from somebody in the middle of the arena past his head
  ECL.head.set(side.x * .98 * R, 1.55 * R, side.z * .98 * R);
  ECL.at.copy(ECL.head).sub(_a.set(side.x * -.25 * R, 2, side.z * -.25 * R)).normalize().multiplyScalar(R * 5).add(_a);
}
function makeEclipse() {
  const flat = 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const o = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { nz: NZ, t: { value: 0 }, a: { value: 0 }, p: { value: 0 } }, vertexShader: flat,
    fragmentShader: `varying vec2 u;uniform float t,a,p;${RNOISE}
     void main(){vec2 q=u*4.5,m=vec2(1.15,.72)*(1.-p);float r=length(q),d=length(q-m),an=atan(q.y,q.x),full=smoothstep(.82,1.,p);
      float disc=smoothstep(1.012,.995,d),sunF=smoothstep(.985,.965,r)*(1.-disc);
      vec3 c=vec3(1.9,1.35,.75)*sunF+vec3(1.,.6,.28)*exp(-max(0.,r-.95)*3.2)*.32*(1.-full);
      vec2 dir=q/max(r,.01);float s1=fbm(dir*2.3+vec2(r*.35-t*.03,3.),999.),s2=fbm(dir*9.+vec2(r*.7-t*.06,7.),999.),e=max(0.,r-1.);
      float cor=exp(-e*5.5)*1.5+exp(-e*(1.25+1.6*s1))*smoothstep(.25,.8,s1)*(.55+.9*s2)*.95+exp(-e*.95)*.09;
      c+=mix(vec3(1.,.93,.82),vec3(1.,.66,.42),smoothstep(0.,1.6,e))*cor*full*(1.+.05*sin(t*1.7));
      c+=vec3(1.,.22,.3)*exp(-pow((r-1.008)*70.,2.))*1.6*full*smoothstep(.35,.7,s2);
      vec2 b=normalize(vec2(-1.15,-.72));float bead=exp(-length(q-b)*7.)*smoothstep(.86,.97,p)*(1.-smoothstep(.985,1.,p));c+=vec3(9.,7.6,5.4)*bead;
      c*=1.-disc*(1.-min(1.,bead));c*=smoothstep(4.5,3.,r);gl_FragColor=vec4(c*a,disc*a);}` }));
  const dusk = new THREE.Mesh(new THREE.SphereGeometry(385, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: { a: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: 'varying vec3 d;uniform float a,t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(vec3(.1,.055,.12),vec3(.012,.01,.035),smoothstep(.03,.6,y));c+=vec3(.85,.3,.1)*exp(-abs(y-.01)*9.)*.75;vec2 q=v.xz/(abs(y)+.35)*64.,i=floor(q);float r=h(i+.5);vec2 o=vec2(h(i),h(i+7.3))-.5;float s=smoothstep(.12,.0,length(fract(q)-.5-o*.6))*step(.92,r)*smoothstep(.12,.45,y);c+=s*vec3(.9,.88,1.)*(.8+.5*sin(t*2.+r*90.));gl_FragColor=vec4(c,a*.93);}' }));
  dusk.renderOrder = -8.4; o.renderOrder = -7.5;
  o.frustumCulled = dusk.frustumCulled = false;
  o.userData.dusk = dusk;
  return o;
}
const ECL_S = new THREE.Color('#ffcf9a'), ECL_H = new THREE.Color('#5a5f9c'), ECL_G = new THREE.Color('#6b3a28'), ECL_F = new THREE.Color('#1c1424');
// takes the daylight away. k: 0 is the arena as it was built, 1 is the middle of the eclipse
function eclipseLight(k) {
  if (MOON.k === 0) { const s = skyNow(); sun.color.set(s.sun); hemi.color.set(s.top).lerp(MOON_W, .3); hemi.groundColor.set(s.fog); scene.fog.color.set(s.fog); skyMesh.material.uniforms.sunC.value.set(s.sun); if (seaMesh) seaMesh.material.uniforms.f.value.set(s.low); }
  sun.color.lerp(ECL_S, k);
  hemi.color.lerp(ECL_H, k);
  hemi.groundColor.lerp(ECL_G, k);
  scene.fog.color.lerp(ECL_F, k);
  sun.intensity *= 1 - .52 * k;
  hemi.intensity *= 1 - .3 * k;
  scene.environmentIntensity *= 1 - .55 * k;
  skyMesh.material.uniforms.sunC.value.multiplyScalar(Math.max(0, 1 - ECL.k * 1.3));
  if (seaMesh) seaMesh.material.uniforms.f.value.lerp(ECL_F, k);
}
function stepEclipse(dt) {
  const on = ECL.u > T && screenNow === 'play', s = T - ECL.t0;
  ECL.k = damp(ECL.k, on ? 1 : 0, on ? 2.4 : 4, dt);
  if (ECL.k < .004) { ECL.k = 0; if (ECL.o && ECL.o.visible) { ECL.o.visible = ECL.o.userData.dusk.visible = false; eclipseLight(0); } return; }
  if (!ECL.o) ECL.o = makeEclipse();
  const o = ECL.o, dusk = o.userData.dusk, k = ECL.k;
  if (o.parent !== scene) scene.add(o, dusk);
  ECL.p = on ? smooth01(s, .1, 1.75) : ECL.p;
  o.visible = dusk.visible = true;
  dusk.material.uniforms.a.value = Math.min(1, k * 1.15); dusk.material.uniforms.t.value = T;
  // it keeps mostly behind his head from wherever somebody is standing
  _a.copy(ECL.head).sub(camera.position).normalize().multiplyScalar(ECL.R * 5).add(camera.position);
  o.position.copy(ECL.at).lerp(_a, camera.position.y > ECL.R ? 0 : .7); o.quaternion.copy(camera.quaternion); o.scale.setScalar(ECL.R * 5 * ECL_SIZE);
  const u = o.material.uniforms; u.t.value = T; u.a.value = Math.min(1, k * 1.5); u.p.value = ECL.p;
  eclipseLight(k * (.35 + .65 * ECL.p) * (looming(me) ? .5 : 1));   // the giant himself has to be able to see who is below him
}
