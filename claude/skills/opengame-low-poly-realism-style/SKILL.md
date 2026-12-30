---
name: opengame-low-poly-realism-style
description: Build or restyle an original game in any engine with the gritty, grounded look of early 2000s sixth-generation consoles. Covers realistic proportions, low-resolution photographic textures, baked light, distance fog, animation, sampled sound, menus, HUD and an optional CRT pass. Includes poseable human models, first-person hands and a frame comparison tool. Use when a game calls for low-poly realism, PS2-era graphics, a 2002 to 2005 open-world look or a console presentation from boot to replay.
metadata:
  version: "1.1.0"
---

# Low-poly realism

**If people appear in play, start with the [human cast and camera workshop](references/humans.md).**
Finish a close playable encounter before expanding the map. For Three.js use
the supplied [poseable cast](helpers/figure.mjs) for both the player and NPCs
or meet that standard with authored models. Box bodies, stick limbs, blank heads
and missing hands are unfinished. Replace them before polish. For a new action
shooter with no specified perspective, use over-the-shoulder movement and
first-person focus. The [camera helper](helpers/views.mjs) keeps those views separate.
For a new Three.js arcade shooter start with `cast.actor({prop:true})` and
`cast.view({prop:true})`. They share a finished [fictional arcade prop](helpers/arcade.mjs)
with fitted hands. Art-direct its surfaces for the game. Inspect close enemies, articulated hands, the held prop and
both views during real play. Repeat the workshop checks after fixing failures.

For an open brief, sketch three places with different occupations, routes and light.
Pick one where the player sees the cast up close in the opening minute. Avoid a
generic container yard, identical warehouse lanes and interchangeable night shifts
unless the brief calls for them. Let one local detail change the way the game plays.
The depot below illustrates the method. Choose an original setting for the game.

Picture an evening bus depot. The roof is a handful of planes. A dirty strip of daylight
shows under a shutter. The tiles are soft in the distance, sharp enough near your feet
to see where the floor polish ends. The porter leans on one hip. You recognise the last
bus by the lit rectangle above its windscreen before you can read the destination.

Combine simple shapes with the detail of real surfaces and a clear view of the action.
A frame with the display effects switched off should already place the game in the
early 2000s. Keep the world and characters original. Borrow observations about scale,
light, movement and timing from references. Design your own cast, layout, lettering,
marks, sound cues and screen compositions.

## Order of work

1. **Read the game.** Identify its camera, controls, scoring, interaction distances, smallest screen and hardest visual decision. For a restyle, record a playable baseline including the menus. Preserve input timings, collision, save data, options and feedback.
2. **Pick a test route.** Include a close pass, a long sightline, a turn into shade and a choice under pressure. [Genre examples](references/genres.md) give routes and fixes for different games.
3. **Block out one playable view.** Place a scale figure, a landmark, a usable object and a tempting wrong choice. Compose the view at the intended internal resolution. Try it in greyscale.
4. **Finish that view through play.** Build silhouettes, texture plates, pools of light and contact shadows. Walk the camera right up to them. Use the [art workshop](references/surfaces.md) before filling out the map.
5. **Connect motion, sound and interface.** Work through [one complete interaction](references/play.md) including its interruption, failure and retry. Carry its design language back to the first screen.
6. **Fit the display.** Combine the scene and HUD before the optional tube pass. [Engine notes](references/engines.md) cover three.js, Unity, Unreal, Godot, custom shaders and 2D.
7. **Prove the result.** [Match the reference board](references/matching.md) shot by shot for mass, values, fog, scale, motion, menus and sound. Repeat the route, then [compare matched captures](references/checks.md), watch in motion and time the expensive view. Fix issues at their source. Expand level by level.

The depot below is a worked design example. Its settings are illustrative. Adjust
them to serve the camera, controls, target hardware and display. Record measured
values from your own game alongside the device and view that produced them.

## Rules

### Frame the decision

