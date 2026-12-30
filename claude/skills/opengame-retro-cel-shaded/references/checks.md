# Matched checks

Save a short real-input route. Include title lettering, the first playable
camera, a turn into shade, a close face, a difficult cue, a landing, the
hardest later encounter and a retry. Keep a second pass with the HUD hidden
for visual diagnosis. Compare both at actual display size.

## Measure equivalent crops

[proof.mjs](../helpers/proof.mjs) reads binary PPM files in Node or RGB and
RGBA buffers in code. It uses no dependencies. Remove borders and match the
lens and player scale first. Do not compare unequal picture areas.

```sh
ffmpeg -i reference.png -frames:v 1 -pix_fmt rgb24 reference.ppm
ffmpeg -i playable.png -frames:v 1 -pix_fmt rgb24 playable.ppm
node helpers/proof.mjs reference.ppm playable.ppm
```

The last line produces one JSON record per image. In code use
`measure(imageData, [left,top,width,height])` to inspect the same subject or
travel surface. Use opaque composited captures. Alpha is ignored.

| Report | Definition | First thing to inspect |
| --- | --- | --- |
| dark, highlights | Share of pixels below 60 or above 219 in display luma | Excess outline, crushed shade, pale fog |
| chroma | Mean largest channel minus smallest, scaled to a unit range | Where a reward or hazard loses contrast |
| edges | Share with a left or upper luma step of at least 37 | Repeated seams, texture noise, missing contours |
| flat | Share with both luma differences below 5 | Missing features, band breakup, full-frame grain |
| values, hue | Sixteen luma bins and twelve hue bins | Dominant masses, accent placement and palette drift |

Hue counts omit nearly neutral pixels. The fractions are descriptive. There
is no universal target. If a change closes a numerical gap but obscures a
gesture or makes the route harder to read, reverse it. Measure again after
changing one cause. Keep the matched pair and the gameplay verdict together.

## Review at speed

1. **Cold entry.** Give a fresh player the game and ask which control starts
   it, where to go, what to collect and what caused the first loss. Record
   the first incorrect inference and the frame that led to it.
2. **Ink and expression.** Look at the blink, profile, turn and recovery as a
   strip of adjacent frames. Confirm that outlines do not cross the eyes and
   a sleeve never exposes an empty joint.
3. **Navigation.** Trace a route backward, circle an obstacle and approach a
   locked goal from behind. Compare the map position, camera collision and
   action prompt. Check the greatest speed with rapid direction changes.
4. **Timing.** Watch without sound, then listen without picture. The most
   important events should survive each. Check the strongest transient
   against the actual touch or landing.
5. **Budget.** Record device, renderer, native drawing size, draw calls,
   frame-time percentiles and texture counts. Measure again after level
   transitions and retries. Check the mobile layout directly where possible.
   Mark untested hardware and simulated input explicitly.
