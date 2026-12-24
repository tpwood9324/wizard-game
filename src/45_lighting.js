// ============================================================ LIGHTING
// Soft shadows, light through skin and cloth, rim light, water, mirrors, caustics, mist and corner shading.
// Which of these run at each graphics setting is in QUAL, in 10_core.js.

// ---- shared by every material that uses them
const LIT = {
  uMir: { value: null }, uMirVP: { value: new THREE.Matrix4() }, uMirY: { value: 0 }, uMirOn: { value: 0 },   // the mirrored picture, and the height it was taken for
  uPool: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) },    // x, z, half width, half depth (0: no pool)
  uPoolY: { value: Array.from({ length: 4 }, () => new THREE.Vector2()) },   // height of the water, and 1 if it is round
  uCaus: { value: null }, uSunW: { value: new THREE.Vector3(0, 1, 0) }, uThick: { value: 1000 },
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
      float turn = 6.2832 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) );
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
        for ( int i = 0; i < 16; i ++ ) {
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
      return mix( 1.0, saturate( shadow ), shadowIntensity );`);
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
  const c = sun.shadow.camera, range = c.far - c.near;
  sun.shadow.radius = range / (c.right - c.left) * .032;
  LIT.uThick.value = range * 7;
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
    reflectedLight.directSpecular += sC * edge * thru * ( .1 + .6 * saturate( - dot( geometryViewDir, sL ) ) ) * .4; }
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
uniform sampler2D uMir,uCaus;uniform mat4 uMirVP;uniform float uMirY,uMirOn;uniform vec3 uSunW,uSunC,uSkyT,uSkyL;
 vec4 water(vec3 w,vec2 run,float t,float thick,float rough){
  vec2 p=(w.xz-run)*.55;float e=.12;
  float a=fbm(p+t*.11,999.),b=fbm(p*2.3-t*.17+4.,999.);
  vec2 g=vec2(fbm(p+vec2(e,0.)+t*.11,999.)-a,fbm(p+vec2(0.,e)+t*.11,999.)-a)+.5*vec2(fbm(p*2.3+vec2(e,0.)-t*.17+4.,999.)-b,fbm(p*2.3+vec2(0.,e)-t*.17+4.,999.)-b);
  vec3 to=cameraPosition-w;float far=length(to);vec3 V=to/far;
  vec3 N=normalize(vec3(-g.x*rough,1.,-g.y*rough)*vec3(1./(1.+far*.03),1.,1./(1.+far*.03)));
  float F=.03+.97*pow(1.-saturate(dot(N,V)),5.);F*=.8;vec3 R=reflect(-V,N);R.y=abs(R.y);
  vec3 sky=mix(uSkyL,uSkyT,smoothstep(0.,.55,R.y));
  float m=uMirOn*(1.-smoothstep(.08,.2,abs(w.y-uMirY)));
  if(m>0.){vec4 q=uMirVP*vec4(w,1.);vec2 uv=q.xy/q.w*.5+.5+N.xz*vec2(.16,.22);sky=mix(sky,min(texture2D(uMir,clamp(uv,.002,.998)).rgb,vec3(12.)),m);}
  float c=texture2D(uCaus,(w.xz-run*.5)*.2).r;
  vec3 body=mix(vec3(.005,.10,.16),vec3(.03,.36,.42),a)*(.45+.35*uSunC)+vec3(.12,.26,.26)*c*uSunC*.4;
  vec3 glint=uSunC*pow(saturate(dot(R,uSunW)),260.)*2.2;
  float al=clamp(thick+F,0.,1.);
  return vec4(mix(body,sky,F)+glint,al);}`;
const waterUniforms = () => ({ uMir: LIT.uMir, uMirVP: LIT.uMirVP, uMirY: LIT.uMirY, uMirOn: LIT.uMirOn, uCaus: LIT.uCaus, uSunW: LIT.uSunW, uSunC: LIT.uSunC, uSkyT: LIT.uSkyT, uSkyL: LIT.uSkyL });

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
const MIR = { rt: null, cam: null, n: 0, of: null, rest: 0, hold: 0, up: new THREE.Vector3(0, 1, 0), box: new THREE.Box3() };
const _mf = new THREE.Frustum(), _mm = new THREE.Matrix4(), _mp = v3(), _ml = v3(), _mu = v3();
const FLOOR = { x: 0, z: 0, hx: 60, hz: 60, r: 0, level: () => 0, on: () => WEATHER.uWet.value > .6, floor: true };
let mirBlank = null;
const noMirror = () => mirBlank || (mirBlank = Object.assign(new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1), { needsUpdate: true }));
function pickMirror() {
  let best = null, least = 1e9;
  _mf.setFromProjectionMatrix(_mm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const p of [...W.pools, FLOOR]) {
    const y = p.level(), up = camera.position.y - y;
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
  if (LOAD.k > .45) MIR.hold = 4; else MIR.hold = Math.max(0, MIR.hold - dt);
  const p = q && !ROOM.on && !MIR.hold ? pickMirror() : null;
  if (!p) { MIR.of = null; u.uMirOn.value = 0; u.uMir.value = noMirror(); return; }
  if (p === MIR.of && Q < 3 && ++MIR.n % 2) { u.uMir.value = MIR.rt.texture; u.uMirOn.value = 1; return; }   // every other frame. It remembers where it was taken from, so it still lines up
  MIR.of = p;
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
  const live = DOORS.map(o => o.m.uniforms.live.value);
  for (const o of DOORS) o.m.uniforms.live.value = 0;
  const old = renderer.getRenderTarget(), sh = renderer.shadowMap, auto = sh.autoUpdate, due = sh.needsUpdate;
  sh.autoUpdate = sh.needsUpdate = false;
  renderer.setRenderTarget(MIR.rt);
  renderer.clear();
  renderer.render(scene, cam);
  renderer.setRenderTarget(old);
  sh.autoUpdate = auto; sh.needsUpdate = due;
  DOORS.forEach((o, i) => { o.m.uniforms.live.value = live[i]; });
  if (mine && FPV.on) { mine.root.visible = was; if (ghost) mine.ghost(true); }
  if (arms) arms.visible = armsWere;
  u.uMirVP.value.copy(_mm);
  u.uMir.value = MIR.rt.texture; u.uMirOn.value = 1; u.uMirY.value = y;
}
// what the shaders need to know this frame, before anything is drawn
function stepLighting(dt) {
  const s = skyNow(), u = LIT;
  u.uSunW.value.copy(sun.position).sub(sun.target.position).normalize();
  u.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity * .2);
  u.uSkyT.value.set(s.top); u.uSkyL.value.set(s.low);
  const near = W.pools.filter(p => p.on()).map(p => [Math.hypot(Math.max(0, Math.abs(camera.position.x - p.x) - p.hx), Math.max(0, Math.abs(camera.position.z - p.z) - p.hz)), p]).sort((a, b) => a[0] - b[0]);
  u.uPool.value.forEach((v, i) => { const p = near[i] && !ROOM.on ? near[i][1] : null; if (p) { v.set(p.x, p.z, p.hx, p.hz); u.uPoolY.value[i].set(p.level(), p.r ? 1 : 0); } else v.set(0, 0, 0, 0); });
  if (near.length && Q > 0) { const old = renderer.getRenderTarget(); CAUS.m.uniforms.t.value = WIND.value % 600; paintFlat(CAUS.m, CAUS.rt); renderer.setRenderTarget(old); }
}

