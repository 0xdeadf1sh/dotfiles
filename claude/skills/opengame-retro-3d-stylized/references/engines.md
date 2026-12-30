# Port by render stage

The portable part is the scene, camera and display contract. Keep the existing engine and
library. A project can implement the entire style with its own meshes, sprites and screen
material. The JavaScript helper is optional. The recipes below describe integration points.
Verify them against the project's installed version and call out any renderer you did not run.

## Render order

1. Run input and physics at the game's normal precision. Interpolate transforms for presentation.
   Never round collision coordinates to pixels. Preserve the gameplay camera's vertical field of
   view. Fit the target aspect with bars outside the active rectangle when necessary.
2. Draw the world into a small color and depth target. Use painted albedo, vertex shade and
   distance fog. Sample albedo as sRGB and masks as data. Light in linear color. Use mipmaps on
   terrain, seam padding in atlases and nearest sampling on small UI art. Use cutout depth writes
   on opaque sprite interiors. Draw translucent spray after opaque geometry.
3. Composite the UI in logical pixels. Use an integer scale for the HUD when it fits. For a finer
   font grid, compose it on a larger target with the same aspect. Leave room for curvature.
4. Present with one screen triangle or quad. Apply the material below in display color. Convert
   linear input to display color before this pass. Where the backbuffer does its own sRGB encode,
   decode the result to linear first. Check a gray ramp against the unprocessed view. Pick one
   place to apply the output transform. Disable competing film grain and lens effects.
5. Fit the same rectangle for input. Map client position to the receiving canvas in the same units
   as that rectangle. Reject the bars. Apply the output-to-source warp below and reject samples
   outside the source. Multiply by the HUD dimensions. A cursor drawn into the HUD uses the same
   coordinates. A system cursor stays in unwarped screen space.

## Screen material

[display.js](../helpers/display.js) exports fit, pointer and tubeGLSL. Source UV and destination
UV share an origin. Pass strength from zero to one. Zero gives the unmodified sample.
For a node graph, HLSL, WGSL, MSL or CPU blitter implement these operations on vectors.

    p = 2 * destinationUV - 1
    r = dot(p,p)
    sourceUV = 0.5 + 0.5 * p * (1 + 0.032 * strength * r)
    sample center and left/right at 1.1 / outputWidth with clamped addressing
    soften center toward the mean of the neighbors by 0.19
    add 0.046 of any positive difference between neighbors and center
    rows = min(360, floor(outputHeight / 3))
    multiply by 1 + 0.044 * cos(2 * pi * rows * sourceUV.y) - 0.057 * r * r
    mix from center to the result by strength
    darken just outside the source edge

The helper adds a light color fringe, moving band and grain. Remove animated terms for reduced
motion. For very small screens skip scanlines. Test sampler precision and origin using a colored
corner in the upper left and smaller text in the lower right. A centered pointer should map to
(0.5, 0.5). At (0.75, 0.5) with full bend expect (0.752, 0.5).

## Integration points

| Stack | World and HUD | Present |
| --- | --- | --- |
| Three.js or React Three Fiber | Render scene and orthographic overlay to a WebGLRenderTarget. Clear depth between layers, preserve color and restore renderer state. | ShaderMaterial on a full-screen plane with the tubeGLSL function. In WebGL2 use the engine's texture2D alias or change it to texture. For WebGPU use TSL nodes or WGSL. |
| Babylon.js or PlayCanvas | Render a camera to a render texture. Include the game UI via an in-target layer or second camera. | Use a camera postprocess or full-screen quad sampling that target. Check whether the default UI layer is appended later. |
| Unity | A camera writes to a RenderTexture. Put Canvas in Screen Space Camera or a second camera writing the same target. | A final UI material on RawImage, or a URP full-screen pass reading a separate source. Use Blitter UV conventions for the installed pipeline. Map input against the RawImage rect. |
| Godot 4 | A fixed SubViewport owns the 3D scene and CanvasLayer HUD. Display the ViewportTexture on a fitted TextureRect. | Use a canvas_item shader on the rect, reading TEXTURE at warped UV. For a manual bridge, duplicate each pointer event, set its position in viewport pixels and use push_input(event, true) once. Avoid automatic double delivery. Clear hover on exit. |
| Unreal | Use a low resolution scene target or screen percentage. Draw important UMG into a Retainer Box or explicit render target. | A post process after tonemapping only affects what precedes it. To include Slate, composite the scene and UI textures in a final UI material. Avoid rendering the world twice. |
| Bevy, native or custom | Render to an image attachment, then draw the HUD with load and store enabled. | Schedule a render graph node after UI. Sample the resolved attachment in a separate pass, never its current write target. |
| PixiJS, Phaser or Canvas | Draw layered projected billboards, hand-shaded sprites and UI to a render texture or offscreen canvas. Preserve occlusion and perspective scale. | Filter the root texture or scale the canvas with a static scanline tile. On CPU omit the bend unless pointer mapping is also implemented. |

## Repeatable check

Export two equal, opaque frames with simulation and camera frozen and display time advancing.
Choose a crop on a still wall. Convert each with the same command, changing the input and output.

    ffmpeg -v error -i a.png -vf crop=160:120:16:24 -pix_fmt rgb24 -f rawvideo a.rgb
    ffmpeg -v error -i b.png -vf crop=160:120:16:24 -pix_fmt rgb24 -f rawvideo b.rgb
    node helpers/check.mjs 160 120 a.rgb b.rgb

[check.mjs](../helpers/check.mjs) reports absolute RGB change in byte values, the fraction of pixels
changing by at least 32 on average across channels and the second frame's fraction near white.
A frozen raw crop should match. Compare a finished crop to that baseline. Find large changes in a
difference image and inspect them in motion. Grain may move a few values. A roof flipping light to
dark needs a geometry or depth fix. A field of white snow can legitimately measure near white.
These measurements locate problems. They cannot judge a game's style.
