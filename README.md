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

`soft body` fills the skin with cubes. Every corner is a mass, every edge and face diagonal is a spring, and every one of those springs is a muscle, about 1,800 of them. The skin hangs in the cubes, so a body of 7,000 squares costs the physics no more than one of 900. Drag the body or the ball with the mouse.

`learn` trains a small network in the page. It sees which way and how far the ball and the goal are from 32 places on the body, and it sets every muscle 83 times a second. The physics is run forward for 1.5 seconds and then backward, which gives the exact slope of what is wanted for every weight. It can learn to chase the ball, put it in the goal, turn round or jump.

The water bear knows nothing at the start. After one minute on six cores it reaches 20 of 20 balls placed anywhere, and in 30 seconds it catches 23 one after the other.

The method is from "Analytic policy gradients for contact-rich loco-manipulation in soft robots" (under review, ICLR 2027). What differs: the ball does not spin, the springs damp themselves, springs across two cubes keep knobs from turning inside out, 24 windows go into a step instead of 256, and the slope of each window is capped.

## What is off

- Some bodies cut through themselves for a moment while they grow, and come apart again after.
- A soft body does not feel itself, so its limbs can pass through each other.
- Goals are weak. The water bear scored in 6 of 20 after five minutes that began from a network that could already chase. The paper gets 84% on a GPU with about twice as many windows.
- A network belongs to one body. It is lost when the body is grown again.

## Files

| file | what it does |
| --- | --- |
| `one.js` | one step: replace every object by its rule, merge what is the same on the same ports |
| `body.js` | turns lines, products and named bodies into plain rules for that step |
| `body_grow.js` | lays the skin out in space: springs, pressure, contact, undoing cuts |
| `body_presets.js` | 63 bodies |
| `body_random.js`, `body_stock.js` | random rules by kind, and the worker that grows them |
| `body_soft.js`, `body_learn.js` | the soft body, its physics forward and backward, the network, and the worker that learns |

## Checks

They need Node and nothing else.

```
node checks/one_cases.js
node checks/body_cases.js 0/8     # up to 7/8, the parts can run at the same time
node checks/soft_cases.js 1/2     # and 2/2
```

MIT license.
