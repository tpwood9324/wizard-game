// ============================================================ WHAT HOLDS YOU
// Every spell that pins somebody in place shows its own hold around them, for exactly as long as they are held.
// Druids keep their roots (rootFx in 80_game.js). None of this touches damage or how long a hold lasts.
//
// Each entry makes the hold once, with the victim's feet at 0,0,0, and returns { o, pose }.
// pose(shut, t): shut goes from 0 (open) to 1 (closed tight) and back again at the end. t: seconds since it took hold

const holdMetal = () => lkMat('hdMet', () => new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .85, roughness: .34 }));
const holdSolid = () => lkMat('hdSol', () => new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .05, roughness: .5 }));
const holdGlow = (k, col, hdr) => lkMat('hdGlo' + k, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(hdr) }));
const holdMesh = (k, make, m) => { const o = new THREE.Mesh(lkGeo('hd' + k, make), m); o.castShadow = !m.isMeshBasicMaterial; return o; };
// a loop round the body: r wide, at height y, leaning by tilt toward the angle turn
const holdLoop = (r, y, thick, tilt, turn) => new THREE.TorusGeometry(r, thick, 7, 40).rotateX(Math.PI / 2 + tilt).rotateY(turn).translate(0, y, 0);

const HOLDS = {
  // ---- Artificer: steel jaws shut on both shins, chained to a stake
  snaptrap() {
    const o = new THREE.Group(), R = .74, steel = '#aeb6bf', dark = '#4a4f57', L = [];
    const jaw = () => {
      const J = [dyed(new THREE.TorusGeometry(R, .05, 8, 30, Math.PI).rotateX(Math.PI / 2), steel)];
      for (let i = 0; i < 9; i++) {
        const a = (i + .5) / 9 * Math.PI;
        J.push(dyed(new THREE.ConeGeometry(.06, .24, 4).translate(0, .12, 0).rotateX(-.5).rotateY(Math.PI / 2 - a + Math.PI).translate(Math.cos(a) * R, .02, Math.sin(a) * R), '#e8edf2'));
      }
      return mergeGeometries(J);
    };
    const front = holdMesh('Jaw', jaw, holdMetal()), back = holdMesh('Jaw', jaw, holdMetal()), turned = new THREE.Group();
    turned.rotation.y = Math.PI;
    turned.add(back);
    const base = holdMesh('JawBase', () => {
      L.push(dyed(new THREE.CylinderGeometry(.3, .34, .05, 16).translate(0, .03, 0), dark), dyed(new THREE.BoxGeometry(R * 2 + .3, .05, .16).translate(0, .03, 0), dark));
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L.push(dyed(new THREE.TorusGeometry(.1, .024, 6, 14).rotateY(Math.PI / 2).translate(s * (R + .02 + i * .045), .11, 0), '#d8893c'));
      for (let i = 0; i < 6; i++) L.push(dyed(new THREE.TorusGeometry(.055, .017, 6, 12).scale(1.5, 1, 1).rotateX(i % 2 ? Math.PI / 2 : .2).translate(R + .26 + i * .12, .05, 0), steel));
      L.push(dyed(new THREE.CylinderGeometry(.045, .03, .34, 8).translate(R + 1, .14, 0), dark), dyed(new THREE.SphereGeometry(.075, 10, 8).translate(R + 1, .32, 0), '#d8893c'));
      return mergeGeometries(L);
    }, holdMetal());
    o.add(front, turned, base);
    return { o, pose(shut, t) {
      const rattle = Math.sin(t * 38) * .05 * Math.max(0, 1 - t * 2.2);
      front.rotation.x = back.rotation.x = -(shut * .98 + rattle);
      base.scale.y = Math.max(.01, Math.min(1, shut * 3));
    } };
  },

  // ---- Voidbound: the mouth in the floor closes its teeth, and its tongues go round the legs
  maw() {
    const o = new THREE.Group(), n = 11, fangs = [];
    const fang = () => dyed(curveTube([[0, -.7, .06], [0, .1, .16], [0, .5, .06], [0, .84, -.28]], .11, .006, 14, 8), '#e9dccb');
    for (let i = 0; i < n; i++) {
      const hinge = new THREE.Group(), f = holdMesh('Fang', fang, holdSolid());
      hinge.rotation.y = i / n * 6.2832;
      f.position.z = .74;
      f.scale.setScalar(i % 2 ? .74 : 1);
      hinge.add(f);
      o.add(hinge);
      fangs.push(f);
    }
    const gum = holdMesh('Gum', () => { const L = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.2832; L.push(dyed(new THREE.SphereGeometry(.13, 9, 7).scale(1, .7, 1).translate(Math.cos(a) * .82, .02, Math.sin(a) * .82), i % 2 ? '#5a0a18' : '#34060f')); } return mergeGeometries(L); }, holdSolid());
    const tongues = holdMesh('Tongue', () => {
      const L = [];
      for (let j = 0; j < 3; j++) {
        const P2 = [];
        for (let i = 0; i <= 9; i++) { const a = j * 2.094 + i * .78, r = i < 2 ? .72 - i * .14 : .46 - i * .008; P2.push([Math.cos(a) * r, -.05 + i * .1 + j * .05, Math.sin(a) * r]); }
        L.push(dyed(curveTube(P2, .075, .018, 54, 8), '#14040c'));
      }
      return mergeGeometries(L);
    }, holdSolid());
    const glow = holdMesh('MawGlow', () => new THREE.TorusGeometry(.7, .03, 6, 44).rotateX(Math.PI / 2).translate(0, .07, 0), holdGlow('void', EL.void.c, 3));
    o.add(gum, tongues, glow);
    return { o, pose(shut, t) {
      const chew = Math.sin(t * 9) * .07 * shut;
      fangs.forEach((f, i) => { f.rotation.x = .75 - shut * .85 + (i % 2 ? chew : -chew); f.position.y = -.9 * (1 - shut); });
      const s = 1.5 - .5 * shut;
      tongues.scale.set(s, Math.max(.01, shut), s);
      tongues.rotation.y = (1 - shut) * 2 + Math.sin(t * 3) * .12;
      gum.scale.setScalar(Math.max(.01, shut));
      glow.scale.setScalar(Math.max(.01, shut));
    } };
  },

  // ---- Moon Huntress: silver cord pulled tight, tied down to arrows in the floor
  snarearrow() {
    const o = new THREE.Group();
    const cords = holdMesh('Cord', () => mergeGeometries([[.5, .32, .16, 0], [.48, .42, -.2, 1], [.43, .78, .24, 2], [.42, .86, -.18, .6], [.42, 1.14, .16, 3.4], [.43, 1.2, -.14, 5]].map(([r, y, tilt, turn]) => holdLoop(r, y, .017, tilt, turn))), holdGlow('hunt', '#7f97ff', 1.7));
    const lines = holdMesh('Guy', () => { const L = []; for (let i = 0; i < 5; i++) { const a = i * 1.2566, c = Math.cos(a), s = Math.sin(a), y = i % 2 ? 1.12 : .8; L.push(curveTube([[c * .42, y, s * .42], [c * .82, y * .5 + .06, s * .82], [c * 1.18, .1, s * 1.18]], .012, .012, 10, 5)); } return mergeGeometries(L); }, holdGlow('hunt', '#7f97ff', 1.7));
    const pegs = holdMesh('Peg', () => {
      const L = [];
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566, put = g => g.rotateZ(-.42).rotateY(-a).translate(Math.cos(a) * 1.18, 0, Math.sin(a) * 1.18);
        L.push(dyed(put(new THREE.CylinderGeometry(.018, .018, .72, 7).translate(0, .3, 0)), '#dfe5ff'));
        for (let j = 0; j < 3; j++) L.push(dyed(put(new THREE.BoxGeometry(.1, .2, .01).translate(.055, .55, 0).rotateY(j * 2.094)), '#8b9cf0'));
      }
      return mergeGeometries(L);
    }, holdSolid());
    o.add(cords, lines, pegs);
    return { o, pose(shut, t) {
      const s = 2.1 - 1.1 * shut + Math.sin(t * 30) * .03 * Math.max(0, 1 - t * 2);
      cords.scale.set(s, 1, s);
      cords.rotation.y = (1 - shut) * 3;
      lines.scale.set(1, Math.max(.01, shut), 1);
      pegs.position.y = (1 - shut) * -.8;
    } };
  },

  // ---- Dragoon: the spear is through the coat and into the floor, with two spikes to be sure
  pinspear() {
    const o = new THREE.Group(), spear = LOOK.greatspear(), tilt = new THREE.Group();
    tilt.add(spear);
    tilt.rotation.order = 'YXZ';
    tilt.rotation.set(.98, Math.PI + .5, 0);   // it leans out in front of them, point down
    const spikes = holdMesh('Spike', () => {
      const L = [];
      for (const a of [2.3, .3]) {
        const put = g => g.rotateZ(-.5).rotateY(-a).translate(Math.cos(a) * .56, 0, Math.sin(a) * .56);
        L.push(dyed(put(new THREE.CylinderGeometry(.045, .02, .62, 6).translate(0, .22, 0)), '#6a5a56'), dyed(put(new THREE.CylinderGeometry(.1, .1, .05, 8).translate(0, .54, 0)), '#e0a850'), dyed(put(new THREE.TorusGeometry(.075, .02, 6, 14).translate(0, .64, 0)), '#e0a850'));
      }
      return mergeGeometries(L);
    }, holdMetal());
    const cracks = holdMesh('Crack', () => {
      const L = [];
      for (let i = 0; i < 9; i++) { const a = i * .698 + (i % 3) * .14, c = Math.cos(a), s = Math.sin(a), e = .85 + (i % 3) * .25, w = i % 2 ? .1 : -.1; L.push(curveTube([[c * .3, .02, s * .3], [c * .52 - s * w, .03, s * .52 + c * w], [c * .72 + s * w, .02, s * .72 - c * w], [c * e, .01, s * e]], .035, .004, 12, 5)); }
      return mergeGeometries(L);
    }, holdGlow('drake', EL.drake.c, 3));
    o.add(tilt, spikes, cracks);
    return { o, pose(shut, t) {
      const back = (1 - shut) * 2.2, hum = Math.sin(t * 46) * .035 * Math.max(0, 1 - t * 1.6);
      spear.position.z = -1.02 - back;
      spear.scale.setScalar(Math.max(.01, Math.min(1, shut * 2)));
      tilt.position.set(.1, 0, .3);
      tilt.rotation.z = hum;
      spikes.position.y = (1 - shut) * 1.2;
      spikes.scale.setScalar(Math.max(.01, Math.min(1, shut * 2)));
      cracks.scale.set(Math.max(.01, shut), 1, Math.max(.01, shut));
    } };
  },

  // ---- Werewolf: two great forepaws come up out of the dark and bear down on them, claws in
  pounce() {
    const o = new THREE.Group(), paws = [], dark = '#2c3850', pale = '#7f9cc8';
    const fur = lkMat('hdFur', () => new THREE.MeshStandardMaterial({ vertexColors: true, emissive: EL.wolf.c, emissiveIntensity: .16, roughness: .85, flatShading: true }));
    const paw = () => {
      const path = new THREE.CatmullRomCurve3([v3(0, -.4, .98), v3(0, .3, 1.12), v3(0, .74, .98), v3(0, .56, .62)]), L = [dyed(curveTube([[0, -.4, .98], [0, .3, 1.12], [0, .74, .98], [0, .56, .62]], .2, .15, 22, 10), dark), dyed(new THREE.SphereGeometry(.24, 16, 12).scale(1.1, .72, 1.05).translate(0, .5, .52), dark)];
      for (let i = 0; i < 4; i++) L.push(dyed(new THREE.SphereGeometry(.105, 12, 9).scale(.9, .9, 1.4).translate(-.24 + i * .16, .42, i % 3 ? .32 : .38), pale));
      // tufts, all combed back up the leg
      for (let i = 0; i < 44; i++) {
        const k = .12 + i / 44 * .84, at = path.getPoint(k), back = path.getTangent(k).multiplyScalar(-1), a = i * 2.4, side = v3(Math.cos(a), 0, 0).addScaledVector(v3(1, 0, 0).cross(back), Math.sin(a)).normalize(), way = back.clone().multiplyScalar(1.1).add(side).normalize();
        const g = new THREE.ConeGeometry(.055, .26, 4).translate(0, .1, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), way));
        at.addScaledVector(side, .15);
        L.push(dyed(g.translate(at.x, at.y, at.z), i % 3 ? dark : pale));
      }
      return mergeGeometries(L);
    };
    const claw = () => { const L = []; for (let i = 0; i < 4; i++) { const x = -.24 + i * .16, z = i % 3 ? .2 : .26; L.push(dyed(curveTube([[x, .44, z + .06], [x, .44, z - .06], [x, .26, z - .1], [x, .02, z + .02]], .05, .004, 14, 7), '#fff0c8')); } return mergeGeometries(L); };
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      g.add(holdMesh('Paw', paw, fur), holdMesh('PawClaw', claw, holdSolid()));
      g.rotation.y = s * .72;
      o.add(g);
      paws.push(g);
    }
    return { o, pose(shut, t) {
      paws.forEach((g, i) => {
        const push = Math.sin(t * 7 + i * 3) * .025 * shut, out = .22 + (1 - shut) * .5;
        g.position.set(Math.sin(g.rotation.y) * out, (1 - shut) * -.9 + push, Math.cos(g.rotation.y) * out);
      });
    } };
  },

  // ---- Angler: wet rope and lead weights under the net that came down
  castnet() {
    const o = new THREE.Group();
    const net = holdMesh('Net', () => {
      const g = new THREE.LatheGeometry([[.92, .04], [.68, .3], [.54, .7], [.5, 1.1], [.4, 1.42]].map(q => new THREE.Vector2(q[0], q[1])), 30, 0, Math.PI * 2), uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 2);
      return g;
    }, lkMat('hdNetM', () => { const m = netMat(); m.own = false; return m; }));
    const rope = holdMesh('Rope', () => {
      const L = [];
      for (const [r, y, tilt, turn] of [[.62, .42, .1, 0], [.6, .5, -.08, 2], [.54, .98, .12, 1], [.54, 1.06, -.06, 4]]) {
        for (const h of [0, Math.PI]) { const P2 = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.2832, w = a * 14 + h; P2.push([Math.cos(a) * (r + Math.cos(w) * .02), y + Math.sin(a + turn) * tilt + Math.sin(w) * .02, Math.sin(a) * (r + Math.cos(w) * .02)]); } L.push(dyed(curveTube(P2, .024, .024, 120, 5), h ? '#e8d4a4' : '#c49a5c')); }
      }
      for (let i = 0; i < 12; i++) { const a = i * .5236; L.push(dyed(new THREE.SphereGeometry(.075, 10, 8).scale(1, 1.25, 1).translate(Math.cos(a) * .92, .08, Math.sin(a) * .92), i % 3 ? '#7f8c94' : '#ff6a4a')); }
      return mergeGeometries(L);
    }, holdSolid());
    o.add(net, rope);
    return { o, pose(shut, t) {
      const s = 1.8 - .8 * shut, tug = Math.sin(t * 11) * .025 * shut;
      net.scale.set(s + tug, Math.max(.01, shut), s - tug);
      rope.scale.set(s + tug, Math.max(.01, shut), s - tug);
    } };
  },

  // ---- Angler: the crab has them by the coat
  crabpot() {
    const o = new THREE.Group(), arms = [];
    const arm = () => {
      const L = [dyed(curveTube([[0, .05, .4], [0, .3, 1.05], [0, .66, 1.16], [0, .9, .98]], .08, .11, 20, 9), '#c8341c'), dyed(new THREE.SphereGeometry(.23, 18, 12).scale(.7, 1, .95).translate(0, .96, .88), '#e8492a'), dyed(curveTube([[0, 1.06, .84], [0, 1.32, .7], [0, 1.26, .46], [0, 1.02, .38]], .13, .012, 18, 10), '#e8492a')];
      for (let i = 0; i < 4; i++) L.push(dyed(new THREE.SphereGeometry(.035, 8, 6).translate(0, 1.16 - i * .03, .68 - i * .06), '#ffe6cc'));
      for (const x of [-.13, .13]) L.push(dyed(new THREE.SphereGeometry(.045, 8, 6).translate(x, 1.06, .94), '#ffd8b0'));
      return mergeGeometries(L);
    };
    const thumb = () => dyed(curveTube([[0, 0, 0], [0, -.16, -.12], [0, -.14, -.34], [0, .02, -.42]], .1, .01, 16, 9), '#c8341c');
    for (const s of [-1, 1]) {
      const g = new THREE.Group(), th = holdMesh('Pincer', thumb, holdSolid());
      th.position.set(0, .84, .82);
      g.add(holdMesh('CrabArm', arm, holdSolid()), th);
      g.rotation.y = s * .95;
      o.add(g);
      arms.push([g, th]);
    }
    return { o, pose(shut, t) {
      arms.forEach(([g, th], i) => {
        const nip = Math.max(0, Math.sin(t * 8 + i * 2)) * .2;
        g.scale.setScalar(Math.max(.01, Math.min(1, shut * 1.4)));
        g.position.y = (1 - shut) * -.5;
        th.rotation.x = -.9 * (1 - shut) - nip;
      });
    } };
  },

  // ---- Seamstress: wound in thread and sewn to the floor by the hem
  sewtogether() {
    const o = new THREE.Group();
    const wound = holdMesh('Wound', () => {
      const P2 = [];
      for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832 * 5; P2.push([Math.cos(a) * (.5 - i * .001), .3 + i * .0105 + Math.sin(a * 1.3) * .03, Math.sin(a) * (.5 - i * .001)]); }
      return curveTube(P2, .024, .024, 260, 6);
    }, holdGlow('thread', EL.thread.c, 1.5));
    const seams = holdMesh('Seam', () => {
      const L = [];
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * 6.2832;
        for (const d of [-.17, .17]) { const at = (r, y, q) => [Math.cos(a + q) * r, y, Math.sin(a + q) * r]; L.push(curveTube([at(.5, .3, -d), at(.68, .3, -d * .3), at(.86, .16, d * .5), at(.92, -.03, d)], .026, .026, 12, 6)); }
      }
      return mergeGeometries(L);
    }, holdGlow('thread', EL.thread.c, 1.5));
    const needle = new THREE.Mesh(needleGeo(), steelN());
    needle.castShadow = true;
    needle.scale.set(2.6, 2.6, 2);
    o.add(wound, seams, needle);
    return { o, pose(shut, t) {
      const s = 2 - shut, a = Math.min(1, t / .45) * 6.2832;
      wound.scale.set(s, 1, s);
      wound.rotation.y = (1 - shut) * 5;
      seams.scale.set(1, Math.max(.01, shut), 1);
      // the needle runs once round the hem, then stands in the floor
      needle.position.set(Math.cos(a) * .98, a < 6.28 ? .3 + Math.sin(a * 9) * .22 : .5, Math.sin(a) * .98);
      if (a < 6.28) needle.rotation.set(0, -a, 0); else needle.rotation.set(1.3, .5, 0);
      needle.visible = shut > .3;
    } };
  }
};

