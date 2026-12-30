---
name: opengame-lo-fi-3d-realism
description: Build or restyle an original game in any engine with late 1990s PlayStation realism. Use when a game calls for PS1-era graphics, gritty survival horror, low-resolution textured people, infiltration, perspective wobble, vertex lighting or a dithered 3D picture. Includes original poseable people, creatures, a hand lamp, weathered materials, a shoulder camera and a Three.js display pass.
metadata:
  version: "1.0.3"
---

# Lo-fi 3D realism

Use the [screen workshop](references/interface.md) for title, inventory, HUD, saves and results. Its [drawing helpers](helpers/interface.mjs) include a live settings gauge and a chapter transition.
Preserve the period display from boot to results. Use the [curved CRT pass](helpers/tube.mjs) and [calibration steps](references/interface.md#curved-glass) unless the brief calls for a flat picture.
A first visitor should know which errand matters, where the first turn lies and what changes on arrival. Test the [street route and portrait checks](references/interface.md#street-test) with [independent mouse buttons](helpers/buttons.mjs).
Build [a playable chapter](references/interface.md#a-playable-chapter) around linked decisions and consequences. Check a first visit without constant written guidance before repeating any objective.

Start with a **playable close encounter**. A bell sounds in a shuttered street.
A worker turns in the light of a shop window. Something behind the worker
lurches forward. You can make out the face, the hem of the coat, the open hand
and the light falling across the kerb. You have time to decide what to do.

That moment tests more of the art than an empty corridor or an overhead view.
Choose a moment that belongs to the game. Keep its story, cast, architecture,
sound and lettering original. Use references for camera distance, visual
hierarchy, rhythm and material behaviour. Preserve the requested genre,
perspective, controls and supported devices.

**For a new Three.js game**, start with the [playable scene recipe](references/scene.md).
It puts the [articulated cast](helpers/figure.mjs), [night shift costumes and creatures](helpers/night.mjs),
[shoulder camera](helpers/shoulder.mjs), [weathered plates](helpers/plates.mjs),
[lit architecture](helpers/masonry.mjs) and [display pass](helpers/print.mjs)
in one view. Rework the people, silhouettes and materials for this world.
Use the supplied human detail for every nearby role or meet it with original or
licensed art. Inspect the actual human and enemy at play distance before
reusing a crowd. A cube with a shirt texture, a featureless head, sticks for
arms or a floaty object in front of the camera all fail this check.

## Set the shot

1. Select a location with a specific use. Choose its hour, the material underfoot, the strongest practical light and a change in the route the player can cause. For open briefs compare distinct settings before committing to one.
2. Sketch the playable frame at its intended resolution. Reserve the path of the player’s gaze, the silhouette of the next decision and the corner for the most urgent status. Block the same shot in the engine with the final field of view.
3. Fit the protagonist and the closest opponent. Test a turn, a reach, a reaction and a recovery. [Costumes and motion](references/cast.md) covers anatomy, carried objects, unsettling movement and camera collision.
4. Paint a small library of surfaces for the place. Build the front, side and underside of the nearest prop. Ground the cast and props together. [Surface workshop](references/materials.md) covers paint, light, fog, texture distortion and conversion to other engines.
5. Give players a route they can learn. Design a costly choice, an audible warning, a change of state and a fast retry. [Play and presentation](references/play.md) covers exploration, survival, sneaking, boot, sound, HUD and capture.
6. Compare an actual moving encounter against the reference at the same scale. Test a bright place and a dark one with all effects off, then restore each pass. Fix failures before extending the level.

## Rules

### Keep the human scale legible

- **Invariant:** The player recognises an adult in motion by the proportions, gait and clothing, even when the face occupies very few pixels.
- **Technique:** Slope the shoulders, distinguish rib cage from waist, model the jaw, nose, ear, hairline, thumb, bent joints and heel. Shape the garment around the body. Paint folds at the collar, elbow, knee and waistband. Give the back as much identity as the portrait. Design a unique posture and profile for each role.
- **Reference configuration:** The sample cast uses metres, a roughly 1.75 m adult, shoes on the ground, +Y up and a neutral gaze toward -Z. A 512 by 512 atlas includes a separate face plate.
- **Applies when:** A person can enter a playable view, portrait, close pass or conversation.
- **Verify:** Check front, back, three-quarter view and profile in the final frame. Inspect a stop and turn next to a floor seam. Look for skating, detached sleeves, mirrored marks, unpainted eyes and a stance that floats above the ground.

### Compose for the decision

- **Invariant:** A nearby body can dominate the frame without covering the action.
- **Technique:** For shoulder play reserve one flank for the protagonist and the opposite flank for the encounter. Sweep the camera volume from the upper body to the desired position, shorten immediately on contact and ease back out. In a fixed shot, keep the route through a cut and hold controls coherent as the background changes.
- **Reference configuration:** The supplied shoulder study walks with a 54 degree vertical field and a 1.73 m boom, closing to 48 degrees at 0.51 m when the courier lifts a lamp. These are starting values for a 4:3 frame.
- **Applies when:** Changing distance, facing, camera mode, room, route or player speed.
- **Verify:** Back into a wall, turn at a jamb, raise the held object and cross an obstacle. Freeze every transition frame. The near plane must clear the face and wall. The player must still see the target and the direction out.

### Give the setting a trade

- **Invariant:** The player can name the place by what people once did there.
- **Technique:** Group surfaces around use. Cut an opening into a facade, recess the door, raise a sill, hang a worn local sign and leave evidence of the last occupant. Give each junction its own landmark. Change the silhouette and floor plan between areas.
- **Reference configuration:** A street study builds 5.2 m shop bays with a low stone base, stained courses, recessed panels, overhead leads and a roof lip. The archive replaces that profile with low service beams and sorting shutters.
- **Applies when:** Blocking streets, tunnels, platforms, homes, service corridors and other repeated architecture.
- **Verify:** Hide the map and UI. Pick the correct turn from a thumbnail. Check the view at the far end in reverse. Two interchangeable rooms need a new landmark, function or route.

### Paint for the final distance

- **Invariant:** The largest texture shapes explain a material and its history.
- **Technique:** Paint the mass of plaster loss and exposed undercoat first, then add joints, edge shine, cracks, runoff and hand wear. Remove repeated directional light from the plate. Put distinctive stains, scraps and lettering in a second placement pass. Break long polygons at changes in light.
- **Reference configuration:** The supplied plates paint in a 128 by 128 space. The road repeats across 2.6 m squares and the door uses a separate texture. Nearest enlargement keeps chipped edges crisp.
- **Applies when:** Preparing maps, decals, level surfaces or a character atlas.
- **Verify:** Approach at walking speed and watch a diagonal pan. Check seams, oversize grain, stretched features, reversed writing and identical stains. Reduce the view until the distant surface sits still.

### Let the dark have depth

- **Invariant:** The player reads foreground, route and horizon as distinct spaces, including during a blackout.
- **Technique:** Put broad light and occlusion in the vertices. Tint the practical light and the ambient floor differently. Paint contact below people and loose objects. Preserve midtones around the next interaction and give the silhouette a rim against the haze. Provide a visible source for each pool.
- **Reference configuration:** The demonstration street blends toward a dusty sky from 6 m to 24 m. The archive brings that limit inward. Animated actors use directional shading over their painted atlas and share the scene fog.
- **Applies when:** Lighting a night route, a wet street, an interior, a power failure or an exterior transition.
- **Verify:** Inspect an ungraded greyscale frame. Find the edge of the path, a hand, a face and a usable object. Switch the carried lamp off and locate the nearest practical by the spill on its surroundings.

### Keep the picture unstable only where intended

- **Invariant:** The period display treatment leaves aiming, letterforms, hit timing and collision stable.
- **Technique:** Snap projected vertices on a virtual pixel grid. Bound the affine variation across deep triangles. Quantise a resolved colour picture with ordered dither. Keep all simulation and camera calculations at full precision. Preserve an unprocessed capture route for diagnosis.
- **Reference configuration:** The sample uses a 512 by 384 plate, a partial pixel snap, restrained affine interpolation, an ordered 4 by 4 dither and 32 levels per channel. A lower-resolution setup can reduce the snap and grain together.
- **Applies when:** Restoring late console texture movement, hard raster edges, fog ramps or colour limits.
- **Verify:** Compare a stationary view, a slow pan and a fast turn with each effect toggled. Fix vibrating eyes, gaps at corners, crawling subtitles and a wobbling reticle. Turn down any treatment that masks the interaction.

### Telegraph the cost

- **Invariant:** The player can predict a consequence by watching and listening.
- **Technique:** Separate warning, commitment, contact and recovery. Tie sound to the same state change as animation. Let the player escape, risk a pickup or spend a resource. Carry the result into a later decision. Give critical sounds an equivalent visual cue.
- **Reference configuration:** In the postal example a hand lamp disperses approaching figures. Heat builds during use. A cooling interval, a visible stagger and a brief refuge let the player choose between standing ground and running.
- **Applies when:** Designing tension, pursuit, scarcity, timed re-entry and repeat play.
- **Verify:** Test an interrupted action, failed timing, an empty resource, a silent run and an immediate retry. Show that a second route or tactic changes the cost of the encounter.

## Acceptance reel

Capture real input from a cold start, a close playable encounter, a long
sightline, a dark turn, the most crowded room, a failed action and a recovery.
Keep a native frame before and after the display pass. Check keyboard,
controller and touch where supported. Time the busiest view separately from
capture. Report the tested device, controls, frame rate, camera and remaining
defects. Keep every untested path explicit.
