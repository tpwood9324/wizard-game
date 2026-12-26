import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const $ = id => document.getElementById(id);
const V3 = THREE.Vector3;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const colLin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

let T = 0;            // game clock in seconds
const BUILD = 'Version 125 graphics test';   // shown on the title screen, so two players can check they match
const IS_TOUCH = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches;
const STORE = 'leybreak.v1';
const save = Object.assign({ name: '', school: 'fire', skin: null, sens: 1, vol: .7, mus: .6, fov: 72, q: 'auto', inv: false, aa: 'smart', shake: true, blur: true, crt: false, fp: false, full: true, kc: true, bans: 0 }, (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } })());
const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch (e) { } };

// quality levels: 0 low, 1 medium, 2 high, 3 ultra.
// up: how much of the full size the scene is really drawn at, when it is put together from several frames (0: never).
// air: samples for corner shading (0: no corner shading or mist). mist: steps through the mist. mir: size of the mirrored picture (0: none). fine: close-up grain on stone.
// gi: samples for light bouncing between things nearby. deep: joints and gaps in stone have real depth. blur: motion blur
let Q = save.q === 'auto' ? (IS_TOUCH ? 1 : 2) : +save.q;
const QUAL = [
  { up: 0, pr: .8, shadow: 1024, bloom: false, msaa: 0, parts: 1200, lights: 2, grass: 500, air: 0, mist: 0, mir: 0, fine: false, gi: 0, deep: false, blur: false },
  { up: .7, pr: 1.25, shadow: 1024, bloom: true, msaa: 2, parts: 2200, lights: 3, grass: 1200, air: 8, mist: 8, mir: 0, fine: true, gi: 0, deep: false, blur: false },
  { up: .7, pr: 1.5, shadow: 2048, bloom: true, msaa: 4, parts: 4500, lights: 5, grass: 3000, air: 10, mist: 14, mir: .5, fine: true, gi: 8, deep: true, blur: true },
  { up: .77, pr: 2, shadow: 4096, bloom: true, msaa: 4, parts: 7000, lights: 7, grass: 5000, air: 16, mist: 24, mir: .75, fine: true, gi: 12, deep: true, blur: true }];
const DRY = { on: false };   // true while a spell is only being rehearsed: no sparks, sounds, lights or marks
