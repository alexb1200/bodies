// body_warn.js. What the rules do that was maybe not meant. Nothing here changes the body, and no positions are used.
//   lopsided   the start had a mirror and the rules left it none. names the rule that broke the last one
//   stopped    the last step changed next to nothing. names the letters that still grow
// A mirror is followed, not searched for: it is found on the few squares of the start, and each step the sides it pairs hand it on to the sides they became.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Body = node ? require('./body.js') : root.Body, Grow = node ? require('./body_grow.js') : root.Grow;
const MOST = 9000, LITTLE = .1, EPS = 1e-6;
// the four sides of a square in the order they are walked from outside, each as [reading along, reading back]
const walk = o => { const [b, B, t, T, l, L, r, R] = o.v; return o.name.endsWith('~') ? [[l, L], [t, T], [R, r], [B, b]] : [[b, B], [r, R], [T, t], [L, l]]; };
function board(K) { const q = K.S.objs.filter(Body.SQ), W = q.map(walk), at = new Map(), full = new Map(K.sides.map((e, i) => [e.s, K.full[i]])); W.forEach((w, i) => w.forEach(([x], k) => at.set(x, [i, k]))); return { q, W, at, size: ([x, y]) => full.get(Body.side(x, y)) }; }
// the mirror that puts side k of square i on side m of square j. in a mirror a square is walked the other way round. null if there is none
function follow(G, i, k, j, m, odd) { const to = new Array(G.q.length), turn = new Array(G.q.length), todo = [[i, j, k + m]]; to[i] = j; turn[i] = (k + m) % 4;
  while (todo.length) { const [a, b] = todo.pop(); for (let s = 0; s < 4; s++) { const e = G.W[a][s], f = G.W[b][(turn[a] - s + 8) % 4]; if (Math.abs(G.size(e) - G.size(f)) > EPS) { if (odd) odd.push(a, b); return null; } const x = G.at.get(e[1]), y = G.at.get(f[1]); if (!x !== !y) { if (odd) odd.push(a, b); return null; } if (!x) continue; const t = (x[1] + y[1]) % 4; if (to[x[0]] === undefined) { to[x[0]] = y[0]; turn[x[0]] = t; todo.push([x[0], y[0]]); } else if (to[x[0]] !== y[0] || turn[x[0]] !== t) { if (odd) odd.push(a, b); return null; } } }
  return { to, turn, seed: [G.W[i][k], G.W[j][m]] }; }
const plain = (G, a) => G.q[a].name.replace('~', '');
const gives = h => h.replace(/^.*?-> /, '').replace(/ in \w+$/, '').replace(/'/g, '').replace(/\s+/g, ' '); // what a rule puts there, whichever way round
// what one step does to a mirror: the rules it breaks on, or where it is after the step
function broken(C, G, M) { const out = new Map(); let n = 0; M.to.forEach((b, a) => { const x = C.hit(G.q[a].name), y = C.hit(G.q[b].name); if (gives(x) !== gives(y)) { const h = !x ? y : !y ? x : x[0] === '?' ? y : x; out.set(h, (out.get(h) || 0) + 1); n++; } }); return { n, rules: [...out].sort((p, q) => q[1] - p[1]).map(p => p[0]) }; }
function handed(K, G, seed, odd) { const kids = new Map(); for (const o of K.S.objs) if (Body.SPLIT(o)) { const w = []; for (let i = 2; i < o.v.length; i += 2) w.push([o.v[i], o.v[i + 1]]); kids.set(o.v[0], w); kids.set(o.v[1], w.map(([x, y]) => [y, x]).reverse()); }
  const [e, f] = seed, A = kids.get(e[0]), B = kids.get(f[1]); if (!A || !B || A.length !== B.length || !A.length) return null; const x = G.at.get(A[0][0]), y = G.at.get(B[0][1]); return x && y ? follow(G, x[0], x[1], y[0], y[1], odd) : null; }
function warnings(text, steps) {
  const K = new Grow.Skin(text), C = K.C, out = []; let G = board(K), live = [], fell = [], before = G.q.length, now = before, n = 0;
  // in a short text the left and the right limb have two names, so mirrors are not followed there
  if (!C.short && G.q.length <= 2500) for (let j = 0; j < G.q.length; j++) for (let m = 0; m < 4; m++) { const M = follow(G, 0, 0, j, m); if (M && M.to.every((b, a) => plain(G, a) === plain(G, b))) live.push(M); }
  for (; n < steps; n++) { const count = K.count().objs.filter(Body.SQ).length; if (count > MOST) break; const tests = live.map(M => ({ M, ...broken(C, G, M) })), dead = tests.filter(t => t.n), keep = tests.filter(t => !t.n); for (const d of dead) fell.push({ n: n + 1, rules: d.rules }); before = now; K.step(); now = count; G = board(K); live = keep.map(t => { const odd = [], M = handed(K, G, t.M.seed, odd); if (!M) fell.push({ n: n + 1, rules: [], part: [...new Set(odd.map(i => C.owner(G.q[i].name).name).filter(Boolean))].join(' or ') }); return M; }).filter(Boolean); }
  if (fell.length && !live.length) { const step = Math.max(...fell.map(f => f.n)); out.push({ kind: 'lopsided', step, fell, text: `lopsided from step ${step}, no mirror is left. ${fell.map((f, i) => `${fell.length > 1 ? `mirror ${i + 1} ` : 'it '}broke at step ${f.n} on ${f.rules.length ? f.rules.slice(0, 3).join(' , ') : `a size, a lean or a +${f.part ? ' in ' + f.part : ''}`}`).join('. ')}` }); }
  if (n > 1 && now >= before && now - before < LITTLE * now) { const grows = [...new Set(K.S.objs.filter(Body.SQ).flatMap(o => o.name.replace(/~|@.*$/g, '').split('*')).filter(x => !C.stopped(x)))].map(x => x.replace(/\d*\./, ' ').replace(/\$\d+/, '')).map(x => x.split(' ').reverse().join(' in ')); out.push({ kind: 'stopped', step: n, added: now - before, of: now, grows: [...new Set(grows)], text: `mostly stopped: step ${n} adds ${now - before} to ${before} squares. ${grows.length ? 'still growing: ' + [...new Set(grows)].slice(0, 6).join(', ') : 'no letter has a rule that grows'}` }); }
  return out; }
const api = { warnings }; if (node) module.exports = api; else root.Warn = api;
if (node && require.main === module) { Body.PRESETS.length = 0; globalThis.Body = Body; require('./body_presets.js'); for (const [name, , t, g] of Body.PRESETS) if (!process.argv[2] || process.argv.slice(2).includes(name)) { const a = Date.now(); console.log(name, '|', warnings(t, g).map(w => w.text).join(' | ') || 'nothing', '|', Date.now() - a + ' ms'); } }
})(typeof window !== 'undefined' ? window : globalThis);
