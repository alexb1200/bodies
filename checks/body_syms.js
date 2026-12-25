// How many ways does a skin lie on itself? The count is syms() in body_random.js. A flag is a square, one of its sides and one end of that side. A symmetry is fixed by where it sends one flag,
// so all 8N flags are tried and each is followed over the whole skin. From the joins and the sizes of the sides, no positions. A lean is a size, so a coil is not straight here. Usage: node checks/body_syms.js [part/of]
'use strict';
const fs = require('fs'), path = require('path'), O = require('../one.js'), Body = require('../body.js'), { Skin } = require('../body_grow.js');
const Wild = require('../body_random.js'), { syms } = Wild;
const grown = (text, most = 1500, steps = 9) => { const B = new Skin(text); for (let g = 0; g < steps; g++) { if (B.count().objs.filter(Body.SQ).length > most) break; B.step(); } return B; }, of = B => syms(B.S, new Map(B.sides.map((e, i) => [e.s, B.full[i]])));
module.exports = { syms, grown, of };
if (require.main === module) { globalThis.Body = Body; (0, eval)(fs.readFileSync(path.join(__dirname, '../body_presets.js'), 'utf8'));
  const tube = of(grown('P*@(A*A)', 9, 0)); console.log('a box, 6 squares (a cube has 24 turns and 24 mirrors):', JSON.stringify(tube)); const count = {}; for (const [n, , t] of Body.PRESETS) { const s = of(grown(t)); console.log(String(s.turns).padStart(4), String(s.mirrors).padStart(4), ' ', n); const k = `${s.turns}/${s.mirrors}`; count[k] = (count[k] || 0) + 1; } console.log('presets, turns/mirrors: how many', JSON.stringify(count));
  const c = {}; let n = 0; for (let i = 1; n < 40; i++) { const x = Wild.candidate(i * 7919); if (!x) continue; n++; const s = of(grown(x.text)), k = `${s.turns}/${s.mirrors}`; c[k] = (c[k] || 0) + 1; } console.log('40 random bodies:', JSON.stringify(c)); }
