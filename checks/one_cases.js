/* Small graph cases through the one step in one.js. Usage: node checks/one_cases.js */
'use strict';
const O = require('../one.js'), by = n => O.PRESETS.find(p => p[0] === n)[2]; let fails = 0;
const run = (t, n, f) => { const P = O.program(t); let S = O.begin(P); const out = []; for (let i = 0; i <= n; i++) { if (i) S = O.step(S, P); out.push(f(S)); } return out; };
const check = (name, got, want) => { const a = JSON.stringify(got), b = JSON.stringify(want), ok = a === b; if (!ok) fails++; console.log(`${ok ? 'ok    ' : 'DIFFER'} ${name}: ${a}${ok ? '' : '  expected ' + b}`); };
const shape = S => { let c = new Map(); for (const o of S.objs) for (const x of o.v) c.set(x, 0); for (let t = 0; t < 6; t++) { const d = new Map(); for (const o of S.objs) o.v.forEach((x, i) => { if (!d.has(x)) d.set(x, []); d.get(x).push(o.name + i + ':' + o.v.map(y => c.get(y)).join()); }); const ids = new Map(); for (const k of [...d.values()].map(l => l.sort().join('|')).sort()) if (!ids.has(k)) ids.set(k, ids.size); c = new Map([...d].map(([x, l]) => [x, ids.get(l.join('|'))])); } return S.objs.map(o => o.name + o.v.map(x => c.get(x)).join()).sort().join(' '); };
const F = S => O.many(S, 'F'), doubles = S => { const s = new Set(S.objs.filter(o => o.name === 'b').map(o => o.v.join())); return [...s].filter(k => s.has(k.split(',').reverse().join())).length / 2; }, b = S => O.many(S, 'b');
check('FF[+F] lines', run(by('FF[+F]'), 6, F), [1, 3, 8, 21, 55, 144, 377]); check('FF[F] lines', run(by('FF[F]'), 5, F), [1, 3, 7, 15, 31, 63]); check('F[+F] lines', run(by('F[+F]'), 5, F), [1, 2, 3, 4, 5, 6]);
check('strip on turned self, b in all', run(by('strip on its turned self'), 6, b), [0, 2, 4, 8, 16, 32, 64]); check('   places that stay double', run(by('strip on its turned self'), 6, doubles), [0, 1, 1, 1, 1, 1, 1]);
check('each half turned, places', run(by('each half turned'), 6, doubles), [0, 0, 2, 2, 2, 2, 2]);
const nob = by('no b in the middle'); check('no b: with its turned self and alone are the same body', [1, 2, 3, 4, 5].map(n => shape(O.grow(nob, n)) === shape(O.grow(nob.replace('X(p;q) X(q;p)', 'X(p;q)'), n))), [true, true, true, true, true]);
const plain = by('legs in pairs, with legs').replace(/L\(x y\) -> .*/, ''); check('one mark, half turn, legs', run(plain, 7, S => O.many(S, 'L')), [0, 0, 0, 2, 4, 6, 8, 10]);
check('two marks, half turn, legs', run(by('two marks'), 7, S => S.met), [0, 0, 0, 0, 0, 0, 0, 0]);
check('closed tube, rings and ports', run(by('closed tube'), 4, S => [O.many(S, 'T'), O.ports(S)]), [[1, 4], [2, 8], [4, 16], [8, 32], [16, 64]]);
const total = S => { const up = new Map(), f = x => { while (up.has(x)) x = up.get(x); return x; }, j = (x, y) => { x = f(x); y = f(y); if (x !== y) up.set(x, y); }, e = new Map(), g = x => { while (e.has(x)) x = e.get(x); return x; }, q = S.objs.filter(o => o.name === 'Q');
  for (const { v: [b, t, l, r] } of q) { j(b + 's', l + 's'); j(b + 'e', r + 's'); j(l + 'e', t + 's'); j(t + 'e', r + 'e'); } for (const { v: [u, w] } of S.objs.filter(o => o.name === 'turn')) { j(u + 's', w + 'e'); j(u + 'e', w + 's'); const x = g(u), y = g(w); if (x !== y) e.set(x, y); }
  const sides = new Set(q.flatMap(o => o.v)); return [new Set([...sides].flatMap(x => [f(x + 's'), f(x + 'e')])).size, new Set([...sides].map(g)).size, q.length]; };
