# From silhouette to surface

## Transfer a reference into an original scene

Break a source frame into sky, far silhouette, travel surface, subject and
foreground interruption. Trace only those masses on a private study sheet.
Mark the horizon, shoulder and horizon-facing head clearance, farthest useful
cue, most saturated accent and darkest solid shape. Match the gameplay lens
and direction before choosing colours. Then put away the source. Sketch three
different routes with a change in material and a local occupation. Pick one
that implies a mechanic and design fresh architecture and lettering.

| Read | Island | Street | Interior |
| --- | --- | --- | --- |
| Horizon | Ribbon of surf under cliff | Elevated service line | Window against shadow |
| Route | Glint chain and shore break | Broad edge at rail height | Pool of light under a door |
| Turn | Turning mill beyond a headland | Banner across the junction | Bent stair shadow |
| Place | Weathered buoy rope and nets | Tile, awning and service hatches | Filing slots and wall calendar |
| Response | Fans of white spray | Gold sparks at contact | Rattle, dust sheet, page curl |

Do a silhouette pass in flat tones. At the fork, frame the usable side against
a quiet field. Then add a guide colour that recurs in the world, hand and
interface. Give each material a large base, a structural division and a small
accent at use. Reserve fine marks for a place the camera can approach.

## Light ramps in another renderer

Choose a key in the same space as the surface normals. Convert swatches to
linear colour for multiplication, work in one space, then apply the display
transfer once. A conventional diffuse material can handle shadow casting,
but add its shadow factor before picking the painted bands.

```glsl
vec3 N = normalize(worldNormal);
float d = dot(N, normalize(keyDirection));
float f = clamp(fwidth(d), .012, .04);
float lightBand = smoothstep(.055-f, .055+f, d);
float bounce = smoothstep(-.44, -.415, d);
vec3 darkBand = mix(shadowPaint, lightPaint, .34*bounce);
vec3 paint = albedo * mix(darkBand, lightPaint, lightBand);
paint += albedo * .24 * step(.84, 1.-abs(dot(N, normalize(toEye)))) * step(.37, d);
paint = mix(paint, horizon, smoothstep(mistNear,mistFar,viewDepth));
```

These are the workshop's initial values. With hard edge shimmer, examine
normal continuity before widening the transition. A face crossing a shadow
should have one decisive change. Use a face-specific key or painted mask if
a cast shadow repeatedly divides the eyes.

- **Unity.** Sample the light in world space in a custom lit pass, quantise the
  diffuse term and keep baked light variations broad. Use front-face culling
  in a second pass for closed silhouettes. Check batching flags and imported
  smoothing groups on seams.
- **Godot.** In a spatial shader use view-space normals and a transformed key,
  or send a world-space basis from the vertex shader. Use an unshaded colour
  output when the material computes all lighting. A second material pass can
  cull the front faces of a closed mesh.
- **Unreal.** Build distinct paint ramps in a material function and feed a
  chosen light vector from a shared parameter. Use a second shell or custom
  depth mask for selective contours. Separate the interface from scene ink.
- **Custom and 2D.** Choose the same ramps in software or sprite palettes.
  Group masks by role and depth. Draw outlines from silhouette differences
  or edit the outside contour directly. Tie surface marks to authored UVs
  or the ground path. Check sprite direction changes and layer order.

## Lines and motion

A shell outline expands back faces in the projected normal direction. For
a perspective camera add approximately
`normalize(n.xy) * widthInPixels * 2 / viewport * clip.w` to clip XY.
Guard a zero-length projected normal. Bias depth away slightly and reduce
width at distance. Weld coincident outline normals before splitting UVs.
Open cloth, foliage and narrow straps usually work better with an authored
edge strip. Treat the eyes and mouth as drawing on the face.

For a comic slash, form a strip between successive positions of the moving
edge. Let the leading end stay opaque and pinch the tail to zero. For a
skate trail or wake, store centre, tangent, width and time at intervals of
distance. Offset two sides perpendicular to the stored tangent. During a
turn the path left behind curves. Release the final samples in place.

## Coastal study

The sky uses a gradient into the mist paint and flat overlapping cloud lobes.
Use sparse secondary undercuts and drag the cloud bases horizontally. Split
near and far banks by height, scale and speed. Test all headings. A conspicuous
curl stamped at every interval can read like a loading icon.

The water uses low waves with world-space paint patches, long occasional
glints and a distance fade. Snap the moving plane by whole mesh cells so
the pattern stays steady across camera movement. Underlay a dark band at the
shore and give the lip a bright irregular edge. Match its height to the wave
range. A hole between deck planks or between two surf rings is visible in
motion even if it is smaller than a pixel in a still.

Give each island a useful radius. Place foliage beside the run-up. Compute
backdrop positions against the entire travel path, including return legs,
so the camera can follow through a turn. When changing hour, update shade,
sky, fog, cloud undersides, reflected colours and the value of cues together.
At night save a bright accent for a lantern, a hazard or its reflection.
