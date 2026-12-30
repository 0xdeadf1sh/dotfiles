# The weathered console interface

Build a strong dark shape behind light serif lettering. Place the cursor over open space on the ground or coat. Keep the nearest eye and the outline of the object in hand clear at every idle pose.

A side-mounted silhouette and a single condition dial can replace a rectangular status panel. Split the dial by function. A moving arc shows condition, bright digits show the reserve, a dark well keeps both readable against fog.

Make the bag feel hinged. Use a continuous recess with a raised edge, corner screws and an inset grid of packed objects. Paint each object at a slight angle, with a distinct outline, worn top edge, contact shadow and enough space for counts. Change all four corners on selection. A missing object keeps a dull silhouette and a useful hint.

Freeze the street and inventory timers as soon as the map opens. Keep the map north-up, draw the player facing independently and put hand markings over the printed plan only when discovered. Test a folded passage, the first locked gate and the map beside an open door.

Use one deliberate press sound and a short phosphor tail when a slot is selected. Align save time and chapter to fixed columns. After failure, preserve the view of the cause behind the dark field, select retry and wait for a fresh input.

## Rehearse a complete trip

Take a reference from the target year and a second game from that hardware.
Use a title, a busy play frame, a selection page and a result. Size them to
the same active picture. Sketch over each with three values to find the
large shapes. Compare the camera height, letter height, cursor and safe
edges. Use original art, names, text and recorded sounds in the game.

The [drawing helpers](../helpers/interface.mjs) use a Canvas 2D context.
The same primitives work in a sprite batch. Set the transform once for a
960 by 720 logical frame. Draw the chapter mark behind the label and draw
the gauge next to a real adjustable value.

```js
import {ratchet, chapterMark} from './helpers/interface.mjs'
function transition(ctx, chapter, elapsedSeconds) {
  chapterMark(ctx, 480, 360, chapter, elapsedSeconds)
}
function audioPage(ctx, level) {
  ratchet(ctx, 640, 240, level, 10)
}
```

Record power-on through title, new game, pause, options, resume, failure,
retry, clear and return. Test each state with a held direction, a single
confirm, a second input device and the smallest supported viewport.
If a label collides or an input carries over, fix the common layout or
event handling and rerun the whole trip.

## Curved glass

Render the scene and transparent HUD through one curved 4:3 screen. Use the display RGB output of the low-resolution print pass. Keep a soft phosphor fringe around practical lights. The glass bends lines on both axes, feathers the corners into black, separates bright colours slightly and supplies a moving noise floor. Keep the scene lens rectilinear. Leave 5 percent clear at each corner and test the smallest labels. Avoid stacking a second scanline overlay.

Use one Three.js renderer with a 4:3 drawing buffer and an offscreen 2D HUD canvas. The default setup expects the helper print pass, which already outputs display RGB. For a normal Three.js scene pass {displayRGB:false} as the fourth argument.

```js
import {createCRT, tubeUV} from './helpers/tube.mjs'
const glass = createCRT(THREE, renderer, hud.canvas)
function draw(seconds, startAge) {
  glass.begin()
  drawWorld()
  drawHudAndMenus()
  glass.present(seconds, Math.max(0, 1 - startAge / 0.46) ** 2)
}
function pointer(event) {
  const r = renderer.domElement.getBoundingClientRect()
  const [u, v] = tubeUV((event.clientX-r.left)/r.width, (event.clientY-r.top)/r.height)
  return [960*u, 720*v]
}
```

Start the visual sequence as soon as its assets are ready. A hosting page may have its own Play button. Go straight from power-on to a skippable ident and title. Never hold the picture on a second start prompt. When browser audio is suspended, resume on a permitted gesture and join the cue at the current visual time. Discard the cue if its scene has ended. Test with autoplay blocked and with audio available at load.

Time a relay sound to a horizontal spot expanding into a field. Let the vertical hold settle as the original mascot looks toward a source of light. Match the blink, reveal and exit to distinct sounds. Let confirm skip from any beat and fade active sounds together. Keep the grain stable enough to see expressions and avoid repeated flashes. In other engines port the coordinate calculation to a final colour pass and the identical mapping to touch and mouse events. Inspect a grid, a dark doorway, a moving face, a caption and a bright card. Test taps near every edge. Call `glass.dispose()` when leaving the game.

## A playable chapter

Before expanding a campaign, play the first chapter as a first-time visitor. Give each area a visible desire, an obstacle that can be understood from the scene, a decision with consequences and a surprise after success. Keep a personal stake alive through the quieter stretches. Revisit a familiar place in a changed state. Test at least two routes or strategies and one recoverable mistake. Preserve earned choices and a nearby restart point.

A mail clerk carries the district's last battery. The lift and the nursery are on separate circuits. A crying child and a lift bell locate both loads in the dark. Move the battery and hear one room die behind you. A nearby pursuer learns from the sound. The stair route still works without power. The clerk you bring back can open a shutter on a later visit. Let the player spend a scarce resource to change the route or save it and risk the longer walk. Keep status on a physical instrument and let the map hold the written clues.

Map the beats in the **playable** build. Record when an unfamiliar player first acts, experiments, notices a consequence and makes a choice. A perfect-input clear time proves reachability alone. If a player can follow a marker from start to results without thinking, redesign the weakest decision. Never pad the clock with slower walking, repeated errands, additional health or forced waiting.

Review an uncaptioned ten-second clip. Can a viewer tell where to go from a silhouette, a glance, a light change or a sound? Keep optional help and the current task on pause. Remove standing instruction strips, duplicated objectives, trophy toasts and floating labels. Keep subtitles available for spoken lines. Check one missed cue with the sound muted and one without colour.

## Street test

Name the next action and a visible place or object. A small compass mark points to the next reachable turn. Plot the same walk on the paper map, using the current door states. Clear a stale use prompt as soon as the goal changes. Offer the relevant button on approach. If progress needs a hold, show the hold and its progress. Test from the wrong side of a locked door and after reloading a checkpoint.

Cast worn people from a specific place. Vary the cheek planes, hairline, sleeves, wet hems, occupational details and asymmetry of the gait. Paint eyelids and bruising into the diffuse plate. Check the nearest face and a full standing silhouette after snapping and display filtering. A row of identical mask heads with bright dots for eyes fails the close encounter.

Listen to the dialogue over movement and a loud effect. For a worn recording try a 12 kHz mono intermediate, soft saturation, an upper roll-off near 4.3 kHz and a quiet early reflection. Retain the dry take. Compare intelligibility at matched loudness before baking.

### Mouse chords

A mouse reports pointer down on the first button and pointer up on the last release. For mouse input use [button transitions](../helpers/buttons.mjs) on canvas mousedown and window mouseup. Keep touch and pen on their pointer path and avoid duplicate compatibility clicks. Pass event.button to down and up. Suppress the context menu on the play canvas when secondary is bound. Read once per simulation step. Reset on blur, hidden document, pause and lost capture. Test a quick action tap while holding focus, both release orders and a blur during the chord with actual browser events.
