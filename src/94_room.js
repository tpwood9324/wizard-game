// ============================================================ THE MENU ROOM: one small, plain backdrop for the title screen, wardrobe, lobby and class select
// It stands far outside every arena and never changes. While it is up, the arena, its sky and its sea are not drawn at all.
const ROOM_R = 12.5;
const ROOM = { on: false, slot: -1, root: null, g: null, dome: null, env: null, c: v3(-300, 0, -520), a: .5, mats: {},
  sky: { top: '#161a3c', mid: '#5a3a78', low: '#e2906c', sun: '#ffd9b0', sunI: 4.4, amb: 1.5, fog: '#8a6f86', stars: 0, exp: 1.15, dir: v3(.2, .5, .94).normalize() } };
const menuRoom = () => ['home', 'ward', 'lobby', 'pick', 'draft', 'podium'].includes(screenNow);
const skyNow = () => ROOM.on ? ROOM.slot >= 0 ? SCAPE.sky : ROOM.sky : MAPS[W.map].sky;
const roomAt = () => ROOM.slot >= 0 ? scapeAt(ROOM.slot) : ROOM.c;   // the middle of whichever room is up
// something to stand on, so that spells shown here find the ground
const roomFloor = () => Object.assign(cylCol(ROOM.c.x, -6, ROOM.c.z, ROOM_R, 6), { floor: true });