// the Painter's orange: a mound of glue round the feet, with strings of it up the legs
HOLDS.wetpaint = () => {
  const o = new THREE.Group(), m = wetM('orange');
  const mound = holdMesh('GlueM', () => new THREE.SphereGeometry(.62, 24, 12, 0, 6.2832, 0, 1.571).scale(1, .38, 1), m);
  const strings = holdMesh('GlueS', () => {
    const L = [];
    for (let i = 0; i < 7; i++) { const a = i * .898, h = .5 + (i % 3) * .16; L.push(new THREE.CylinderGeometry(.03, .1, h, 8).translate(0, h / 2, 0).rotateX(-.35).rotateY(a).translate(-Math.sin(a) * -.44, .1, Math.cos(a) * .44)); }
    return mergeGeometries(L);
  }, m);
  o.add(mound, strings);
  return { o, pose(shut, t) { mound.scale.set(shut, Math.max(.01, shut), shut); strings.scale.set(1, Math.max(.01, shut) * (1 + .08 * Math.sin(t * 13)), 1); } };
};

// the Mask Carver's web: wound round the body and stuck to the floor
HOLDS.spiderweb = () => {
  const o = new THREE.Group(), wrap = holdMesh('MkWrap', () => { const q = []; for (let i = 0; i < 9; i++) q.push(holdLoop(.42 + (i % 2) * .05, .16 + i * .13, .016, (i % 3 - 1) * .3, i * 1.3)); return fuse(q); }, webMat()), floor = new THREE.Mesh(webGeo(), webMat());
  o.add(wrap, floor);
  return { o, pose(shut) { const s = 1.8 - shut * .8; wrap.scale.set(s, Math.max(.01, shut), s); floor.scale.set(1.1 * shut + .01, 1, 1.1 * shut + .01); } };
};

