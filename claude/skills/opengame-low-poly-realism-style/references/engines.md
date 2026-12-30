# Rendering and controls

## Keep the same picture through every state

Build the world, a near overlay if needed and the transparent game UI. Composite
them in that order. Give the final pass a single way to sample the complete frame.
A platform accessibility layer can remain native. Keep important information
available in the clean view too.

Choose an active raster. The worked layout uses square pixels at 640 × 480. Keep
the game's projection and HUD coordinates consistent with it. For another aspect,
recompose the scene and recalculate the safe area. To fit a window without cropping
or stretching, in a single coordinate system use

```text
scale  = min(windowWidth / sourceWidth, windowHeight / sourceHeight)
size   = round(sourceSize * scale)
origin = floor((windowSize - size) / 2)
uv     = (pointer - origin) / size
```

Clear the space outside that rectangle to black. Use the **active** output size
in physical pixels for the signal. Exclude the bars. Reject pointer events outside
the rectangle, apply the static lens to the remaining UV and reject samples outside
the picture. Multiply by the UI dimensions for hit tests. For world selection,
unproject the mapped UV with the gameplay camera. Relative look deltas stay in the
input system. They have no absolute position on the glass.

## The signal

[The core](../helpers/tube-core.js) exports a GLSL string named `signal` and
a JavaScript function `pointerUV(u,v,strength)`. It has no renderer dependency.
Use `sampleFrame(vec2 uv)` to return display-referred sRGB values, then call
`tube(uv, source, display, clock, strength)` where both sizes are pixel vectors,
clock is seconds and strength is clamped to the range 0 to 1.

- At zero the function returns the unwarped composite. This is useful for matched
  captures. The renderer still draws a fullscreen pass.
- At full strength it curves the sampling coordinates, shifts rows horizontally,
  blends neighbouring samples, spreads red and blue, rounds the corners, dims the
  edges and adds a moving band and noise. Time-varying noise steps at 30 Hz. This
  is an artistic approximation. The renderer draws a full frame each time.
- Scanlines use source rows. The colour mask uses output columns. Both fade away
  as the display approaches one pixel per source row. Look for interference bands
  when the operating system or recording pipeline scales the image again.
- A reduced strength such as 0.35 softens the treatment. To eliminate moving noise
  while retaining curvature, hold the signal clock fixed. Offer a clean mode and
  honour reduced motion. Never couple gameplay time to the signal clock.
- `pointerUV` applies the same static curve as the shader. Sampling goes from
  display to source in both cases. Use the function directly. It ignores row
  jitter and the rounded black mask. Keep targets inside the safe area with
  generous hit boxes. The curve is symmetric under a vertical flip.

## three.js with WebGL

Copy [the adapter](../helpers/tube-three.js) and the core together into a module
directory. Resolve the bare `three` import with the game's bundler or import map.
The adapter creates its own WebGLRenderer on a dedicated canvas. In a game with
an existing renderer, integrate the core into the existing final pass instead of
creating a second renderer on the same canvas.

The following assumes an existing game update loop, a 4:3 camera and a full-window
canvas with id `game`. For an embedded game use the dimensions of its host.

```css
body { margin: 0; background: black; display: grid; place-items: center; height: 100dvh; }
#game { display: block; width: min(100vw, calc(100dvh * 4 / 3)); height: auto; aspect-ratio: 4 / 3; }
```

```js
import { createTube } from "./tube-three.js";

const canvas = document.getElementById("game");
const output = createTube(canvas, { width: 640, height: 480, maxHeight: 1440 });
const { hud } = output;

function present(scene, camera, seconds, strength, drawInterface) {
  hud.clearRect(0, 0, hud.canvas.width, hud.canvas.height);
  hud.save();
  drawInterface(hud);
  hud.restore();
  output.draw(scene, camera, seconds, strength);
}

function onPointer(event) {
  const p = output.pointer(event.clientX, event.clientY);
  if (p.x >= 0 && p.x < hud.canvas.width && p.y >= 0 && p.y < hud.canvas.height) {
    selectAt(p.x, p.y); // game callback in HUD units
  }
}
canvas.addEventListener("pointerdown", onPointer);

function closeDisplay() {
  canvas.removeEventListener("pointerdown", onPointer);
  output.dispose();
}
```

Call `present` after the game update, including on title and pause frames. Stop the
frame loop before `closeDisplay`. Dispose game assets separately. The adapter observes
element size and scales the drawing buffer from its CSS height and device pixel
ratio, capped by `maxHeight`. Call `output.resize()` if the device pixel ratio
changes without a layout change. Avoid setting a second renderer pixel ratio.

The optional fifth draw argument `{ scene, camera }` draws a separate near scene
after a depth clear, before the HUD. Give that scene a transparent background.
The HUD is a Canvas 2D context. Its texture uploads on each draw. Optional
`uiWidth` and `uiHeight` change its coordinates and pointer units independently
of the world raster. Keep the aspect consistent.

The adapter samples its sRGB scene target as linear, encodes with
`sRGBTransferOETF`, then mixes the display-valued canvas RGB by straight alpha.
It outputs display values directly. Check the shader chunk names against the
installed three.js revision. Avoid an additional output transform after this
pass. Keep exposure within the range of the scene target.

## Raw GLSL and other shader languages

Here is a WebGL 2 fragment shader assembled from JavaScript. Supply a fullscreen
triangle with bottom-left UVs. The input texture holds **encoded** sRGB bytes
in an ordinary RGBA8 texture, linear filtering with clamp-to-edge and no automatic
decode. The destination takes encoded bytes directly.

