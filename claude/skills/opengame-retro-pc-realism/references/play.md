# Interaction playbook

## Build a working physical loop

The [motion helper](../helpers/motion.mjs) uses world metres and fixed seconds.
It models upright boxes with the base at y. It covers axis-aligned play spaces,
gravity, kinematic platforms, swept steps, simple restitution, damped towing
and a line-of-sight segment test. Use the engine's rigid-body solver for angled
ramps, torque, joints or stacked free bodies. Keep the control and feedback
tests below in either case.

```js
import {body, carry, steer, tether, advance, visible} from './helpers/motion.mjs'

const actor = Object.assign(body(0,0), {yaw:0})
const cargo = Object.assign(body(0,4,0,.37,.8), {mass:1.24})
const decks = [{x:0,d:6,w:12,l:20,y:0}]
const walls = [{x:0,d:12,w:8,l:.5,y:0,h:3,open:false}]
const eye = () => ({x:actor.x,d:actor.d,y:actor.y+1.6})
let holding=false

function step(input,dt=1/60) {
  // Move any kinematic decks first. Supply their displacements as dx, dd, dy.
  carry(actor)
  carry(cargo)
  actor.yaw += input.turn
  steer(actor,dt,input,input.sprint?6.9:4.6)
  advance(actor,dt,walls,decks)
  const target = {x:cargo.x,d:cargo.d,y:cargo.y+.4}
  const range = Math.hypot(actor.x-cargo.x,actor.d-cargo.d)
  const clear = visible(eye(),target,walls)
  if(input.hit.action) holding = !holding && range<8 && clear
  if(!clear || range>10) holding=false
  if(holding) tether(cargo,{
    x:actor.x+Math.sin(actor.yaw)*2.2,
    d:actor.d+Math.cos(actor.yaw)*2.2,
    y:actor.y+1
  },dt)
  advance(cargo,dt,walls,decks,{gravity:holding?0:18,bounce:.32})
}
```

The input has local strafe `x` and forward `y` in -1 to 1, a `turn` delta in
radians, a sprint state and rising edges at `hit.jump` and `hit.action`. Positive
`d` is upstream. Map a simulated body to `mesh.position.set(x,y,-d)`.
Mark open collision slabs with `open:true`. Use `advance`'s `hit(obstacle,
speed,axis)` callback to gate sounds by impact speed and material. Returning
true from a lateral callback allows passage. Call `carry` after updating a deck to record its
displacement for this tick. The next `advance` sweeps that displacement against
the walls before applying the rider's own movement. Leave headroom over a lift
and stop the lift at an obstruction. The helper has no crushing response.

Run the fixed step from an accumulator. Read the button edges and mouse delta
once, split or consume the delta exactly once across the simulation steps, cap
catch-up after a suspended tab and interpolate visuals. Select the closest useful
object within a cone around the reticle, allowing for its visible size. Test the
segment to its centre against closed geometry. Apply cooldowns to impacts and
release events. Distinguish a target, a successful hold and a failed grab.

## Make the task worth repeating

- **Discovery.** Show the problem and the action in the same view. Let a short motion and a single voiced hint explain the affordance. Keep the first successful attempt safe.
- **Variation.** Let a part occupy a cradle or open a blocked route. Change the path on return. Merge partial progress where a player can solve either side first.
- **Pressure.** Give hazards a warning sound, readable phase and safe interval. Make an airborne route or alternate timing matter. Allow a slower route to a repair or collectible.
- **Mastery.** Reward efficient routes, a recovered secret and clean play separately. Pause the gameplay clock during menus. Show the remaining goal, best attempt and reason for a missed medal.
- **Recovery.** Provide the last stable floor after a fall. Return loose cargo to legal spawn points after an explicit recall. Preserve seated objects and completed locks. Revisit the room with every remnant pushed into a corner.
- **Finale.** Combine learned actions under a new deadline or route change. Make the environment acknowledge success before the end screen. Keep replay brief and deterministic.

## Match action to sound

Give each section a distinct low bed, nearby moving source and distant clue.
Apply a short attack and a natural tail to object contacts. Increase intensity
and change timbre with impact energy. A loose drum, a steel plate and a heavy
door each have different resonances. Vary repeated impacts without losing that
identity. Suppress tiny settling events. Trigger the lift motor on start and a
short brake on arrival.

A dispatcher can comment on a newly revealed problem, then leave space for the
player. Avoid replaying the same line during rapid retries. Duck sustained music
under speech, expose captions for every important line and confirm that the
caption names the player's current tool. Preserve separate effects, voice and
music settings where supported. Test mute, pause, resume and loss of focus.