// ---- the menu sky: dusk over a mountain range, with a moon, drifting clouds, stars and a distant castle.
// Everything is worked out from the direction looked in. The clouds are the only costly part, so their noise is drawn once, into a small picture that repeats
const SKY = {
  moon: { a: .15, h: .168, r: .046 },   // a: to the right of straight ahead, h: up, r: size, all in radians
  castle: -.21,                        // where the castle stands, to the right of straight ahead
  drift: .0011,                        // how fast the clouds move
  meteor: 11,                          // seconds from one shooting star to the next
};
function cloudNoise() {
  const S = 256, px = new Uint8Array(S * S * 4), seed = (x, y, p) => { const n = Math.sin((x % p) * 127.1 + (y % p) * 311.7 + p * 7.3) * 43758.5453; return n - Math.floor(n); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let v = 0, amp = .5;
    for (let p = 4; p <= 128; p *= 2) {
      const fx = x / S * p, fy = y / S * p, ix = Math.floor(fx), iy = Math.floor(fy);
      const tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = lerp(seed(ix, iy, p), seed(ix + 1, iy, p), sx), b = lerp(seed(ix, iy + 1, p), seed(ix + 1, iy + 1, p), sx);
      v += lerp(a, b, sy) * amp;
      amp *= .5;
    }
    const i = (y * S + x) * 4;
    px[i] = px[i + 1] = px[i + 2] = clamp(v * 255, 0, 255);
    px[i + 3] = 255;
  }
  const t = new THREE.DataTexture(px, S, S);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
const SKY_FRAG = `varying vec3 d;
uniform vec3 top,mid,low;uniform vec2 view;uniform vec4 moon;uniform float t,drift,castle,meteor;uniform sampler2D noise;
const float TAU=6.2831853;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// the picture's own mip choice breaks where the angle wraps round, so the detail is picked by hand
float N(vec2 p){return textureLod(noise,p,0.).r;}
float stars(vec2 p,float size,float rare){
 vec2 i=floor(p),q=fract(p)-.5;float r=h2(i);
 q-=(vec2(h2(i+3.1),h2(i+7.7))-.5)*.6;
 float tw=.65+.35*sin(t*(1.+r*2.5)+r*90.);
 return step(rare,h2(i+1.3))*smoothstep(size,0.,length(q))*tw*(.35+.65*r);}
float tower(float x,float c,float w,float h){float k=abs(x-c);return k<w?h:k<w*1.5?h+(w*1.5-k)*-9.:-1.;}
float roof(float x,float c,float w,float h,float tall){float k=abs(x-c);return k<w*1.3?h+tall*(1.-k/(w*1.3)):-1.;}
void main(){
 vec3 v=normalize(d);float h=v.y;vec2 g=normalize(v.xz+1e-5);
 float a=atan(g.x*-view.y+g.y*view.x,dot(g,view)),el=asin(clamp(h,-1.,1.)),f=dot(g,view)*.5+.5,glow=f*f*f;
 // dusk, from gold at the hills to deep blue overhead
 vec3 rose=mix(mid,vec3(.62,.13,.25),.55*glow),c=mix(low*(.4+.95*glow),rose,smoothstep(0.,.17,h));
 c=mix(c,mid*.8,smoothstep(.12,.32,h));c=mix(c,top,smoothstep(.22,.72,h));
 float night=smoothstep(.07,.4,h);
 // a pale band of far stars across the sky, then the stars themselves
 float band=dot(v,normalize(vec3(view.x*.35+.5,.62,view.y*.35-.5))),dust=N(vec2(a/TAU*3.,el*.6)),milk=exp(-band*band*26.)*smoothstep(.3,.75,dust);
 c+=mix(vec3(.16,.13,.42),vec3(.42,.2,.4),dust)*milk*night*.75;
 vec2 q=vec2(a*cos(el),el);
 c+=vec3(.85,.9,1.)*stars(q*46.,.09,.72)*night*1.5+vec3(1.,.86,.72)*stars(q*21.+9.,.055,.8)*night*3.;
 // the moon, with a soft halo
 vec2 m=vec2((a-moon.x)*cos(el),el-moon.y)/moon.z;float md=length(m);
 float disc=smoothstep(1.02,.98,md),sea=N(m*.17+.31);
 vec3 mc=vec3(1.,.86,.72)*(1.15-.5*smoothstep(.42,.62,sea))*(1.-.25*md*md);
 c+=vec3(1.,.6,.45)*(.26*exp(-max(md-1.,0.)*1.1)+.1*exp(-md*.28));
 c=mix(c,mc*1.25,disc);
 // two sheets of cloud, thin and high over thick and low. Their undersides catch the last of the sun
 float w=t*drift;
 vec2 hi=vec2(a/TAU*4.+w*.6,el*2.1+.13);float th=smoothstep(.5,.78,N(hi+N(hi*3.)*.05))*smoothstep(.04,.16,h)*smoothstep(1.2,.4,h);
 c=mix(c,mix(mid*1.1,vec3(1.,.42,.36),.75*glow)*1.05,th*.5);
 vec2 lo=vec2(a/TAU*7.-w,el*3.1);float n=N(lo)*.72+N(lo*3.+w)*.28,up=N(lo+vec2(.0,.035))*.72+N((lo+vec2(.0,.012))*3.+w)*.28;
 float bank=smoothstep(.53,.68,n+.08*smoothstep(.2,.05,abs(h-.1))-.12*smoothstep(.2,.5,h))*smoothstep(-.01,.05,h);
 float lit=clamp(.5+(up-n)*7.,0.,1.);
 vec3 dark=mix(top*1.3,mid*.75,.6),gold=mix(vec3(.75,.24,.32),vec3(1.35,.66,.34),glow);
 c=mix(c,mix(dark,gold,lit*(.35+.65*glow))+vec3(1.,.8,.6)*exp(-md*.7)*.35,bank*.82);
 // now and then, a shooting star
 float k=floor(t/meteor),s=(t-k*meteor)/.9;
 if(k>0.&&s<1.){vec2 o=vec2(h2(vec2(k,1.))*1.1-.55,.2+h2(vec2(k,2.))*.12),dr=normalize(vec2(h2(vec2(k,3.))>.5?1.:-1.,-.38)),z=q-o-dr*s*.5;float al=dot(z,dr),ac=length(z-dr*al);
  c+=vec3(1.,.93,.85)*2.6*smoothstep(.0004+.0014*smoothstep(-.16,0.,al),0.,ac)*smoothstep(-.16,0.,al)*step(al,0.)*sin(s*3.14159)*(1.-disc)*(1.-bank);}
 // three rows of mountains, paler and mistier the farther off they are
 float r1=.088+.05*(N(vec2(a/TAU*5.,.37))-.5)*2.+.022*abs(fract(a*2.9)-.5)+.014*(N(vec2(a/TAU*32.,.71))-.5);
 float r2=.05+.055*(N(vec2(a/TAU*7.,.62))-.5)*2.+.012*(N(vec2(a/TAU*40.,.17))-.5);
 float r3=.012+.04*(N(vec2(a/TAU*9.,.88))-.5)*2.+.008*(N(vec2(a/TAU*60.,.45))-.5);
 r2+=.026*exp(-pow((a-castle)/.05,2.));   // the hill the castle stands on
 float e=.0016;
 vec3 haze=mix(mid,low,.25+.55*glow);
 float snow=smoothstep(.0,.03,h-r1+.022)*smoothstep(.44,.56,N(vec2(a/TAU*30.+h*3.,h*9.)));
 vec3 c1=mix(mix(haze*.5,mid*.72,smoothstep(.0,.09,h)),vec3(1.,.55,.45)*(.35+.55*glow),snow*.55);
 c=mix(c,c1,smoothstep(e,-e,h-r1));
 // the castle stands on the middle row
 float x=(a-castle)/.72,b=r2-.004,y=b+(h-b)/.72,cs=max(max(tower(x,0.,.007,b+.075),roof(x,0.,.007,b+.075,.03)),max(tower(x,-.024,.005,b+.05),roof(x,-.024,.005,b+.05,.022)));
 cs=max(cs,max(max(tower(x,.022,.0055,b+.058),roof(x,.022,.0055,b+.058,.024)),max(tower(x,.043,.004,b+.036),roof(x,.043,.004,b+.036,.018))));
 cs=max(cs,abs(x-.008)<.036?b+.03+.003*step(.5,fract(x*170.)):-1.);
 vec3 c2=mix(haze*.42,mid*.36,smoothstep(-.01,.06,h));
 c=mix(c,mix(c2,mid*.26,smoothstep(-.01,.03,y-b)),smoothstep(e,-e,y-cs));
 vec2 wn=vec2(x*170.,(y-b)*110.);float win=step(y,cs-.006)*step(b+.012,y)*step(.7,h2(floor(wn)))*smoothstep(.32,.2,max(abs(fract(wn.x)-.5),abs(fract(wn.y)-.5)*.8));
 c+=vec3(1.7,.85,.3)*win*(.75+.25*sin(t*1.3+h2(floor(wn))*40.));
 c=mix(c,c2,smoothstep(e,-e,h-r2));
 c=mix(c,haze*.75,.4*smoothstep(.05,.0,abs(h-.012))*smoothstep(.35,.7,N(vec2(a/TAU*5.+w*2.,h*4.))));
 // the nearest row is wooded along the top, with mist lying in the valley below it
 r3+=.0045*N(vec2(a/TAU*240.,.29));
 float vale=smoothstep(.02,-.1,h-r3)*(.55+.9*N(vec2(a/TAU*3.-w*2.,h*4.)));
 c=mix(c,mix(mid*.17,mix(mid,haze,.35)*.42,clamp(vale,0.,1.)*.8),smoothstep(e,-e,h-r3));
 gl_FragColor=vec4(mix(c,top*.35,smoothstep(-.12,-.45,h)),1.);}`;
function roomSky() {
  const s = ROOM.sky, u = {
    top: { value: new THREE.Color(s.top) }, mid: { value: new THREE.Color(s.mid) }, low: { value: new THREE.Color(s.low) },
    view: { value: new THREE.Vector2(-Math.sin(ROOM.a), -Math.cos(ROOM.a)) },
    moon: { value: new THREE.Vector4(SKY.moon.a, SKY.moon.h, SKY.moon.r, 0) },
    castle: { value: SKY.castle }, drift: { value: SKY.drift }, meteor: { value: SKY.meteor },
    noise: { value: cloudNoise() }, t: { value: 0 },
  };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, fragmentShader: SKY_FRAG,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}' });
  const o = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), m);
  o.frustumCulled = false;
  o.renderOrder = 10;   // after the solid things, so what they cover is never worked out
  o.onBeforeRender = () => { if (!calm.matches) u.t.value = T % 7200; };
  return o;
}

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
  ROOM.dome = roomSky();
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
  sun.target.position.copy(on ? roomAt() : _a.set(0, 0, 0));
  sun.position.copy(on ? s.dir : W.sunDir).multiplyScalar(on ? 60 : far).add(sun.target.position);
  sun.shadow.normalBias = on ? .025 : M.big ? .06 : .045;
  c.left = c.bottom = -e;
  c.right = c.top = e;
  c.updateProjectionMatrix();
  fitSun();
}
// puts up the room or the arena, whichever the screen calls for. Safe to call at any time: it does nothing unless something changed
function stepRoom() {
  const menu = menuRoom(), slot = menu ? -1 : scapeSeen(), on = menu || slot >= 0;   // slot: which Dreamscape the camera is in, if any
  if (on === ROOM.on && slot === ROOM.slot && ROOM.root === W.root) return;
  if (!ROOM.g) buildRoom();
  if (menu !== (ROOM.on && ROOM.slot < 0) || !on) CAM.menu = false;   // the camera starts at the new place, it does not fly across
  ROOM.on = on;
  ROOM.slot = slot;
  ROOM.root = W.root;
  W.root.visible = skyMesh.visible = seaMesh.visible = !on;
  ROOM.g.visible = ROOM.dome.visible = menu;
  showScape(slot);
  lightRoom(on);
  if (menu) PV.pos.copy(ROOM.c); else if (!on) arenaSpot(PV.pos);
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
