# People at play distance

Build the closest playable encounter first. If players can walk up to a person, that
person needs a face, hands, clothes and a convincing turn at arm's length. A distant
crowd impostor is appropriate only for a person the camera can never approach.

## Put a real cast into the first build

In a browser Three.js project copy the complete group of six modules together. Copy [figure.mjs](../helpers/figure.mjs),
[form.mjs](../helpers/form.mjs), [garment.mjs](../helpers/garment.mjs),
[portrait.mjs](../helpers/portrait.mjs), [arcade.mjs](../helpers/arcade.mjs) and
[views.mjs](../helpers/views.mjs) side by side into the game. They are original
editable meshes, material artwork and motion, with no downloads at runtime. Use
the game's Three namespace. Use the helper for the player **and every human role**
unless you have equally detailed authored assets. In another engine, use these
landmarks to build, rig or select original or licensed assets.

```js
import * as THREE from 'three'
import {createCast} from './figure.mjs'
import {createViews} from './views.mjs'
const cast = createCast(THREE)
const lead = {variant: 0, prop: true}
const player = cast.actor(lead)
const npc = cast.actor({variant: 2, coat: 0x907248, prop: {enamel: 0x806048}})
const hands = cast.view(lead)
scene.add(player.root, npc.root)
const views = createViews(THREE, {camera, player, hands, clip: sweepLevel})
npc.root.position.set(0, 0, -3)
npc.root.rotation.y = Math.PI
// Each socket already carries its own instance of the same artwork.
// Use a directional key and hemisphere fill. The diffuse materials need lights.
function update(state, other, firstPerson, dt) {
  player.pose(state)
  npc.pose(other)
  hands.pose(state)
  const overlay = views.update({
    yaw: player.root.rotation.y, pitch: state.pitch, focus: firstPerson,
    eyeHeight: 1.55 - 0.23 * (state.crouch || 0), dt
  })
  tube.draw(scene, camera, state.time, 1, overlay)
}
```

This example plugs into an existing lit scene, world camera and [tube renderer](../helpers/tube-three.js).
Use an unparented perspective camera. Supply the level's collision query
`sweepLevel(start, displacement, radius)`, returning the safe fraction from 0
(blocked) to 1 (clear). Omit `clip` only for open-space studies. The helper
shortens the boom immediately, switches to one near layer in confined spaces
and recovers gradually. Reset it with `views.reset()` on teleport or retry.
Pass a visible world-space `lookAt` point to `update` to hold one detail across
a cut. Match `views.key` and `views.fill` to the room. With your own renderer,
draw the world, then if the layer exists clear depth, disable auto-clear,
render its scene and camera, and restore the previous setting before the HUD.

- Each root stands on the ground in metres, +Y up, facing -Z. Set world position and yaw on the root. Pose once per game frame with seconds `time`, signed forward metres `distance`, metres per second `speed`, local radians `turn` and `pitch`, and weights `aim`, `crouch`, `react` in 0..1. Pass accumulated travel after collision. Ease weights in and out. Stop advancing on pause. Adapt the stride plane to side steps and slope. Direct head or limb overrides go after pose.
- Choose `variant` 0 through 3 for a leather jacket, workwear, utility vest or sports top. Swap `skin`, `hair`, `shirt`, `coat`, `pants`, `shoe` with numeric sRGB colours. Customise the actual pattern, hair, profile, stance, accessories, proportions and palette for this place. Give each role a recognisable silhouette from behind. Rotate identities across encounters. Reserve one identity for the lead.
- `prop: true` includes the fictional handheld and poses the hands. For a new arcade game, keep the fitted contacts and customise the shell, markings, weathering and material contrast for its world. Use `prop: {enamel, trim, light}` with sRGB colour values. The camera-facing end needs as much attention as the side. Use the same detailed silhouette for the cast and the foreground. If the brief needs a different object, match that level of finish and check the contact area in the actual posed mesh.
- For a custom prop, omit `prop`, pass `held: true` and add a separate instance of your mesh to each socket. For free hands omit both options. `socket` sits at the wrists, +Y up, -Z forward. For a lantern, the default hands wrap a 48 mm wide vertical handle centred at (0, -0.03, -0.085) metres. Check both hands from the side and below. Set `contacts` to a pair of wrist positions [left, right] in socket space, each [x, y, z]. Omitting the pair curls the wrists around the handle. An explicit pair overrides that turn. Fit the offsets and curls to the actual prop shape in both views. A long or asymmetric object needs its own second contact. Avoid interpenetrating fingers, hanging hands, sleeve ends with no wrists and palms fused to an object.
- `cast.view` is a matching pair of near arms in camera space. Start around a 55 degree vertical field of view with a 2 cm near clip. Keep visible wrist, thumb, knuckles and cuff above the bottom edge. Tune distance against the cropped play image. Draw the near layer after clearing depth when walls can intrude, keeping its lighting and motion consistent with the world. Never draw it over a visible player body.
- Cache one cast per scene. The atlas and geometry are shared by look. Reuse actors, cull offscreen rigs and profile draw calls in the busiest room. Remove roots on teardown, call `cast.dispose()` once when finished. The cast frees its generated atlas. If you pass your own `{map}` to `createCast`, you own that texture.

