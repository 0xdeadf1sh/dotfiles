---
name: opengame-retro-3d-stylized
description: Build or restyle a game in any engine with the sunny, stylized 3D of late nineties and early 2000s platformers. Shape a colorful low-poly world, paint small textures, light the route, animate expressive characters and water, and carry a pixel HUD through a curved CRT. Use when someone asks for a nostalgic 3D collectathon, tropical arcade graphics, or a playful N64, Dreamcast or GameCube look.
metadata:
  version: "1.0.0"
---

# Retro 3D Stylized

Start with the view a player gets the instant they can move. A tiny rider leans into a bend.
A line of gold pearls curls up off turquoise water and through an arch. Beyond it a windmill turns
on a floating island. Cover the score. Can you see where to go, what to touch and where to jump?

Make an original world around the player's verb. A downhill racer might follow flags over peach
snow. A gardening game might lead a bee up giant petals with pollen. Keep the requested genre,
camera, controls and scoring. For gritty photographic realism or flat pixel art choose a different
treatment. The hardware names describe an era of art direction. Only emulate hardware faults the
person requests.

## Start in the game

1. Find the camera, scene and UI render targets, texture import settings, color conversion and input
   mapping. Save a repeatable passage including a turn, a reward and a miss. Capture the boot screen,
   menu, play and retry. Preserve existing input and accessibility options.
2. Write down the cue for the next action, the biggest silhouette, the depth layers and the colors
   reserved for rewards and danger. Build one short playable stretch. Judge the raw image first.
3. Choose the smallest change that gets the game there. Repaint an existing game through its source
   materials and layout. For a new one, prototype the movement and route together. Use
   [the art recipes](references/art.md) and [the engine guide](references/engines.md).
4. Take the same passage again with the display treatment off and on. Check motion, sound and input
   before expanding across levels. Keep the version a player can read at speed.

The reference settings below are starting choices for a sky-surfing game.
Scale them to the game's own world units, speed, viewing distance, device and accessibility needs.

## Rules

### Lead with the route
- **Invariant:** A landmark identifies the destination. The near silhouette tells the player what to do next.
- **Technique:** Block in large, asymmetric masses. Cut open sky between peaks. Put the next reward at a change in the path and leave a calm patch behind it. Echo its shape on the way in. Vary the spacing in time with the action.
- **Reference configuration:** The example uses a river, garden cliffs and distant floating islands. At 18 m/s a cue 36 m upstream gives the player 2 seconds. Add the distance the camera hides over a crest.
- **Applies when:** Building a room, hub, track or open vista.
- **Verify:** Freeze at a fork and at the fastest approach. Point out the safe exit and obstacle before reading the HUD. Measure visible time from first clear view to the last safe input. Include steering time.

### Spend geometry on the outline
- **Invariant:** Large color shapes and a recognizable silhouette carry the illustration at play size.
- **Technique:** Taper columns, tilt roofs, break rims, scallop foliage and bevel the sun-facing lip. Paint broad seams, chips, bands and occlusion into small local textures. Give smooth normals to a cheek and hard normals to a cut cliff. Keep distant forms simpler.
- **Reference configuration:** Try 8 sides on a tall chimney, 32 × 32 texels on a small prop, 64 × 64 for a ground tile and 128 × 128 on a face. Check the actual footprint before shrinking textures.
- **Applies when:** Modeling, generating meshes or adapting detailed source assets.
- **Verify:** Turn off the display pass. Squint at a thumbnail, then move the camera past grazing surfaces. Fix crawling textures with mipmaps, padded islands and less high-frequency detail.

### Keep the sun in the image
- **Invariant:** The ground looks warm, shadows retain local color and far scenery separates from play.
- **Technique:** Use a broad warm key, cool sky fill and a darker color at contacts. Tint the shadow side toward violet or teal. Fade only the far planes toward the horizon. Reserve the brightest small areas for feedback.
- **Reference configuration:** Start from sky #69CEFF, grass #9CD943, mango #FFB234, lagoon #10C6CC, depth #2477B9 and shade #54508B. The world can change hue between areas while collectible gold stays fixed.
- **Applies when:** Choosing palettes, lights, baked shade, fog and exposure.
- **Verify:** Compare a grayscale frame and a color frame in sun and shade. Preserve the face, edge of the route and pickup rim in both. Fix clipped white roofs before adding glow.