check('torus: corners, sides, squares', run(by('torus from one square'), 3, total), [[1, 2, 1], [4, 8, 4], [16, 32, 16], [64, 128, 64]]);
check('one pair turned round: the same', run(by('one pair turned round'), 3, total), [[1, 2, 1], [4, 8, 4], [16, 32, 16], [64, 128, 64]]);
check('the same rule on a loose square', run(by('torus from one square').replace('Q(u u v v)', 'Q(u y v w)'), 3, total), [[4, 4, 1], [9, 12, 4], [25, 40, 16], [81, 144, 64]]);
// the graft: two rims with a clock on them. s is one hour on, r is one hour back, both written for every hour, so equal walks fold
const HOURS = 12, walk = (from, k, to, tag) => { const d = Math.abs(k); if (!d) return from + '=' + to + ' '; const p = i => i === 0 ? from : i === d ? to : tag + i; let o = ''; for (let i = 0; i < d; i++) { const [x, y] = k > 0 ? [p(i), p(i + 1)] : [p(i + 1), p(i)]; o += `s(${x};${y}) r(${y};${x}) `; } return o; };
const short = (d, tie) => { d = ((d % HOURS) + HOURS) % HOURS; return d > HOURS / 2 || (d === HOURS / 2 && tie < 0) ? d - HOURS : d; };
const loops = (hand, turn, way) => [...Array(HOURS).keys()].map(i => { const gap = p => way(hand * p + turn - p, p); return walk('A', 1, 'B', 'a') + walk('B', gap(i + 1), 'C', 'b') + walk('D', hand, 'C', 'c') + walk('A', gap(i), 'D', 'd'); });
const left = t => { const S = O.begin(O.program(t)); return O.many(S, 's') - O.ports(S) + 1; }, rims = L => L.filter(t => left(t) === 1).length;
check('graft, same hand, turned 0 to 11: new rims', [...Array(12).keys()].map(t => rims(loops(1, t, d => short(d, 1)))), Array(12).fill(0));
check('graft, one mirrored, turned 0 to 11: new rims', [...Array(12).keys()].map(t => rims(loops(-1, t, d => short(d, 1)))), Array(12).fill(2));
check('   size of what is left in a new rim', loops(-1, 1, d => short(d, 1)).filter(t => left(t) === 1).map(t => O.many(O.begin(O.program(t)), 's')), [12, 12]);
{ const all = loops(-1, 1, d => short(d, 1)).map((t, i) => t.replace(/\b([a-d]\d+)\b/g, 'i' + i + '$1').replace(/\bA\b/g, 'O' + i).replace(/\bB\b/g, 'O' + (i + 1) % 12).replace(/\bD\b/g, 'I' + i).replace(/\bC\b/g, 'I' + (i + 1) % 12)).join(' '), S = O.begin(O.program(all)); console.log('note   the same graft as one body: hours left', O.many(S, 's'), 'ports', O.ports(S)); }
const fib = run(by('FF[+F]'), 6, F); check('FF[+F]: each is 3 times the last less the one before', fib.slice(2).every((x, i) => x === 3 * fib[i + 1] - fib[i]), true);
const step2 = 'A(p;q)\nA(x;y) -> F(x;a) +(a;b) -(b;c) A(c;y)\n+(x;y) -(y;z) -> x=z'; check('+ then - is nothing', [1, 2, 3, 4, 5].every(n => shape(O.grow(step2, n)) === shape(O.grow('A(p;q)\nA(x;y) -> F(x;a) A(a;y)', n))), true);
check('grows and goes, objects', run(by('grows and goes'), 8, S => S.objs.length), [1, 2, 3, 4, 4, 4, 4, 4, 4]);
let sd = 3; const r = () => { sd = (Math.imul(sd, 1103515245) + 12345) >>> 0; return sd / 4294967296; }; let bad = 0; // the order the objects stand in must not matter
let tests = 0; for (const [name, , t, n] of O.PRESETS) for (let k = 0; k < 10; k++) { const P = O.program(t); let A = O.begin(P), B = O.begin(P); for (let i = 0; i < Math.min(n, 4); i++) { A = O.step(A, P); B = { ...B, objs: B.objs.map(o => [r(), o]).sort((x, y) => x[0] - y[0]).map(x => x[1]) }; B = O.step(B, P); } tests++; if (shape(A) !== shape(B)) { bad++; console.log('       order matters in', name); } }
check(`${tests} runs with the objects shuffled, that come out different`, bad, 0); console.log(fails ? `${fails} differ` : 'all as expected');
