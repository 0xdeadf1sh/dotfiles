# Capture and playtest

## Make comparable evidence

Save the game version, camera, tick, seed, input sequence, active dimensions,
display mode, quality and test device. Choose real frames from the playable
route. Keep these comparisons separate.

| Pair | Hold constant | What to look for |
| --- | --- | --- |
| Original and restyle | Inputs, route, camera, difficulty | Lost cues, changed controls, missed actions and costs |
| Clean and tube | Same simulation state, HUD, output size and presentation time | Readability lost to curvature, spread, noise or corner clipping |
| Moving and held | Same place, lighting and display mode | Texture crawl, unstable edges, repeated movement or signal interference |
| High and low quality | Same action and target screen | Missing contact, broken cutouts, fog or landmarks |

For a new game use the playable blockout as a reference for the route and timing.
Compare against the art brief for appearance. Save boot, menu, close-up, wide
play, fastest movement, darkest decision, result and retry. Include the worst
frame as well as the favourite. Capture the whole display with bars for layout
review and the active picture alone for local measurements.

## Measure local contrast

[verify.mjs](../helpers/verify.mjs) takes two single frames and a small list of
rectangles. Use the same output dimensions and state for each pair. The clean
one has zero signal strength. The other has the chosen effect. Capture lossless
sRGB, top row first, with the UI already composited. Use opaque packed RGB24,
three bytes per pixel, no file header, alpha, row padding or bars. Check the
dimensions independently. A raw byte count cannot prove the row layout.

A capture tool can strip alpha from an opaque Canvas 2D capture like this. Read
a final composited capture, since the three.js adapter's HUD canvas contains
only the interface. Flip bottom-up GPU readbacks before using the same coordinates.

```js
function packedRGB(imageData) {
  const { width, height, data } = imageData;
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0, j = 0; i < data.length; i += 4) {
    if (data[i + 3] !== 255) throw new Error("Composite over the game first");
    rgb[j++] = data[i];
    rgb[j++] = data[i + 1];
    rgb[j++] = data[i + 2];
  }
  return rgb;
}
```

If you already have opaque sRGB screenshots and FFmpeg, this optional conversion
writes the active frame at its current size. Crop any bars first. The checker
itself uses only Node.

```sh
ffmpeg -v error -i clean.png -frames:v 1 -pix_fmt rgb24 -f rawvideo clean.rgb
ffmpeg -v error -i tube.png  -frames:v 1 -pix_fmt rgb24 -f rawvideo tube.rgb
```

At native display size pick small rectangles inside a thick glyph or the face of
an object and the immediately adjacent background. Avoid edges, holes and unrelated
objects. Choose the same feature in both frames. If the curved lens moves it,
specify the matching rectangles in the second capture. Include different positions
on the same cue. Keep the list with the captures.

For example, a `checks.json` for a 1280 × 960 pair might look like this. Replace
these example coordinates and goals with ones from the actual pictures and brief.

```json
[
  {
    "name": "clock digit on dark strip",
    "ink": [114, 86, 4, 6],
    "back": [124, 86, 4, 6],
    "tubeInk": [124, 101, 4, 6],
    "tubeBack": [134, 101, 4, 6],
    "minRatio": 4.5,
    "retain": 0.75
  },
  {
    "name": "lit step against stairwell",
    "ink": [634, 489, 8, 4],
    "back": [634, 498, 8, 4],
    "minRatio": 2,
    "retain": 0.8
  }
]
```

Each rectangle is `[left, top, width, height]` in whole pixels from the active
picture's top-left corner. Each name must be unique. Omitted `tubeInk` and
`tubeBack` reuse their clean rectangles. Run from the skill folder.

```sh
node helpers/verify.mjs 1280 960 clean.rgb tube.rgb checks.json
```

Or import `verify(width, height, clean, tube, checks)` from the module in Node.
Both images are Uint8Arrays or Buffers. The return value has `ok` and `results`.
The CLI prints the same JSON and exits with 0 for pass, 1 for a failed check
and 2 for malformed input or a read error.

