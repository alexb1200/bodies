// one.js. One step, for everything. It knows no lines, tubes, sheets or signs.
//   F(x;y)                          an object: a name, the ports it is put on, then ; and the ports it gives back
//   F(x;y) -> F(x;a) F(a;y)         a rule. letters not on the left are new ports. the same letter is the same port
//   m(x y) e(x y) -> L(x y)         a glue rule: what becomes of two objects that are still different on shared ports
//   x=y on the right                two ports become one.   nothing on the right: the object goes
// One step: 1 every object is replaced by its right side, all at once
//           2 two objects with the same name on the same ports are one, so the ports they give back are one. until nothing changes
//           3 what still shares ports and is different goes to a glue rule, all at once. then 2 again
(function (root) {
'use strict';
function side(s) {
  const objs = [], same = []; let r = s.trim(); while (r) { let m = r.match(/^([^\s();=]+)\(([^)]*)\)\s*/); if (m) { const [i, o] = m[2].split(';'), w = t => (t || '').trim().split(/\s+/).filter(Boolean), a = w(i), b = w(o); objs.push({ name: m[1], v: [...a, ...b], k: a.length }); r = r.slice(m[0].length); continue; } m = r.match(/^(\w+)=(\w+)\s*/); if (!m) throw new Error(`cannot read "${r}"`); same.push([m[1], m[2]]); r = r.slice(m[0].length); }
  return { objs, same };
}
function program(text) { let start = null; const rules = new Map(), glues = []; for (const l of text.split('\n').map(x => x.replace(/#.*/, '').trim()).filter(Boolean)) { const i = l.indexOf('->'); if (i < 0) { if (start) throw new Error('two starts'); start = side(l); continue; } const L = side(l.slice(0, i)).objs, R = side(l.slice(i + 2)); if (L.length === 1) { if (rules.has(L[0].name)) throw new Error(`two rules for ${L[0].name}`); if (new Set(L[0].v).size !== L[0].v.length) throw new Error('a port is named twice on the left'); rules.set(L[0].name, { v: L[0].v, R }); } else if (L.length === 2) glues.push({ L, R }); else throw new Error('one or two objects on the left'); } if (!start) throw new Error('no start'); return { start, rules, glues }; }
function put(S, R, env) { const at = x => { if (!env.has(x)) env.set(x, S.next++); return env.get(x); }; for (const o of R.objs) S.objs.push({ name: o.name, v: o.v.map(at), k: o.k }); for (const [a, b] of R.same) S.eq.push([at(a), at(b)]); }
// 2. the only place where things become one
function fold(S) {
  const up = new Map(), find = x => { while (up.has(x)) x = up.get(x); return x; }, join = (a, b) => { a = find(a); b = find(b); if (a !== b) up.set(Math.max(a, b), Math.min(a, b)); return a !== b; }; for (const [a, b] of S.eq) join(a, b); S.eq = [];
  for (let more = true; more;) { more = false; const seen = new Map(), keep = []; for (const o of S.objs) { o.v = o.v.map(find); const key = o.name + ' ' + o.k + ' ' + o.v.slice(0, o.k).join(), p = seen.get(key); if (!p) { seen.set(key, o); keep.push(o); continue; } S.one++; for (let i = o.k; i < o.v.length; i++) if (join(o.v[i], p.v[i])) more = true; } S.objs = keep; } for (const o of S.objs) o.v = o.v.map(find);
}
function meet(S, glues) { const by = new Map(), add = []; S.objs.forEach((o, i) => { const k = o.name + ' ' + o.v.length; if (!by.has(k)) by.set(k, []); by.get(k).push(i); }); const gone = new Set();
  glues.forEach(g => { const [A, B] = g.L, idx = new Map(), sh = B.v.map((x, i) => [A.v.indexOf(x), i]).filter(q => q[0] >= 0); if (!sh.length) throw new Error('a glue rule needs a shared port'); for (const j of by.get(B.name + ' ' + B.v.length) || []) { const k = sh.map(q => S.objs[j].v[q[1]]).join(); if (!idx.has(k)) idx.set(k, []); idx.get(k).push(j); }
    for (const i of by.get(A.name + ' ' + A.v.length) || []) for (const j of idx.get(sh.map(q => S.objs[i].v[q[0]]).join()) || []) { if (i === j) continue; if (A.name === B.name && i > j) { const flip = sh.every(q => S.objs[j].v[q[0]] === S.objs[i].v[q[1]]); if (flip) continue; } gone.add(i).add(j); const env = new Map(); A.v.forEach((x, q) => env.set(x, S.objs[i].v[q])); B.v.forEach((x, q) => env.set(x, S.objs[j].v[q])); add.push([g.R, env]); S.met++; } });
  if (!add.length) return false; S.objs = S.objs.filter((_, i) => !gone.has(i)); for (const [R, env] of add) put(S, R, env); return true; }
function settle(S, P) { fold(S); if (meet(S, P.glues)) fold(S); return S; }
function begin(P) { const S = { objs: [], eq: [], next: 0, one: 0, met: 0 }; put(S, P.start, new Map()); return settle(S, P); }
function step(S, P) { const N = { objs: [], eq: [], next: S.next, one: 0, met: 0 }; for (const o of S.objs) { const r = P.rules.get(o.name); if (!r) { N.objs.push({ ...o, v: o.v.slice() }); continue; } if (r.v.length !== o.v.length) throw new Error(`${o.name} has ${o.v.length} ports, its rule ${r.v.length}`); put(N, r.R, new Map(r.v.map((x, i) => [x, o.v[i]]))); if (N.objs.length > 60000) throw new Error('too big'); } return settle(N, P); }
function grow(text, n) { const P = program(text); let S = begin(P); for (let i = 0; i < n; i++) S = step(S, P); return S; }
const many = (S, name) => S.objs.filter(o => o.name === name).length, ports = S => new Set(S.objs.flatMap(o => o.v)).size;
const legs = (marks, turn) => `S(p q r s; a b c d) B(${turn[0]}; w x y z)
B(p q r s; w x y z) -> S(p q r s; a b c d) B(${turn[0]}; w x y z)
S(p q r s; a b c d) -> ${marks('p q', 'q r', 'r s', 's p')} W(p q r s; a b c d) ${marks('a b', 'b c', 'c d', 'd a')}
m(x y) e(x y) -> L(x y)
L(x y) -> ${turn[1]}`;
const one = (a, b, c, d) => `m(${a}) e(${b}) e(${c}) e(${d})`, two = (a, b, c, d) => `m(${a}) e(${b}) m(${c}) e(${d})`;
const HALF = 'lo(u;a) ->\nhi(u;a) ->', cut = u => `lo(${u};${u}1) hi(${u};${u}2)`, SIDES = `Q(b t l r) -> ${['b','t','l','r'].map(cut).join(' ')} Q(b1 m l1 n) Q(b2 w n r1) Q(m t1 l2 v) Q(w t2 v r2)\n${HALF}`, TURN = `turn(u;v) -> ${cut('u')} ${cut('v')} turn(u1;v2) turn(u2;v1)`; // here a port is a whole side
const Q = `Q(a b c d) -> h(a b; i) h(d c; j) h(a d; k) h(b c; l) o(a b c d; z) Q(a i z k) Q(i b l z) Q(z l c j) Q(k z j d)\nh(a b; i) ->\no(a b c d; z) ->`;
const PRESETS = [
  ['FF[+F]', 'the branch is put on the port that + gives back', 'F(p;q)\nF(x;y) -> F(x;a) F(a;y) +(y;b) F(b;c)', 5],
  ['FF[F]', 'no +, so the branch is the next F', 'F(p;q)\nF(x;y) -> F(x;a) F(a;y) F(y;c)', 5],
  ['F[+F]', 'nothing is left to come apart', 'F(p;q)\nF(x;y) -> F(x;y) +(y;b) F(b;c)', 5],
  ['strip on its turned self', 'the same X, with its two ports swapped. one place stays double', 'X(p;q) X(q;p)\nX(x;y) -> X(x;a) b(a;c) X(y;c)', 5],
  ['each half turned', 'Y is X with its two halves turned. h names the middle by the two ends, so both have the same middle', 'X(p;q) Y(p;q)\nX(x;y) -> h(x y; a c) X(x;a) b(a;c) X(y;c)\nY(x;y) -> h(x y; a c) X(a;x) b(a;c) X(c;y)\nh(x y; a c) ->', 5],
  ['no b in the middle', 'X reads the same both ways, so turning it does nothing', 'X(p;q) X(q;p)\nX(x;y) -> X(x;a) X(y;a)', 5],
  ['something grows where it stays double', 'the glue rule for b against b puts a new X there', 'X(p;q) X(q;p)\nX(x;y) -> X(x;a) b(a;c) X(y;c)\nb(x;y) b(y;x) -> b(x;a) b(y;a) X(a;d) X(d;a)', 7],
  ['legs in pairs, with legs', 'half a turn: the marks miss on two sides', 'B(p q r s; w x y z)\n' + legs(one, ['c d a b', 'B(x y a b; c d e f)']).split('\n').slice(1).join('\n'), 5],
  ['two marks', 'the same half turn, and nothing misses', 'B(p q r s; w x y z)\n' + legs(two, ['c d a b', 'B(x y a b; c d e f)']).split('\n').slice(1).join('\n'), 6],
  ['closed tube', 'the ports it gives back are the ones it was put on', 'T(p q r s; p q r s)\nT(p q r s; w x y z) -> T(p q r s; a b c d) T(a b c d; w x y z)', 4],
  ['torus from one square', 'the ports are sides. bottom is top, left is right', 'Q(u u v v)\n' + SIDES, 3],
  ['one pair turned round', 'the left side is the right side read the other way', 'Q(u u v w) turn(v;w)\n' + SIDES + '\n' + TURN, 3],
  ['a sheet', 'four corners, nothing shared', 'Q(p q r s)\n' + Q, 3],
  ['grows and goes', 'one end is added, the other end goes. a queue', 'A(p;q)\nA(x;y) -> F(x;a) A(a;y)\nF(x;y) -> G(x;y)\nG(x;y) -> H(x;y)\nH(x;y) -> x=y', 8]
];
const api = { program, begin, step, grow, many, ports, PRESETS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.One = api;
})(typeof window !== 'undefined' ? window : globalThis);
