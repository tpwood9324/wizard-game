// ============================================================ LIGHTING
// Soft shadows, light through skin and cloth, rim light, water, mirrors, caustics, mist and corner shading.
// Which of these run at each graphics setting is in QUAL, in 10_core.js.

// ---- shared by every material that uses them
const LIT = {
  uMir: { value: null }, uMirVP: { value: new THREE.Matrix4() }, uMirY: { value: 0 }, uMirOn: { value: 0 },   // the mirrored picture, and the height it was taken for
  uPool: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },    // x, z, half width, half depth (0: no pool)
  uPoolY: { value: Array.from({ length: 4 }, () => new THREE.Vector2()) },   // height of the water, and 1 if it is round
  uCaus: { value: null }, uSunW: { value: new THREE.Vector3(0, 1, 0) }, uThick: { value: 1000 },
  uPlain: { value: 0 },   // 1 while something is drawn that will not be looked at closely
  uBnc: { value: null }, uBS: { value: 80 }, uBio: { value: 0 }, uBioC: { value: new THREE.Color() },   // light bounced off the ground, and how much moss glows
  uSunC: { value: new THREE.Color() }, uSkyT: { value: new THREE.Color() }, uSkyL: { value: new THREE.Color() }
};

// ---- soft sun shadows. First it looks for what blocks the sun, then blurs by how far away that is:
// sharp where a column meets the floor, soft at the far end of its shadow. shadow.radius holds the size of the sun, see fitSun
{
  const C = THREE.ShaderChunk, from = C.shadowmap_pars_fragment;
  C.shadowmap_pars_fragment = from
    .replace(/shadowCoord\.z \+= shadowBias;/, `shadowCoord.z += shadowBias;
      vec3 pdx = dFdx( shadowCoord.xyz ), pdy = dFdy( shadowCoord.xyz );`)
    .replace(/#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)[\s\S]*?#elif defined\( SHADOWMAP_TYPE_VSM \)/, `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
      vec2 texel = 1. / shadowMapSize, slope = vec2( 0. );
      float det = pdx.x * pdy.y - pdx.y * pdy.x;
      if ( abs( det ) > 1e-15 ) slope = clamp( vec2( pdy.y * pdx.z - pdx.y * pdy.z, pdx.x * pdy.z - pdy.x * pdx.z ) / det, -3., 3. );
      float turn = 6.2832 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) + shadowIntensity );   // shadowIntensity only says how the grain is turned this frame
      float look = clamp( shadowRadius * .09, 2. * texel.x, .009 ), sum = 0., n = 0.;
      for ( int i = 0; i < 9; i ++ ) {
        float a = float( i ) * 2.39996 + turn;
        vec2 o = vec2( cos( a ), sin( a ) ) * sqrt( float( i ) / 8. ) * look;
        float z = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + o ) );
        if ( z < shadowCoord.z + dot( o, slope ) - length( o ) * .06 - .0002 ) { sum += z; n += 1.; }
      }
      if ( n > 0. ) {
        float wide = clamp( ( shadowCoord.z - sum / n ) * shadowRadius, 1.4 * texel.x, .009 );
        shadow = 0.;
        if ( n < 8.5 || wide > look ) for ( int i = 0; i < 16; i ++ ) {   // blocked all round is simply dark, with nothing to soften
          float a = float( i ) * 2.39996 + turn;
          vec2 o = vec2( cos( a ), sin( a ) ) * sqrt( ( float( i ) + .5 ) / 16. ) * wide;
          shadow += texture2DCompare( shadowMap, shadowCoord.xy + o, shadowCoord.z + dot( o, slope ) - length( o ) * .06 - .0002 );
        }
        shadow /= 16.;
      }
    #elif defined( SHADOWMAP_TYPE_VSM )`)
    // evens out the grain between each pixel and its neighbours
    .replace(/return mix\( 1\.0, shadow, shadowIntensity \);/, `vec2 side = mod( floor( gl_FragCoord.xy ), 2. ) - .5;
      shadow -= dFdx( shadow ) * side.x;
      shadow -= dFdy( shadow ) * side.y;
      return saturate( shadow );`);
  if (!C.shadowmap_pars_fragment.includes('float look')) console.warn('soft shadows missing');
  // Daylight on pale stone stays just under the level that glows, so that only flames, runes, spells and glints do
  C.opaque_fragment = `#ifdef STANDARD
    { float top = max( totalDiffuse.r, max( totalDiffuse.g, totalDiffuse.b ) );
      if ( top > .8 ) outgoingLight -= totalDiffuse * ( 1. - ( .8 + .24 * ( 1. - exp( - ( top - .8 ) / .24 ) ) ) / top ); }
    #endif
    ` + C.opaque_fragment;
}
// tells the shaders how big the sun looks. Again whenever its shadow box changes
function fitSun() {
  dropStill();
  const c = sun.shadow.camera, range = c.far - c.near;
  sun.shadow.radius = range / (c.right - c.left) * .032;
  LIT.uThick.value = range * 7;
}

