# Acting from every camera

## Start with a cast sheet

Give each role a silhouette, a resting pose, an identifying object and a way
of looking at the next event. Draw the front, profile and rear at the same
height. Then draw the actual frame at gameplay distance. Record the number
of heads in the body, the eye line, shoulder width, floor, hand contacts and
clearance at the nearest joint. A courier in sea wind might brace with one
knee, a rival racer might lead with the chin, a lift operator might watch the
counterweight. Change body, hair mass and motion for another character.

A character should still read if you hide their face. In the supplied model
a raised knot and round goggles describe the head from the side. A scarf and
brass buckle distinguish the back. Broad shoes give the foot plant enough area
to survive output scaling. Check the outline at the shoulder, under the chin
and between the knees. Keep the wrists sunk into cuffs through a full turn.

## Use the supplied figure

The workshop exports courier and wingmate. Both return a root object for the
scene and a pose method. The hero faces local positive Z. Put the root at
the foot point and move the head or shoulder relative to their existing parent.
The optional palette keys for courier are skin, hair, lock, shade, coat and
scarf as sRGB hex integers. Iris is a canvas colour string. For the guide use
back, breast, tips and feet. Change the meshes for a new role, too.

```js
const lead = courier(studio, {
  coat:0x245bb1, scarf:0xf7ca38, hair:0xe55536, iris:'#24a695'
})
scene.add(lead.root)
lead.pose({
  time:seconds, distance:totalGroundDistance, run:speedFraction,
  sail:braced, air:airborne, cast:reach, turn:lean, look:gaze,
  wave:greeting, hurt:flinch, joy:cheer, talk:mouthOpening
})
```

Turn and look span -1 through 1. Other pose weights span 0 through 1. Pass
seconds and accumulated ground distance, keeping both continuous. Derive
distance from actual displacement after collision response. On a moving
platform subtract the platform's displacement. For an airborne arc hold the
last stride phase until landing. Decay a flinch once. Spring the loose trim
after the spine settles. Start from a measured stance before tuning animation.

## Give the eyes room

1. Reserve a skin patch for a brow, lid, iris, gleam, cheek and mouth at full
   expression. Leave a light gap between the hairline and the largest eye.
2. Map the drawing over the face's actual latitude rows. Use the same row
   heights, widths and centre shifts for skin and decal. An automatic sweep
   can tilt the rows at the change from forehead to cheek. That can hide
   the upper half of an eye even when the face looks right in wireframe.
3. Offset the decal minimally along the same radial direction. Keep depth
   testing on. Turn the head past profile and confirm the far eye is hidden.
   An always-on-top face shows through the back of the head.
4. Close the eyelid into one deliberate tapered mark. Draw the pupil and
   glint inside a shared clipping path. Keep the blink duration independent
   of frame rate. Let the gaze lead head rotation and return after the object
   passes. Redraw only when the expression or gaze bin changes.
5. Check all this with the title letters and menu visible. Companion wings
   need clearance through an entire cycle. Leave room on both sides for
   changes in camera angle and framing.

## Change the job

For a **street racer**, move goggles to the helmet rim, shorten the hair,
flare the jacket at the shoulder, add wide wheel cuffs, widen the stance and
turn the lower body across travel. Animate the pushing leg, then transfer
weight onto the glide. Base the pace on distance travelled between pushes.

For a **graphic mystery**, lengthen the torso and neck, pinch the coat at the
belt, sharpen the lapel, offset the hat brim and build a second portrait for
interrogation distance. Bias the key toward the far cheek. Keep the eye gleam
on the shadow side legible. Hold an interrupted gesture in the hand before
returning to a private idle.

For a **small animal**, sketch the muzzle profile and a top-down wing beat.
Use the visible eye, head tilt and timing of the first wing stroke to tell
the player where to look. Swing to profile during idle instead of presenting
the back of the head throughout the game.
