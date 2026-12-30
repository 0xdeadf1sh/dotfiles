# Art workshop

## Start with a photograph in your head

Write a sentence that gives the place an hour, a trade and a recent event. At the
depot, the rain has stopped just before the evening shift changes. The floor under
the roof is dry. There are wet tracks from the bays to the office, a paper timetable
curling away from its frame and a cleaning trolley parked beside the plug socket.
Leave the middle of the walking route quiet.

Make a sheet of observations from images you may study. Separate outline, largest
colour masses, edge softness, light direction, surface wear, object spacing and depth
falloff. Compare the game to those properties. Compression blocks, watermarks and
capture borders belong to the recording.

Choose a view where the player can see near, middle and far at once. In the depot,
the near plane is the porter's worn shoulder, the middle is a tiled pillar and
the far plane is a row of roofs dissolving into a pink-grey sky. Keep the playable
gap between shoulder and pillar. Give the eye a line to follow across planes with
a kerb, continuous trim or change in floor finish.

## Block out at actual play distance

For an upright, front-facing object centred on a perspective camera, estimate its
projected height in source pixels with

```text
focalPixels = sourceHeight / (2 * tan(verticalFovRadians / 2))
pixelHeight = focalPixels * objectHeight / viewDepth
```

At 480 rows and a 60 degree vertical field of view, a 1.75 m adult at 10 m depth
covers about 73 rows. At 30 m that falls to 24. A brow painted on the face can
matter in the title close-up. The arm spacing, bag and stance will do more work
across the yard. Measure the actual bounding box for tilted subjects and wide views.

- **Body.** Start from a front and a side study. Mark the ear, chin, clavicle, elbow,
  wrist, pelvis, knee and ankle. Carry a rib cage over a narrower waist, set the
  pelvis at its own angle, taper forearms and calves and turn the toes slightly out.
  Shape a shoe with a heel and a projecting toe. Build rings either side of joints,
  distribute weights across them and check the elbow bent and the crouch from behind.
- **Face.** Give the profile a brow, nose bridge, lips, chin and ear. Wrap the jaw
  toward the neck. Place the eyelid, eye socket, hairline and beard shadow in the
  diffuse plate. Pull hair into a few overlapping masses. Test the face at dialogue
  distance in side light. Keep highlights out of a repeating skin map.
- **Clothes.** Step the silhouette at a collar, cuff, hem or pocket. Pull tension
  lines from a loaded shoulder, compress folds inside a bent joint and put a soft
  dark seam where fabric layers overlap. Save fine stitching for the close model.
- **Vehicles.** Match wheelbase, track, wheel diameter, cabin height and overhangs
  from one consistent study. Cut the arches, inset the window band, give the roof
  thickness. Split moving parts at real pivots. Darken under the body. Build
  visible cabin silhouettes before spending geometry on small dashboard switches.
- **Architecture.** Stack a base, wall, trim band and roof. Repeat bays with a
  believable structural rhythm. Give a lit opening a sill, jamb and interior plane.
  Use the same scale for doors, railings, steps and their collision. Keep the line
  of travel free of tiny collision catches.
- **Distant detail.** Trade the smallest geometry for diffuse shapes, cutout cards
  or a skyline strip. Set the swap by projected size. Keep the same outer contour,
  value and anchor across levels of detail. Use different approach and retreat
  thresholds to stop a swap oscillating at the boundary.

Smooth across a shoulder or bonnet. Split normals at the edge of a step or sheet
of metal. Turn off the textures to find pinched corners and accidental smoothing
across hard seams. Slender shapes that vanish edge-on often need thickness.

## Make a small photographic plate

Work one wall bay all the way through to a moving capture. Save an editable master
and keep source, rights and edits alongside it in the project.

1. Take a square-on photograph in broad shade or choose a cleared image with scale
   cues. Correct lens bend and align the corners to a rectangle. Remove unrelated
   lettering, faces, marks and reflections. Record the width covered in the world.
2. Separate changes in light from changes in material. Mask the plaster away from
   the trim. On each uniform material estimate a broad light field with a blur
   larger than the grain. In linear colour, try `flat = photo * mean(field) / max(field, epsilon)`.
   Blend back where this erases actual paint variation. Retouch hard shadows
   separately. A dark cast shadow in the photo multiplies every later light bake.
3. Put clean material on the bottom layer, joints and repairs above, local grime on
   masks and unique events on separate decals. Offset a tile by half its width and
   height with wrap enabled. Repair both centre seams, offset back, then lay it
   across a long wall. Break up any repeating high-contrast knot.
