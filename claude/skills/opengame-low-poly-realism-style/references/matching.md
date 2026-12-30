# Match a reference

Matching resolution, polygon budget and texture size does not match a look.
Players judge mass, values, air, bodies in motion and the flow from boot to
action first. Run this loop for every genre, in any engine.

## 1. Build a private reference board

Collect 6 to 12 frames from the era and mood the brief names: one wide street or
exterior, one interior, one close character, one action moment, one menu and one
HUD in play. Keep the board private to the project. Never ship, quote or name it
in the game or in this skill's examples. Write one line per frame: what the eye
lands on first, where the darkest mass sits, where the air thickens.

## 2. Capture matched game frames

Capture the same kind of shot from your game at the same aspect and camera height,
at the same pixel dimensions. Disable the tube pass for a clean reference, then compare the final signal against footage with similar display processing. Use a fixed seed and time of day. Use a capture method for your engine.

| Engine | Capture |
| --- | --- |
| three.js / WebGL | `renderer.domElement.toDataURL("image/png")` after a render in the same task |
| Unity | `ScreenCapture.CaptureScreenshot(path)` at end of frame |
| Unreal | `HighResShot 1` or `Shot` in the console |
| Godot | `get_viewport().get_texture().get_image().save_png(path)` |
| Anything | `ffmpeg -i clip.mp4 -vf "select=eq(n\,120)" -frames:v 1 f.png` |

If your comparison machine lacks ffmpeg, export binary PPM on the capture machine with `ffmpeg -i f.png f.ppm`.

## 3. Compare numbers before taste

```sh
node helpers/match.mjs stats ref.ppm
node helpers/match.mjs compare ref.ppm game.ppm options.json
```

`options.json` may set `tolerances` per metric and named `regions` in frame
fractions, for example `"sky": [0, 0, 1, 0.33]`, `"hud": [0, 0.85, 0.4, 1]`.
Compare each game frame with the board frame of the same shot type, never with
an average. Exit 0 means within tolerance, 1 a mismatch with a hint per metric.

| Metric | Reads | Typical gritty early-2000s urban target |
| --- | --- | --- |
| `saturation`, `vividShare` | palette loudness | mean saturation near 0.15 to 0.30; vivid share under 3% |
| `p05`, `darkShare` | occlusion and shadow mass | a fifth or more of the frame below 0.12 luma |
| `p95`, `brightShare` | highlight budget | sky and lamps only; a few percent clipped |
| `depthContrast` | upper/lower contrast ratio | upper third clearly flatter than the ground, below about 0.7 |
| `edgeDensity` | texture crawl and typographic load | close to the reference; HUD regions must not double it |
| `warmth` | grade | match sign and size, usually slightly warm in sodium light |

Use the depth ratio only for a composition with distant scenery above nearby ground. Indoors, ceilings, light fittings and lettering can dominate that reading. Compare equivalent patches of wall instead.

Targets are starting points for that one look. Take real ones from your own
board with `stats`. A failing metric names the first fix; the numbers cannot
judge composition, so step 4 is still required.

## 4. Check what metrics miss

Look at the pair side by side at thumbnail size, then greyscale, then blurred.

- **Mass.** Squint. Large dark shapes (underpasses, awnings, parked vehicles,
  interior doorways) should anchor the frame as in the reference. A frame of evenly
  lit separate props reads as a toy set. Add overhangs and baked occlusion first.
- **Values.** Order the five largest regions dark to light in both frames. The
  orders should agree before any hue work.
- **Fog and scale.** Lay a known 1.75 m figure and a 2.2 m door in the game shot.
  Measure figure height as a share of frame height against the reference shot type,
  within 10%. Measure texture texels per metre on the nearest wall: brick courses,
  kerbs and windows must match real sizes, not the texture's pixel size.
- **Typography.** Count HUD elements and characters on screen. Period HUDs are few,
  compact, cornered and soft; thin modern type at full sharpness reads as a mobile
  app. Render HUD at the internal resolution and filter it with the scene.

## 5. Match motion and anatomy

Record 3 seconds of walk, run, stop, turn and one action at 30 fps, both sources.
Step frames and note: stride length to leg length (walk about 0.8, run about 1.4),
foot lock during contact, hip bob, shoulder counter-rotation, arm swing amplitude,
the turn-on-the-spot pivot, and frames from input to first visible motion (aim for
2 to 4 at 30 fps; slower reads as heavy only if anticipation is visible). Check
actor height against doors and vehicles in every scene, not only in one.

## 6. Match boot, menus and flow

List the reference sequence as states with durations: logo cards, attract or
title loop, press-start, main menu, load, first control. Rebuild the same rhythm
with original assets: short cards, a live in-world title camera, one confirm
sound, a load screen with a hint and a still. Time from cold boot to first control
and from failure to retry. Check every state with keyboard and pad.

## 7. Match audio, collision and action

Make an event table for one encounter: footstep surfaces, vehicle start and
impact, door, pickup, hit, alert, failure, menu move and confirm. Check each sampled cue against its trigger frame and visible counterpart. Include the collider for physical interactions. Walk into every
wall, kerb and vehicle on the route: the body should stop or slide. Avoid repeated contact sounds while holding a direction. Fill silence with a room or street bed.
Missing sound on contact is as visible as a missing texture.

## 8. Record and repeat

Keep a table per shot: reference frame id, game frame, `compare` failures, fix,
re-run result. Fix the largest failing metric at its source (albedo, light, fog,
occluders, HUD), re-capture the same shot and re-run. Stop when the metrics pass
and a blind reviewer cannot sort the pair by palette or air at thumbnail size.

## Other genres

The loop is the same across genres. Adapt the shot types and targets.

| Genre | Board shots | Watch first |
| --- | --- | --- |
| Third-person city action | street, interior, chase, menu | occlusion mass, fog depth, actor scale |
| Racing | start grid, corner, tunnel, results | horizon haze, speed blur budget, HUD count |
| Stealth or horror | dark corridor, lit doorway, pickup | `darkShare`, readable cues in shadow |
| Sports | wide broadcast view, replay, menu | figure scale, crowd texture density, overlay type |
| Shooter | corridor, open yard, reload | weapon screen share, muzzle highlight budget |
| Platformer or 2D | level wide, boss, map | value order, sprite edge density, parallax haze |