// ---- light that bounces. Once an arena is up, its lit ground is photographed from above, very small. Blurred, that says what colour of light comes
// off the ground around any spot, and walls and wizards near it are lit by it from below. The rest, between things close together, is in makeAir
const BNC = { rt: null, cam: null, left: 0, t: 0 };
const BOUNCE_VARS = 'uniform sampler2D uBnc;uniform float uBS;';
const BOUNCE = (at, n) => `
  { vec3 bn=${n};vec2 bu=vec2(${at}.x,-${at}.z)/uBS+.5+vec2(bn.x,-bn.z)*2.5/uBS;
    vec3 bl=textureLod(uBnc,bu,3.).rgb*.6+textureLod(uBnc,bu,4.5).rgb*.4;
    irradiance+=bl*PI*.5*(.55-.45*bn.y)*exp(-max(${at}.y,0.)*.11); }
  `;
function readyBounce() {
  BNC.rt = new THREE.WebGLRenderTarget(128, 128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  BNC.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 160);
  BNC.cam.up.set(0, 0, -1);
  LIT.uBnc.value = BNC.rt.texture;
}
// four times in the first seconds of an arena, while its materials get ready, and then never again
function stepBounce(dt) {
  if (!BNC.left || ROOM.on || (BNC.t -= dt) > 0 || !sun.shadow.map) return;
  BNC.t = 1; BNC.left--;
  const S = WEATHER.uAS.value, c = BNC.cam, was = scene.children.filter(o => o !== W.root && !o.isLight && o !== sun.target && o.visible), old = renderer.getRenderTarget(), fog = scene.fog, sh = renderer.shadowMap, due = sh.needsUpdate;
  c.left = c.bottom = -S / 2; c.right = c.top = S / 2;
  c.position.set(0, 70, 0); c.lookAt(0, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld();
  for (const o of was) o.visible = false;
  LIT.uBS.value = S; LIT.uBnc.value = noMirror(); LIT.uMirOn.value = 0; LIT.uMir.value = noMirror();
  sh.needsUpdate = false;
  renderer.setRenderTarget(BNC.rt);
  renderer.clear();
  renderer.render(scene, c);
  renderer.setRenderTarget(old);
  sh.needsUpdate = due;
  for (const o of was) o.visible = true;
  LIT.uBnc.value = BNC.rt.texture;
}

// ---- light through thin things. How much gets through depends on how much of the thing is between here and the sun, which the shadow map knows
const SCATTER_VARS = 'uniform vec3 uScat;uniform float uThick;';
const SCATTER = `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  { vec3 sL = directionalLights[ 0 ].direction, sC = directionalLights[ 0 ].color; float thru = 1.;
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    { vec3 q = vDirectionalShadowCoord[ 0 ].xyz; vec2 e = 1.5 / directionalLightShadows[ 0 ].shadowMapSize; float d = 0.;
      d += max( 0., q.z - unpackRGBAToDepth( texture2D( directionalShadowMap[ 0 ], q.xy + e * vec2( 1., .4 ) ) ) );
      d += max( 0., q.z - unpackRGBAToDepth( texture2D( directionalShadowMap[ 0 ], q.xy + e * vec2( -.4, 1. ) ) ) );
      d += max( 0., q.z - unpackRGBAToDepth( texture2D( directionalShadowMap[ 0 ], q.xy + e * vec2( -.6, -1.) ) ) );
      thru = exp( - d / 3. * uThick ); }
    #endif
    float nl = dot( normal, sL ), wrap = max( 0., ( nl + .45 ) / 1.45 ) - max( 0., nl );
    float back = pow( saturate( dot( geometryViewDir, - normalize( sL + normal * .35 ) ) ), 4. );
    reflectedLight.directDiffuse += sC * RECIPROCAL_PI * material.diffuseColor * uScat * thru * ( wrap + back * 3. );
    // the edge of anything between you and the sun catches it
    float edge = pow( 1. - saturate( dot( normal, geometryViewDir ) ), 4. );
    reflectedLight.directSpecular += sC * edge * thru * ( .16 + .9 * saturate( - dot( geometryViewDir, sL ) ) ) * .5; }
  #endif`;
function scatter(s, tint) {
  s.uniforms.uScat = { value: new THREE.Vector3(...tint) };
  s.uniforms.uThick = LIT.uThick;
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + SCATTER_VARS).replace('#include <lights_fragment_end>', SCATTER);
}
// skin is red underneath, cloth lets its own colour through, metal nothing. userData.scat overrides it
const scatterOf = m => m.userData.scat || (m.map && m.map === TEX.cloth.map ? [.55, .45, .42] : m.metalness > .3 ? [0, 0, 0] : [.25, .2, .18]);
// for leaves, petals, grass and banners, on top of whatever else the material does. key: anything that makes its shader differ from others like it
function thin(m, tint, key) {
  const before = m.onBeforeCompile;
  m.onBeforeCompile = s => { before(s); scatter(s, tint); };
  m.customProgramCacheKey = () => 'thin' + key;
  return m;
}

