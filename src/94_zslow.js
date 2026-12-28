// ============================================================ A NOTE WHEN SHADERS ARE SLOW
// NVIDIA's driver on Windows keeps finished shaders in a folder. When a file in it has grown very large, every new shader takes a quarter of a second or more,
// and the game freezes in fights. A web page cannot empty that folder, so the title screen shows how to.
const SLOW = { ms: 0, state: '' };   // state: '' nothing to say, 'slow' or 'fixed'
const SLOW_MS = 100;   // for one tiny shader. A healthy computer takes about 3
const SLOW_PATH = '%USERPROFILE%\\AppData\\LocalLow\\NVIDIA';   // DXCache is in here, or in PerDriverVersion in here, depending on the driver

function hasNvidiaOnWindows() {
  const gl = renderer.getContext(), g = gl.getExtension('WEBGL_debug_renderer_info');
  const card = String(gl.getParameter(g ? g.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return /Windows/.test(navigator.userAgent) && /nvidia|geforce/i.test(card);
}
// first: how long the first one took. Only a slow one is measured again, so nobody else waits for this
function checkSlow(first) {
  SLOW.ms = first;
  const test = /[?&]slow(=fixed)?\b/.exec(location.search);
  if (test) { SLOW.state = test[1] ? 'fixed' : 'slow'; return; }
  if (!hasNvidiaOnWindows()) return;
  if (first > SLOW_MS) {
    const all = [first];
    for (let i = 0; i < 4; i++) all.push(timeShader());
    all.sort((a, b) => a - b);
    SLOW.ms = all[2];   // the middle one, so a single hiccup does not count
  }
  if (SLOW.ms > SLOW_MS) SLOW.state = 'slow';
  else if (save.slowFix) {
    SLOW.state = 'fixed';
    save.slowFix = 0;
    persist();
  }
}
function drawSlowNote() {
  show('slowNote', SLOW.state !== '');
  if (SLOW.state === 'slow') {
    $('slowT').textContent = 'Your game may freeze in fights';
    $('slowP').textContent = 'A folder on your PC has probably filled up and is slowing the game down. The fix takes about a minute.';
    $('slowNo').textContent = 'Not now';
  }
  if (SLOW.state === 'fixed') {
    $('slowT').textContent = 'Fixed!';
    $('slowP').textContent = 'Your PC is back to full speed.';
    $('slowNo').textContent = 'Great';
  }
  show('slowGo', SLOW.state === 'slow');
}
function closeSlow() { show('slow', false); }

$('slowPath').textContent = SLOW_PATH;
$('slowNo').onclick = () => { SLOW.state = ''; drawSlowNote(); };
$('slowGo').onclick = () => {
  show('slowAgain', !!save.slowFix);
  $('slowCopy').textContent = 'Copy';
  show('slow', true);
  $('slowCopy').focus();
};
$('slowCopy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(SLOW_PATH);
    $('slowCopy').textContent = 'Copied';
  } catch (e) {   // the browser said no: mark it, so that Ctrl+C works
    getSelection().selectAllChildren($('slowPath'));
    $('slowCopy').textContent = 'Press Ctrl+C';
  }
  save.slowFix = Date.now();   // the next visit says whether it worked
  persist();
};
$('slowBack').onclick = closeSlow;
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('slow').classList.contains('hide')) { e.stopImmediatePropagation(); closeSlow(); } }, true);
