// ============================================================ THE MENU ROOM: one small, plain backdrop for the title screen, wardrobe, lobby and class select
// It stands far outside every arena and never changes. While it is up, the arena, its sky and its sea are not drawn at all.
const ROOM_R = 12.5;
const ROOM = { on: false, root: null, g: null, dome: null, env: null, c: v3(-300, 0, -520), a: .5, mats: {},
  sky: { top: '#161a3c', mid: '#5a3a78', low: '#e2906c', sun: '#ffd9b0', sunI: 4.4, amb: 1.5, fog: '#8a6f86', stars: 0, exp: 1.15, dir: v3(.2, .5, .94).normalize() } };
const menuRoom = () => ['home', 'ward', 'lobby', 'pick', 'draft', 'podium'].includes(screenNow);
const skyNow = () => ROOM.on ? ROOM.sky : MAPS[W.map].sky;
// something to stand on, so that spells shown here find the ground
const roomFloor = () => Object.assign(cylCol(ROOM.c.x, -6, ROOM.c.z, ROOM_R, 6), { floor: true });

function buildRoom() {
  const g = ROOM.g = new THREE.Group(), s = ROOM.sky, M = ROOM.mats;
  M.floor = borable(pbr('flag', '#cdbcc4'));
  M.stone = borable(pbr('marble', '#efe2e4'));
  M.rock = pbr('rock', '#8f7f90');
  M.glow = glowMat('#ffb070', 1.5);
  const flat = (q, round = .5) => { const p = q.attributes.position, n = q.attributes.normal, u = q.attributes.uv; for (let i = 0; i < p.count; i++) if (Math.abs(n.getY(i)) > .9) u.setXY(i, p.getX(i) / 3.2, p.getZ(i) / 3.2); else u.setXY(i, u.getX(i) * round, p.getY(i) / 3.2); return q; };
  const add = (mat, geo) => { const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const floor = add(M.floor, flat(new THREE.CylinderGeometry(ROOM_R, ROOM_R - .4, 1, 72).translate(0, -.5, 0), 24));
  floor.castShadow = false;
  // a half circle of columns, on the far side from the camera
  const parts = [];
  for (let i = 0; i < 7; i++) {
    const a = ROOM.a + Math.PI + (i - 3) * .42, x = Math.sin(a) * 10.6, z = Math.cos(a) * 10.6, h = [3.1, 5.6, 5.6, 5.6, 5.6, 5.6, 2.2][i];
    const put = (q, y) => parts.push(flat(q, 1).rotateY(a).translate(x, y, z).toNonIndexed());
    put(new THREE.BoxGeometry(1.5, .4, 1.5), .2);
    put(new THREE.CylinderGeometry(.46, .54, h, 24), .4 + h / 2);
    if (h > 5) put(new THREE.BoxGeometry(1.4, .4, 1.4), .6 + h);
  }
  for (let i = 0; i < 4; i++) { const a = ROOM.a + Math.PI + (i - 1.5) * .42, r = 10.6 * Math.cos(.21); parts.push(flat(new THREE.BoxGeometry(4.9, .6, 1.2)).rotateY(a).translate(Math.sin(a) * r, 6.7, Math.cos(a) * r).toNonIndexed()); }
  add(M.stone, mergeGeometries(parts));
  add(M.glow, new THREE.TorusGeometry(6.6, .03, 6, 96).rotateX(Math.PI / 2)).castShadow = false;
  g.position.copy(ROOM.c);
  scene.add(g);
  // the sky is a few blended colours, some stars and two rows of hills: next to nothing to draw
  ROOM.dome = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color(s.top) }, mid: { value: new THREE.Color(s.mid) }, low: { value: new THREE.Color(s.low) }, view: { value: new THREE.Vector2(-Math.sin(ROOM.a), -Math.cos(ROOM.a)) } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,low;uniform vec2 view;
     float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
     void main(){vec3 v=normalize(d);float h=v.y,f=dot(normalize(v.xz+1e-5),view)*.5+.5,a=atan(v.x,v.z);
      vec3 c=mix(low*(.35+.65*f*f),mid,smoothstep(-.02,.26,h));c=mix(c,top,smoothstep(.16,.7,h));
      vec2 q=v.xz/(abs(h)+.35)*60.,i=floor(q);float r=h2(i);c+=vec3(.8,.88,1.)*step(.95,r)*smoothstep(.1,.0,length(fract(q)-.5))*smoothstep(.15,.5,h);
      float far=.075+.03*sin(a*7.+1.)+.018*sin(a*17.),near=.02+.028*sin(a*5.+4.)+.014*sin(a*13.+2.);
      c=mix(c,mix(mid,low,.3)*.62,smoothstep(.004,-.004,h-far));c=mix(c,mid*.3,smoothstep(.004,-.004,h-near));
      gl_FragColor=vec4(mix(c,top*.35,smoothstep(0.,-.35,h)),1.);}` }));
  ROOM.dome.frustumCulled = false;
  ROOM.dome.renderOrder = -10;
  const es = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  es.add(ROOM.dome.clone());
  ROOM.env = pm.fromScene(es, .02, 1, 800);
  pm.dispose();
  scene.add(ROOM.dome);
}
// the lights belong to whichever of the two is on show
function lightRoom(on) {
  const M = MAPS[W.map], s = skyNow(), e = on ? 16 : (M.ext || 40) + 2, c = sun.shadow.camera, far = M.big ? 112 : 85;
  sun.color.set(s.sun);
  hemi.color.set(s.top).lerp(new THREE.Color('#fff'), .3);
  hemi.groundColor.set(s.fog);
  scene.fog.color.set(s.fog);
  scene.environment = on ? ROOM.env.texture : envRT.texture;
  FX.exposure = on ? s.exp : M.exp;
  sun.target.position.copy(on ? ROOM.c : _a.set(0, 0, 0));
  sun.position.copy(on ? s.dir : W.sunDir).multiplyScalar(on ? 60 : far).add(sun.target.position);
  sun.shadow.normalBias = on ? .025 : M.big ? .06 : .045;
  c.left = c.bottom = -e;
  c.right = c.top = e;
  c.updateProjectionMatrix();
  fitSun();
}
// puts up the room or the arena, whichever the screen calls for. Safe to call at any time: it does nothing unless something changed
function stepRoom() {
  const on = menuRoom();
  if (on === ROOM.on && ROOM.root === W.root) return;
  if (!ROOM.g) buildRoom();
  if (on !== ROOM.on || !on) CAM.menu = false;   // the camera starts at the new place, it does not fly across
  ROOM.on = on;
  ROOM.root = W.root;
  W.root.visible = skyMesh.visible = seaMesh.visible = !on;
  ROOM.g.visible = ROOM.dome.visible = on;
  lightRoom(on);
  if (on) PV.pos.copy(ROOM.c); else arenaSpot(PV.pos);
}
// where the preview wizard stands in the arena itself, which the shop still looks at
function arenaSpot(p) {
  if (W.pv) p.copy(W.pv); else p.set(0, 1.2, W.map === 'spire' ? 2.7 : 4.3);
  const g = groundAt(p.x, p.z, p.y + 2);
  if (g > -5) p.y = g;
}
// The arena is out of sight in the menus, so it is sent to the graphics card ahead of time. Otherwise the match would open with a stall
function readyArena() {
  if (!ROOM.on || ROOM.primed === W.root) return false;
  for (let i = UNSEEN.length - 1; i >= 0; i--) if (UNSEEN[i].arena) UNSEEN.splice(i, 1);   // one that was picked and then changed again
  ROOM.primed = W.root;
  for (const o of [W.root, skyMesh, seaMesh]) { prime(o); UNSEEN[UNSEEN.length - 1].arena = true; }
  return true;
}
