// body_learn.js. Runs beside the page: lets one soft body try one gait and says how well it did.
'use strict';
importScripts(...['one.js', 'body.js', 'body_grow.js', 'body_soft.js'].map(f => f + self.location.search)); // the same version as the page
let D = null;
onmessage = ({ data }) => { if (data.D) D = data.D; if (data.gait) postMessage({ id: data.id, gait: data.gait, y: SoftBody.score(D, data.gait, data.goal) }); };