// ---- Marrowmender: long fingers out of the floor, closed round the legs
HOLDS.gravegrasp = () => {
  const o = new THREE.Group(), L = [0, 1, 2].map(i => { const J = new THREE.Group(), h = bigHand(i % 2 ? 1 : -1, .85, .42); J.rotation.y = i * 2.094; h.rotation.x = Math.PI; h.position.set(0, -.1, -.42); J.add(h); o.add(J); return h; });
  return { o, pose(shut) { L.forEach((h, i) => { h.position.y = -1 + shut * .92; h.position.z = -.62 + shut * .22; h.rotation.x = Math.PI + .3 * shut + Math.sin(T * 8 + i) * .03; }); } };
};

// any other class that comes to hold somebody: shackles of light in its own colour, chained to the floor
function plainHold(el) {
  const o = new THREE.Group(), m = holdGlow(el, EL[el].c, 2.2);
  const cuffs = holdMesh('Cuff', () => mergeGeometries([holdLoop(.5, .3, .05, 0, 0), holdLoop(.44, 1, .045, 0, 0)]), m);
  const chains = holdMesh('Chain', () => { const L = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = j * 1.5708 + .785, r = .52 + i * .12; L.push(new THREE.TorusGeometry(.06, .016, 6, 12).scale(1.4, 1, 1).rotateX(i % 2 ? 1.57 : 0).rotateZ(-.4).rotateY(-a).translate(Math.cos(a) * r, .3 - i * .055, Math.sin(a) * r)); } return mergeGeometries(L); }, m);
  o.add(cuffs, chains);
  return { o, pose(shut) { const s = 2 - shut; cuffs.scale.set(s, 1, s); chains.scale.setScalar(Math.max(.01, shut)); } };
}
const makeHold = sp => HOLDS[sp.id] ? HOLDS[sp.id]() : plainHold(sp.el);