// ---- water
// every pool, flood and sea in the arena. level: its height now. on: is it there now?
function addPool(o) { W.pools.push(Object.assign({ on: () => true, r: 0 }, o)); }
const WATER_GLSL = /* glsl */`
#define saturate(a) clamp(a,0.,1.)
uniform sampler2D uMir,uCaus;uniform mat4 uMirVP;uniform float uMirY,uMirOn;uniform vec3 uSunW,uSunC,uSkyT,uSkyL;uniform vec4 uRp[8];
 vec4 water(vec3 w,vec2 run,float t,float thick,float rough,vec2 tilt){
  vec2 p=(w.xz-run)*.55;float e=.12;
  float a=fbm(p+t*.11,999.),b=fbm(p*2.3-t*.17+4.,999.);
  vec2 g=vec2(fbm(p+vec2(e,0.)+t*.11,999.)-a,fbm(p+vec2(0.,e)+t*.11,999.)-a)+.5*vec2(fbm(p*2.3+vec2(e,0.)-t*.17+4.,999.)-b,fbm(p*2.3+vec2(0.,e)-t*.17+4.,999.)-b);
  for(int i=0;i<8;i++){float age=uRp[i].z;if(age<0.)continue;vec2 d=w.xz-uRp[i].xy;float l=length(d),x=l-age*2.6;if(abs(x)>1.6)continue;g+=d/(l+.05)*cos(x*8.)*exp(-x*x*2.6)*exp(-age*1.1)*uRp[i].w*.22;}
  vec3 to=cameraPosition-w;float far=length(to);vec3 V=to/far;
  vec3 N=normalize(vec3(-g.x*rough/(1.+far*.03)-tilt.x,1.,-g.y*rough/(1.+far*.03)-tilt.y));
  float F=.03+.97*pow(1.-saturate(dot(N,V)),5.);F*=.8;vec3 R=reflect(-V,N);R.y=abs(R.y);
  vec3 sky=mix(uSkyL,uSkyT,smoothstep(0.,.55,R.y));
  float m=uMirOn*(1.-smoothstep(.08,.2,abs(w.y-uMirY)));
  if(m>0.){vec4 q=uMirVP*vec4(w,1.);vec2 uv=q.xy/q.w*.5+.5+N.xz*vec2(.16,.22);sky=mix(sky,min(texture2D(uMir,clamp(uv,.002,.998)).rgb,vec3(12.)),m);}
  float c=texture2D(uCaus,(w.xz-run*.5)*.2).r;
  vec3 body=mix(vec3(.005,.10,.16),vec3(.03,.36,.42),a)*(.45+.35*uSunC)+vec3(.12,.26,.26)*c*uSunC*.4;
  vec3 glint=uSunC*pow(saturate(dot(R,uSunW)),260.)*2.2;
  float al=clamp(thick+F,0.,1.);
  return vec4(mix(body,sky,F)+glint,al);}`;
const waterUniforms = () => ({ uMir: LIT.uMir, uMirVP: LIT.uMirVP, uMirY: LIT.uMirY, uMirOn: LIT.uMirOn, uCaus: LIT.uCaus, uSunW: LIT.uSunW, uSunC: LIT.uSunC, uSkyT: LIT.uSkyT, uSkyL: LIT.uSkyL, uRp: RIP.u });

// The open sea rolls. Four swells of different lengths cross each other: crests lean forward and are sharper than the dips between them.
// Each row is the direction, the length from crest to crest, and the height. All in metres. They die away toward the horizon
const SWELLS = [[.86, .5, 34, .68], [.35, .94, 21, .38], [-.42, .91, 13, .19], [.98, -.2, 8, .08]];
const SWELL_GLSL = `
 void swell(vec2 p,float t,out vec3 move,out vec2 tilt){
  move=vec3(0.);tilt=vec2(0.);float a;float fade=1.-smoothstep(120.,260.,length(p));
  ${SWELLS.map(([x, z, L, h]) => { const n = Math.hypot(x, z), k = 2 * Math.PI / L, dx = `(${(x / n).toFixed(4)})`, dz = `(${(z / n).toFixed(4)})`; return `a=${k.toFixed(5)}*(${dx}*p.x+${dz}*p.y)-${(Math.sqrt(9.8 * k) * .85).toFixed(4)}*t;move+=vec3(-${dx}*sin(a)*.8,cos(a),-${dz}*sin(a)*.8)*${h.toFixed(3)};tilt-=vec2(${dx},${dz})*sin(a)*${(h * k).toFixed(5)};`; }).join('\n  ')}
  move*=fade;tilt*=fade;}`;
