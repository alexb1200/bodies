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

## Random

`random` writes a new set of rules. `kind` picks the part of the space to draw from: creature, plant, coral, star, coils, bodies in bodies, or flat rules. The other menu says how much detail. Each one is grown in full in a worker first, and only bodies whose skin does not pass through itself are shown.

## Soft bodies

`soft body` turns the grown skin into masses and springs, filled, on a floor. Pull it with the mouse.

`learn` makes it move. The rules already say where the muscles are: every named body is one muscle group, and all its limbs do the same thing, shifted by where they sit along the trunk and on which side. The squid has the groups trunk, arm, fin and eye. With 4 numbers for each and 3 for the beat, its gait is 19 numbers. A search (the cross-entropy method) looks for the ones that make it go far, jump or turn round. In the check, the squid drifts 0.01 of its length in 4.5 seconds with no muscles, and goes 0.55 after 60 tries.

## What is off

- Some bodies cut through themselves for a moment while they grow, and come apart again after.
- A soft body is limp. Thin limbs sag. On my machine a frame takes 4.5 ms at 936 squares and 15 ms at 6,546, so the largest ones fall behind real time.
- The gait is found again for every body. Nothing learned goes back into the rules.

## Files

| file | what it does |
| --- | --- |
| `one.js` | one step: replace every object by its rule, merge what is the same on the same ports |
| `body.js` | turns lines, products and named bodies into plain rules for that step |
| `body_grow.js` | lays the skin out in space: springs, pressure, contact, undoing cuts |
| `body_presets.js` | 63 bodies |
| `body_random.js`, `body_stock.js` | random rules by kind, and the worker that grows them |
| `body_soft.js`, `body_learn.js` | the soft body, its muscles, and the worker that tries gaits |

## Checks

They need Node and nothing else.

```
node checks/one_cases.js
node checks/body_cases.js 0/8     # up to 7/8, the parts can run at the same time
node checks/soft_cases.js 1/2     # and 2/2
```

MIT license.
