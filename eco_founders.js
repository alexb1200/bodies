// eco_founders.js. The first inhabitants, as rules. name, rules, steps, and how it lives:
// home: the height it likes (0 is the water line), diet: 0 eats plants, 1 eats animals
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Body = node ? require('./body.js') : root.Body; if (node && !Body.PRESETS.length) { globalThis.Body = Body; require('./body_presets.js'); }
const of = n => Body.PRESETS.find(x => x[0] === n)[2], eye = "eye = L N<*@(A*B)\nN ! 5\n?*? -> ?*?";
const minnow = `head body rear*@(A C A*F E D)
head = H<< H> H>
H*F -> eye
body = P> P W P< P<
W -> W k
k*C' -> fin
P*D -> fin
P*D' -> fin'
P*E -> scale
k*E -> scale
rear = Q< Q< T T
T*C' -> lobe
T*C -> lobe
${eye}
fin = L< L_ L_<*@(A*B)
! 7
lobe = L K_ K_ K_<*@(A*B)
! 7
scale = L<<<<*@(A*B)
! 0`;
const shark = `jaw head gill back stem tail*@(A C A*F E D)
jaw = F<< F> F>
F*A -> tooth
C*D -> tooth
A*D -> tooth
head = H> H>
H*F -> eye
gill = G< g G g G
g*E -> slit
g ! 7
back = P> M M P W P< P<
W -> W k
M*C' -> dorsal
P*D -> flip
P*D' -> flip'
stem = Q<< Q< Q<
tail = T T
T*C' -> lobe
T*C -> lobe<
${eye}
tooth = L<<< L<*@(A*B)
! 6
slit = L<<<*@(A*B)
! 7
dorsal = L> K_ K_< K_<<*@(A*B)
! 3
flip = L K_ K_< U K_<<*@(A*B)
U -> U k
! 3
lobe = L> K_ U K_< K_< K_<<*@(A*B)
U -> U k
! 3`;
const kelp = `R< S G S<*@(A*B)
R*A -> hold
G -> k J k G
k*A' -> blade
J*A' -> blade'
k'*A' -> blade
J*B -> blade
blade = L< L^ U L_<*@(A*B)
U -> U u
! 2
hold = L< L^<*@(A*B)`;
const coral = `P< T*@(A*B)
A'*B' -> bough
bough = L U^ K< T*@(A*B)
U -> U k
K*A -> twig
K*B -> twig<
A*B -> bough<
twig = L< L^ N>*@(A*B)
N ! 7`;
const fern = `P< P T*@(A*B)
A'*B' -> frond
T*A -> frond<
T*B -> frond<
frond = L U^ U^ T<*@(A*B)
U -> U k
k*B -> leaf<
leaf = L< L^ L^<*@(A*B)
! 2`;
const bush = `P< M P*@(A*B)
A'*B' -> twig
M*A -> twig<
P*B -> twig<
twig = L U T<*@(A*B)
U -> U k
A*B -> berry
k*A -> twig<
k*B -> leaf
leaf = L<< L^<*@(A*B)
! 1
berry = N>> N*@(A*B)
! 7`;
const ANIMALS = [
  { name: 'minnow', text: minnow, steps: 3, way: 'swim', home: -7, diet: .05, size: .75, many: 34, flock: 1.5, skin: 1 },
  { name: 'fish', text: of('fish'), steps: 3, way: 'swim', home: -10, diet: .3, size: .9, many: 10, flock: 1, skin: 3 },
  { name: 'shark', text: shark, steps: 3, way: 'swim', home: -9, diet: .97, size: 2, many: 5, flock: .1, skin: 4 },
  { name: 'sea slug', text: of('sea slug'), steps: 3, way: 'walk', home: -11, diet: .05, size: .7, many: 8, flock: .2, skin: 3 },
  { name: 'lobster', text: of('lobster'), steps: 4, way: 'walk', home: -9, diet: .6, size: .95, many: 6, flock: .1, skin: 0 },
  { name: 'beetle', text: of('beetle'), steps: 2, way: 'walk', home: 4, diet: .05, size: .7, many: 12, flock: .7, skin: 1 },
  { name: 'centipede', text: of('centipede'), steps: 5, way: 'walk', home: 3, diet: .1, size: .75, many: 7, flock: .3, skin: 1 },
  { name: 'lizard', text: of('lizard'), steps: 3, way: 'walk', home: 3.5, diet: .92, size: 1.05, many: 4, flock: .1, skin: 2 }];
const PLANTS = [{ name: 'kelp', text: kelp, steps: 6, home: [-16, -4], many: 60, size: 3.4, skin: 1 }, { name: 'coral', text: coral, steps: 5, home: [-14, -2], many: 40, size: 2.3, skin: 2 }, { name: 'fern', text: fern, steps: 5, home: [1, 6], many: 38, size: 1.7, skin: 1 }, { name: 'bush', text: bush, steps: 4, home: [1.5, 9], many: 28, size: 1.8, skin: 0 }];
const api = { ANIMALS, PLANTS }; if (node) module.exports = api; else root.Founders = api;
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis);
