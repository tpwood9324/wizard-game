// ============================================================ METERS: everything that builds up, drawn small in the bottom right corner
// Top row: what enemies are stacking on you. Below it: what your own class is building (rage, combo, crescendo).
// The same stacks are drawn as rows of blocks under the name of whoever carries them.

// what somebody else can stack on a body. count: how many now, most: when it is full, lasts: seconds before it all drops off
const STACKS = [
  { id: 'stuffed', name: 'Stuffed', glyph: 'meat', col: '#ffd06a', most: FULL, lasts: 9, count: u => Math.floor(helpings(u) + .05) },
  { id: 'venom', name: 'Venom', glyph: 'snake', col: '#c8f04a', most: VENOM_MAX, lasts: 6, count: u => Math.floor(venomOf(u)) },
  { id: 'stitch', name: 'Stitched', glyph: 'needle', col: '#ff9fb4', most: STITCH_MAX, lasts: 9, count: u => Math.floor(stitchesOf(u) + .05) },
  { id: 'barb', name: 'Hooked', glyph: 'agHook', col: '#a8f4ff', most: BARBS, lasts: 4, count: u => barbsOf(u) },
  { id: 'drowsy', name: 'Drowsy', glyph: 'drMoon', col: '#c9a6ff', most: 1, lasts: DROWSY_FOR, count: u => isDrowsy(u) ? 1 : 0 }
];
const leftOf = (u, n, lasts) => has(u, n) ? clamp((u.st[n].u - T) / lasts, 0, 1) : 0;
const secsOf = (u, n) => Math.max(1, Math.ceil(u.st[n].u - T)) + ' s';
const glyphSvg = g => `<svg viewBox="-2 -2 28 28" aria-hidden="true"><path d="${GLYPH[g]}"/></svg>`;

