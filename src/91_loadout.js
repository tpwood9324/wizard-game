// ============================================================ LOADOUT: drag a spell onto the key that should cast it
// Mouse: drag anywhere on a spell you own. Touch: drag its picture. Tap or keyboard: pick the picture, then the slot.
const DRAG = { id: null, from: null, on: false, x: 0, y: 0, ghost: null, msg: '', t: 0 };
const KIND_WORD = { pri: 'main spells', off: 'attacks', def: 'defences', util: 'movement spells', ult: 'ultimates' };
const slotTakes = k => { const c = SLOTS[k].cats; return c.length > 1 ? 'Any attack, defence or movement spell' : 'Takes ' + KIND_WORD[c[0]]; };
const slotKey = k => TOUCH.on ? SLOTS[k].n : keyOf(k);
const fits = (id, k) => SLOTS[k].cats.includes(SPELLS[id].cat);

function drawLoadout() {
  const S = me.build.slots;
  $('loadout').innerHTML = `<h3>Your keys</h3><p id="ldMsg" role="status"></p><div id="slots">` + Object.keys(SLOTS).map(k => {
    const id = S[k];
    return `<button class="slot" data-slot="${k}" ${id ? `data-spell="${id}"` : ''}><kbd>${esc(slotKey(k))}</kbd><span class="pic">${id ? spellIcon(id) : ''}</span><span class="txt"><b>${id ? SPELLS[id].name : 'Empty'}</b><small>${slotTakes(k)}</small></span></button>`;
  }).join('') + '</div>';
  markSlots();
}
function markSlots() {
  const id = DRAG.id; document.body.classList.toggle('carrying', !!id);
  for (const el of document.querySelectorAll('#slots .slot')) { const k = el.dataset.slot; el.classList.toggle('can', !!id && fits(id, k) && k !== DRAG.from); el.classList.toggle('cant', !!id && !fits(id, k)); }
  for (const el of document.querySelectorAll('#cards .card')) el.classList.toggle('held', !!id && el.dataset.spell === id);
  const m = $('ldMsg'); if (!m) return;
  m.textContent = id ? (DRAG.on ? 'Drop ' : 'Now pick a slot for ') + SPELLS[id].name + (DRAG.on ? ' on a lit slot.' : '.') : T < DRAG.t ? DRAG.msg : TOUCH.on ? 'Drag a spell’s picture onto a slot, or tap one and then the other.' : 'Drag any spell you own onto a key.';
}
function say(msg) { DRAG.msg = msg; DRAG.t = T + 5; markSlots(); }
function dropSpell(k) {
  const id = DRAG.id, from = DRAG.from; letGo(); if (!id || !k || k === from) return;
  if (!fits(id, k)) { sfx('no'); say(`${slotKey(k)} only takes ${KIND_WORD[SLOTS[k].cats[0]]}.`); return; }
  equip(me, id, k); sfx('buy'); DRAG.msg = `${SPELLS[id].name} is on ${slotKey(k)}.`; DRAG.t = T + 5; drawShop();
}
function letGo() { DRAG.id = DRAG.from = null; DRAG.on = false; DRAG.hold = null; if (DRAG.ghost) DRAG.ghost.remove(); DRAG.ghost = null; for (const el of document.querySelectorAll('.slot.over')) el.classList.remove('over'); markSlots(); }
function pick1(id, from) { if (DRAG.id === id) { letGo(); return; } DRAG.id = id; DRAG.from = from; sfx('ui'); markSlots(); }

$('shopBody').addEventListener('pointerdown', e => {
  DRAG.justDropped = -999;
  if (e.button || !me || DRAG.on) return; const el = e.target.closest('[data-spell]'); if (!el || e.target.closest('[data-buy]')) return;
  if (el.classList.contains('card') && !el.classList.contains('own')) return; if (e.pointerType !== 'mouse' && !e.target.closest('.pic')) return;   // elsewhere a finger scrolls
  DRAG.hold = { id: el.dataset.spell, from: el.dataset.slot || Object.keys(me.build.slots).find(k => me.build.slots[k] === el.dataset.spell) || null, p: e.pointerId }; DRAG.x = e.clientX; DRAG.y = e.clientY; if (e.pointerType === 'mouse') e.preventDefault();
});
addEventListener('pointermove', e => {
  const h = DRAG.hold; if (!h || h.p !== e.pointerId) return; if (screenNow !== 'shop' || !me) { letGo(); return; }
  if (!DRAG.on) {
    if (Math.hypot(e.clientX - DRAG.x, e.clientY - DRAG.y) < 6) return;
    DRAG.on = true; DRAG.id = h.id; DRAG.from = h.from; const g = DRAG.ghost = document.createElement('div'); g.id = 'ghost'; g.innerHTML = spellIcon(h.id); document.body.append(g); markSlots();
  }
  DRAG.ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`;
  const o = overSlot(e); for (const el of document.querySelectorAll('#slots .slot')) el.classList.toggle('over', el === o);
});
const overSlot = e => { const x = document.elementFromPoint(e.clientX, e.clientY); return x && x.closest('#slots .slot'); };
addEventListener('pointerup', e => {
  const h = DRAG.hold; if (!h || h.p !== e.pointerId) return; DRAG.hold = null; if (!DRAG.on) return;   // a plain click is handled below
  const o = overSlot(e); DRAG.justDropped = performance.now(); if (o) dropSpell(o.dataset.slot); else letGo();
});
addEventListener('pointercancel', () => { if (DRAG.hold) letGo(); });
$('shopBody').addEventListener('click', e => {
  if (performance.now() - (DRAG.justDropped || -999) < 80 || !me) return; const slot = e.target.closest('#slots .slot'), pic = e.target.closest('.card.own .pic');
  if (slot) { if (DRAG.id) dropSpell(slot.dataset.slot); else if (slot.dataset.spell) pick1(slot.dataset.spell, slot.dataset.slot); }
  else if (pic) { const id = pic.closest('.card').dataset.spell; pick1(id, Object.keys(me.build.slots).find(k => me.build.slots[k] === id) || null); }
});