## Shape the person in every engine

Use a posed human reference you can use. Check the outline from front, side and
rear. In this study the adult is roughly 7.5 heads high. The shoulders slope away
from the neck. A deeper chest narrows toward the belt and broadens into the hips.
Elbows sit near the waist at rest. Shape biceps, elbow point, forearm bulge, narrow
wrist, palm and separate digits. Knees change direction, calves taper to ankles,
and shoes have heels, insteps and toes. Leave air between elbow and waist.

Build a skull with brow, recessed eyes, cheekbones, projecting nose, ears, jaw,
chin, hairline and a neck entering behind the chin. Paint sockets, lips, stubble,
warm cheek and cool jaw shading. Cut collar, placket, shoulder seam, layered hems,
waistband and pockets around that body. Paint fold shadows where cloth bunches.
Break up repeating broad panels with changes in weave, stitching and wear.
Check a facial close-up and a lit back view at game resolution before adding fog.

For a hero prop, draw the profile at final screen size. Shape changing widths,
bevel the planes that catch light, recess seams and give each material its own
painted surface with wear where touched. Include the underside visible in motion.
A plain extrusion, featureless dark bar or row of boxes fails this test.
Inspect the hand and prop together with a high-contrast background, including a
side crop and the bottom of the frame. One skin-coloured speck showing through
a solid panel, floating digits, a broken cuff or cut-off palm means the fit failed.
Keep the top surface, edge break and side panel distinguishable in shadow. If a
handheld reads as a black silhouette in play, fix its surface values and near
lighting before adding effects.

## Direct the cameras and action

When a new action shooter leaves perspective open, default to shoulder traversal
with a deliberate first-person focus view. Respect a specified perspective. Keep
the player on one side in shoulder view with a clear look past their head. Sweep
the camera against architecture, shorten the boom and hide intervening geometry
as necessary. Recover the original view on exit. Preserve the direction of attention
on a switch. Use one visibility change for both rigs. Test rapid press, release,
pause, restart and backing through a doorway. Check the intervening frames.

Check occupied screen space in play. On a 4:3 active picture, start with the
hands and carried object in the lower right, the wrists below the lower third
line and the upper silhouette below the centre of attention. In the supplied
study the near layer uses a 55 degree vertical field of view. Hold an NPC near
the centre and check you can still read the eyes, chest and gesture. If a sleeve
dominates, pull the hands farther from the lens, lower them and fit the elbow
line. Preserve the wrist and cuff. Avoid changing field of view to shrink the world.

Light the face and hands against the actual background. Detect a lost sleeve,
face or shoulder by comparing a greyscale crop with the backdrop. Add motivated
bounce or a rim from a practical source, soften the shadow floor or change the
fabric value before brightening the entire image. Leave a contact shadow below
each moving foot. Use a nearby lit entrance or a turn past a character to put
this work on screen during ordinary play.

Animate intention. Offset idle breathing, glances and stance changes. Show a
weight shift before a turn, counter-rotation in a stride, a planted foot during a
stop and a distinct recovery after a reaction. Let different roles wait, look,
run, yield and recover differently. The supplied rig handles basic movement.
Author the game's own actions, including interruptions and endings.

For a gesture with a carried object, call `pose` first, then move or rotate the
whole `socket` in its local space. The cast updates the wrists and elbows when
Three.js updates the world matrices. Use `root.updateMatrixWorld(true)` before
reading hand positions in the same tick. Keep the socket at unit scale. Moving
only its child mesh leaves the hands behind. Check the largest offset and the
return to rest in both views, including when interrupting an action.

## Reject the first bad frame

Inspect all of these in the build before calling the cast finished.

1. A clean, well-lit group at one to three metres. Front, profile and back. Compare the actual enemy meshes with the lead. Reject cuboid chests, straight tube limbs, ball heads, identical masked figures, stiff crossbars in place of arms and empty cuffs. Replace the geometry even if the final CRT hides it.
2. An ordinary playable approach with at least one nearby NPC filling half the picture height or more. Check the face, boots, shadow and silhouette in motion. A lineup, title portrait or far shot alone cannot pass.
3. A native-resolution crop of both hands and the carried object during action. Count the contact points, follow the wrist into the cuff and check against bright and dark walls.
4. The same encounter from each supported perspective, plus consecutive frames across the switch and a tight turn. Reject any double body, near-plane slice, obstructed centre or floating object.
5. A stride and an interruption sampled through contact, load and recovery. Mark a shoe against a floor seam. Fix skating, rigid pairs of moving limbs and joints separating under load.

Correct failures and recapture the same views. Preserve the user's requested
delivery format. Include representative close gameplay in requested screenshots.