// every machine: somebody has just been pinned by this spell
function showHold(u, sp, sd) {
  if (!sp || sp.el === 'nature') { for (let i = 0; i < 4; i++) rootFx(u.pos, .8); return; }
  if (!body(u)) return;   // summons take the hit, but nothing holds them
  const old = u.holdFx;
  if (old && !old.dead && old.id === sp.id && !old.going) return;   // held again by the same thing: the one already there stays on
  if (old) old.dead = true;
  const h = makeHold(sp), t0 = T;
  let shut = 0, L = null;   // the first step runs before addLive hands L back
  h.o.rotation.y = u.yaw;
  L = addLive(h.o, sd + 20, (k, dt) => {
    const on = !u.dead && u.model && has(u, 'root');
    if (!on && L) L.going = true;
    shut = L && L.going ? Math.max(0, shut - dt * 6) : Math.min(1, shut + dt * 8);
    if (L && L.going && (shut <= 0 || u.dead)) { L.dead = true; h.o.visible = false; return; }
    if (u.model) { h.o.position.copy(u.model.root.position); h.o.visible = u.model.root.visible; }
    h.o.scale.setScalar(1 + giantBy(u) * 1.3);
    h.pose(easeOut(shut), T - t0);
  });
  L.id = sp.id;
  u.holdFx = L;
}
