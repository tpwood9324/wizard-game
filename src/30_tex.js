// ============================================================ TEXTURES
// The stone, cloth, metal and wood are photo scans in textures/, made by tools/make-textures.py. The shader below paints simpler ones,
// which takes some Windows computers over ten seconds. It is only used when the pictures cannot be loaded, for example when index.html is opened on its own.
const NOISE = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+7.1));}
float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 float a=h21(mod(i,per)),b=h21(mod(i+vec2(1,0),per)),c=h21(mod(i+vec2(0,1),per)),d=h21(mod(i+vec2(1,1),per));
 return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm(vec2 p,float per){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p,per);p*=2.;per*=2.;a*=.5;}return s;}
vec3 vor(vec2 p,float per){vec2 i=floor(p),f=fract(p);float d1=9.,d2=9.;float id=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 c=mod(i+g,per);vec2 o=h22(c+3.);float d=length(g+o-f);
 if(d<d1){d2=d1;d1=d;id=h21(c+9.);}else if(d<d2)d2=d;}return vec3(d1,d2-d1,id);}`;
// at run time the layered noise is read from a baked, tiling texture, which is far cheaper than computing it per pixel
const NZ = { value: null };
const RNOISE = NOISE.replace(/float fbm\([\s\S]*?return s;}/, 'uniform sampler2D nz;float fbm(vec2 p,float per){return texture2D(nz,p*.125).r;}');
const TEXGEN = /* glsl */`
precision highp float;varying vec2 vUv;uniform int kind,mode;uniform float px;
${NOISE}
// returns height in x, cell id in y, extra mask in z
vec3 H(vec2 u){
 if(kind==0){ // flagstones
  vec2 g=u*vec2(3.,3.);float row=floor(g.y);g.x+=.37*row+.3*h21(vec2(row,4.));vec2 c=vec2(mod(floor(g.x),3.),row);vec2 f=fract(g);
  float id=h21(c+2.);float w=.035+.02*fbm(u*16.,16.);
  vec2 e=min(f,1.-f);float d=min(e.x,e.y);
  float edge=smoothstep(w*.4,w*2.4,d+.02*(fbm(u*24.,24.)-.5));
  vec3 v=vor(u*7.+.3*fbm(u*8.,8.),7.);float crack=smoothstep(.0,.035,v.y+.06*step(.35,h21(c+11.)));
  float h=edge*(.62+.2*id)+.2*fbm(u*12.,12.)*edge+.07*fbm(u*48.,48.);h*=mix(.78,1.,crack);
  return vec3(h,id,1.-edge*crack);}
 if(kind==1){ // cut blocks
  vec2 g=u*vec2(3.,6.);float row=floor(g.y);g.x+=.5*mod(row,2.);vec2 c=vec2(mod(floor(g.x),3.),row);vec2 f=fract(g);vec2 e=min(f,1.-f)*vec2(2.,1.);float d=min(e.x,e.y);
  float id=h21(c+1.);float edge=smoothstep(.03,.13,d+.09*(fbm(u*20.,20.)-.5));
  float pit=smoothstep(.62,.75,fbm(u*28.+id*9.,28.));
  return vec3(edge*(.6+.25*id)+.25*fbm(u*9.+c*.0,9.)*edge+.06*fbm(u*60.,60.)-.16*pit*edge,id,1.-edge);}
 if(kind==2){ // cliff rock
  float a=fbm(u*5.,5.);float r=1.-abs(2.*fbm(u*6.+a*1.,6.)-1.);float s=vn(vec2(u.y*18.+a*6.,1.),18.);vec3 v=vor(u*6.+a*.6,6.);
  return vec3(.45*r+.25*s+.35*smoothstep(0.,.25,v.y)+.12*fbm(u*40.,40.),v.z,1.-smoothstep(0.,.12,v.y));}
 if(kind==3){ // woven cloth
  vec2 p=u*64.;float wv=sin(p.x*6.2832)*.5+.5,wu=sin(p.y*6.2832)*.5+.5;float ck=mod(floor(p.x)+floor(p.y),2.);
  return vec3(mix(wv,wu,ck)*.35+.5*fbm(u*5.,5.)+.15*fbm(u*40.,40.),fbm(u*3.,3.),0.);}
 if(kind==4){ // beaten metal
  vec3 v=vor(u*14.,14.);return vec3(.55+.3*v.x+.12*fbm(u*32.,32.),v.z,smoothstep(.55,.8,fbm(u*6.,6.)));}
 if(kind==5){ // wood
  float n=fbm(u*vec2(3.,2.),1.);float g=fbm(vec2(u.x*32.,u.y*3.),32.);float k=sin((u.x*10.+g*1.6)*6.2832)*.5+.5;
  return vec3(.4+.35*k+.25*g,n,0.);}
 // marble
 float a=fbm(u*4.,4.);float m=abs(2.*fbm(u*4.+a*2.,4.)-1.);vec3 v=vor(u*3.+a*.5,3.);
 return vec3(.8+.06*fbm(u*40.,40.)-.12*(1.-smoothstep(0.,.018,v.y)),smoothstep(.0,.3,m)*.7+.3,(1.-smoothstep(0.,.016,v.y))*.6);
}
void main(){
 vec3 h=H(vUv);vec3 o;
 if(mode==1){float s=kind==3?1.6:kind==6?1.4:kind==4?1.6:3.4;float hx=H(vUv+vec2(px,0)).x-H(vUv-vec2(px,0)).x,hy=H(vUv+vec2(0,px)).x-H(vUv-vec2(0,px)).x;
  o=normalize(vec3(-hx*s,-hy*s,px*8.+.12))*.5+.5;gl_FragColor=vec4(o,1.);return;}
 if(mode==0){
  float f=fbm(vUv*10.+3.,10.);
  if(kind==0)o=mix(vec3(.64,.6,.55),vec3(.84,.8,.74),h.y)*(.8+.45*f)*mix(1.,.5,h.z);
  else if(kind==1)o=mix(vec3(.52,.48,.44),vec3(.74,.7,.63),h.y)*(.78+.5*f)*mix(1.,.6,h.z);
  else if(kind==2)o=mix(vec3(.4,.37,.36),vec3(.66,.6,.55),h.x)*(.7+.5*f)*mix(1.,.55,h.z);
  else if(kind==3)o=vec3(.78+.3*h.x*h.y+.12*f);
  else if(kind==4)o=vec3(.85+.15*h.y)*mix(1.,.62,h.z);
  else if(kind==5)o=mix(vec3(.3,.18,.1),vec3(.62,.42,.26),h.x)*(.7+.5*h.y);
  else o=mix(vec3(.66,.63,.6),vec3(.86,.83,.78),h.y)*(.86+.22*f)*mix(1.,.5,h.z);
  gl_FragColor=vec4(o*o*mix(1.,1.1,f),1.);return;}
 float ro=kind==0?mix(.82,.96,h.z)-.18*h.x:kind==1?.88:kind==2?.92:kind==3?.9:kind==4?mix(.26,.55,h.z)+.1*h.y:kind==5?.72:mix(.42,.7,h.z);
 float ao=kind==3||kind==4?1.:mix(.5,1.,smoothstep(.05,.55,h.x));
 gl_FragColor=vec4(ao,ro,kind==4?1.:0.,1.);
}`;
const TEX = {}, TEX_NAMES = ['flag', 'block', 'rock', 'cloth', 'metal', 'wood', 'marble', 'bark', 'turf', 'grit'], TEX_MAPS = ['map', 'normalMap', 'orm'];
const FLAT_VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
// these also come in twice the size, for Ultra
const TEX_HI = /^(flag|block|rock|marble|turf|grit)-(map|normalMap)$/;
async function texPicture(name) {
  const im = new Image(), hi = Q > 2 && TEX_HI.test(name);
  im.src = 'textures/' + (hi ? 'hi/' : '') + name + '.avif';
  await im.decode();
  const size = hi ? 2048 : Q >= 2 ? 1024 : 512;
  return createImageBitmap(im, { colorSpaceConversion: 'none', premultiplyAlpha: 'none', resizeWidth: size, resizeHeight: size, resizeQuality: 'high' });
}
// asked for at once, so they arrive while the rest is being set up
const texPictures = Promise.all(TEX_NAMES.map(n => Promise.all(TEX_MAPS.map(m => texPicture(n + '-' + m))))).catch(e => { console.info('Painting the textures instead: ' + e.message); return null; });
async function loadTextures(r) {
  bakeNoise(r);
  const late = new Promise(done => setTimeout(done, 20000, null)), all = await Promise.race([texPictures, late]);
  if (!all) { makeTextures(r); return; }
  TEX_NAMES.forEach((n, k) => {
    TEX[n] = {};
    TEX_MAPS.forEach((m, i) => {
      const t = TEX[n][m] = new THREE.Texture(all[k][i]);
      t.flipY = false;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = i === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = Q >= 2 ? 8 : 4;
      t.needsUpdate = true;
      r.initTexture(t);
      packTexture(r, t, i === 0);
    });
  });
}
// the layered noise that skies, water and weathering read
function bakeNoise(r) {
  const mat = new THREE.ShaderMaterial({ vertexShader: FLAT_VERT, fragmentShader: `precision highp float;varying vec2 vUv;${NOISE}void main(){gl_FragColor=vec4(vec3(fbm(vUv*8.,8.)),1.);}`, depthTest: false, depthWrite: false });
  const sc = new THREE.Scene(), cam = new THREE.Camera(), o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  o.frustumCulled = false;
  sc.add(o);
  const rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false });
  r.setRenderTarget(rt);
  r.render(sc, cam);
  r.setRenderTarget(null);
  NZ.value = rt.texture;
  mat.dispose();
}
function makeTextures(r) {
  const size = Q >= 2 ? 1024 : 512;
  const mat = new THREE.ShaderMaterial({ uniforms: { kind: { value: 0 }, mode: { value: 0 }, px: { value: 1 / size } }, vertexShader: FLAT_VERT, fragmentShader: TEXGEN, depthTest: false, depthWrite: false });
  const sc = new THREE.Scene(), cam = new THREE.Camera(); sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); sc.children[0].frustumCulled = false;
  TEX_NAMES.forEach((n, k) => {
    TEX[n] = {};
    TEX_MAPS.forEach((m, i) => {
      const rt = new THREE.WebGLRenderTarget(size, size, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, colorSpace: i === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace, anisotropy: Q >= 2 ? 8 : 4 });
      mat.uniforms.kind.value = n === 'bark' ? 5 : k > 7 ? 2 : k; mat.uniforms.mode.value = i;
      r.setRenderTarget(rt); r.render(sc, cam); TEX[n][m] = rt.texture;
    });
  });
  r.setRenderTarget(null); mat.dispose();
}
function pbr(n, color, o = {}) {
  const t = TEX[n];
  return new THREE.MeshStandardMaterial(Object.assign({ map: t.map, normalMap: t.normalMap, roughnessMap: t.orm, aoMap: t.orm, metalnessMap: n === 'metal' ? t.orm : null, metalness: n === 'metal' ? 1 : 0, roughness: 1, color }, o));
}
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function cvTex(w, h, f, srgb = true) { const t = new THREE.CanvasTexture(cv(w, h, f)); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// Weathering added to the arena stone: large-scale colour drift, grime, moss or snow on top faces, standing water that mirrors the sky
const WEATHER = { nz: NZ, uSnow: { value: 0 }, uMossC: { value: new THREE.Color('#56602c') }, uMossA: { value: .8 }, uWet: { value: 1 }, uHole: { value: Array.from({ length: 10 }, () => new THREE.Vector3()) }, uCor: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, uCT: { value: 0 }, uBA: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uBB: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uBC: { value: Array.from({ length: 6 }, () => new THREE.Vector2()) }, uAO: { value: null }, uAS: { value: 80 } };
// Holes blasted in the map. A hole is a mouth, an axis into the stone, a radius and a depth: see 51_bores.js, where boreEdge is the same sum.
// boreAt gives 0 to 1 inside a hole and more than 1 outside it, and heat is how hot its edge still is
const BORE_GLSL = `uniform vec4 uBA[6],uBB[6];uniform vec2 uBC[6];
      float boreAt(vec3 p,out float heat){float best=9.;heat=0.;for(int i=0;i<6;i++){float r=uBA[i].w;if(r<=0.)continue;vec3 d=p-uBA[i].xyz,x=uBB[i].xyz;float u=dot(d,x);if(u<-.8||u>uBB[i].w)continue;
       float up=step(.5,abs(x.y)),l=mix(d.x*x.z-d.z*x.x,d.x,up),v=mix(d.y,d.z,up);if(max(abs(l),abs(v))>r*2.)continue;float n=mix(pow(pow(abs(l),3.5)+pow(abs(v),3.5),1./3.5),length(vec2(l,v)),up),a=atan(v,l),s=uBC[i].y;
       float q=n/(r*(1.+.05*sin(5.*a+s)+.035*sin(9.*a-2.*s+u*1.3)+.02*sin(17.*a+u*3.+s)));if(q<best){best=q;heat=uBC[i].x;}}return best;}`;
// Metal that has stood outside: rust and green tarnish in patches and in streaks that run down, dull where they are and still bright between.
// It goes by the place on the piece itself (vRp), not in the arena, so that it stays put on blades, lifts and gears while they move
const RUST = `{vec3 p=vRp;vec2 q=vec2(p.x+p.z,p.y);
      float a=texture2D(nz,q*.11).r*.55+texture2D(nz,q*vec2(.5,.09)+3.).r*.45,b=texture2D(nz,q*.9).r,r=smoothstep(.47,.62,a+(b-.5)*.35),g=smoothstep(.45,.62,texture2D(nz,q*vec2(.31,.12)+7.).r);
      vec3 c=mix(mix(vec3(.07,.028,.014),vec3(.30,.11,.035),b),mix(vec3(.05,.13,.10),vec3(.16,.36,.28),b),g*.75);
      c=mix(c,vec3(.5,.58,.66),uSnow*.5*r);
      diffuseColor.rgb=mix(diffuseColor.rgb*mix(.62,1.08,smoothstep(.3,.6,b)),c,r*.85);metalnessFactor*=1.-r*.88;roughnessFactor=mix(clamp(roughnessFactor*mix(.7,1.25,b),.12,1.),.86,r);}`;
// lets a plain material be cut by holes too. rust: weathers it as well
function borable(m, rust = false) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uBA: WEATHER.uBA, uBB: WEATHER.uBB, uBC: WEATHER.uBC, nz: NZ, uSnow: WEATHER.uSnow, uProbe: PROBE.u });
    if (rust) s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', nearEnv('vBp'));
    if (rust) s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + RUST);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vBp;${rust ? 'varying vec3 vRp;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvBp=(modelMatrix*vec4(transformed,1.)).xyz;${rust ? 'vRp=transformed;' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vBp;${rust ? 'varying vec3 vRp;uniform sampler2D nz;uniform float uSnow;' : ''}${BORE_GLSL}`).replace('#include <map_fragment>', '#include <map_fragment>\n{float bh;if(boreAt(vBp,bh)<1.)discard;}');
  };
  m.customProgramCacheKey = () => 'borable' + (rust ? 'r' : '');
  return m;
}
function weathered(m, amt = 1) {
  const deep = QUAL[Q].deep && ['flag', 'block', 'rock'].find(n => m.map === TEX[n].map);   // the scans of these have a height, so that you look into the gaps between stones
  const fine = QUAL[Q].fine;   // close up, noise adds grain that the pictures are too coarse for: small bumps, and patches that shine more or less
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, WEATHER, LIT, { uMk: MARKS_ON.uMk, uMs: MARKS_ON.uMs, uMn: MARKS_ON.uMn, uProbe: PROBE.u });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
      #else
      vWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp;varying vec3 vWn;uniform float uSnow,uMossA,uWet;uniform vec3 uMossC;uniform vec3 uHole[10];uniform vec4 uCor[4];uniform float uCT,uAS;uniform sampler2D uAO;float wetM,covM,corM,corV,borH;${RNOISE}${BORE_GLSL}
      uniform sampler2D uMir,uCaus;uniform mat4 uMirVP;uniform float uMirY,uMirOn;uniform vec4 uPool[4];uniform vec2 uPoolY[4];uniform vec3 uSunW;
