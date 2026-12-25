// ============================================================ MUSIC: finished recordings, kept in the music folder
// A file holds one full pass of its song, then the first second of it again, so the join can sit half a second in and never be heard.
const TRACKS = {
  lobby: { file: 'lobby.mp3', len: 122.553197, vol: .8 },       // title screen and lobby
  select: { file: 'select.mp3', len: 125.217392, vol: .8 },    // choosing a class, the wardrobe and the shop
  arena1: { file: 'arena-1.mp3', len: 108.169025, vol: 1 },
  arena2: { file: 'arena-2.mp3', len: 130.909093, vol: 1 },
  arena3: { file: 'arena-3.mp3', len: 120.0, vol: 1 }
};
const ARENA_SONGS = ['arena1', 'arena2', 'arena3'];
const SELECT_SCREENS = ['pick', 'ward', 'shop'];
// next to the page first. A copy of the page opened straight from a disk cannot read its own folder, so it asks the live site
const MUSIC_FROM = ['music/', 'https://tpwood9324.github.io/wizard-game/music/'];
const MUSIC_KEEP = 3;   // songs held ready at once. An unpacked song is about 45 MB
const MU = { gain: null, lp: null, out: null, now: null, at: {}, last: -1 };

function musicStart() {
  const c = AU.ctx;
  if (!c || MU.gain) return;
  MU.gain = c.createGain();
  MU.lp = c.createBiquadFilter();
  MU.lp.type = 'lowpass';
  MU.lp.frequency.value = 20000;
  MU.out = c.createGain();
  MU.out.gain.value = save.mus;
  MU.gain.connect(MU.lp).connect(MU.out).connect(AU.master);
  setInterval(musicTick, 100);
}

// the host draws one for each match and sends it with the match, so everyone hears the same song. Never the same one twice running
function drawSong() {
  let i = Math.floor(Math.random() * ARENA_SONGS.length);
  if (i === MU.last) i = (i + 1 + Math.floor(Math.random() * (ARENA_SONGS.length - 1))) % ARENA_SONGS.length;
  MU.last = i;
  return i;
}
const arenaSong = () => ARENA_SONGS[MS.song] || ARENA_SONGS[0];
function songFor() {
  const inArena = (screenNow === 'play' || rangeShop() || rangeWard() || sparScreen()) && MS && ['count', 'fight', 'rend'].includes(MS.ph);
  if (inArena) return arenaSong();
  return SELECT_SCREENS.includes(screenNow) ? 'select' : 'lobby';
}

async function fetchSong(file) {
  for (const from of MUSIC_FROM) {
    try {
      const r = await fetch(from + file);
      if (r.ok) return await r.arrayBuffer();
    } catch (e) { }
  }
  throw new Error('no music: ' + file);
}
// gets a song ready. Until it is, whatever is asking simply finds nothing to play yet
function loadSong(k) {
  const S = TRACKS[k];
  S.used = performance.now();
  if (S.buf || S.busy || S.used < (S.retry || 0)) return;
  S.busy = true;
  fetchSong(S.file)
    .then(d => AU.ctx.decodeAudioData(d))
    .then(b => { S.buf = b; dropOldSongs(); })
    .catch(() => { S.retry = performance.now() + 20000; })
    .finally(() => { S.busy = false; });
}
function dropOldSongs() {
  const held = Object.values(TRACKS).filter(S => S.buf).sort((a, b) => b.used - a.used);
  for (const S of held.slice(MUSIC_KEEP)) S.buf = null;
}

function stopSong(t, fade) {
  const P = MU.now;
  if (!P) return;
  MU.now = null;
  MU.at[P.k] = (P.from + t - P.t0) % TRACKS[P.k].len;
  P.g.gain.cancelScheduledValues(t);
  P.g.gain.setTargetAtTime(0, t, fade / 4);
  P.s.stop(t + fade * 1.5);
}
function playSong(k, t) {
  const S = TRACKS[k], c = AU.ctx, s = c.createBufferSource(), g = c.createGain();
  const from = ARENA_SONGS.includes(k) ? 0 : MU.at[k] || 0;   // a battle starts its song from the top, a menu picks up where it left off
  s.buffer = S.buf;
  s.loop = true;
  s.loopStart = .5;
  s.loopEnd = .5 + S.len;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(S.vol, t + (from ? .5 : .06));
  s.connect(g).connect(MU.gain);
  s.start(t, from);
  s.onended = () => g.disconnect();
  MU.now = { k, s, g, from, t0: t };
}

function musicTick() {
  const c = AU.ctx;
  if (!c || c.state !== 'running') return;
  const k = songFor(), t = c.currentTime;
  if (MS && MS.ph === 'shop') loadSong(arenaSong());   // ready before the round starts
  loadSong(k);
  if (MU.now && MU.now.k !== k) stopSong(t, .8);
  if (!MU.now && TRACKS[k].buf) playSong(k, t + .05);
  const muffled = me && screenNow === 'play' && (me.dead || has(me, 'blind'));
  MU.lp.frequency.setTargetAtTime(muffled ? 900 : 20000, t, .3);
}