// rings that are close together near the arena and far apart out at the horizon
function seaGeo() {
  const g = new THREE.RingGeometry(0, 1, 224, 150), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y), k = r ? (r * 125 + 265 * Math.pow(r, 7)) / r : 0;
    p.setXYZ(i, x * k, 0, -y * k);
  }
  return g;
}

// the net of light under water: one small tiling picture, painted afresh each frame there is water about
const FLAT = { q: null };
function paintFlat(mat, rt) {
  if (!FLAT.q) FLAT.q = new FullScreenQuad();
  FLAT.q.material = mat;
  renderer.setRenderTarget(rt);
  FLAT.q.render(renderer);
}
const CAUS = { rt: null, m: null };
function readyCaustics() {
  if (CAUS.rt) return;
  CAUS.rt = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  CAUS.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: FLAT_VERT, fragmentShader: `precision highp float;varying vec2 vUv;uniform float t;
   void main(){vec2 p=vUv*6.28318-250.,i=p;float c=1.;
    for(int n=0;n<5;n++){float s=t*.55*(1.-3.5/float(n+1))+23.;i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005)));}
    c=1.17-pow(c/5.,1.4);gl_FragColor=vec4(vec3(min(pow(abs(c),8.)*1.3,2.)),1.);}` });
  LIT.uCaus.value = CAUS.rt.texture;
}
// Light thrown onto stone: under the water, where the sun reaches it, and shimmering on walls just above it
const CAUSTICS = `
  #if NUM_DIR_LIGHTS > 0
  for(int i=0;i<4;i++){vec4 o=uPool[i];if(o.z<=0.)continue;
   vec2 d2=abs(vWp.xz-o.xy)-o.zw;float d=uPoolY[i].y>.5?length(vWp.xz-o.xy)-o.z:max(d2.x,d2.y),deep=uPoolY[i].x-vWp.y;
   if(d>3.5||deep<-2.8)continue;
   if(deep>0.&&d<.1){float c=texture2D(uCaus,(vWp.xz+uSunW.xz/max(uSunW.y,.25)*deep)*.27).r;reflectedLight.directDiffuse*=.55;reflectedLight.indirectDiffuse*=.8;reflectedLight.directSpecular+=directLight.color*material.diffuseColor*c*exp(-deep*.3)*.42;}
   else if(deep<=0.){float c=texture2D(uCaus,(vWp.xz*vec2(1.,.8)+vWp.y*vec2(.5,-.9))*.2).r;reflectedLight.directSpecular+=directionalLights[0].color*material.diffuseColor*c*(1.-saturate(-deep/2.8))*(1.-saturate(d/3.5))*(1.-.8*saturate(vWn.y))*.3;}}
  #endif`;