- **Invariant:** The player can see where they can go and what will happen there in time to act.
- **Technique:** Mark the area the player watches while moving. Give the route a clear floor edge and a recognisable landmark. Test a tight corner with the camera against a wall. Spend screen space on the approach and keep the controlled figure out of it.
- **Reference configuration:** The depot uses a 640 × 480 active picture at 4:3. The porter fills about the lower third of the frame in the yard. The camera comes close over the shoulder in the office. Taller characters still clear a 2.2 m doorway.
- **Applies when:** Placing the camera, changing speed or stance, entering rooms or adapting the aspect ratio.
- **Verify:** Freeze the last frame before the player must choose. At thumbnail size, point out the way ahead. Play with the HUD hidden, turn around in the doorway and back out.

### Give action a visible shape

- **Invariant:** A player can tell a usable object from scenery and a moving hazard from a reward even in shadow or with colour removed.
- **Technique:** List each role beside its likeliest visual rival. Separate them by outline, pose, value, placement or motion as well as hue. Leave a quiet patch behind a distant cue. Reserve a small family of accents for actions and repeat their meaning in the HUD.
- **Reference configuration:** At the depot the departing bus has an open dark stairwell, warm step light and a beckoning driver. Parked buses have a continuous side panel. The step light doubles as the selected menu colour.
- **Applies when:** The game asks the player to find, avoid, follow, select or track something.
- **Verify:** Capture each pair at its hardest viewing distance against its busiest background. Ask a fresh player what they can do there. Record wrong choices and time to notice against the baseline.

### Spend geometry where the outline turns

- **Invariant:** Proportions and contact with the world feel credible even where facets show.
- **Technique:** Match a real scale reference in front and profile views. Shape the jaw, shoulders, cuffs, bent joints, heel and sole. Recess windows, give roofs a lip and stairs a landing. Save triangles on spans that stay flat. Paint the joints between panels.
- **Reference configuration:** The depot uses the same 1.75 m adult to check seat height, kerb, counter, bus steps and door. The near bus has recessed glazing, a separate mirror arm and shaped wheel arches. Distant buses carry those seams in the texture.
- **Applies when:** Modelling a character, vehicle, room or prop, or drawing its sprite.
- **Verify:** Fill the subject with black. Identify the pose and facing. Switch back to the lit model and check hands, wheels and feet. Move from the closest view to the transition to a simpler model.

### Give the whole cast human anatomy

- **Invariant:** A nearby person reads as a clothed, moving human from any playable angle.
- **Technique:** Shape the head in profile, slope the shoulders, taper the ribcage and limbs, fit separate fingers to objects and articulate joints through a weight shift. Distinguish roles by build, clothing cut and movement.
- **Reference configuration:** The supplied adult study has four face and garment variants, a shared diffuse atlas, ground-driven stride and matching camera-space arms.
- **Applies when:** People can enter the playable foreground, including opponents, bystanders and first-person hands.
- **Verify:** Inspect the closest encounter with display effects off. Check the silhouette, face, back, bent elbows, wrists, contacts and feet. Inspect adjacent frames during changes of view. Redo weak models and repeat.

### Give the surface a history

- **Invariant:** The largest variations in a texture explain what the object is made of and what has happened to it.
- **Technique:** Rectify a photograph you can use or paint a plate from observation. Remove cast light that would repeat. Keep changes of material, seams, local stains and wear at working edges. Downsample, repair important marks by hand and filter for motion.
- **Reference configuration:** The depot wraps a 128 × 128 tile over a 2 m wall bay. Its separate 256 × 128 door plate carries the kick strip, rubbed paint at the latch and a paler patch where a notice was peeled away.
- **Applies when:** Building diffuse maps, atlases, decals, backdrops and sprite sheets.
- **Verify:** Walk past several repeats. Look for a duplicated stain, sliding grain, swimming grout, bright atlas seams or text baked backwards. Inspect the smallest mip actually used.

### Set the hour with light

- **Invariant:** The player can infer where the light comes from. Static and moving objects share the same air and stand on the same ground.
- **Technique:** Choose a muted local palette, a key direction and a coloured shadow floor. Bake broad indirect light and occlusion. Give moving objects a contact cue and sample the surrounding light. Keep most surfaces matte. Fade distance toward the horizon colour beyond the action.
- **Reference configuration:** At dusk the depot has slate concrete, tobacco paint, warm bulbs in the bays and blue light under the roof. Window glass takes a pale sky band. Only a worn sill and a puddle catch a travelling highlight.
- **Applies when:** Lighting a level or changing time of day, weather or room.
- **Verify:** Cover the sky. Find the nearest lamp by the light on the walls. Cross its pool and stop with one foot in shade. Check that fog leaves the last decision point clear.