// what my own class is building. fill: a bar, 0 to 1. most: a row of marks instead. left: how long until it is lost, 0 to 1
function ownMeter(e) {
  if (e.school === 'wolf') {
    if (moonstruck(e)) return { id: 'moon', name: 'Full Moon', says: secsOf(e, 'moonwolf'), col: '#dbe8ff', fill: leftOf(e, 'moonwolf', e.st.moonwolf.u - e.st.moonwolf.t0), left: 0, hot: true };
    if (beastly(e)) return { id: 'beast', name: 'The Beast', says: secsOf(e, 'beast'), col: '#ffc23d', fill: leftOf(e, 'beast', e.st.beast.u - e.st.beast.t0), left: 0, hot: true };
    const r = rageOf(e);
    return { id: 'rage', name: 'Rage', says: Math.floor(r) + '%', col: '#ff5a2e', fill: r / 100, left: leftOf(e, 'rage', RAGE_FOR), hot: r >= 75 };
  }
  if (e.school === 'marrow') return looming(e) ? { id: 'loom', name: 'Looming', says: secsOf(e, 'loom'), col: '#4dff9a', fill: leftOf(e, 'loom', e.st.loom.u - e.st.loom.t0), left: 0, hot: true } : null;
  if (e.school === 'puzzle') {
    if (!Object.values(e.build.slots).includes('solvecube')) return null;
    const k = cubeAge(e);
    return { id: 'cube', name: 'Puzzle Cube', says: k >= 1 ? 'Solved' : Math.floor(k * 100) + '%', col: '#a892ff', fill: k, left: 0, hot: k >= 1 };
  }
  if (e.school === 'tea') {
    const n = potsOf(e).length, b = BREWS[e.brew];
    return b ? { id: 'pots' + e.brew, name: 'Pots', says: b.n, col: b.col, n, most: POTS_MOST, left: 0, hot: n >= POTS_MOST } : null;
  }
  if (e.school === 'divine') {
    const n = foresightOf(e);
    return { id: 'foresight', name: 'Foresight', says: n >= FORESIGHT ? 'Next prophecy +50%' : '', col: '#c8b8ff', n, most: FORESIGHT, left: 0, hot: n >= FORESIGHT };
  }
  if (e.school === 'tile') {
    const n = TILES.filter(q => q.by === e.id && !q.gone && !q.big).length;
    return n ? { id: 'tiles', name: 'Tiles up', says: n + ' of ' + SHIFT.most, col: EL.tile.c2, fill: n / SHIFT.most, left: 0, hot: n >= SHIFT.most } : null;
  }
  if (e.school === 'dream') return e.dream && e.dream.by === e.id ? { id: 'scape', name: 'Dreamscape', says: secsOf(e, 'dream'), col: '#ff9ad8', fill: leftOf(e, 'dream', SPELLS.dreamscape.dur), left: 0, hot: true } : null;
  if (e.school === 'swarm') {
    if (has(e, 'greatswarm')) return { id: 'great', name: 'The Great Swarm', says: secsOf(e, 'greatswarm'), col: '#ffd86a', fill: leftOf(e, 'greatswarm', SPELLS.greatswarm.dur), left: 0, hot: true };
    const n = nestsOf(e).length;
    return { id: 'nests', name: 'Swarms out', says: n + ' of ' + SWARMS_MOST, col: EL.swarm.c, n, most: SWARMS_MOST, left: 0, hot: n >= SWARMS_MOST };
  }
  if (e.school === 'umbra') {
    if (e.mutiny) return { id: 'mutiny', name: 'Mutiny', says: Math.max(1, Math.ceil(e.mutiny.u - T)) + ' s', col: '#c9d2f4', fill: clamp((e.mutiny.u - T) / SPELLS.mutiny.dur, 0, 1), left: 0, hot: true };
    const O = e.shade, out = shadeStunned(e);
    return { id: 'shade', name: 'Your shadow', says: out ? 'Knocked out' : O ? 'Out' : 'At your feet', col: '#aab4da', fill: out ? 1 - clamp((e.shadeStunU - T) / SHADE_STUN, 0, 1) : O ? clamp((O.u - T) / SPELLS.castoff.dur, 0, 1) : 1, left: 0, hot: !!O };
  }
  if (e.school === 'carver') {
    if (totemOn(e)) return { id: 'totem', name: 'Unfinished Face', says: secsOf(e, 'colossal'), col: '#ffb45e', fill: leftOf(e, 'colossal', e.st.colossal.u - e.st.colossal.t0), left: 0, hot: true };
    if (masqOn(e)) return { id: 'masq', name: 'Masquerade', says: secsOf(e, 'masq'), col: '#ff8a3c', fill: leftOf(e, 'masq', e.st.masq.u - e.st.masq.t0), left: 0, hot: true };
    const b = wornBy(e);
    const q = maskCharge(e), kept = Math.round(soakOf(e));
    if (!b) return q > 0 ? { id: 'maskoff', name: 'Mask charge', says: q < 1 ? Math.floor(q * 100) + '%' : 'Put a mask on', col: '#ff8a3c', fill: q, left: 0, hot: q >= 1, gains: true } : null;
    return { id: 'mask' + b, name: BEASTS[b].name + (kept ? ', ' + kept + ' stored' : ' Mask'), says: q < 1 ? Math.floor(q * 100) + '%' : TOUCH.on ? 'Ready' : 'Press ' + keyOf('punch'), col: PAINT[b][4], fill: q, left: 0, hot: q >= 1, gains: true };
  }
  if (e.school === 'glass') {
    const k = snapGrow(e), now = snapNow(e);
    return { id: 'snap', name: 'Snap', says: now ? 'Swing now' : '', col: '#d9f2ff', fill: now ? 1 : k, left: 0, hot: now };
  }
  if (e.school === 'fist') {
    const n = comboOf(e);
    return { id: 'combo', name: 'Combo', says: `Finisher +${n * 12}%`, col: '#ffc95a', n, most: COMBO_MAX, left: leftOf(e, 'combo', COMBO_FOR), hot: n >= COMBO_MAX };
  }
  if (e.school === 'music') {
    const n = marksOf(e, 'tempo');
    return { id: 'tempo', name: 'Crescendo', says: `Next hit +${n * 10}%`, col: '#6fe8ff', n, most: TEMPO_MAX, left: leftOf(e, 'tempo', TEMPO_FOR), hot: n >= TEMPO_MAX };
  }
  return null;
}