// ---- mirrors. The arena is drawn once more from under the floor, for one height at a time: whichever water, or wet floor, matters most from here.
// It is the first thing to go when a machine is struggling. Water then shows the sky's colours instead
const MIR = { rt: null, cam: null, t: 0, last: -9, of: null, rest: 0, hold: 0, wait: 4, on: 0, up: new THREE.Vector3(0, 1, 0), box: new THREE.Box3() };
const _mf = new THREE.Frustum(), _mm = new THREE.Matrix4(), _mp = v3(), _ml = v3(), _mu = v3();
const FLOOR = { x: 0, z: 0, hx: 60, hz: 60, r: 0, level: () => 0, on: () => WEATHER.uWet.value > .6, floor: true };
let mirBlank = null;
const noMirror = () => mirBlank || (mirBlank = Object.assign(new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1), { needsUpdate: true }));
function pickMirror() {
  let best = null, least = 1e9;
  _mf.setFromProjectionMatrix(_mm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (let i = 0; i <= W.pools.length; i++) {
    const p = W.pools[i] || FLOOR, y = p.level(), up = camera.position.y - y;
    if (!p.on() || up < .15) continue;
    MIR.box.min.set(p.x - p.hx, y - .1, p.z - p.hz);
    MIR.box.max.set(p.x + p.hx, y + .1, p.z + p.hz);
    if (!_mf.intersectsBox(MIR.box)) continue;
    const off = Math.hypot(Math.max(0, Math.abs(camera.position.x - p.x) - p.hx), Math.max(0, Math.abs(camera.position.z - p.z) - p.hz));
    const s = off + up * .6 + (p.floor ? 14 : p.sea ? 4 : 0) - (p === MIR.of ? 3 : 0);
    if (s < least) { least = s; best = p; }
  }
  return best;
}
function drawMirror(dt) {
  const q = QUAL[Q].mir, u = LIT;
  // Each time the machine cannot keep up they stay away for twice as long, so they never blink on and off. They fade in, too
  if (LOAD.k > .45) { if (!MIR.hold) MIR.wait = Math.min(64, MIR.wait * 2); MIR.hold = MIR.wait; } else MIR.hold = Math.max(0, MIR.hold - dt);
  const p = q && !ROOM.on && !MIR.hold ? pickMirror() : null;
  if (!p) { MIR.of = null; MIR.on = 0; u.uMirOn.value = 0; u.uMir.value = noMirror(); return; }
  MIR.on = Math.min(1, MIR.on + dt * 2);
  // Every other frame at most, no more often than REDRAW allows, and never one that also draws the shadows, so that no frame has to do both. It remembers where it was taken from, so it still lines up
  if (p === MIR.of && Q < 3 && (renderer.shadowMap.needsUpdate || MIR.last === LOAD.n - 1 || performance.now() - MIR.t < REDRAW)) { u.uMir.value = MIR.rt.texture; u.uMirOn.value = MIR.on; return; }
  MIR.of = p;
  MIR.last = LOAD.n;
  MIR.t = performance.now();
  const d = renderer.getDrawingBufferSize(_v2), w = Math.max(16, Math.round(d.x * q)), h = Math.max(16, Math.round(d.y * q)), y = p.level();
  if (!MIR.rt) MIR.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
  if (MIR.rt.width !== w || MIR.rt.height !== h) MIR.rt.setSize(w, h);
  const cam = MIR.cam || (MIR.cam = new THREE.PerspectiveCamera());
  camera.updateMatrixWorld();
  _mp.setFromMatrixPosition(camera.matrixWorld);
  _ml.set(0, 0, -1).transformDirection(camera.matrixWorld);
  _mu.set(0, 1, 0).transformDirection(camera.matrixWorld);
  _mp.y = 2 * y - _mp.y; _ml.y *= -1; _mu.y *= -1;
  cam.position.copy(_mp); cam.up.copy(_mu); cam.lookAt(_ml.add(_mp));
  cam.updateMatrixWorld(true);
  cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  cam.projectionMatrix.copy(camera.projectionMatrix);
  cam.projectionMatrix.elements[8] *= -1;   // the menus shift the picture sideways, and a mirror shifts it the other way
  _mm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  clipAt(cam, { n: MIR.up, p: _mp.set(0, y + .05, 0) });
  // it cannot be looked at while it is being painted, and in first person your own body is put back for it
  u.uMirOn.value = 0; u.uMir.value = noMirror();
  const mine = me && !me.dead ? me.model : null, was = mine && mine.root.visible, ghost = mine && mine.ghosted, arms = FPV.m && FPV.m.root, armsWere = arms && arms.visible;
  if (mine && FPV.on) { mine.root.visible = true; if (ghost) mine.ghost(false); }
  if (arms) arms.visible = false;
  for (const o of DOORS) { o.wasLive = o.m.uniforms.live.value; o.m.uniforms.live.value = 0; }
  const old = renderer.getRenderTarget(), sh = renderer.shadowMap, auto = sh.autoUpdate, due = sh.needsUpdate;
  sh.autoUpdate = sh.needsUpdate = false;
  if (p.sea) seaMesh.visible = false;   // or its own crests would stand in the way
  u.uPlain.value = 1;   // nobody sees the grain of stone in a reflection
  TINY.px = 3;
  renderer.setRenderTarget(MIR.rt);
  renderer.clear();
  renderer.render(scene, cam);
  u.uPlain.value = 0;
  TINY.px = EASE.tiny[easeNow()];
  renderer.setRenderTarget(old);
  sh.autoUpdate = auto; sh.needsUpdate = due;
  if (p.sea) seaMesh.visible = true;
  for (const o of DOORS) o.m.uniforms.live.value = o.wasLive;
  if (mine && FPV.on) { mine.root.visible = was; if (ghost) mine.ghost(true); }
  if (arms) arms.visible = armsWere;
  u.uMirVP.value.copy(_mm);
  u.uMir.value = MIR.rt.texture; u.uMirOn.value = MIR.on; u.uMirY.value = y;
}
// what the shaders need to know this frame, before anything is drawn
function stepLighting(dt) {
  const s = skyNow(), u = LIT;
  u.uSunW.value.copy(sun.position).sub(sun.target.position).normalize();
  u.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity * .2);
  u.uSkyT.value.set(s.top); u.uSkyL.value.set(s.low);
  let n = 0;
  if (!ROOM.on) for (const p of W.pools) if (n < 4 && p.on()) { u.uPool.value[n].set(p.x, p.z, p.hx, p.hz); u.uPoolY.value[n++].set(p.level(), p.r ? 1 : 0); }
  for (let i = n; i < 4; i++) u.uPool.value[i].set(0, 0, 0, 0);
  if (n && Q > 0) { const old = renderer.getRenderTarget(); CAUS.m.uniforms.t.value = WIND.value % 600; paintFlat(CAUS.m, CAUS.rt); renderer.setRenderTarget(old); }
}