```js
import { signal } from "./tube-core.js";

const fragment = `#version 300 es
precision highp float;
in vec2 vUV;
uniform sampler2D composite;
uniform vec2 sourceSize, displaySize;
uniform float seconds, amount;
out vec4 pixel;
vec3 sampleFrame(vec2 uv) { return texture(composite, uv).rgb; }
${signal}
void main() {
  pixel = vec4(tube(vUV, sourceSize, displaySize, seconds, clamp(amount, 0., 1.)), 1.);
}`;
```

Render into a distinct destination. For a linear sampler, encode the tone-mapped
scene inside `sampleFrame`. For a destination with automatic sRGB encoding, decode
the signal result to linear at the output. Use the engine's sRGB transfer functions.
Do a grey ramp and a half-transparent type test with strength zero. A shifted grey
midpoint suggests a duplicate or missing conversion. A dark fringe on a glyph can
mean a premultiplied sample was multiplied by alpha again.

For HLSL, move the GLSL functions into a shader include, change vector types to
`float2` and `float3`, `fract` to `frac` and `mix` to `lerp`. Use the engine's texture
sampling macros. Rename `staticNoise` arguments or uniforms if names collide.
In languages without writable swizzles, calculate the two changed channels and
rebuild the vector. To map the static lens in any input language, compute

```text
p = uv * 2 - 1
q.x = 0.5 + 0.5 * p.x * (1 + strength * (0.048 * p.y * p.y - 0.012))
q.y = 0.5 + 0.5 * p.y * (1 + strength * (0.070 * p.x * p.x - 0.012))
```

## Unity

1. Keep one Unity unit per metre for the example. Use imported diffuse maps with
   sRGB enabled, mipmaps for scenery and a matte material. Bake static lights and
   add Light Probes around the route for moving characters. Inspect probe blending
   at the office doorway.
2. Put the game camera on a fixed-size RenderTexture with a depth buffer. Set the
   gameplay canvas to **Screen Space - Camera** using that camera. A Screen Space
   Overlay canvas drawn after the camera will bypass the texture.
3. Put a RawImage on a separate presentation canvas with a black background and an
   AspectRatioFitter set to Fit In Parent. Sample the RenderTexture in a UI shader
   built from the HLSL port. Pass the fitted rectangle's physical size to the shader.
   Check UV orientation with a labelled top-left mark on each graphics backend.
4. Convert pointer positions into the RawImage's local rectangle using
   `RectTransformUtility.ScreenPointToLocalPointInRectangle`. Normalise, check
   bounds, apply the lens and convert to the offscreen camera's pixel coordinates
   before forwarding the event. Avoid sending an uncorrected click to the same
   control through a second raycaster. Test controller navigation independently.

## Unreal Engine

1. Use the project's world scale, normally centimetres. For a project configured
   for static lighting, bake static surfaces with a dedicated lightmap UV channel
   and sample the Volumetric Lightmap on moving meshes. In a dynamic project,
   establish the same broad light and limited highlights in materials and lights
   before changing renderer settings.
2. One explicit path uses a SceneCapture2D matching the gameplay camera, a 4:3
   TextureRenderTarget2D and a final LDR capture. Match projection and keep capture
   updates in sync with the final camera transform. Check the capture colour space
   with a test card. Profile the additional view before adopting this path.
3. In UMG fit a fixed SizeBox inside a ScaleBox. Inside a Retainer Box place an
   Overlay containing the capture Image first and the HUD or menus above it. Use
   a User Interface domain effect material on the Retainer Box. Match the texture
   parameter name to the Retainer Box setting. Port the signal to material
   functions or an HLSL include. Update every displayed frame during play.
4. The retainer receives its own draw resolution. Check that the world remains at
   the chosen source size and that type is composed at the intended scale. If
   the main viewport still renders the world behind an opaque UI, measure and
   remove that redundant work where the project allows. A scene post-process
   material alone leaves later viewport widgets outside the effect.
5. Use the fitted widget's geometry to transform absolute input to local UV.
   Route the corrected coordinates through game selection logic. Check outer
   buttons explicitly because a material warp leaves Slate's layout unchanged.

## Godot 4

1. Put the world, active Camera3D and a CanvasLayer for the HUD under a SubViewport.
   Set its size explicitly, use an opaque background and update while the picture
   changes. Bake static light with LightmapGI where supported or import a baked
   diffuse variant. Check dynamic objects against the bake.
2. In the root viewport, show the SubViewport texture on a TextureRect inside an
   AspectRatioContainer over black. Fit the rectangle itself to the picture so
   its UV excludes the bars. Disable texture repeat and enable linear filtering.
3. Use a `canvas_item` ShaderMaterial on the TextureRect. Sample `TEXTURE` in
   `fragment()` or pass the sampler to helper functions, port the GLSL functions
   and write the result to `COLOR`. Use uniforms for source size, active output
   size and a pausable signal clock. Verify the chosen renderer's colour conversion.
4. A TextureRect displaying a viewport does not route input into that viewport.
   Map local coordinates through the lens, duplicate the input event, transform
   its position into viewport pixels and forward it with `push_input(event, true)`
   for viewport-local positions. Correct motion deltas for drag interactions too.

## 2D, sprite and software paths

Paint or pre-render a background at the gameplay camera's perspective. Separate
ground, walk-behind occluders, distant skyline and a foreground frame. Give sprites
the same key direction, soft photographic surface detail and plausible proportions.
Sort by foot point. Paint contact shadows on a separate layer and scale both
figure and shadow by the same depth cue.

For a Canvas 2D game, draw all layers and UI to a fixed offscreen canvas. Present
with a filtered `drawImage` for clean output. A WebGL canvas can instead upload that
composite once per frame and sample it with the raw shader. For a software renderer
keep a clean path and cache static art. Time the copy and full-frame work before
adding any per-pixel effect. Keep the gameplay update independent of presentation.
