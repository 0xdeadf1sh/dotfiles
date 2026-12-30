# The desktop interface

Frame a location with two or three depth layers. A drifting view, a distant worker and a passing shadow can tell the story before the first click. Keep the horizon clear of the wordmark. Set an upright list in the low-contrast side of the picture.

Give the pointer a continuous hit region through the whitespace between labels. Hover moves the highlight immediately. Keyboard repeat must stop at the next page. Never require two clicks to change input methods. Release look capture before pause or focus loss.

Treat a complex settings page as a small native utility. Align label, control and value in three columns. Use one pixel bevels, inset grooves, warm selection and small neutral text. Provide a working back route from every tab. The audio control should let you hear its level.

Chapter selection should explain the location and difficulty at once. Frame the landmark in save thumbnails, name the checkpoint in words, align time, status and score, then show a clear single selection. Verify a reload after changing users.

Build the HUD out of compact readouts at the edges. Remove the panel for a quantity that never changes. Reserve the centre for physical aim and the lower middle for instructions. Present use prompts only on a real interaction target, and clear them when line of sight breaks.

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

Render the scene and transparent HUD through one curved 4:3 screen. Keep a finer pitch on the desktop monitor so amber numerals, tool readings and signs stay sharp. The glass bends lines on both axes, feathers the corners into black, separates bright colours slightly and supplies a moving noise floor. Keep the scene lens rectilinear. Leave 5 percent clear at each corner and test the smallest labels. Avoid stacking a second scanline overlay.

Use one Three.js renderer with a 4:3 drawing buffer and an offscreen 2D HUD canvas. The default setup expects an ordinary linear Three.js scene.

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

Show a pump, a dry sluice and a trapped crew from the same gantry. Draw attention with a banging hatch and a worker shading their eyes. Put the obvious solution in the player's hands, then let a faster player divert the flow using a movable weight. Carry the outcome into the next space as changed water height, a missing helper or a new route. Make a dropped object recoverable from both banks. Turn a familiar puzzle into a moving crossing later. Keep essentials in small amber readouts. Let the machine show the rest through travel, steam and pitch.

Map the beats in the **playable** build. Record when an unfamiliar player first acts, experiments, notices a consequence and makes a choice. A perfect-input clear time proves reachability alone. If a player can follow a marker from start to results without thinking, redesign the weakest decision. Never pad the clock with slower walking, repeated errands, additional health or forced waiting.

Review an uncaptioned ten-second clip. Can a viewer tell where to go from a silhouette, a glance, a light change or a sound? Keep optional help and the current task on pause. Remove standing instruction strips, duplicated objectives, trophy toasts and floating labels. Keep subtitles available for spoken lines. Check one missed cue with the sound muted and one without colour.

## Field test

Pick two distant destinations and approach them in both orders. Keep the active landmark, short verb, distance and bearing legible after the opening cue fades. A field glass view should carry the same direction as the normal view. Repeat at the same place with the objective behind you, after a vehicle exit and after a checkpoint reload.

Use the same placement data for the visible objects and walkable space. Give trunks, consoles, railings and poles footprints even if their foliage or cables are decorative. Slide along rounded bases. Test a diagonal approach, a gap between two props, an adjacent use target and a route home after the layout changes. A navigation test must move through the real controller.

For a period radio, compare the original take to a narrow mono send around 375–3180 Hz with soft limiting and a short reflection. Match perceived levels and check consonants with engines running. Keep local speech distinct from the receiver.

### Mouse chords

A mouse reports pointer down on the first button and pointer up on the last release. For mouse input use [button transitions](../helpers/buttons.mjs) on canvas mousedown and window mouseup. Keep touch and pen on their pointer path and avoid duplicate compatibility clicks. Pass event.button to down and up. Suppress the context menu on the play canvas when secondary is bound. Read once per simulation step. Reset on blur, hidden document, pause and lost capture. Test a quick action tap while holding focus, both release orders and a blur during the chord with actual browser events.
