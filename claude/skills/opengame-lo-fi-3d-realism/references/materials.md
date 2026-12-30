# Surface workshop

## Read the instrument before turning the knobs

Choose an active picture early. A 4:3 view around 320 by 240 to 512 by 384
is a useful test for late console work. Preserve the ratio when resizing and
keep inputs in active-picture coordinates. If a project specifies a different
aspect or resolution, use its actual camera crop. Project a human eye, wall
sign and interactable at the required distance. Count how much detail survives.

## Build a plate from observation

Start from a photograph you can use or paint from scratch. Correct the plane,
remove cast shadows, repair repeats and preserve large stains that communicate
use. Work in material space. Runoff follows gravity. Mortar loses colour under
a leak. Hands wear the edges of a latch. The brightest chip catches a raised
lip. A repeated patch of dark noise across every material destroys these cues.

The [plate helper](../helpers/plates.mjs) supplies `surface(T,kind,seed)` for
road, paving, brick, boards, sheet, metal and plaster. A fixed seed makes
repeated captures comparable. Use `makePlate` to add a locally meaningful
surface. It paints in a 128 by 128 working space, then applies weathering.
Give lettering more contrast and less wear.

```js
const enamel = makePlate(THREE, ({rect,text,line}) => {
  rect('#332d21',0,0,128,128)
  rect('#385047',4,6,120,116)
  line('#d3be9c',2,10,15,118,15)
  text('LOCK 8',81,48,'#e0cfaa')
}, {seed:81,weather:.36})
```

Nearest magnification preserves deliberate edges. Use small mip levels for
distant surfaces if a pan produces distracting crawl. Leave gutters around
the pieces of an atlas and avoid writing over a UV seam. Pixel-scale noise
belongs near the end of the process. The plate should still read at half size.

## Spend triangles at depth changes

Use [masonry](../helpers/masonry.mjs) for static surfaces. It accepts a linear
light callback `(x,y,z,nx,ny,nz) => [red,green,blue]` per vertex.
`place(x,z,yaw)` changes the local frame. A facade faces positive local Z.
`face(material,x,bottom,z,width,height,tint,repeatX,repeatY)` stands vertically.
`ground` takes the same arguments with depth in place of height.
`box(material,x,bottom,z,width,height,depth,tint)` builds a solid feature.
`tube(material,start,end,startRadius,endRadius,tint,sides)` draws a tapered
open span. Use it for conduit and handles. `quad` accepts four corners, each
with an optional fourth brightness multiplier. Call `flush()` per visible
sector to batch by material and keep bounds local.

Put extra edges where a pool of warm light crosses stone. Give the lower
section a darker occlusion value. Add a contact patch beneath the prop. Trim
overdraw by removing unseen backs and bottoms. In a narrow room, break a
long wall at every depth or lighting change so that the texture slides a
little during movement and stays legible at a doorway.

## Take the look to another engine

- Use a fixed internal render target. Traverse the level with a perspective camera independent of the raster grid.
- After projection divide XY by W. Multiply by half the target dimensions, blend toward the nearest grid coordinate, reverse that scale and multiply by W. Skip the snap close to the near plane. Apply identical snapping at shared boundaries.
- For partially affine mapping, interpolate the pair UV multiplied by a bounded function of clip W and that function as an additional varying. Recover UV by dividing in the fragment stage. Push the function toward one to reduce the effect. Preserve perspective for small faces and important text if distortion harms identity.
- Compose the painted albedo with a coloured vertex multiplier, low directional shading for moving actors and a small set of practical sources. Blend to the background fog before colour conversion.
- Dither a display-space ramp with a repeating ordered threshold. Keep grain faint. Inspect the sky, the brightest lamp and the darkest doorway for crushed values.

In Unity, use a low-resolution render texture and an unlit vertex-colour shader
with manual fog. In Godot, place the world in a SubViewport and apply the snap
in the spatial shader’s projection path. In a custom renderer, clip triangles
before quantising positions. Each engine handles colour management differently.
Measure the final image. A LUT or tube treatment is optional.

The [Three.js display helper](../helpers/print.mjs) exposes its target and
uniforms. Set `snap`, `warp`, `grain` and `hurt` to zero for diagnostics.
Set `steps` high to inspect the base colours. Test the original mesh without
atmosphere too. A distant eye should collapse into a deliberate shadow shape,
and a navigable doorway should survive the darkest practical light state.
