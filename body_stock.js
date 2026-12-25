// body_stock.js. Runs beside the page. Draws random programs, grows each one in full the way the page does, and hands over only those that do not pass through themselves.
'use strict';
importScripts(...['one.js', 'body_short.js', 'body.js', 'body_grow.js', 'body_random.js'].map(f => f + self.location.search)); // the same version as the page
const REST = 210, END = 900, MID = 12, shown = [];
function fits(text, steps) { const S = new Grow.Skin(text); for (let k = 0; k <= steps; k++) { for (let i = 0; i < (k === steps ? END : REST); i++) S.relax(); const x = S.crossings(); if (x > (k === steps ? 0 : MID)) return false; if (k < steps) S.step(); } for (let i = 0; i < 100; i++) S.relax(); return !S.crossings(); }
onmessage = ({ data: { kind, seed, most, key } }) => { for (let i = 0; ; i++) { const c = Wild.pick(seed + i * 104729, shown.slice(-12), kind, 5, 900, most); if (!c) continue; let ok = false; try { ok = fits(c.text, c.steps); } catch (e) { if (!/not covered|too many|nothing/.test(e.message)) throw e; } if (!ok) continue; shown.push(c.v); postMessage({ key, c, tried: i + 1 }); return; } };