4. For a painted substitute, block the same layers by hand. Take colours from
   observed midtones. Drag a broad stain down from the drain, lighten the strip
   scrubbed by shoes, add a few narrow chips along an exposed corner. Add faint
   fibre or stone texture in surface coordinates. Save the seed. Let some areas
   stay clean.
5. Choose a common texel density for neighbouring surfaces. In the depot example a
   2 m square bay gets 128 texels across and a 1 m square patch gets 64. Give an
   often-read object such as the destination blind its own higher density. Place
   UV seams at material boundaries and avoid mirroring readable words.
6. Reduce with an area filter in linear light, encode the diffuse map to sRGB and
   check at its final size. Hand-repair lost latch lines and broken numerals.
   Preserve warm and cool half-tones. A single soft stain can survive reduction
   better than hundreds of sharp pinholes.
7. Use bilinear magnification and mipmaps on receding surfaces. Compare trilinear
   sampling and modest anisotropy on a road at a shallow angle. Extrude edge
   colours beyond UV islands and check gutters at each mip. Generate atlas mips
   per island or separate assets if lower levels still bleed. Dilate opaque colour
   into transparent borders on cutouts and check coverage as they shrink.

For a small kit, produce a clean panel, a worn variant, a strip of trim and a sheet
of unique stains. Assign variation by use. The most polished tread belongs at the
main entrance. A rust stain belongs under the broken downpipe.

## Light and materials

Start with a fixed exposure for the route. Put the scene's local colours side by
side at the intended display brightness. Example depot swatches below are sRGB
paint references before lighting. Adjust for your own light and tone curve.

| Role | Swatch | Placement |
| --- | --- | --- |
| Broad neutral | `#807B70` | Plaster and paving |
| Cool dark | `#394451` | Shutter and shaded steel |
| Warm middle | `#956447` | Vinyl bench and old trim |
| Figure light | `#D1C6AA` | Porter's shirt |
| Action accent | `#FFD373` | Boarding step and current selection |
| Air at dusk | `#BA9993` | Painted horizon and outdoor fog end |

Use a directional key for the sun, cool sky fill and a little ground bounce. Bake
static fixtures into a second, non-overlapping UV set, vertex colours on broad
planes or a dedicated overlay. Add enough vertices to support a gradient. Put
the brightest patch under the bulb and a smaller warm return on the facing wall.
Paint a narrow darkening at the wall foot and under fixed props. Avoid black seams
around every object.

Keep a ledger of what each layer contains. For a custom material, one possible
split in linear light is

```text
indirect = bakedBounce * localOcclusion
direct   = staticDirect + movingKey * max(dot(normal, lightDir), 0) * visibility
lit      = diffuse * (indirect + direct) + emission + selectiveHighlight
result   = mix(lit, horizon, smoothstep(fogStart, fogEnd, viewDepth))
```

If the bake already contains the key or ambient occlusion, remove the duplicate
term. In a moving character material, replace the static lighting with probes or
a blend of nearby room samples. Keep a soft shadow attached to feet and wheels,
projected onto the actual receiver. Fade and broaden it on jumps. Check steps,
slopes and the edge of a pier for shadows projected over empty space.

| Surface | What carries the material |
| --- | --- |
| Concrete | Blotchy diffuse, chalk at cracks, broad darkening where wet |
| Cloth | Opposing fold shadows and highlights, matte body, brighter rubbed seams |
| Painted steel | Slightly lighter chips at handles and a broad, dim highlight along a bend |
| Glass | Dark interior shapes and a restrained moving sky reflection clipped to the pane |
| Water | Slow intersecting ripples under a broken horizon reflection, wake following contact |
| Foliage | Cutout clumps with several values, dark core, lighter outer tips and stable edge coverage |

Turn off automatic exposure, broad bloom, glossy environment response and heavy
normal maps while tuning. Bring back only what improves a named surface. For a
baked scene with noon and dusk variants, blend the corresponding ambient samples,
sky, lamp states and fog along with the lightmaps. Cross a threshold slowly in
both directions and look for a lighting jump on the character.

Start the outdoor fog beyond the farthest required cue. Match the sky at the
horizon in the same colour space. Check a roof against the sky and the ground
against the same distance. Keep indoor haze local. A doorway should reveal the
bright yard without filling the nearby corridor with outdoor air.