// restart a short animation
function replayClass(el, c) { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
const setVar = (el, k, v) => { if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v); };

let mtrSig = '', mtrWas = 0;
function drawOwnMeter(on) {
  const q = on ? ownMeter(me) : null, box = $('mtOwn');
  show('mtOwn', !!q);
  if (!q) { mtrSig = ''; return; }
  const sig = me.id + q.id;
  if (sig !== mtrSig) {
    mtrSig = sig;
    mtrWas = 0;
    box.style.setProperty('--c', q.col);
    const track = q.most ? `<div class="marks">${glyphSvg(SCH_ICON[me.school]).repeat(q.most)}</div>` : '<div class="track"><u></u><i></i></div>';
    box.innerHTML = `<div class="ttl"><b>${q.name}</b><span></span></div>${track}<div class="left"><i></i></div>`;
  }
  const says = box.querySelector('.ttl span'), now = q.most ? q.n : q.fill;
  if (says.textContent !== q.says) says.textContent = q.says;
  setVar(box, '--f', (q.fill || 0).toFixed(3));
  setVar(box, '--l', q.left.toFixed(3));
  box.classList.toggle('hot', !!q.hot);
  box.classList.toggle('fade', q.left > 0 && q.left < .3);
  if (q.most) [...box.querySelectorAll('.marks svg')].forEach((s, i) => { s.classList.toggle('on', i < q.n); if (i < q.n && i >= mtrWas) replayClass(s, 'got'); });
  else if ((q.id === 'rage' || q.gains) && now > mtrWas + .03) replayClass(box, 'gain');
  mtrWas = now;
}

const stackEls = {};
function drawStacksOnMe(on) {
  let any = false;
  for (const s of STACKS) {
    const n = on ? s.count(me) : 0;
    let o = stackEls[s.id];
    if (!o) {
      if (!n) continue;
      const el = document.createElement('div');
      el.className = 'stk';
      el.style.setProperty('--c', s.col);
      el.innerHTML = `${glyphSvg(s.glyph)}<b>${s.name}</b><div class="blocks">${'<i></i>'.repeat(s.most)}</div><div class="left"><i></i></div>`;
      $('mtOn').append(el);
      o = stackEls[s.id] = { el, was: 0 };
    }
    if (n) any = true;
    o.el.classList.toggle('hide', !n);
    if (n) {
      const left = leftOf(me, s.id, s.lasts);
      setVar(o.el, '--l', left.toFixed(3));
      o.el.classList.toggle('hot', n >= s.most - 1);   // one more and it goes off, or it is already full
      if (n !== o.was) [...o.el.querySelectorAll('.blocks i')].forEach((b, i) => b.classList.toggle('on', i < n));
      if (n > o.was) replayClass(o.el, 'gain');
    }
    o.was = n;
  }
  show('mtOn', any);
}

function drawMeters() {
  const on = !!me && !me.dead && !!MS && MS.ph === 'fight' && screenNow === 'play';
  drawStacksOnMe(on);
  drawOwnMeter(on);
}
EACH_FRAME.push(() => drawMeters());

// under a name: one row of blocks for each thing stacked on them
function plateStacks(p, u) {
  let h = '';
  for (const s of STACKS) {
    const n = s.count(u);
    if (n) h += `<div class="blocks" style="--c:${s.col}">${glyphSvg(s.glyph)}${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(Math.max(0, s.most - n))}</div>`;
  }
  if (p.stacks === h) return;
  p.stacks = h;
  p.lastChild.innerHTML = h;
}
