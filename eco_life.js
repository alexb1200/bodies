// eco_life.js. A body for the ecosystem: grown from its rules, laid nose first and back up, and measured. And small changes to rules.
// What an animal can do is read off its skin. Black squares see, ivory squares are hard, red squares breathe, and what stands out from the trunk rows.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, One = node ? require('./one.js') : root.One, Body = node ? require('./body.js') : root.Body, Grow = node ? require('./body_grow.js') : root.Grow;
void One;
const REST = 210, END = 420, EYE = 5, HARD = 6, RED = 7, KNOTS = 0, MORE = 4;
// the words of the trunk: names whose start has no @ , and whatever has no name
function trunkOf(text) { const t = new Set(['']); const l = text.split('\n'), first = l[0].trim().match(/^([A-Za-z]{2,})(\[.*\])?$/); if (first) t.add(first[1]); for (const x of l) { const m = x.match(/^([A-Za-z]{2,})\s*(?:\[[^\]]*\])?\s*=\s*(.+)$/); if (m && (!m[2].includes('@') || /^[a-z]+ .*\*@/.test(m[2]))) t.add(m[1]); } return t; }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const r = Math.hypot(...a) || 1; return a.map(x => x / r); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// one stage of a body as plain arrays: x to the nose, y to the back, middle at 0
function snap(K, trunk, plant) {
  const n = K.nv, X = K.X, F = K.F, mid = [0, 0, 0]; for (let i = 0; i < n * 3; i++) mid[i % 3] += X[i] / n; let ax = [0, 0, 1];
  for (let k = 0; k < (plant ? 0 : 3); k++) { const s = [0, 0, 0]; for (let i = 0; i < n; i++) { const p = [X[i * 3] - mid[0], X[i * 3 + 1] - mid[1], X[i * 3 + 2] - mid[2]], d = dot(p, ax); for (let t = 0; t < 3; t++) s[t] += p[t] * d; } ax = unit(s); }
  const nose = ax.map(x => (plant ? x : -x)), up = unit([0, -1, 0].map((x, t) => x - dot([0, -1, 0], nose) * nose[t])), side = cross(nose, up), P = new Float32Array(n * 3); // the start is written from the nose on, and C' is the back
  for (let i = 0; i < n; i++) { const p = [X[i * 3] - mid[0], X[i * 3 + 1] - mid[1], X[i * 3 + 2] - mid[2]]; P[i * 3] = dot(p, nose); P[i * 3 + 1] = dot(p, up); P[i * 3 + 2] = dot(p, side); }
  const own = F.map(f => K.C.owner(f.name).name), inTrunk = new Uint8Array(n); F.forEach((f, i) => { if (trunk.has(own[i])) for (const v of f.c) inTrunk[v] = 1; });
  // how far a corner is from the trunk along the skin
  const far = new Float32Array(n).fill(1e9), todo = []; for (let i = 0; i < n; i++) if (inTrunk[i]) { far[i] = 0; todo.push(i); } for (let k = 0; k < todo.length; k++) { const v = todo[k]; for (const u of K.near[v]) { const d = far[v] + Math.hypot(P[u * 3] - P[v * 3], P[u * 3 + 1] - P[v * 3 + 1], P[u * 3 + 2] - P[v * 3 + 2]); if (d < far[u] - 1e-6) { far[u] = d; todo.push(u); } } }
  let lo = 1e9, hi = -1e9, low = 1e9, wide = 0, area = 0, limb = 0, black = 0, hard = 0, teeth = 0, red = 0, sum = 0; for (let i = 0; i < n; i++) { if (far[i] > 1e8) far[i] = 0; lo = Math.min(lo, P[i * 3]); hi = Math.max(hi, P[i * 3]); low = Math.min(low, P[i * 3 + 1]); if (inTrunk[i]) { wide += Math.hypot(P[i * 3 + 1], P[i * 3 + 2]); sum++; } } const long = hi - lo, girth = wide / Math.max(1, sum);
  // colour of a corner: a place on the ramp, 0 to 4, or an ink
  const shade = new Float32Array(n), hits = new Uint16Array(n), ink = new Int8Array(n).fill(-1), Q = new Uint16Array(F.length * 4); F.forEach((f, i) => { const c = f.c, k = K.C.ink(f.name), a = f.sides.reduce((s, x) => s + (K.age.get(x) || 0), 0) / 4 / Math.max(1, K.n); Q.set(c, i * 4); const p = c.map(v => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]), A = Math.hypot(...cross(p[2].map((x, t) => x - p[0][t]), p[3].map((x, t) => x - p[1][t]))) / 2; area += A; if (!trunk.has(own[i])) limb += A; const front = (p[0][0] - lo) / long > .8; if (k === EYE && front) black += A; if (k === HARD) { hard += A; if (front) teeth += A; } if (k === RED) red += A; for (const v of c) { shade[v] += a; hits[v]++; if (k !== null) ink[v] = Math.max(ink[v], k); } });
  const tone = new Uint8Array(n); for (let i = 0; i < n; i++) tone[i] = ink[i] >= 5 ? 200 + ink[i] : Math.round(Math.max(0, Math.min(1, ink[i] >= 0 ? ink[i] / 4 : shade[i] / hits[i])) * 180);
  return { n, N: F.length, P, Q, tone, far, long, lo, hi, girth, low, area, limb, black, hard, teeth, red }; }