#define SHARP ${upscaling() ? '-.6' : '0.'}
      vec3 fineN;float fineK;uniform float uBio,uPlain;float fineAt(vec2 p,vec2 a,vec2 b){return textureGrad(nz,p*.125,a*.125,b*.125).r;}uniform vec3 uBioC;${BOUNCE_VARS}${MARK_VARS}`)
      .replace('#include <envmap_physical_pars_fragment>', nearEnv('vWp'))
      .replace('#include <uv_pars_fragment>', `#include <uv_pars_fragment>
      vec2 ownUv(){return vMapUv;}vec2 pUv;
      #define vMapUv pUv
      #define vRoughnessMapUv pUv
      #define vAoMapUv pUv`)
      .replace('#include <aomap_fragment>', THREE.ShaderChunk.aomap_fragment.replace('texture2D( aoMap, vAoMapUv )', 'texelRoughness'))   // it is the same picture, read once already
      .replace('#include <roughnessmap_pars_fragment>', '')
      .replace('#include <map_pars_fragment>', `#include <map_pars_fragment>
      uniform sampler2D roughnessMap;`)
      .replace('#include <map_fragment>', `pUv=ownUv();
      ${deep ? `{vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),n=normalize(vNormal);vec2 s=dFdx(pUv),t=dFdy(pUv);vec3 b1=cross(b,n),a1=cross(n,a);float det=dot(a,b1),far=length(vViewPosition),k=(1.-smoothstep(9.,18.,far))*(1.-uPlain);
       if(k>0.&&abs(det)>1e-12){vec3 V=vViewPosition/far;vec2 dir=vec2(dot(V,b1*s.x+a1*t.x),dot(V,b1*s.y+a1*t.y))/det/max(abs(dot(V,n)),.3)*k*${{ flag: '.035', block: '.06', rock: '.07' }[deep]};vec2 o=pUv;
        float h=textureGrad(roughnessMap,o,s,t).b;pUv=o-dir*(1.-h);h=mix(h,textureGrad(roughnessMap,pUv,s,t).b,.6);pUv=o-dir*(1.-h);h=mix(h,textureGrad(roughnessMap,pUv,s,t).b,.5);pUv=o-dir*(1.-h);}}` : ''}
      ${THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, SHARP )')}
      if(vWp.y<.02&&vWp.y>-3.06)for(int i=0;i<10;i++)if(uHole[i].z>0.&&length(vWp.xz-uHole[i].xy)<uHole[i].z)discard;
      float borQ=boreAt(vWp,borH);if(borQ<1.)discard;borQ=1.-smoothstep(1.,1.5,borQ);borH*=borQ*borQ*borQ;
      {vec2 q=vWp.xz+vWp.y*.7;float n=fbm(q*.13+7.,999.),n2=fbm(q*.7+3.,999.);float up=smoothstep(.55,.9,vWn.y);
       diffuseColor.rgb*=mix(.72,1.22,n)*mix(vec3(1.06,1.,.93),vec3(.93,1.,1.06),n2);
       float lum=dot(diffuseColor.rgb,vec3(.333));
       covM=mix(smoothstep(.56,.72,n*.6+n2*.5)*(.35+.65*up),smoothstep(.42,.56,n*.55+n2*.45+.1*lum)*up,uSnow)*${amt.toFixed(2)};
       vec3 cov=mix(uMossC*(.5+1.1*n2)*(.5+2.*lum),vec3(.78,.86,.96),uSnow);
       diffuseColor.rgb=mix(diffuseColor.rgb,cov,covM*mix(uMossA,.95,uSnow));
       diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,.9,abs(vWp.y)+up));
       {float oc=texture2D(uAO,vWp.xz/uAS+.5).r;float lo=1.-smoothstep(.02,1.3,abs(vWp.y));diffuseColor.rgb*=1.-oc*lo*mix(.28,.62,up);}
       wetM=uWet*up*smoothstep(.55,.62,fbm(q*.21+31.,999.))*(1.-covM)*${amt.toFixed(2)};
       diffuseColor.rgb*=mix(1.,.5,wetM);
       corM=corV=0.;for(int i=0;i<4;i++)if(uCor[i].w>0.){float d=length(vWp.xz-uCor[i].xy)+(fbm(q*.35+3.,999.)-.5)*5.;corM=max(corM,(1.-smoothstep(uCor[i].z-1.2,uCor[i].z,d))*uCor[i].w);}
       ${Q > 0 ? MARK_GLSL : 'mHot=mIce=mCr=0.;'}
       if(corM>0.){vec2 z=q*.42+fbm(q*.3,999.)*1.4;float v1=pow(max(0.,1.-abs(2.*fbm(z,999.)-1.)),13.),v2=pow(max(0.,1.-abs(2.*fbm(z*2.3+5.,999.)-1.)),11.);float pu=.55+.45*sin(uCT*2.4+n*9.);corV=(v1+v2*.45)*pu*corM;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.012,.018)*(1.+lum),corM*.95);wetM=mix(wetM,.35*up,corM);covM*=1.-corM;}
       diffuseColor.rgb*=1.-.82*borQ;wetM*=1.-borQ;covM*=1.-borQ;}
      fineN=vec3(0.);fineK=.5;
      ${fine ? `{vec2 q=vMapUv*20.,gx=dFdx(q),gy=dFdy(q),sx=gx*.31,sy=gy*.31;float near=(1.-smoothstep(12.,30.,length(vViewPosition)))*(1.-uPlain);
       if(near>0.){float a=fineAt(q,gx,gy),b=fineAt(q*.31+5.,sx,sy);   // far away none of this is worked out at all
       fineN=vec3(vec2(fineAt(q+vec2(.04,0.),gx,gy)-a,fineAt(q+vec2(0.,.04),gx,gy)-a)*5.+vec2(fineAt(q*.31+vec2(5.04,5.),sx,sy)-b,fineAt(q*.31+vec2(5.,5.04),sx,sy)-b)*4.,0.)*near;
       fineK=mix(.5,a*.5+b*.5,near);diffuseColor.rgb*=mix(1.,${(1 - .1 * amt).toFixed(2)}+${(.18 * amt).toFixed(2)}*smoothstep(.25,.7,fineK),near);}}` : ''}`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.95,.025,.05)*corV+vec3(2.6,.62,.07)*borH;\n' + MARK_LIGHT + '{float g=fbm(vWp.xz*2.1+vWp.y*1.7,999.),d=fbm(vWp.xz*9.+vWp.y*7.,999.);totalEmissiveRadiance+=uBioC*uBio*covM*(1.-uSnow)*(smoothstep(.5,.72,g)*.35+smoothstep(.6,.78,d)*1.6)*(.55+.45*sin(uCT*1.1+vWp.x*.35+vWp.z*.27));}')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(fineK-.5)*.7,.12,1.);roughnessFactor=mix(roughnessFactor,.07,wetM);roughnessFactor=mix(roughnessFactor,.95,covM);roughnessFactor=mix(roughnessFactor,.16+.3*mCr,mIce);')
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP_TANGENTSPACE
      {vec3 mapN=texture2D(normalMap,pUv,SHARP).xyz*2.-1.;mapN.xy=mapN.xy*normalScale-fineN.xy;normal=normalize(tbn*mapN);}
      #endif
      normal=normalize(mix(normal,nonPerturbedNormal,max(wetM*.96,covM*uSnow*.7)));`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      {float k=wetM*uMirOn*(1.-smoothstep(.1,.2,abs(vWp.y-uMirY)));if(k>.01){vec4 q=uMirVP*vec4(vWp,1.);radiance=mix(radiance,min(texture2D(uMir,clamp(q.xy/q.w*.5+.5,.002,.998)).rgb,vec3(12.)),k);}
       material.specularColor=mix(material.specularColor,vec3(.11),wetM);}`)
      .replace('#include <lights_fragment_end>', BOUNCE('vWp', 'vWn') + '#include <lights_fragment_end>' + (Q > 0 ? CAUSTICS : ''));
  };
  m.customProgramCacheKey = () => 'weather' + amt + (fine ? 'f' : '') + (Q > 0 ? 'c' : '') + (deep || '') + (upscaling() ? 'u' : '');
  return m;
}