### Move weight through contact

- **Invariant:** Input gives immediate evidence of intent. The body, camera and loose parts respond according to their mass.
- **Technique:** Drive game movement from the simulation. Animate anticipation where timing allows, then contact, load and recovery. Derive stride phase from ground distance. Let the chassis settle over its wheels and the camera follow with a bounded delay.
- **Reference configuration:** As the porter lifts a case, both feet stay flat on the floor, the shoulder drops under the weight and the handle rocks back. A sharp reversal plants the outside foot. The camera settles after the hips.
- **Applies when:** Starting, turning, interacting, landing, colliding or changing view.
- **Verify:** Step through slow and fast motion. Mark the planted point in world space. Check slip, clipping, weight transfer and the first visible response to input. Repeat at a lower frame rate.

### Let the player hear the material

- **Invariant:** A sound identifies the event and the surface, with the most urgent cue still clear in a busy mix.
- **Technique:** Use original or licensed samples. Trim lead silence, layer a short contact over a body sound and let the room supply the tail. Select variations without immediate repeats. Fire them from the same event as the visible contact. Keep a visible equivalent of critical cues.
- **Reference configuration:** The depot uses a rubber heel on tile indoors and a grit scuff outside. A case latch closes with a click over a hollow thud. A short air hiss distinguishes the bus door from the menu confirm.
- **Applies when:** A movement, selection, state change or offscreen event needs feedback.
- **Verify:** Listen without the picture, then watch muted. Check which events can still be named. Pause and retry during a loop. Listen for doubled starts, missing tails and clipping.

### Carry one identity from boot to retry

- **Invariant:** The game has a recognisable interface at every state, and the player can reach and leave each state with the supported controls.
- **Technique:** Derive a title treatment, selector, gauges, typography and sounds from one object in the world. Use short verbs, stable numerals and dark backing. Compose prompts and captions inside the active picture. Restore focus when a submenu closes.
- **Reference configuration:** The depot borrows the destination blind for its wordmark and the punched ticket for the selector. The title camera watches a bus idle. The countdown and gate sit 6% in from the edges. The ticket punches once on confirmation.
- **Applies when:** Building boot, title, load, play, pause, settings, failure, results or replay.
- **Verify:** Go from cold launch to retry with each supported input. Read the longest translated label on the smallest screen. Hold confirm across a transition and check it activates only once.

### Treat the display as the last step

- **Invariant:** The authored look survives a clean output. The presentation keeps the action, type and hit areas aligned.
- **Technique:** Fit the active picture without stretching. Filter scene and interface together, index scanlines by source row and the mask by output pixel. Offer clean and reduced settings. Map pointer input through the same static lens. Keep motion effects optional.
- **Reference configuration:** The supplied three.js path draws a 640 × 480 scene and a transparent HUD into one output. At strength 0 the shader returns the composite directly. At 1 it adds curvature, horizontal signal spread, noise, falloff and a rounded edge.
- **Applies when:** Showing a tube display, scaling to a different window or supporting a pointer.
- **Verify:** Compare clean and final output on matching frames. Test every corner control at several sizes. Measure frame times with the display pass enabled and bypassed on target hardware.

## Supplied tools

- [tube-core.js](helpers/tube-core.js) exports the GLSL signal function and the static lens mapping.
- [tube-three.js](helpers/tube-three.js) owns a three.js renderer, the scene target, a canvas HUD and the final pass.
- [match.mjs](helpers/match.mjs) measures palette, shadow mass, highlights, haze and edge load in a reference frame and a game frame (binary PPM, other formats through optional ffmpeg) and names the first fix for each mismatch. Technical dimensions alone never prove a match.
- [verify.mjs](helpers/verify.mjs) compares selected foreground and background samples in two captures with Node and no packages. It cannot judge art direction or replace playtesting.

Finish with the route, captures, target device, measured results, corrections made
and any untested paths. Distinguish a proposed setting from a measured result.
