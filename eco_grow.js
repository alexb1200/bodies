// eco_grow.js. Runs beside the page: changes the rules of a parent a little and grows what comes out. Only a body that does not pass through itself is handed back.
'use strict';
importScripts(...['one.js', 'body.js', 'body_grow.js', 'body_random.js', 'body_warn.js', 'eco_life.js'].map(f => f + self.location.search));
const OK = /not covered|cannot|too many|too big|nothing|not one|no body|no word|names itself|not a body|empty part|has to|bigger|given/;
const lopsided = (t, n) => Warn.warnings(t, Math.min(3, n)).some(w => w.kind === 'lopsided');
onmessage = ({ data: { id, text, steps, seed, stranger } }) => { let s = seed >>> 0 || 1; const r = () => { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 >>> 0; let t = s; t = Math.imul(t ^ t >>> 16, 0x45d9f3b); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
  for (let k = 0; k < (stranger ? 60 : 6); k++) { try { let c; if (stranger) { const w = Wild.candidate(Math.floor(r() * 1e9), 'organism', 2600); if (!w) continue; c = { text: w.text, what: 'a stranger' }; steps = w.steps; } else { c = Life.change(text, r); if (!c || (lopsided(c.text, steps) && !lopsided(text, steps))) continue; }
      const S = Life.raise(c.text, steps, { most: 5200 }); if (!S || S[steps].N < 100) continue; postMessage({ id, res: { ...c, steps, stages: S } }); return; } catch (e) { if (!OK.test(e.message)) throw e; } } postMessage({ id, res: null }); };
