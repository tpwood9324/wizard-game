// ============================================================ RETICLES: shape, colour and size, chosen in settings
const RETS = {
  cross: ['Cross', '<path d="M0-14V-7M0 14V7M-14 0H-7M14 0H7"/><circle r="1.6" class="f"/>'],
  gap: ['Open cross', '<path d="M0-14V-6M0 14V6M-14 0H-6M14 0H6"/>'],
  plus: ['Plus', '<path d="M0-8V8M-8 0H8"/>'],
  dot: ['Dot', '<circle r="2.6" class="f"/>'],
  ring: ['Ring', '<circle r="10"/>'],
  ringdot: ['Ring and dot', '<circle r="10"/><circle r="1.8" class="f"/>'],
  tee: ['T shape', '<path d="M0 14V6M-14 0H-6M14 0H6"/><circle r="1.6" class="f"/>'],
  chev: ['Chevron', '<path d="M-8 9L0 0L8 9"/>'],
  brack: ['Brackets', '<path d="M-7-11H-11V-7M7-11H11V-7M-7 11H-11V7M7 11H11V7"/><circle r="1.6" class="f"/>'],
  dia: ['Diamond', '<path d="M0-11L11 0L0 11L-11 0Z"/><circle r="1.6" class="f"/>'],
  rune: ['Rune', '<circle r="13"/><path d="M0-13L11.26 6.5H-11.26Z"/><circle r="1.6" class="f"/>']
};
const RET_COL = ['#f7ead6', '#ffffff', '#5dff6a', '#4fe3ff', '#ffe14a', '#ff5ad1', '#ff4a3d'];
const RET_COL_N = ['Parchment', 'White', 'Green', 'Cyan', 'Yellow', 'Pink', 'Red'];
if (!save.ret || !Object.hasOwn(RETS, save.ret.s)) save.ret = { s: 'cross', c: 0, z: 1 };
save.ret.c = clamp(Math.floor(+save.ret.c) || 0, 0, RET_COL.length - 1); save.ret.z = clamp(+save.ret.z || 1, .5, 2);
// each shape is drawn twice: a dark outline first, so it shows on snow and sky alike
const retSvg = (k, col) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g class="o" stroke="#1a060c" stroke-opacity=".75" stroke-width="4.6" fill="none">${RETS[k][1]}</g><g stroke="${col}" stroke-width="2.4" style="--f:${col}">${RETS[k][1]}</g></g>`;
function applyReticle() {
  const r = save.ret, c = $('cross'); c.innerHTML = retSvg(r.s, RET_COL[r.c]); c.style.setProperty('--z', r.z);
}
function drawReticles() {
  const r = save.ret; $('retShape').innerHTML = Object.keys(RETS).map(k => `<button data-s="${k}" class="${r.s === k ? 'on' : ''}" aria-label="${RETS[k][0]}" title="${RETS[k][0]}"><svg class="ret" viewBox="-17 -17 34 34">${retSvg(k, RET_COL[r.c])}</svg></button>`).join('');
  $('retCol').innerHTML = RET_COL.map((c, i) => `<button data-c="${i}" class="sw ${r.c === i ? 'on' : ''}" style="background:${c}" aria-label="${RET_COL_N[i]}"></button>`).join(''); $('sRet').value = r.z; applyReticle();
}
const retPick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) save.ret.s = b.dataset.s; else save.ret.c = +b.dataset.c; persist(); sfx('ui'); drawReticles(); };
$('retShape').onclick = retPick; $('retCol').onclick = retPick; $('sRet').oninput = e => { save.ret.z = +e.target.value; persist(); applyReticle(); };
applyReticle();