// grown the way the page does it. null if it passes through itself, or is too large. steps: how many it takes to be grown up
function raise(text, steps, { most = 4600, plant = false, slow = 1 } = {}) { const K = new Grow.Skin(text), trunk = trunkOf(text), out = []; for (let k = 0; k <= steps; k++) { const last = k === steps; for (let i = 0; i < (last ? END : REST) * slow; i++) K.relax(); if (last) { let k = 0; while (K.crossings() > KNOTS) { if (k++ === MORE) return null; for (let i = 0; i < 220; i++) K.relax(); } } out.push(snap(K, trunk, plant)); if (!last) { if (K.count().objs.filter(Body.SQ).length > most) return null; K.step(); } } return out; }
// ---- rules that change. every change is one a person could have typed. a pair of limbs, left and right, changes together
function change(text, r) {
  const L = text.split('\n'), one = l => l[Math.floor(r() * l.length)], names = L.map(x => x.match(/^([a-z]{2,}) = .*@/)).filter(Boolean).map(m => m[1]), set = (i, x) => { const c = L.slice(); c[i] = x; return c.join('\n'); }, where = f => L.map((x, i) => (f(x) ? i : -1)).filter(i => i >= 0);
  const letters = (x, f) => { const at = x.indexOf('=') + 1, end = x.includes('*@') ? x.indexOf('*@') : x.length, w = x.slice(at, end).trim().split(/\s+/); if (w.some(c => !/^[A-Za-z]'?[<>^_]*$/.test(c))) return null; f(w); return x.slice(0, at) + ' ' + w.join(' ') + x.slice(end); }, grown = where(x => / = /.test(x));
  const ways = [
    ['a size', () => { const i = one(grown); return [i, letters(L[i], w => { const k = Math.floor(r() * w.length), m = r() < .5 ? ['<', '>'] : ['>', '<']; w[k] = w[k].includes(m[1]) ? w[k].replace(m[1], '') : w[k] + m[0]; })]; }],
    ['one part more or less', () => { const i = one(grown); return [i, letters(L[i], w => { const k = Math.floor(r() * w.length); if (r() < .6 || w.length < 3) w.splice(k, 0, w[k].replace(/[<>]/g, '')); else w.splice(k, 1); })]; }],
    ['a lean', () => { const i = one(where(x => /^[a-z]+ = .*\*@/.test(x))); return i === undefined ? [] : [i, letters(L[i], w => { if (w.length > 1) { const k = 1 + Math.floor(r() * (w.length - 1)); w[k] = /[\^_]/.test(w[k]) ? w[k].replace(/[\^_]/g, '') : w[k] + one(['^', '_']); } })]; }],
    ['a colour', () => { const i = one(where(x => /! \d$/.test(x))); return i === undefined ? [] : [i, L[i].replace(/\d$/, one([0, 1, 2, 3, 5, 6, 7]))]; }],
    ['another limb there', () => { const i = one(where(x => { const m = x.match(/-> ([a-z]{2,})'?<*$/); return m && names.includes(m[1]) && x[0] !== '?'; })); if (i === undefined || names.length < 2) return []; const old = L[i].match(/-> ([a-z]{2,})/)[1], now = one(names.filter(n => n !== old)), sq = L[i].split(' ->')[0].replace(/'$/, ''), c = L.slice(); c.forEach((x, k) => { if (x.replace(/'?\s*->.*/, '') === sq && Math.abs(k - i) < 2) c[k] = x.replace(old, now); }); return [-1, c.join('\n')]; }],
    ['a limb goes', () => { const i = one(where(x => /^[A-Z]\*[A-F]'? -> [a-z]{2,}/.test(x))); if (i === undefined) return []; const sq = L[i].split(' ->')[0].replace(/'$/, ''); return [-1, L.filter((x, k) => Math.abs(k - i) > 1 || x.replace(/'?\s*->.*/, '') !== sq).join('\n')]; }]];
  for (let k = 0; k < 20; k++) { const [what, f] = one(ways), [i, x] = f(); if (i === undefined || !x) continue; const t = i < 0 ? x : set(i, x); if (t !== text) return { text: t, what }; } return null; }
const api = { raise, change, trunkOf }; if (node) module.exports = api; else root.Life = api;
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis);
