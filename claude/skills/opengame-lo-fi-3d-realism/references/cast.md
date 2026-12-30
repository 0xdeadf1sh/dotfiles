# Costumes and motion

A recognisable person survives a small raster because the anatomy, silhouette
and clothing agree. Begin with what the player sees most often. In a chase
camera this is the rear hairline, shoulders, upper back, hanging garment and
hands. In a conversation it is the eye sockets, mouth line, profile and
gesture. In a fixed view it is the gait and the negative space around limbs.

## Start from a fitted skeleton

Use [figure.mjs](../helpers/figure.mjs) with the [mesh and atlas builder](../helpers/form.mjs),
[portrait painter](../helpers/portrait.mjs) and [garment patterns](../helpers/garment.mjs).
These four files are a set. [night.mjs](../helpers/night.mjs) adds an example
uniform, carried light and wax-and-paper creatures. Copy all local imports.

```js
import {createCast} from './figure.mjs'
const cast = createCast(THREE)
const person = cast.actor({variant:0,coat:0x694236,pants:0x413c38})
scene.add(person.root)
person.pose({time:1,distance:.2,speed:1.4,turn:.18})
```

Use hemisphere fill and a directional key with the base Lambert material.
For the display helper give each mesh the same
`print.ink(cast.material.map,{actor:true,colour:true})`. Reuse this material
across the limbs. Select the leather jacket, utility jacket, vest or knit top
with variants zero to three. Set `skin`, `hair`, `shirt`, `coat`, `pants` and
`shoe` with numeric sRGB colours. Cut a new lapel and vary the proportions,
hairline, stance and worn areas. Make the nearest human a distinct individual.
Check the model in profile before committing to a new silhouette.

Build the head from the jaw upward. Bring the cheekbone forward, recess the
socket, project the nose and round the back of the skull. Match the painted
features to that topology. Use a warmer plane below the eyes and a dark
hairline with an uneven lower edge. Shape the collar around the neck. Fold the
hem over the belt so that a bend reveals cloth. Place a thumb on the inside,
model fingers that curl around a prop, add a tied cuff and build heel, sole
and toe as separate planes.

## Keep motion physical

Pose once per rendered frame using simulation seconds, accumulated signed
ground distance and speed in metres per second. Weight `aim`, `crouch` and
`react` from zero to one. Turn and pitch are radians. Walk into a wall. The
stride must stop when the character stops moving. Preserve a planted shoe as
the hips move. Ease the torso into a quick turn, let the eyes lead the head
and offset the elbow swing against the shoulders.

The actor faces local negative Z. Set the root position and rotation before
reading world-space markers. To add a custom held prop, use
`cast.actor({held:true})` and attach it to `socket`. The hand pose wraps a
vertical handle about 48 mm wide centred near (0, -0.03, -0.085) in socket
metres. A custom pair of `contacts` takes left and right wrist positions in
local metres. Fit palms, finger curls and thumbs after changing the contacts.
After pose, animate the whole socket through the gesture. Move its visible
contents together with the hand targets. Call `root.updateMatrixWorld(true)`
before sampling a marker within that tick. Inspect the extremes and the return
from both sides. The cast also provides `view` for a matching near pair of arms.
Only render it in first person.

## Creature direction

The sample `nightCast` accepts `apparition('H')` for a stumbling listener,
`'R'` for a forward-leaning runner, `'W'` for a long-skirted figure and
`'M'` for the tallest silhouette. Each exposes `root`, `body`, `face`,
`limbs` and `pose`. Use `awake`, `stagger`, `strike`, `lunge` and `heat`
alongside travel and speed to stage distinct phases. Design a new silhouette
for a new fiction. Pick a material the place already uses. Let its weight
change movement. A soaked sleeve drags. A broken bell swings after the
carrier stops. A crowd that moves in unison loses its menace.

Place the most important encounters where the player can see both approach
and escape. Look for a silhouette that separates before the facial detail
appears. Preserve that separation during turns. Keep the shoulder camera’s
centre clear, and inspect the opposing body while the protagonist reacts.
Use contact shadows for both. Check a failed interaction followed immediately
by a camera change. Never rely on a cut to conceal a detached wrist or a
camera inside the cast.
