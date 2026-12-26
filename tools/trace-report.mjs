// Sums up playtest traces: node tools/trace-report.mjs <folder or .jsonl files>. A folder means its newest session.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

let files = process.argv.slice(2);
if (files.length === 1 && statSync(files[0]).isDirectory()) {
  const dir = files[0], all = readdirSync(dir).filter(f => /^leybreak-.*\.jsonl$/.test(f)).sort();
  const newest = all.length ? all[all.length - 1].replace(/-\d+\.jsonl$/, '') : '';
  files = all.filter(f => f.startsWith(newest)).map(f => join(dir, f));
}
if (!files.length) { console.log('No traces found.'); process.exit(1); }

const who = new Map();   // player -> their lines
let bad = 0;
for (const f of files) for (const line of readFileSync(f, 'utf8').split('\n')) {
  if (!line) continue;
  let o; try { o = JSON.parse(line); } catch { bad++; continue; }
  const name = o.guest ? o.from : 'HOST', q = o.guest || o;
  if (!who.has(name)) who.set(name, []);
  who.get(name).push(q);
}
const say = (...a) => console.log(...a), short = o => JSON.stringify(o);
say('Files:', files.join(', '), bad ? `(${bad} broken lines)` : '');
for (const [name, L] of who) {
  const of = k => L.filter(o => o.k === k), secs = of('sec').filter(o => !o.hidden && o.fps > 0), fight = secs.filter(o => o.ph === 'fight');
  say(`\n================ ${name}`);
  for (const o of of('start')) say(`${o.build} | ${o.gpu} | ${o.cores} cores | ${short(o.window)} | quality ${o.quality} (${o.q})${o.device ? `, card speed ${o.device.score}` : ''} | ${o.when}`);
  for (const o of of('phase')) say(`  ${o.t}s ${o.ph} round ${o.rd} on ${o.map} (${o.mode})`);
  const mean = (A, f) => A.length ? (A.reduce((s, o) => s + (f(o) || 0), 0) / A.length).toFixed(1) : '-';
  for (const [n, A] of [['fights', fight], ['everything', secs]]) say(`${n}: ${A.length}s, ${mean(A, o => o.fps)} fps, ${mean(A, o => o.own)} ms game code, ${mean(A, o => o.gpu)} ms graphics card, tracing itself ${A.length ? (A.reduce((s, o) => s + o.trace, 0) / A.length).toFixed(3) : '-'} ms a frame`);
  say(`\nErrors (${of('error').length})`);
  for (const o of of('error')) say(`  ${o.t}s x${o.times} ${o.msg}\n    ${(o.stack || '').split('\n').slice(0, 5).join('\n    ')}`);
  say(`Marked moments (${of('mark').length})`);
  for (const o of of('mark')) say(`  ${o.t}s ${short(o.scene)}\n    before it: ${short(o.recent)}`);
  const S = of('spike'), why = {};
  for (const o of S) { const w = why[o.why] || (why[o.why] = { n: 0, ms: 0, max: 0 }); w.n++; w.ms += o.ms; w.max = Math.max(w.max, o.ms); }
  say(`Hitches (${S.length}), by cause`);
  for (const [k, w] of Object.entries(why).sort((a, b) => b[1].ms - a[1].ms)) say(`  ${w.n} x ${k}: ${Math.round(w.ms)} ms in all, worst ${w.max}`);
  say('Worst hitches');
  for (const o of [...S].sort((a, b) => b.ms - a.ms).slice(0, 12)) say(`  ${o.t}s ${o.ms} ms (own ${o.own}, gpu ${o.gpu}) ${o.why} ${short(o.parts)} made ${short(o.made)} last: ${(o.recent || []).slice(-4).map(r => r[1]).join(', ')}`);
  const cost = {};
  for (const o of fight) for (const [k, v] of Object.entries(o.parts)) cost[k] = (cost[k] || 0) + v[0];
  say('Biggest costs in fights, ms per second');
  for (const [k, v] of Object.entries(cost).sort((a, b) => b[1] - a[1]).slice(0, 10)) say(`  ${(v / fight.length).toFixed(1)} ${k}`);
  say('Slowest seconds');
  for (const o of [...fight].sort((a, b) => a.fps - b.fps).slice(0, 6)) say(`  ${o.t}s ${o.fps} fps ${short(o.parts)} ${short(o.n)}`);
  if (secs.length > 1) say(`Shapes, textures, shaders: ${short(secs[0].mem)} at the start, ${short(secs[secs.length - 1].mem)} at the end`);
  const slow = of('slow').sort((a, b) => b.ms - a.ms).slice(0, 6);
  if (slow.length) { say("Slow frames as Chrome saw them"); for (const o of slow) say(`  ${o.at}s ${o.ms} ms ${short(o.scripts)}`); }
  const net = {};
  for (const o of secs) for (const [p, v] of Object.entries(o.net || {})) { const w = net[p] || (net[p] = { gap: 0, late: 0, rtt: [] }); w.gap = Math.max(w.gap, v.gap); if (v.gap > 300) w.late++; if (v.rtt) w.rtt.push(v.rtt); }
  if (Object.keys(net).length) say('Connections');
  for (const [p, w] of Object.entries(net)) { w.rtt.sort((a, b) => a - b); say(`  ${p}: longest silence ${w.gap} ms, ${w.late} seconds with a gap over 300 ms, there and back ${w.rtt[w.rtt.length >> 1] ?? '?'} ms (worst ${w.rtt[w.rtt.length - 1] ?? '?'})`); }
}