// ---- mist and corner shading, worked out at half size from the depth of the finished picture, then laid over it
const FROM_DEPTH = `uniform sampler2D tDepth;uniform mat4 uPI,uCW;uniform vec2 uPix;
 vec3 viewAt(vec2 u){vec4 p=uPI*vec4(vec3(u,texture2D(tDepth,u).r)*2.-1.,1.);return p.xyz/p.w;}
 float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
function makeAir(w, h) {
  const q = QUAL[Q], rt = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const flat = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: FLAT_VERT, fragmentShader: 'precision highp float;varying vec2 vUv;' + fragmentShader });
  const cam = { tDepth: { value: null }, uPI: { value: new THREE.Matrix4() }, uCW: { value: new THREE.Matrix4() }, uPix: { value: new THREE.Vector2() } };
  const A = { r: rt(), s: rt() }, F = { r: rt(), s: rt() };
  // corners: how much of the space just above a surface is filled by other surfaces
  const corners = flat(Object.assign({ uScale: { value: 1 } }, cam), `${FROM_DEPTH}uniform float uScale;
   void main(){if(texture2D(tDepth,vUv).r>=1.){gl_FragColor=vec4(1.,900.,0.,1.);return;}
    vec3 p=viewAt(vUv);vec2 x=vec2(uPix.x,0.),y=vec2(0.,uPix.y);
    vec3 a=viewAt(vUv+x)-p,b=p-viewAt(vUv-x),c=viewAt(vUv+y)-p,d=p-viewAt(vUv-y);
    vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    float R=.9,far=-p.z,px=min(R*uScale/far,.16),j=ign(gl_FragCoord.xy)*6.2832,s=0.;
    for(int i=0;i<${q.air};i++){float k=(float(i)+.5)/${q.air}.,g=j+float(i)*2.39996;vec3 v=viewAt(vUv+vec2(cos(g)*uPix.x/uPix.y,sin(g))*k*px)-p;float l=dot(v,v),f=max(0.,1.-l/(R*R));s+=f*f*max(0.,dot(v,n)/sqrt(l+1e-4)-.12);}
    float o=max(0.,1.-s*3.2/${q.air}.);gl_FragColor=vec4(mix(o,1.,smoothstep(45.,80.,far)),far,0.,1.);}`);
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
  const join = flat({ tDiffuse: { value: null }, tA: { value: A.s.texture }, tF: { value: F.s.texture }, tFar: { value: A.r.texture }, tDepth: cam.tDepth, uPI: cam.uPI, uPix: cam.uPix, uCW: cam.uCW, uA: { value: 1 } }, `uniform sampler2D tDiffuse,tA,tF,tFar;uniform float uA;${FROM_DEPTH}
   void main(){float z=texture2D(tDepth,vUv).r>=1.?900.:-viewAt(vUv).z,s=0.,ao=0.;vec4 f=vec4(0.);vec2 b=(floor(vUv/uPix-.5)+.5)*uPix,r=fract(vUv/uPix-.5);
    for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 o=vec2(x,y),u=b+o*uPix;vec2 k=mix(1.-r,r,o);float w=(k.x*k.y+.001)/(.02+abs(texture2D(tFar,u).g-z)/(z*.04+.05));ao+=texture2D(tA,u).r*w;f+=texture2D(tF,u)*w;s+=w;}
    ao/=s;f/=s;vec3 c=texture2D(tDiffuse,vUv).rgb;if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec3(0.);
    float l=max(c.r,max(c.g,c.b));ao=mix(1.,ao,uA*(1.-smoothstep(.9,2.,l)));   // things that glow keep glowing in a corner
    c*=mix(vec3(ao),vec3(ao)+(1.-ao)*ao*.6*c/(l+.05),.7);
    gl_FragColor=vec4(c*f.a+f.rgb,1.);}`);
  return {
    enabled: true, needsSwap: true, clear: false, renderToScreen: false, corners, mist, join,
    setSize(W2, H2) { const a = Math.max(8, Math.ceil(W2 / 2)), b = Math.max(8, Math.ceil(H2 / 2)); for (const t of [A.r, A.s, F.r, F.s]) t.setSize(a, b); cam.uPix.value.set(1 / a, 1 / b); },
    render(r, write, read) {
      const s = skyNow(), u = mist.uniforms, map = sun.shadow.map;
      cam.tDepth.value = read.depthTexture;
      cam.uPI.value.copy(camera.projectionMatrixInverse);
      cam.uCW.value.copy(camera.matrixWorld);
      corners.uniforms.uScale.value = camera.projectionMatrix.elements[5] * .5;
      paintFlat(corners, A.r);
      smooth.uniforms.tFar.value = A.r.texture;
      smooth.uniforms.tIn.value = A.r.texture; paintFlat(smooth, A.s);
      u.uSh.value = map ? map.texture : null;
      u.uShM.value.copy(sun.shadow.matrix);
      u.uSun.value.copy(sun.color).multiplyScalar(sun.intensity * .2);
      u.uAmb.value.set(s.fog).multiplyScalar(.22 * (1 - .5 * FX.dark));
      u.uDen.value = ROOM.on || !map ? 0 : .0036 * (s.mist ?? 1);
      u.uSea.value = W.seaY;
      u.uT.value = WIND.value;
      const L = LIGHTS.filter(o => o.l.intensity > 1).sort((a, b) => b.l.intensity - a.l.intensity);
      for (let i = 0; i < 4; i++) { const l = L[i] && !ROOM.on ? L[i].l : null, v = u.uLP.value[i]; if (!l) { v.w = 0; continue; } v.set(l.position.x, l.position.y, l.position.z, Math.min(l.distance || 12, 14) * .6); const k = Math.min(l.intensity, 160) * .0011; u.uLC.value[i].set(l.color.r * k, l.color.g * k, l.color.b * k); }
      paintFlat(mist, F.r);
      smooth.uniforms.tIn.value = F.r.texture; paintFlat(smooth, F.s);
      join.uniforms.tDiffuse.value = read.texture;
      paintFlat(join, write);
    },
    dispose() { for (const t of [A.r, A.s, F.r, F.s]) t.dispose(); for (const m of [corners, mist, smooth, join]) m.dispose(); }
  };
}
