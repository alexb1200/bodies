# bodies

A grammar that grows closed skins. A few short rules make an animal, a plant or a coral, and the grown skin can be turned into a soft body that learns to move.

![six of the presets](docs/bodies.jpg)

## Run it

A static page with no build step. Serve the folder and open it:

```
python -m http.server 8765
```

then go to http://localhost:8765/. It has to be served, because the random bodies and the learning run in workers. three.js r128 loads from a public CDN.

Pick a body, or edit its rules in the text box and it regrows.

## The smallest case

`A*B` is a line times a line, one square. `P*@(A*B)` is a tube with a cap: the four sides of the square are its rim, `P` runs along it, and `@` closes the end. As a start it is a closed box of 6 squares: two caps `A*B`, two sides `P*A`, two sides `P*B`.

Now one rule:

```
P*@(A*B)
P*A -> P*@
```

Every square `P*A` is taken out and a capped tube is put on its rim. That removes 1 square and adds 5, so each one adds 4. Its cap is a `P*A` again, and so are two of the tube's sides. So the squares `P*A` go 2, 6, 18, and the body goes 6, 14, 38, 110. It stays one closed skin: corners minus sides plus squares is 2 every time.

## The rest of the grammar

```
D -> D b D'          a line becomes several, ' reads it backwards
P<  P>               one size smaller, one size larger
P^  P_               one side longer than the other, so the limb curls
K*A'   K'*A'         only on one side of the body, so it has a back and a belly
k*A & k*A -> P*@     two squares that touch are taken out and joined by a tube
K*A -> fern          a body with a name, put on that square
fern[Y]              a body that is given another body
fern'                its mirror image
```

A body can be given itself. This is one of the presets:

```
sea
sea = star[arm[sea]]
star[Y] = (P T P T P T P T P T)*(A B)
T*A -> Y
arm[Y] = P T*@(A*B)
T*A -> S K S<*@
K*A' -> Y<<<
```

A star has arms, an arm has small stars, and they have arms. The page's own help has the whole list of signs.

## Where a body grows

A letter with no rule stays as it is. If only the tip has a rule, only the tip grows. To make a limb longer along its whole length, give it a zone that doubles while half of it settles:

```
U -> U V
V -> k U
```

The limb is 1, 2, 4, 7, 12 letters long. `k` has settled and carries the hairs and cups. A trunk does it with `G -> M G N`, which lays segments in its middle. The creatures at the top of the list and most random ones grow this way.

## Operations

```
twice[F, Y] = F[F[Y]]          what is given can be an operation
hairy[X] = X                   the rules under it are laid over those of X
k*A -> hair
G[F] -> M[F] G[F^<]            a letter carries a body and hands on a changed one,
M[F]*B -> F                    so every limb leans more than the one before
```

`twice[twice, twice, fern, L]` is sixteen deep. "string of animals", "basket star", "taking turns" and the random kind "operations" are made this way.

## Words and sentences

```
head row[leg, foot] tail*@(A*B)      a sentence: words in a row
head = H                             a word: letters, with rules of its own under it
tail = T
row[E, F] -> seg[E] row[F, E]        a rule for a word. it becomes words
seg[F] = M J
M*B -> F
leg = L*@(A*B)
foot = L L*@(A*B)
```

Each step lays one more segment, and the segments take turns between legs and feet. 14, 22, 38, 62, 78, 102 squares. A square does what its word says, or else what the body round it says. `seg*B -> leg` speaks of every square of a word.

A glue can be given like a body: `+`, `-`, `@` (stay glued), `P*@` (a tube between) or `0` (let go). `~g` is the opposite of g.

```
wind[g] = P g K P          wind[+] and wind[-] wind opposite ways
A | B -> g                 a seam that does what it was given
k*A & k*A -> g             squares that touch are glued with g
H*A && Q*A -> I I*@        glued by name, wherever they are
```

"bridge with riders" to "anemone city" and the random kind "sentences" are made this way. A rule by itself cannot be given yet, and a word does not know which word is next to it.

## Skin and colour

```
?*A' -> scale        ? is any letter that has stopped growing. holds for the body and all that grows on it
?*? -> ?*?           leaves this body alone, for an eye
! 5                  a colour from 0 to 7 for the body this stands under. K ! 2 is for one letter
```

The first six in the list, lobster to fish, and the random kind "organisms" use these. Of 23 random ones grown in full, 17 did not cut through themselves. The page leaves the others out.

## Short rules

A text without a `*` is read like an ordinary L-system, with a tube for F.

```
F -> [+F^^<][-F^^<]X      a branch on each side, then wait one step as X
X -> F
```

![one or two lines each](docs/short.png)

```
[ ]        opens a port on the side, grows what is inside, and goes on where it was
+ -        one step round the rim. there are four sides
^ _ < >    lean and size, for what is inside [ ]. sizes also on the trunk
A | B      a tape of right sides. a piece becomes the one it stands on
.          what comes after stands one further on the tape
& -> @     tips that touch grow together
```

`F -> F[+F]F[-F]F` is the plant from the books, with a skin. The number of pieces is checked against rewriting the text as a string. `random` with `short rules` draws new ones.

## A sea and a shore

`eco.html` is a block of sea and land where the bodies live. The rules are the genome.

