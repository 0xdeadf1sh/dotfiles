---
name: opengame-retro-cel-shaded
description: Build or restyle an original game in the hand-inked 3D style of early cel-shaded console games. Covers sculpted silhouettes, expressive faces, coloured shadow bands, outline control, animated skies, water, city scenes, HUD lettering, motion and sound. Includes editable Three.js cast, scenery, shaders and frame checks. Use when the game calls for retro cel shading, Dreamcast or PS2 cartoon graphics, an inked action comic, a colourful skate game or a storybook adventure.
metadata:
  version: "1.0.1"
---

# Retro cel shading

Use the [screen workshop](references/interface.md) for title, inventory, HUD, saves and results. Its [drawing helpers](helpers/interface.mjs) include a live settings gauge and a chapter transition.
Preserve the period display from boot to results. Use the [curved CRT pass](helpers/tube.mjs) and [calibration steps](references/interface.md#curved-glass) unless the brief calls for a flat picture.
Test the [landmark orbit and travelling stroke](references/interface.md#orbit-test). The [contact helpers](helpers/contact.mjs) keep posts solid and time a moving effect to first contact.
Build [a playable chapter](references/interface.md#a-playable-chapter) around linked decisions and consequences. Check a first visit without constant written guidance before repeating any objective.

Build a picture that could hold still on an animation cel. Choose the shape
of the shadow on the hero's face, where the eye travels as the character turns,
and how the next destination stands out beyond the shoulder. Carry that drawing
through a complete interaction with the controls live.

**Start with a character at play distance.** For Three.js take the
[working scene](references/workshop.md) into your project before making the
first map. It includes an expressive courier, a flying companion, a carved skiff,
sky, water and painted scenery. Adapt their silhouette, costume, occupation and
acting to the brief. Other engines can use the [drawing and lighting recipes](references/drawing.md).
A capsule, a blank head or a pair of unarticulated arms is a collision study.
Replace each with a finished figure before judging the style.

Choose the branch that fits the game.

- **Island fable.** Make navigation a composition problem. Set a leaning palm against
  sky, a warm roof above dark cliff strata and a strip of foam at the landing.
  Give the lead and companion competing intentions. One notices the turn before
  the other does.
- **Street sport.** Lead with an asymmetric jacket, a low moving camera and a
  pavement stripe aiming through the gap. Layer service wires, balconies and
  hand-lettered shop fronts above the travel path. Keep the rail lip unbroken.
- **Ink adventure.** Put wide planes of light on a wall and leave deep shapes
  under the stairs. Use tapered silhouette lines, a few attached patches of
  hatching and a held reaction pose. Keep panel cuts away from input windows.

Use familiar genres and eras as references. Design original characters, staging,
symbols, type, environments and sound. Leave reference images out of distributable
files. A supplied game has its own scale, story, collision, timing, accessibility
settings and save history. Preserve those as you change its look.

## Production order

1. Save camera-matched views of the reference and, for a restyle, the current game.
   Include motion, a quiet moment and a failure. Write down what the player must
   notice and the first input that depends on noticing it.
2. Block a short route with an immediate choice, another moving figure, one
   landmark and a transition into a new surface or light. Put speed, collision
   and a real objective in the route now.
3. Finish the cast, light, silhouette and materials at the intended camera.
   Use the [character workshop](references/acting.md) and [scene recipes](references/drawing.md).
4. Add a readable HUD and a full event from anticipation through recovery.
   Test its sound, interruption, replay and alternate input in [play and feedback](references/play.md).
5. Compare the [actual built frames](references/checks.md), fix causes, then
   author new routes. Inspect the busiest later encounter, title, death and
   retry as carefully as the opening.

## Rules

### Separate important shapes by value

- **Invariant:** The figure, its next useful contact and the approaching hazard are individually legible as the camera moves.
- **Technique:** Build a cut-paper thumbnail. Give the lead a distinctive silhouette and a narrow light accent against the floor. Remove texture contrast around an urgent cue. Pair every colour code with a shape, position or motion.
- **Reference configuration:** In the island study the guide has a lemon body, dark wing tips and a light breast. A pink-edged sweeping ray approaches from below. The vertical pearl and the low spreading hazard remain different in silhouette.
- **Applies when:** Setting a palette, cueing an interaction or choosing where a prop goes.
- **Verify:** Desaturate the hardest moving frame. At the smallest intended display, name the lead, goal, hazard and safe direction before reading any type.

### Put expression in the mesh and the drawing

- **Invariant:** A nearby character has a recognisable face, profile and rear silhouette. Their expression and gaze agree with what they are doing.
- **Technique:** Model the head, jaw, ears, fringe and costume folds. Wrap eye and mouth artwork over the same curved rows as the skin. Decide which brow leads the glance. Give the back of a playable figure an identifying knot, collar or bag.
- **Reference configuration:** The courier has a raised forelock, goggles with two painted gleams, spotted cheeks, an animated mouth, a knotted scarf and a round brass satchel buckle. The supplied face shell follows each latitude of the head.
- **Applies when:** Making heroes, civilians, rivals or close companions.
- **Verify:** Record a full turn, glance, blink, call and landing. Look for a clipped lid, floating eyebrow, rear-facing blank, sliding foot, crooked hand or scarf passing through the neck.

### Draw the terminator

- **Invariant:** A player can follow one coherent shadow boundary over a turning object.
- **Technique:** Keep normals continuous over cheeks and cloth. Split them at a plank edge or fold. Shade in linear light with a coloured floor, a narrow transition at the chosen threshold and a lit plateau. Add a second dark value only where it helps the drawing.
- **Reference configuration:** The island workshop places the main step at a normal-to-key dot product of 0.055, a secondary step near -0.43 and a light-side grazing accent. Daylight multiplies by warm cream, shade by lavender.
- **Applies when:** Making a material, changing hour or bringing an actor from one scene into another.
- **Verify:** Turn the same figure into and out of the key. Pause on the eye sockets, sleeves and knees. Remove stray triangles and moving bands that split a feature.

### Spend ink selectively

- **Invariant:** A silhouette stays clear at every playable distance. A crease never turns into a black seam wider than the part it describes.
- **Technique:** Give moving figures a closed outer shell or selective contour lines. Taper width with distance, paint interior seams and leave distant terrain in coloured shapes. Check the near plane and thin surfaces independently.
- **Reference configuration:** The Three.js workshop uses a dark violet back shell, a nominal 1.35 px line at 720 px picture height and a taper beyond 10 m. The open sail is unoutlined.
- **Applies when:** Outlining, changing camera distance or scaling output.
- **Verify:** Check the hand against the torso, opposing cheeks in profile, the far crowd and the closest camera squeeze. Remove doubled cuffs, bright cracks and dark halos.

### Anchor the action in a place

- **Invariant:** A landmark predicts how to reach it and nearby marks describe the surface supporting the player.
- **Technique:** Give each district its own skyline and route. Use broad cast shapes, contact shadows and a lip at a change in height. Keep painted marks in world or surface coordinates. Reserve dense ornament for a focal stop outside the control path.
- **Reference configuration:** In the coastal scene the light tower and mill blades read above the shelf. Three overlapping bands separate grass, sand and moving surf. The same island radius informs the shore transition and the current chart.
- **Applies when:** Extending a map, adding weather or taking the camera from travel to close interaction.
- **Verify:** Hide waypoint type. Approach from both sides, turn back and retrace the landing. Check the actual collision line under decorations.

### Let contact drive the flourish

- **Invariant:** The visible response starts at the same contact that changes the game and makes the sound.
- **Technique:** Sample a planted foot or wheel against ground distance. Drive loose pieces from acceleration. Spawn a short asymmetric splash, dust stroke or mark where the object was. Let it separate and expire there. Give the player steering control through recovery.
- **Reference configuration:** In the skiff study the two streams of foam are sampled from travelled distance, spread behind the hull and fade independently. A crest of spray leaves the outer turn.
- **Applies when:** Adding attacks, landings, braking, pickups, movement or transitions.
- **Verify:** Inspect adjacent frames before, during and after a sharp turn. Pause in the middle, resume, reverse and listen again. A trail glued to the actor's latest orientation fails.

### Tie the interface to the place

- **Invariant:** The player can read a prompt while steering and knows which control it refers to.
- **Technique:** Borrow a local material and its colours for indicators. Draw each action as a held object or gesture. Place a stable count beside the icon, change the binding with the active device and protect room for captions. Use the same visual vocabulary in pause, bag, results and retry.
- **Reference configuration:** The voyage HUD has stitched red hearts and a wind strip at upper left, painted action tokens at upper right, a rotating heading on a north-up chart and a faceted token count across the bottom.
- **Applies when:** Building boot, menus, gameplay, chapter transitions, failure and records.
- **Verify:** Change from keys to controller during a prompt. Test a long instruction, a pickup and an incoming hazard together. Inspect the smallest layout and back out of every menu.

### Carry the drawing through a real challenge

- **Invariant:** Players have time to read a new rule, use it and combine it with a familiar action before a harder consequence.
- **Technique:** Teach a movement in a forgiving place. Offer a profitable detour using it. Combine it with a moving encounter later. Keep unlocked abilities discoverable on replay and give failure a quick return to the decision.
- **Reference configuration:** The voyage introduces a low bell, then a raised dais, then seals on the approach. A later regatta turns the learned jump into a moving decision between striped gates and faster low routes.
- **Applies when:** Designing a campaign, shortcut, race, optional challenge or boss.
- **Verify:** Play from fresh storage, revisit a clear, retry a loss and complete the last encounter with ordinary inputs. Report the conditions, failure cause and what the player could do differently.

## Deliver

Show the closest character view, a real turn in play, the most demanding
interaction, one later area and a menu or retry. Name the tested build, camera,
device, input and settings. State what changed after review and where the
evidence is still missing. Keep tests and source captures outside player bundles.