// the i-th brightest of the lights that spells and torches use, without making a new list every frame
const _bright = [];
function brightest(i) {
  if (!i) { _bright.length = 0; for (const o of LIGHTS) if (o.l.intensity > 1) { let k = _bright.length; while (k && _bright[k - 1].intensity < o.l.intensity) k--; _bright.splice(k, 0, o.l); } }
  return _bright[i] || null;
}

// ---- mist and corner shading, worked out at half size from the depth of the finished picture, then laid over it
const FROM_DEPTH = `uniform sampler2D tDepth;uniform mat4 uPI,uCW;uniform vec2 uPix;
 vec3 viewAt(vec2 u){vec4 p=uPI*vec4(vec3(u,texture2D(tDepth,u).r)*2.-1.,1.);return p.xyz/p.w;}
 uniform float uPh;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))+uPh);}`;
function makeAir(w, h) {
  const q = QUAL[Q], rt = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const flat = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: FLAT_VERT, fragmentShader: 'precision highp float;varying vec2 vUv;' + fragmentShader });
  const cam = { tDepth: { value: null }, uPI: { value: new THREE.Matrix4() }, uCW: { value: new THREE.Matrix4() }, uPix: { value: new THREE.Vector2() }, uPh: { value: 0 } };
  const A = { s: rt() }, G = { s: rt() }, both = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, count: 2 }), F = { r: rt(), s: rt() };
  // corners: how much of the space just above a surface is filled by other surfaces
  const corners = flat(Object.assign({ uScale: { value: 1 }, tCol: { value: null } }, cam), `layout(location=0) out highp vec4 oA;layout(location=1) out highp vec4 oG;${FROM_DEPTH}uniform float uScale;uniform sampler2D tCol;
   void main(){oG=vec4(0.);if(texture2D(tDepth,vUv).r>=1.){oA=vec4(1.,900.,0.,1.);return;}
    vec3 p=viewAt(vUv);vec2 x=vec2(uPix.x,0.),y=vec2(0.,uPix.y);
    vec3 a=viewAt(vUv+x)-p,b=p-viewAt(vUv-x),c=viewAt(vUv+y)-p,d=p-viewAt(vUv-y);
    vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    float R=.9,far=-p.z,px=min(R*uScale/far,.16),j=ign(gl_FragCoord.xy)*6.2832,s=0.;
    for(int i=0;i<${q.air};i++){float k=(float(i)+.5)/${q.air}.,g=j+float(i)*2.39996;vec3 v=viewAt(vUv+vec2(cos(g)*uPix.x/uPix.y,sin(g))*k*px)-p;float l=dot(v,v),f=max(0.,1.-l/(R*R));s+=f*f*max(0.,dot(v,n)/sqrt(l+1e-4)-.12);}
    float o=max(0.,1.-s*3.2/${q.air}.);oA=vec4(mix(o,1.,smoothstep(45.,80.,far)),far,0.,1.);
    ${q.gi ? `{float W=3.2,pw=min(W*uScale/far,.3);vec3 g=vec3(0.);   // what those surfaces give off, from further away: a red wall reddens the floor
     for(int i=0;i<${q.gi};i++){float k=sqrt((float(i)+.5)/${q.gi}.),h=j+1.3+float(i)*2.39996;vec2 u=vUv+vec2(cos(h)*uPix.x/uPix.y,sin(h))*k*pw;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;vec3 v=viewAt(u)-p;float l=dot(v,v),f=max(0.,1.-l/(W*W));
      vec3 c=texture2D(tCol,u).rgb;if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))continue;g+=min(c,vec3(5.))*f*max(0.,dot(v,n)/sqrt(l+1e-3)-.05);}
     oG=vec4(g*2.2/${q.gi}.*(1.-smoothstep(35.,60.,far)),1.);}` : ''}}`);
  corners.glslVersion = THREE.GLSL3;
  // mist: walks along the line of sight and asks the shadow map, at each step, whether the sun gets there
  const mist = flat(Object.assign({ nz: NZ, uSh: { value: null }, uShM: { value: new THREE.Matrix4() }, uSunW: LIT.uSunW, uSun: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uDen: { value: 0 }, uSea: { value: -26 }, uT: { value: 0 }, uLP: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, uLC: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) } }, cam), `
   #include <packing>
   ${FROM_DEPTH}uniform sampler2D nz,uSh;uniform mat4 uShM;uniform vec3 uSunW,uSun,uAmb;uniform float uDen,uT,uSea;uniform vec4 uLP[4];uniform vec3 uLC[4];
   void main(){vec3 o=uCW[3].xyz,e=(uCW*vec4(viewAt(vUv),1.)).xyz-o;float far=length(e);vec3 d=e/far;float L=min(far,64.);if(d.y<-.001&&o.y>uSea)L=min(L,(uSea-o.y)/d.y);float ds=L/${q.mist}.,t=ds*ign(gl_FragCoord.xy);
    float m=dot(d,uSunW),g=.62,ph=.16+.6*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);vec3 c=vec3(0.);float T=1.;
    for(int i=0;i<${q.mist};i++){vec3 p=o+d*t;t+=ds;
     float n=texture2D(nz,p.xz*.011+vec2(uT*.0035,p.y*.02)).r*.65+texture2D(nz,p.xz*.037-vec2(uT*.006,p.y*.03)).r*.35;
     float k=uDen*exp(-max(p.y,-2.)*.24)*(.25+2.6*smoothstep(.36,.68,n));
     vec3 q=(uShM*vec4(p,1.)).xyz;float lit=1.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.)lit=step(q.z-.001,unpackRGBAToDepth(texture2D(uSh,q.xy)));
     float a=exp(-k*ds);c+=T*(1.-a)*(uSun*ph*lit+uAmb);T*=a;}
    // spells light up the air around them
    for(int i=0;i<4;i++){float R=uLP[i].w;if(R<=0.)continue;vec3 v=uLP[i].xyz-o;float b=dot(v,d),h=sqrt(max(dot(v,v)-b*b,.12));if(h>R)continue;float w=1.-h/R;c+=uLC[i]*w*w*(atan((far-b)/h)+atan(b/h))/h;}
    gl_FragColor=vec4(min(c,vec3(8.)),T);}`);
  const smooth = flat({ tIn: { value: null }, tFar: { value: null }, uPix: cam.uPix }, `uniform sampler2D tIn,tFar;uniform vec2 uPix;
   void main(){float z=texture2D(tFar,vUv).g,s=0.;vec4 c=vec4(0.);for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec2 u=vUv+(vec2(x,y)-1.5)*uPix;float w=1./(.02+abs(texture2D(tFar,u).g-z)/(z*.04+.05));c+=texture2D(tIn,u)*w;s+=w;}gl_FragColor=c/s;}`);
  // joins them to the full-size picture, taking each half-size pixel only as far as it is at the same distance
  const join = flat({ tDiffuse: { value: null }, tA: { value: A.s.texture }, tF: { value: F.s.texture }, tG: { value: G.s.texture }, tFar: { value: both.textures[0] }, tDepth: cam.tDepth, uPI: cam.uPI, uPix: cam.uPix, uCW: cam.uCW, uPh: cam.uPh, uA: { value: 1 } }, `uniform sampler2D tDiffuse,tA,tF,tG,tFar;uniform float uA;${FROM_DEPTH}
   void main(){float z=texture2D(tDepth,vUv).r>=1.?900.:-viewAt(vUv).z,s=0.,ao=0.;vec4 f=vec4(0.);vec3 gi=vec3(0.);vec2 b=(floor(vUv/uPix-.5)+.5)*uPix,r=fract(vUv/uPix-.5);
    for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 o=vec2(x,y),u=b+o*uPix;vec2 k=mix(1.-r,r,o);float w=(k.x*k.y+.001)/(.02+abs(texture2D(tFar,u).g-z)/(z*.04+.05));ao+=texture2D(tA,u).r*w;f+=texture2D(tF,u)*w;${q.gi ? 'gi+=texture2D(tG,u).rgb*w;' : ''}s+=w;}
    ao/=s;f/=s;gi/=s;vec3 c=texture2D(tDiffuse,vUv).rgb;if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec3(0.);
    float l=max(c.r,max(c.g,c.b));ao=mix(1.,ao,uA*(1.-smoothstep(.9,2.,l)));   // things that glow keep glowing in a corner
    c*=mix(vec3(ao),vec3(ao)+(1.-ao)*ao*.6*c/(l+.05),.7);
    c+=gi*c/(l+.18)*.85;
    gl_FragColor=vec4(c*f.a+f.rgb,1.);}`);
  const blurry = makeBlur(cam, both.textures[0]);
  // The scene is drawn here, antialiased and with its depth kept. Everything after it works on plain pictures, which are far quicker to fill
  const view = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: upscaling() ? 0 : QUAL[Q].msaa, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
  const joined = upscaling() ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }) : null, up = joined ? makeUpscaler() : null;
  return {
    enabled: true, needsSwap: true, clear: false, renderToScreen: false, view, corners, mist, join, blurry,
    setSize(W2, H2) { const k = upK(), wi = Math.max(16, Math.round(W2 * k)), hi = Math.max(16, Math.round(H2 * k)); view.setSize(wi, hi); if (up) { joined.setSize(wi, hi); up.setSize(W2, H2); } const f = up ? .6 : .5, a = Math.max(8, Math.ceil(wi * f)), b = Math.max(8, Math.ceil(hi * f)); for (const t of [both, A.s, G.s, F.r, F.s]) t.setSize(a, b); cam.uPix.value.set(1 / a, 1 / b); },
    render(r, write) {
      if (up) { shiftCamera(view.width, view.height); findMovers(up.movers); }
      cam.uPh.value = up ? TAA.ph : 0;
      sun.shadow.intensity = up ? TAA.ph : 0;
      drawScene(r, view);
      const s = skyNow(), u = mist.uniforms, map = sun.shadow.map;
      cam.tDepth.value = view.depthTexture;
      cam.uPI.value.copy(camera.projectionMatrixInverse);
      cam.uCW.value.copy(camera.matrixWorld);
      corners.uniforms.uScale.value = camera.projectionMatrix.elements[5] * .5;
      corners.uniforms.tCol.value = view.texture;
      paintFlat(corners, both);
      smooth.uniforms.tFar.value = both.textures[0];
      smooth.uniforms.tIn.value = both.textures[0]; paintFlat(smooth, A.s);
      if (QUAL[Q].gi) { smooth.uniforms.tIn.value = both.textures[1]; paintFlat(smooth, G.s); }
      u.uSh.value = map ? map.texture : null;
      u.uShM.value.copy(sun.shadow.matrix);
      u.uSun.value.copy(sun.color).multiplyScalar(sun.intensity * .3 * (1 - .85 * ECL.k) * (1 - .9 * STORM.k));
      u.uAmb.value.set(s.fog).multiplyScalar(.12 * (1 - .5 * FX.dark));
      u.uDen.value = ROOM.on || !map ? 0 : .0036 * (s.mist ?? 1);
      u.uSea.value = W.seaY;
      u.uT.value = WIND.value;
      for (let i = 0; i < 4; i++) { const l = ROOM.on ? null : brightest(i), v = u.uLP.value[i]; if (!l) { v.w = 0; continue; } v.set(l.position.x, l.position.y, l.position.z, Math.min(l.distance || 12, 14) * .6); const k = Math.min(l.intensity, 160) * .0011; u.uLC.value[i].set(l.color.r * k, l.color.g * k, l.color.b * k); }
      paintFlat(mist, F.r);
      smooth.uniforms.tIn.value = F.r.texture; paintFlat(smooth, F.s);
      join.uniforms.tDiffuse.value = view.texture;
      paintFlat(join, up ? joined : write);
      if (up) { up.draw(joined, view.depthTexture, write); unshiftCamera(); }
    },
    dispose() { if (up) { up.dispose(); joined.dispose(); } for (const t of [view, both, A.s, G.s, F.r, F.s]) t.dispose(); for (const m of [blurry.m, corners, mist, smooth, join]) m.dispose(); }
  };
}

