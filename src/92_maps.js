// ============================================================ ARENA SELECT: a picture of every arena, sorted by the mode it was built for and by size
const MAPSEL = { mode: 'all', size: 'all' };
const MAP_MODES = { all: 'All modes', tdm: 'Team Deathmatch', ctf: 'Capture the Flag', kc: 'Kill Confirmed', hill: 'King of the Hill', ffa: 'Free For All', last: 'Last Ward' };
const MAP_SIZES = { all: 'Any size', small: 'Small', large: 'Large' };
const mapMode = k => MAPS[k].made || 'tdm';
const mapSize = k => MAPS[k].big ? 'large' : 'small';
// an arena with no picture yet shows the colours of its sky
function mapPic(k) {
  const s = MAPS[k].sky, img = MAP_PIC[k] ? `<img src="${MAP_PIC[k]}" alt="" draggable="false">` : '';
  return `<span class="mpic" style="background:linear-gradient(${s.top},${s.mid} 55%,${s.low})">${img}</span>`;
}
const mapTags = k => `${MAP_MODES[mapMode(k)]} · ${MAP_SIZES[mapSize(k)]}`;
// the button in the lobby that shows the chosen arena
const mapButton = (k, host) => `<div class="fld mapfld"><span>Arena</span><button id="bMap" ${host ? '' : 'disabled'}>${mapPic(k)}<span class="mtxt"><b>${MAPS[k].name}</b><small>${mapTags(k)}</small></span>${host ? '<em>Change</em>' : ''}</button></div>`;

// Last Ward is only played in arenas built for it, and they are only for Last Ward
const fitsMode = k => (mapMode(k) === 'last') === !!isMode('last');
function mapsShown(mode, size) {
  return Object.keys(MAPS).filter(k => !MAPS[k].hidden && fitsMode(k) && (mode === 'all' || mapMode(k) === mode) && (size === 'all' || mapSize(k) === size));
}
function drawMaps() {
  const chip = (group, key, name, n) => `<button data-${group}="${key}" class="${MAPSEL[group] === key ? 'on' : ''}" aria-pressed="${MAPSEL[group] === key}">${name} <small>${n}</small></button>`;
  $('mpMode').innerHTML = Object.keys(MAP_MODES).filter(m => mapsShown(m, 'all').length).map(m => chip('mode', m, MAP_MODES[m], mapsShown(m, MAPSEL.size).length)).join('');
  $('mpSize').innerHTML = Object.keys(MAP_SIZES).map(z => chip('size', z, MAP_SIZES[z], mapsShown(MAPSEL.mode, z).length)).join('');
  const card = k => `<button class="mcard ${k === MS.cfg.map ? 'on' : ''}" data-map="${k}">${mapPic(k)}<b>${MAPS[k].name}</b><small>${mapTags(k)}</small></button>`;
  let h = '';
  for (const [size, title] of [['small', 'Small arenas'], ['large', 'Large arenas, best for 4 v 4']]) {
    const L = mapsShown(MAPSEL.mode, MAPSEL.size).filter(k => mapSize(k) === size);
    if (L.length) h += `<h3>${title}</h3>` + L.map(card).join('');
  }
  $('mpGrid').innerHTML = h;
}
function openMaps() {
  if (!MS || !isHost() || MS.ph !== 'lobby') return;
  sfx('ui');
  // starts on the arenas built for the mode being played, unless the chosen arena is not one of them
  const mode = MS.cfg.mode === 'swap' ? 'ffa' : MS.cfg.mode;   // Class Swap is a free for all too
  MAPSEL.mode = mapMode(MS.cfg.map) === mode ? mode : 'all';
  MAPSEL.size = 'all';
  drawMaps(); show('maps');
  const on = $('mpGrid').querySelector('.on');
  $('mpGrid').scrollTop = 0;
  if (on) { on.scrollIntoView({ block: 'nearest' }); on.focus({ preventScroll: true }); }
}
function closeMaps() { show('maps', false); const b = $('bMap'); if (b) b.focus({ preventScroll: true }); }
function chooseMap(k) {
  if (!Object.hasOwn(MAPS, k) || !fitsMode(k) || !MS || !isHost() || MS.ph !== 'lobby') return;
  sfx('ui');
  ownMap = true;
  MS.cfg.map = k;
  buildMap(k); fillBots(); drawLobby(); setPreview(); closeMaps();
}
$('cfg').addEventListener('click', e => { if (e.target.closest('#bMap')) openMaps(); });
$('mpFilters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const group = b.dataset.mode ? 'mode' : 'size', key = b.dataset[group];
  MAPSEL[group] = key;
  sfx('ui'); drawMaps(); $('mpGrid').scrollTop = 0;
  $('mpFilters').querySelector(`[data-${group}="${key}"]`).focus({ preventScroll: true });
});
$('mpGrid').addEventListener('click', e => { const b = e.target.closest('.mcard'); if (b) chooseMap(b.dataset.map); });
$('mpBack').onclick = () => { sfx('ui'); closeMaps(); };
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('maps').classList.contains('hide')) { e.stopImmediatePropagation(); closeMaps(); } }, true);