An animal is born as step 0 and pays for every further step with food, square for square. A grazed plant loses a step. Black squares see, ivory squares bite and protect, red squares give wind for a chase, limbs make it fast. Animals keep to their kind, flee, graze and hunt. Young inherit the rules, now and then with one change, and their habits with small ones. Nothing scores them. Each also inherits a small brain that makes its drives weaker or stronger.

`eco.html?world=round` is the same world on a small ball, with no edges.

Sharks, fish and lizards start with an evolved brain, from 528 short worlds run without drawing. Against blank ones, in 96 new worlds, half of them round, sharks did better in 81, fish in 62 and lizards in 59. The gain is small, up to a tenth more squares held. The other five kinds were at chance and start blank.

Click an animal to see what it is after, what pulls it, and what its brain adds. The signs over the world can be turned off.

The number of squares in the world never changes. When a kind is nearly gone one may wander in from outside. Without that (`arrivals off`) the hunters tend to die out. `add a stranger` drops in a random body.

## Warnings

The page says so when the rules do one of two things that are easy to write by accident.

```
M*E -> leg           both flanks, the second leg is the first turned round
M*E' -> leg'         the mirror image for the other flank
```

`lopsided`: the start had a mirror and the rules left none. It names the rule that broke it. `mostly stopped`: the last step added less than a tenth, and it names the letters that still grow. A coil is lopsided on purpose, so neither stops anything. `node body_warn.js lizard` prints them for one body in the list.

## Random


`random` writes a new set of rules. `kind` picks the part of the space to draw from: creature, plant, coral, star, coils, operations, organisms, sentences, bodies in bodies, or flat rules. The other menu says how much detail. Each one is grown in full in a worker first, and only bodies whose skin does not pass through itself are shown.

## Soft bodies

`soft body` fills the skin with cubes. Every corner is a mass, every edge and face diagonal is a spring, and every one of those springs is a muscle, about 1,200 to 1,600 of them. The skin hangs in the cubes, so a body of 7,000 squares costs the physics no more than one of 900. Drag the body or the ball with the mouse.

`learn` trains a small network in the page. It sees which way and how far the ball and the goal are from 32 places on the body, and it sets every muscle 83 times a second. The physics is run forward for 1.5 seconds and then backward, which gives the exact slope of what is wanted for every weight. It can learn to chase the ball, put it in the goal, turn round or jump, alone or two together with one shared network.

It runs 128 worlds at once on the graphics card with WebGPU, for 200 steps. That takes some minutes. Without WebGPU it learns on the processor with 24 worlds, which is enough to chase but much slower.

The water bear, two runs from nothing, each tested on 50 new places for 30 seconds: 50 of 50 goals in both. It touches the ball after 2.9 and 2.7 seconds and scores after 9.8 and 9.0. The first run was tested before a goal had to be a crossing of the line inside the goal, the second after. The warty kraken scored 30 of 50, the squid 12, the worm of worms 5. Two together scored 5 of 50 after 600 steps, so that does not work yet, and jumping does not either. The water bear (goal, chase, turn) and the warty kraken (goal) come with their networks in `nets/`: press `soft body` and they play. A network fits one body only.

The method is from "Analytic policy gradients for contact-rich loco-manipulation in soft robots" (under review, ICLR 2027), with its sizes, costs and training scheme. Its quadruped scores 97% with 128 worlds and 200 steps. What differs: the bodies are grown, the springs damp themselves, springs across two cubes help knobs that were pushed in to come out again, and the stiffness and damping are my own choice, because the paper does not give them.

## What is off

- Some bodies cut through themselves for a moment while they grow, and come apart again after.
- A soft body does not feel itself, so its limbs can pass through each other.
- A cube can turn inside out for a moment under hard use. 1 was seen in 50 test games.
- A network belongs to one body. It is lost when the body is grown again.

## Files

| file | what it does |
| --- | --- |
| `one.js` | one step: replace every object by its rule, merge what is the same on the same ports |
| `body.js` | turns lines, products and named bodies into plain rules for that step |
| `body_short.js` | short rules, spelled out as long ones |
| `eco.js` | the ecosystem, without drawing |
| `eco_life.js` | grows and measures a body, changes rules |
| `eco_founders.js`, `eco_stock.js` | the first inhabitants as rules, and grown (`checks/eco_bake.js`) |
| `eco_minds.js` | the evolved brains (`checks/eco_brains.js` evolves, `checks/eco_contest.js` tests, `checks/eco_minds.js` writes the file) |
| `eco_grow.js` | grows changed bodies beside the page |
| `body_warn.js` | the two warnings |
| `body_grow.js` | lays the skin out in space: springs, pressure, contact, undoing cuts |
| `body_presets.js` | 89 bodies |
| `body_random.js`, `body_stock.js` | random rules by kind, and the worker that grows them |
| `body_soft.js` | the soft body, its physics forward and backward, and the network, in plain numbers |
| `body_gpu.js` | the same on the graphics card, many worlds at once |
| `nets/` | what two of the bodies have learned |
| `body_learn.js` | the worker that learns when there is no graphics card |

## Checks

They need Node and nothing else.

```
node checks/one_cases.js
node checks/eco_cases.js
node checks/eco_cases.js round
node checks/eco_motion.js        # clipping, sliding feet, sudden turns
node checks/body_cases.js 0/8     # up to 7/8, the parts can run at the same time
node checks/soft_cases.js 1/3     # up to 3/3
```

`checks/gpu_check.html`, opened from the server, compares the graphics card with the plain numbers.

MIT license.