The checker decodes sRGB to linear RGB and averages relative luminance in each
box. For each capture it divides the brighter mean plus 0.05 by the darker mean
plus 0.05. Both ratios must reach `minRatio` (default 4.5), the final ratio
divided by the clean ratio must reach `retain` (default 0.75) and the foreground
must keep its light or dark polarity. The defaults are proposed checks for a
light label on a dark strip. Set goals before tuning. A label dropping from
8 to 5 passes a floor of 4.5 but retains only 0.625, which fails the default
retention goal.

These samples cannot establish accessibility compliance, detect a missing word,
tell whether an object is recognisable or grade the period look. An average can
hide thin strokes and alternating dark rows. Read the full label on the smallest
supported display. Repeat across the moving band and on different backgrounds.

## Watch and play

1. Hold the camera and freeze simulation. With the effect off, step through
   several frames. Look for unstable stationary edges. Compare the same hold
   with the effect on, then freeze the signal clock to isolate temporal noise.
2. Move slowly along a wall and then quickly across a junction. Study a receding
   surface, an alpha cutout, a silhouette and a changing number. Look for seams,
   double edges, distant shimmer, camera clipping and a missed input.
3. Show a fresh player the route at normal speed. Ask which objects invite
   action, where they would go and what changed after contact. Record actual
   decisions and missed cues. If no independent review was possible, say so.
4. Play from a cold start using each supported input. Pause at contact, resume,
   fail, retry, finish and return to the title. Watch muted and listen without
   the picture. Check prompts, focus, saved settings, captions and event counts.
5. Measure on the target device after warm-up, using the same stretch and size.
   Record median and 95th percentile frame time and the largest stalls. Use GPU
   timings where available. Separate simulation, scene, UI upload and final pass.
   A strength of zero still draws the fullscreen composite. Measure a true bypass
   separately for its cost. Check a weaker device or mark it untested.

## Fix the cause

| Observation | First change | Recheck |
| --- | --- | --- |
| The clean picture looks like a toy | Correct proportions and grounded contact. Add local diffuse variation. | Silhouette and unfiltered play |
| Every wall seems dirty in the same way | Move unique wear to decals and remove it from the repeating plate. | Walk the full length of the wall |
| Characters look pasted on | Sample room light on moving figures and anchor shadows to receivers. | Cross a lit threshold |
| The route dissolves into haze | Move fog beyond the decision point and simplify the backdrop. | Fastest approach |
| A glyph loses its centre | Thicken its strokes, enlarge it or reduce horizontal spread. | Actual output size in motion |
| A menu responds beside the label | Check fitted bounds, UI scale, UV orientation and lens strength. | All corners after resize |
| Only the final pass is slow | Cap output size or offer the clean composite. | Frame times on the same route |
| A sound plays twice | Find duplicate marker and state callbacks, then give one event ownership. | Retry during contact |

Keep an evidence note with the game build, route, device, captures, measured
values, observed failures, fixes and remaining unknowns. Label synthetic checks
as such. Repeat in a second genre before claiming a method generalises from play.

## Test the camera inside an effect

Drive through the densest spray, smoke or dust for a full acceleration and turn.
Capture from the chase camera, then repeat with only the particles hidden. At
the worst frame, outline the vehicle and the next gate in both images. Fail the
shot if you cannot trace the heading, a steering edge and the way through the
gate. Inspect vertices and instance transforms for non-finite values before
upload. A single invalid trail point can spoil the bounds for a whole batch.

If the trail crosses the camera, start by moving its emitters behind the hull
and directing velocity outwards. Give young particles a narrow size envelope.
Attenuate near-camera sprites by actual camera distance and cap accumulated
brightness where wakes cross. Keep spray visible against both dark water and
sun glare. Repeat at rest, on a jump, on landing and after a restart.

For a shoulder camera, reverse into each wall while aiming, then rotate past a
corner and pass through a closing or opening door. Sweep the camera arm against
the rendered geometry, including the near plane. Pull in quickly, extend more
slowly, and hide the local body if the lens enters it. The player must see a
clear shot from every advertised perspective.
