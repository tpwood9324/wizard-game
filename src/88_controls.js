// ============================================================ CONTROLS: remappable, with a mirrored left-handed layout
const ACTIONS = { fwd: 'Move forward', back: 'Move back', left: 'Move left', right: 'Move right', jump: 'Jump', dodge: 'Dodge', duck: 'Crouch', punch: 'Punch (Mask Carver: finisher)', pri: 'Spell slot 1 (hold)', rmb: 'Spell slot 2', q: 'Spell slot 3', e: 'Spell slot 4', f: 'Spell slot 5', r: 'Spell slot 6', view: 'First or third person', board: 'Scores', swap: 'Class and spells (shooting range)' };
// The left-handed layout mirrors the right-handed one across the keyboard: mouse in the left hand, right hand on I J K L
const BIND_DEF = {
  right: { fwd: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', jump: 'Space', dodge: 'ShiftLeft', duck: 'KeyX', punch: 'KeyC', pri: 'Mouse0', rmb: 'Mouse2', q: 'KeyQ', e: 'KeyE', f: 'KeyF', r: 'KeyR', view: 'KeyV', board: 'Tab', swap: 'KeyB' },
  left: { fwd: 'KeyI', back: 'KeyK', left: 'KeyJ', right: 'KeyL', jump: 'Space', dodge: 'ShiftRight', duck: 'Comma', punch: 'KeyM', pri: 'Mouse0', rmb: 'Mouse2', q: 'KeyO', e: 'KeyU', f: 'KeyH', r: 'KeyY', view: 'KeyN', board: 'KeyP', swap: 'KeyB' }
};
if (save.hand !== 'left') save.hand = 'right';
if (!save.binds || typeof save.binds !== 'object') save.binds = {};
let BIND = {}, ACT_OF = {};
function loadBinds() {
  const mine = save.binds[save.hand] || {}; BIND = {}; for (const a in ACTIONS) BIND[a] = typeof mine[a] === 'string' ? mine[a] : BIND_DEF[save.hand][a];
  for (const n of ['view', 'punch', 'duck', 'swap']) if (typeof mine[n] !== 'string' && Object.keys(BIND).some(a => a !== n && BIND[a] === BIND[n])) BIND[n] = '';   // never take a key the player already uses
  ACT_OF = {}; for (const a in BIND) if (BIND[a]) ACT_OF[BIND[a]] = a; barSig = ''; document.body.classList.toggle('lefty', save.hand === 'left');
}
const KEY_LABEL = { Mouse0: 'LMB', Mouse1: 'MMB', Mouse2: 'RMB', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', WheelUp: 'Wheel up', WheelDown: 'Wheel down', Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'R Shift', ControlLeft: 'Ctrl', ControlRight: 'R Ctrl', AltLeft: 'Alt', AltRight: 'R Alt', CapsLock: 'Caps', Backspace: 'Back', Enter: 'Enter', Tab: 'Tab', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', NumpadEnter: 'Num ⏎' };
let layoutMap = null; try { navigator.keyboard && navigator.keyboard.getLayoutMap && navigator.keyboard.getLayoutMap().then(m => { layoutMap = m; barSig = ''; }, () => { }); } catch (e) { }
const codeLabel = c => KEY_LABEL[c] || (layoutMap && layoutMap.get(c) ? layoutMap.get(c).toUpperCase() : c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num '));
const keyOf = a => BIND[a] ? codeLabel(BIND[a]) : 'Not set';
let capture = null;
function setBind(a, code) { // a key already in use trades places, so nothing is left without a key
  const other = Object.keys(BIND).find(k => BIND[k] === code && k !== a), old = BIND[a], b = Object.assign({}, BIND, { [a]: code }); if (other) b[other] = old; save.binds[save.hand] = b; persist(); loadBinds();
}
function drawKeys(msg = '') {
  $('handR').classList.toggle('on', save.hand === 'right'); $('handL').classList.toggle('on', save.hand === 'left');
  $('keyList').innerHTML = Object.keys(ACTIONS).map(a => `<label class="kb"><span>${ACTIONS[a]}</span><button data-a="${a}" class="${capture === a ? 'go' : ''}">${capture === a ? 'Press a key' : esc(keyOf(a))}</button></label>`).join('');
  $('keyMsg').textContent = msg || (capture ? 'Press any key or mouse button. Esc cancels.' : save.hand === 'left' ? 'Mouse in your left hand, right hand on I J K L. On a phone, the stick and spell buttons swap sides.' : 'Click a control to change its key.');
}
const setHand = h => { save.hand = h; capture = null; persist(); loadBinds(); drawKeys(); if (TOUCH.on) stickHome(); sfx('ui'); };
$('handR').onclick = () => setHand('right'); $('handL').onclick = () => setHand('left');
$('keySwap').onclick = () => { const p = BIND.pri; setBind('rmb', p); drawKeys('Spell slots 1 and 2 traded buttons.'); };
$('keyReset').onclick = () => { delete save.binds[save.hand]; persist(); loadBinds(); capture = null; drawKeys('Back to the standard layout.'); };
$('keyBack').onclick = () => { capture = null; show('keys', false); }; $('bKeys').onclick = () => { drawKeys(); show('keys'); };
$('keyList').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || capture || T_CAP > performance.now()) return; e.preventDefault(); capture = b.dataset.a; b.blur(); drawKeys(); });
let T_CAP = 0;
function captured(code) { const a = capture, other = Object.keys(BIND).find(k => BIND[k] === code && k !== a); capture = null; T_CAP = performance.now() + 250; setBind(a, code); drawKeys(other ? `${ACTIONS[a]} is now ${codeLabel(code)}. ${ACTIONS[other]} moved to ${keyOf(other)}.` : `${ACTIONS[a]} is now ${codeLabel(code)}.`); sfx('ui'); }
addEventListener('keydown', e => { if (!capture) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.code === 'Escape') { capture = null; drawKeys(); return; } if (e.code) captured(e.code); }, true);
addEventListener('mousedown', e => { if (!capture) return; e.preventDefault(); e.stopImmediatePropagation(); captured('Mouse' + e.button); }, true);
addEventListener('wheel', e => { if (!capture || !e.deltaY) return; e.stopImmediatePropagation(); captured(e.deltaY < 0 ? 'WheelUp' : 'WheelDown'); }, true);