### Tie the character to the ground
- **Invariant:** The player can predict contact and recognize each action without a text label.
- **Technique:** Give limbs room to swing. Lead turns with the head, follow with shoulders and let accessories lag. Compress through the knees at contact. Draw a contact patch on the actual receiver, separate from a higher flying shadow. Keep the collider steady under squash.
- **Reference configuration:** For a toy-like rider start near 3 heads tall, a 90 ms landing compression and a 170 ms settle. A roll pivots through the center of mass.
- **Applies when:** Animating characters, vehicles and enemies.
- **Verify:** Watch from front, side and behind. Pause on foot plant, apex and first contact. Check a miss beside a success. Match motion and shadow to the same fixed-step result.

### Paint moving water in layers
- **Invariant:** The surface, its depth, the waterline and the direction of travel are distinct.
- **Technique:** Paint a shallow band near land, deeper blue in the channel and a broken cream edge. Scroll a sparse glint mask across slow broad swells. Emit foam behind a moving contact. Drive wake, splash and pose changes from the crossing event.
- **Reference configuration:** Start with 2 tiling masks drifting in different directions. Try a 0.45 s wake and a narrow bright lip on the far edge of a fall.
- **Applies when:** A scene contains water, lava, mist or another animated boundary.
- **Verify:** Cross at speed, stop, jump out and land on dry ground. Inspect shorelines at a low angle. Remove overlapping faces, stale swim state and wakes in the air.

### Let the reward teach the move
- **Invariant:** Each important action has an unmistakable shape, motion and sound.
- **Technique:** Lead a jump with a rising arc of billboard sprites. Give the collectible a dark rim, bright center and a brief glint. On contact remove it once, play the next note, kick a small burst in its color and advance the matching HUD icon. Keep hazards distinct by outline.
- **Reference configuration:** Try a 5-note major pentatonic chain with a short reset, a 6-frame glint at 24 fps and a heavier chord for finishing a set.
- **Applies when:** Placing and collecting objects or signaling changes in score.
- **Verify:** Play muted, then listen with the picture hidden. Confirm one response per event and that a fast chain leaves the next target visible. Test at the fastest legal speed.

### Carry the world through the menus
- **Invariant:** Boot, title, pause, results and play share a palette, icon language and display.
- **Technique:** Frame a living part of the level. Letter the title as a single illustrated shape. Use a custom pointer with a visible tip, matching focus icon and click pose. Give the primary action the clearest silhouette. Snap pixel glyphs to the UI grid. Keep long handles and real scores inside the safe frame.
- **Reference configuration:** Start at 640 × 480 with a 7% inset. Use 2 to 3 counters during play. A pad can move focus and confirm, back out and retry without a pointer.
- **Applies when:** Drawing any interactive screen.
- **Verify:** Navigate from a cold start to a second run with each supported device. Check pointer tips at all corners, after resize and after switching from a pad. Keep system focus and a readable reduced-effects mode.

### Treat the tube as the last piece
- **Invariant:** The game still reads as stylized console art with the tube switched off.
- **Technique:** Render to a fixed aspect target, compose the HUD, then apply mild edge curvature, fine scanlines, sparse noise and a little neighboring light. Lock the raster to the display. Preserve continuous simulation and camera motion. Use the same mapping for clicks.
- **Reference configuration:** Try 4:3 at 640 × 480 inside a 1440 × 1080 output. [The display helper](helpers/display.js) supplies a shader, a viewport fit and a pointer transform. [The capture helper](helpers/check.mjs) compares raw RGB crops from any engine.
- **Applies when:** Finishing a frame, including loading and transitions.
- **Verify:** Resize across wide and tall displays. Round objects stay round. Check text at native size and a stationary wall over time. Reduce rolling noise, moiré or color separation until it stops competing with the action.

## Hand back evidence

Show the same view raw and finished, a moving example and a replay after a miss. Name the renderer,
device, input methods and paths tested. Mark untested ports as such. For an existing game
compare route errors, time to first successful action and frame times against the starting version.
Correct a regression where it starts, then try another level or lighting condition.
