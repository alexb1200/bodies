// body_learn.js. Runs beside the page when there is no graphics card to learn on: a few windows of the world forward and backward, and the slope of what is wanted for every weight.
'use strict';
importScripts(...['one.js', 'body.js', 'body_grow.js', 'body_soft.js'].map(f => f + self.location.search)); // the same version as the page
let lines = null, want = '';
onmessage = ({ data }) => { if (data.D) { lines = new SoftBody.Lines(data.D, data.count, data.M); want = data.want; return; } const G = new Float32Array(data.T.length), o = lines.run(data.T, want, G); postMessage({ G, o }, [G.buffer]); };