function pressAct(a) { if (INTRO.on) { if (a === 'jump') introSkip(); return; } if (/^Digit/.test(a)) { emote(+a[5] || 10); return; } if (a === 'swap') { openRangeShop(); return; } INPUT.keys[a] = true; if (a === 'jump') INPUT.jump = true; else if (a === 'dodge') INPUT.dodge = true; else if (a === 'duck') INPUT.duck = !INPUT.duck; else if (a === 'view') { setView(!save.fp); sfx('ui'); } else if (a === 'pri') INPUT.fire = true; else if (a === 'board') { $('board').innerHTML = drawBoard() + drawMySpells(); show('board'); } else if (SLOTS[a] || a === 'punch') INPUT.cast[a] = T; }
function releaseAct(a) { INPUT.keys[a] = false; if (a === 'pri') INPUT.fire = false; if (a === 'board') show('board', false); }
const ARROWS = { ArrowUp: 'fwd', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right' };   // always move, unless rebound
const actOf = c => ACT_OF[c] || ARROWS[c] || (/^Digit[0-9]$/.test(c) ? c : undefined);   // the number keys play emotes unless rebound

// ---- full screen. While it is on, a tap of Esc opens the menu instead of leaving, in browsers that allow it
const canFull = () => !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);
async function goFull(on) {
  if (!canFull()) return;
  try {
    if (on && !document.fullscreenElement) { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (navigator.keyboard && navigator.keyboard.lock) await navigator.keyboard.lock(['Escape']); }
    else if (!on && document.fullscreenElement) await document.exitFullscreen();
  } catch (e) { }   // refused, for example inside another page: carry on in the window
}
$('sFull').onchange = e => { save.full = e.target.checked; persist(); goFull(save.full); };
$('fullRow').classList.toggle('hide', !canFull());
document.addEventListener('fullscreenchange', () => { $('sFull').checked = !!document.fullscreenElement; });   // the settings may already be open when it ends