// ---- motion blur: smears what the camera sweeps past. You, and anything close to you, stay sharp
function makeBlur(cam, far) {
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tDiffuse: { value: null }, tFar: { value: far }, uPI: cam.uPI, uCW: cam.uCW, uWas: { value: new THREE.Matrix4() }, uK: { value: 0 } }, vertexShader: FLAT_VERT, fragmentShader: `precision highp float;varying vec2 vUv;uniform sampler2D tDiffuse,tFar;uniform mat4 uPI,uCW,uWas;uniform float uK;
   void main(){float z=texture2D(tFar,vUv).g,k=smoothstep(6.,10.,z);vec4 c=texture2D(tDiffuse,vUv);
    if(k>0.){vec4 p=uPI*vec4(vUv*2.-1.,1.,1.);vec3 v=p.xyz/p.w;v*=min(z,400.)/-v.z;vec4 q=uWas*(uCW*vec4(v,1.));vec2 d=(vUv-(q.xy/q.w*.5+.5))*uK*k;float l=length(d);d*=min(1.,.02/max(l,1e-6));
     if(l>.0008){float n=1.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<11;i++){vec2 u=vUv+d*((float(i)+j)/11.-.5);float w=step(6.,texture2D(tFar,u).g);c+=texture2D(tDiffuse,u)*w;n+=w;}c/=n;}}
    gl_FragColor=c;}` });
  const now = new THREE.Matrix4(), was = v3();
  return {
    m, enabled: true, needsSwap: true, clear: false, renderToScreen: false, setSize() { }, dispose() { },
    // before the frame is drawn: is there anything to smear?
    ready(dt) {
      now.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const jump = was.distanceTo(camera.position) > 4 || !this.seen;   // a cut, a spawn or a teleport is not a movement
      this.enabled = QUAL[Q].blur && save.blur && !jump && screenNow === 'play' && LOAD.k < .6;
      m.uniforms.uK.value = .45 / 60 / Math.max(dt, 1 / 240);
      was.copy(camera.position); this.seen = true;
    },
    done() { m.uniforms.uWas.value.copy(now); },
    render(r, write, read) { m.uniforms.tDiffuse.value = read.texture; paintFlat(m, write); }
  };
}
