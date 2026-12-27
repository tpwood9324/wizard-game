// ============================================================ WHAT THE DIVINER CARRIES: a crystal ball that floats between her hands
// deep: the dark inside, mist: what drifts in it, spark: the stars, band: the metal hoop round it
const BALLS = [
  { deep: '#160b3a', mist: '#8a6cff', spark: '#ffe6a6', band: '#e8b64c' },
  { deep: '#3a0f2a', mist: '#ff8fbe', spark: '#fff2e0', band: '#f0c8b0' },
  { deep: '#08080c', mist: '#7c8496', spark: '#d8e4ff', band: '#8a8f9c' },
  { deep: '#02203a', mist: '#2fb8d8', spark: '#d2fff4', band: '#d8b468' },
  { deep: '#2c0a04', mist: '#ff7a34', spark: '#ffe08a', band: '#c98a4b' },
  { deep: '#5a6484', mist: '#e6ecff', spark: '#ffffff', band: '#dfe6f2' }
];
// looks deep although it is one solid ball: what is inside is worked out from the way the light bends going in. hot: how brightly it burns
function ballMat(style) {
  const B = BALLS[style % BALLS.length], m = new THREE.ShaderMaterial({ uniforms: { nz: NZ, t: WIND, hot: { value: 0 }, a: { value: new THREE.Color(B.deep) }, b: { value: new THREE.Color(B.mist) }, c: { value: new THREE.Color(B.spark) } },
    vertexShader: 'varying vec3 n,v,o;void main(){vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);o=normalize(position);v=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 n,v,o;uniform float t,hot;uniform vec3 a,b,c;${RNOISE}
    void main(){vec3 N=normalize(n),V=normalize(v),R=refract(-V,N,.68);float f=max(0.,dot(N,V));
     vec3 q=N+R*(1.1*f+.3),s=N+R*(1.9*f+.2);
     float w=fbm(q.xy*3.4+vec2(t*.09,q.z*2.6),999.),x=fbm(q.zy*5.5+vec2(w*3.2-t*.13,t*.06),999.),m=smoothstep(.36,.72,w*.5+x*.5);
     vec3 k=a*.6+b*b*(m*m*(1.05+1.1*hot))+b*pow(max(0.,1.-abs(x-.52)*9.),2.)*.35;
     vec2 g=s.xy*7.+s.z*3.,i=floor(g),h=fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3))))*43758.5);
     float st=smoothstep(.16,0.,length(fract(g)-.2-h*.6))*step(.62,h.x)*(.6+.4*sin(t*3.+h.y*40.));
     k+=c*st*(1.6+1.8*hot)*f;k+=c*exp(-length(q.xy)*3.2)*(.28+1.1*hot);
     float r=pow(1.-f,3.2);k+=mix(b,vec3(1.),.2)*r*(1.+hot);
     vec3 L=normalize(vec3(.45,.8,.35)),H=normalize(L+V);k+=vec3(1.)*pow(max(0.,dot(N,H)),90.)*2.6;k+=vec3(.9,.92,1.)*.22*smoothstep(.8,.95,dot(N,normalize(vec3(-.35,.8,.2)+V*.5)))*smoothstep(1.,.93,dot(N,normalize(vec3(-.35,.62,.2)+V*.62)));
     gl_FragColor=vec4(k,1.);}` });
  m.own = true;
  return m;
}
const bandMat = style => lkMat('dvBd' + style, () => new THREE.MeshStandardMaterial({ color: BALLS[style].band, metalness: .92, roughness: .24, envMapIntensity: 1.5, emissive: BALLS[style].band, emissiveIntensity: .16 }));
// r: half its width in metres. Two hoops turn round it, a small moon on one and a small star on the other
function makeBall(style, r) {
  style %= BALLS.length;
  const g = new THREE.Group(), m = ballMat(style), core = new THREE.Mesh(lkGeo('dvSp', () => new THREE.SphereGeometry(1, 40, 28)), m), hoops = [];
  core.castShadow = true;
  g.add(core);
  for (let i = 0; i < 2; i++) {
    const h = new THREE.Mesh(lkGeo('dvHp' + i, () => welded([
      new THREE.TorusGeometry(1.24 + i * .16, .028, 7, 60),
      i ? new THREE.OctahedronGeometry(.13).scale(.6, 1.3, .6).translate(1.4, 0, 0) : new THREE.TorusGeometry(.1, .04, 7, 18, 4.2).translate(1.24, 0, 0)
    ])), bandMat(style));
    g.add(h);
    hoops.push(h);
  }
  g.scale.setScalar(r);
  g.userData = { core, hoops, m, r };
  g.turn = () => { hoops[0].rotation.set(1.2 + .16 * Math.sin(T * .7), 0, T * .8); hoops[1].rotation.set(-1.1, .5 + .16 * Math.sin(T * .9), -T * .6); };
  g.turn();
  return g;
}

// ---- how she stands: the ball in front of her, a hand cupped under each side of it
const CUPPED = 1.35;
STANCE.divine = (M, p, w, m) => {
  const { A, chest, head, body } = M, c = act(A), k = c.k, run = Math.min(1, m), y = body.position.y, slow = Math.sin(T * 1.6) * .015, aim3 = [0, Math.sin(p), Math.cos(p)];
  let B = [0, 1.24 + y + slow, .47 - .05 * run], gap = .2, cx = .06, low = .1, open = A.ballOut ? 1 : 0;
  if (c.n === 'push') { const v = inOut(k, .14, .5); B = blend3(B, along3([0, 1.36 + y, .12], aim3, .56), v); cx = lerp(cx, .16, v); low = lerp(low, .02, v); }
  else if (c.n === 'raise') { const v = inOut(k, .24, .72); B = blend3(B, [0, 1.98 + y, .34], v); cx = lerp(cx, -.2, v); head.rotation.x -= .3 * v; }
  else if (c.n === 'spread') { const v = inOut(k, .2, .7); B = blend3(B, [0, 1.5 + y, .4], v); gap = lerp(gap, .62, v); cx = lerp(cx, -.12, v); }
  else if (c.n === 'send') { const s = smooth01(k, .1, .36), v = inOut(k, .1, .6); B = blend3(B, blend3([0, 1.1 + y, .2], along3([0, 1.42 + y, .1], aim3, .62), s), v); cx = lerp(cx, .2 * s, v); }
  else if (c.n === 'gaze') { const v = inOut(k, .06, .94); B = blend3(B, [0, 1.42 + y, .36], v); gap = lerp(gap, .34, v); cx = lerp(cx, .2, v); head.rotation.x += .16 * v; }
  A.ballAt = B;
  gap = lerp(gap, gap + .1, open);
  chest.rotation.y = 0;
  head.rotation.y = 0;
  chest.rotation.x += cx;
  let L = [gap, B[1] - low, B[2]];
  if (A.castK === 'punch' && A.cast > 0) { const v = Math.max(0, punchK(1 - A.cast)); L = blend3(L, along3([.05, 1.36 + y, .1], aim3, .62), v); chest.rotation.y = -.5 * v; head.rotation.y = .4 * v; }
  placeHands(M, [-gap, B[1] - low, B[2]], L, null);
  M.arms[0].H.rotation.set(0, CUPPED, 0);
  M.arms[1].H.rotation.set(0, -CUPPED, 0);
};
const FP_BALL = { r: .115 };
FP_STANCE.divine = (m, A, wide, bx, by) => {
  const c = act(A), k = c.k;
  let B = [bx, -.4 + by + Math.sin(T * 1.6) * .008, .82], gap = .19, push = 0;
  if (c.n === 'push') { const v = inOut(k, .14, .5); B = blend3(B, [0, -.31, 1.02], v); push = .4 * v; }
  else if (c.n === 'raise') { const v = inOut(k, .24, .72); B = blend3(B, [0, -.12, .95], v); push = .5 * v; }
  else if (c.n === 'spread') { const v = inOut(k, .2, .7); B = blend3(B, [0, -.24, .9], v); gap = lerp(gap, .42, v); push = .3 * v; }
  else if (c.n === 'send') { const s = smooth01(k, .1, .36), v = inOut(k, .1, .6); B = blend3(B, blend3([0, -.46, .7], [0, -.2, 1.08], s), v); push = .5 * v; }
  push *= .3;
  fpReach(m.arms[0], -1, -.4 * wide, -.76, .1 + push, B[0] - gap, B[1] - .07, B[2]);
  let L = [B[0] + gap, B[1] - .07, B[2]];
  if (A.castK === 'punch' && A.cast > 0) { const v = Math.max(0, punchK(1 - A.cast)); L = blend3(L, [.08, -.2, 1.05], v); push += .3 * v; }
  fpReach(m.arms[1], 1, .4 * wide, -.76, .1 + push, ...L);
  m.arms[0].H.rotation.set(0, CUPPED, 0);
  m.arms[1].H.rotation.set(0, -CUPPED, 0);
  const o = m.orb;
  if (!o) return;
  o.visible = !(me && me.orb);
  o.position.set(...B);
  o.scale.setScalar(FP_BALL.r);
  o.userData.m.uniforms.hot.value = A.cast;
  o.turn();
};
