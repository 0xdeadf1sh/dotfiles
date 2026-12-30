---
name: opengame-retro-pc-realism
description: Build or restyle an original game in any engine with the textured realism of early 2000s PC games. Covers first-person hands, expressive people, sunlit outdoors, shadowed interiors, material detail, responsive physics, a PC menu and a restrained HUD. Includes editable Three.js cast, environment, water, lighting and interaction helpers. Use when a game calls for retro PC realism, 2004 graphics, an immersive industrial adventure or a richly textured coastal setting.
metadata:
  version: "1.0.2"
---

# Retro PC realism

Use the [screen workshop](references/interface.md) for title, inventory, HUD, saves and results. Its [drawing helpers](helpers/interface.mjs) include a live settings gauge and a chapter transition.
Preserve the period display from boot to results. Use the [curved CRT pass](helpers/tube.mjs) and [calibration steps](references/interface.md#curved-glass) unless the brief calls for a flat picture.
Use the [outdoor route checks](references/interface.md#field-test) and [independent mouse buttons](helpers/buttons.mjs) when testing alternate approaches, foreground interaction and navigation across open ground.
Build [a playable chapter](references/interface.md#a-playable-chapter) around linked decisions and consequences. Check a first visit without constant written guidance before repeating any objective.

Start at eye level. A rack of wet pipes catches daylight from the door. Sun
bounces off a faded sign onto the operator's cheek. A dial in your hands dips
as the lift starts. Through the railings you can still see the building where
you began.

The period reads through surface detail, believable volume, human scale and
immediate control. Preserve a sharp image at desktop resolution. Real places
combine repair, neglect and recent use. Give a location a purpose, work out
who visits and show what they left behind.

**For a new Three.js game, put the supplied cast, material plates, environment
and foreground rig into the first playable scene wherever relevant.** The
[working scene example](references/build.md) wires them together. Use equally
developed original or licensed art in another engine. Give every nearby person
a shaped face, clothing, fingers and expressive motion. Replace any primitive
stand-in before expanding the map. Check real gameplay with and without the
interface. Keep the art, cast, marks, scenes and story original.

## Build order

1. Take private reference frames from the requested era for a menu, an outdoor vista, a dark interior and the closest interaction. Match the playable lens and aspect before judging. Keep the references out of the deliverable.
2. Pick a place where a material changes play. Examples include rain weighing down canvas, an overheated regulator and a fallen tree pinning a ferry. Decide which surfaces can be touched and how a player will recognise them.
3. Finish a small playable route. Include a distant goal, a face at conversation distance, a moving object, a failure and a return path. Capture approach, use and release. The [art direction guide](references/art.md) lists repairs by symptom.
4. Give the player's hands a real task. Use the [cast and meter](references/build.md#people-and-foreground) or build a role-specific replacement. Check the full range of motion against a bright wall and a dark opening.
5. Make contact change the world. Connect collision response, sound and animation. Follow the [interaction playbook](references/play.md) for moving platforms, cargo recovery, scoring and escalating challenges.
6. Extend only when the route reads clearly. Change the space and interaction pressure at each new site. Carry one navigational landmark through the transition. Adapt the rules below to the actual genre.
7. Revisit the route from cold start through results. Compare matched frames, inspect movement and resolve the largest visible gap. See [proof and porting](references/proof.md).

## Rules

### Compose a place with depth

- **Invariant:** A player can identify the immediate footing, the next decision and a distant landmark from normal play.
- **Technique:** Put a familiar object at human height, frame a route through a broken middle silhouette and reserve the horizon for the destination. Use haze to separate distant hills, tree canopies and rooflines. Give the player a side view into the next space.
- **Reference configuration:** A dam approach uses a 63 degree vertical field of view at 4:3, a 1.596 m eye height, a worker 4 m away and a tower beyond the playable bridge.
- **Applies when:** Choosing a route, lens, visibility limit, world scale or menu vista.
- **Verify:** Hide the HUD. At thumbnail scale trace a useful route from foreground to landmark. Check the reveal in reverse from the destination.

### Build history into surfaces

- **Invariant:** Material, age and scale survive movement from arm's reach to the far side of a room.
- **Technique:** Separate broad colour variation from worn construction seams and granular surface detail. Keep UV scale in world units. Concentrate dark contact marks under fixtures, oxidised paint near edges and streaks downhill. Let glossy highlights move on worked metal while masonry stays diffuse.
- **Reference configuration:** A weathered concrete plate spans 3.85 m with 512 source pixels. An iron fitting uses a 1.5 m repeat. Grates use filtered mipmaps and a small bump response.
- **Applies when:** Painting, photographing, tiling or lighting buildings, vehicles, props, tools and costumes.
- **Verify:** Walk toward a surface at a grazing angle. Compare its density to a hand. Look for clean repetition, baked shadows turning with an object and shimmer on fine edges.

### Give every near person an identity

- **Invariant:** A nearby person reads as a specific adult in clothing, with hands, expression and weight.
- **Technique:** Sculpt brow, eyelids, chin, ears, hairline and neck. Fit the garment to sloping shoulders and a tapering limb. Animate the glance, weight shift and foot plant before mouth detail. Use clothing cut, tools and stance to identify roles at distance.
- **Reference configuration:** The supplied cast has 4 variants, a painted 1024 square atlas, optional work helmets and a 1.44 m walking cycle. The same arm dimensions drive the near layer.
- **Applies when:** A person can enter conversational range or appear on the title screen.
- **Verify:** Capture a close front view, profile, back, long stride and mid-turn. Follow a planted shoe through motion. Check facial values in daylight and shade.

### Keep a convincing foreground

- **Invariant:** The held object stays seated in both hands and leaves the decision area visible in every pose.
- **Technique:** Attach the object to a shared wrist frame. Pose the frame, solve contact and draw the hands in a separate depth layer. Give the camera-facing surfaces working indicators and a legible silhouette. Match illumination to the room. Keep head motion smaller than hand motion.
- **Reference configuration:** The induction meter uses a 56 degree near camera and a 14 mm near plane. Its two hands share a 47 mm shaft. The reading changes during tow, release and recovery.
- **Applies when:** A first-person player carries an instrument, opens a door, drives or handles an object.
- **Verify:** Capture neutral, full extension, recoil, motion against a wall and rapid switches. Inspect the lower and outer edges for missing wrists, intersecting sleeves and clipped gauges.

### Make the physics explain the puzzle

- **Invariant:** What moves, what blocks it and what changed on contact are observable.
- **Technique:** Use real collision, gravity, carried momentum and moving supports. Tie feedback to measured impacts and show a distinct settled state. Make a failed attempt recoverable in place. Keep action prompts valid for the active input.
- **Reference configuration:** The dam simulation uses 60 fixed steps per second, a short jump buffer, spring towing and velocity-dependent collision substeps. Holding Use recalls loose cargo after 1.15 seconds.
- **Applies when:** Objects can be pulled, ridden, dropped, launched, broken or used as weights.
- **Verify:** Try a glancing contact, blocked grab, missed jump, lost object and second solution. Repeat at different render rates. Confirm the same controls can finish each stage.

### Contrast sunlight, machinery and water

- **Invariant:** Material cues remain readable from deep shadow to open air.
- **Technique:** Choose the direction and colour of daylight first. Connect each interior pool of light to a fixture, slot or window. Share horizon and sky colours with water. Match mist to airflow, fresh impact and drainage. Keep the local action brighter than distant clutter.
- **Reference configuration:** A sunlit quay uses a warm directional key, cool hemisphere fill, local contact marks and exponential fog at density 0.010 per metre. An emergency tunnel increases the density and uses moving work lights.
- **Applies when:** Lighting interiors, entering daylight or rendering particles, glass and water.
- **Verify:** Compare a grayscale contact sheet before and after the light change. Inspect the waterfall lip and impact zone, dark faces and the top of a moving platform.

### Give each return a new decision

- **Invariant:** The next space tests a learned skill in a different arrangement. Optional objectives change risk or route.
- **Technique:** Introduce a mechanic in safety, split the path, interrupt the familiar rhythm and combine it with a moving hazard. Reward clean operation, discovery and efficient routes separately. Persist progress at a clear boundary and make retry immediate.
- **Reference configuration:** One ten-station campaign introduces a single cradle, pairs it with cargo barriers and steam, then joins a cable ferry, a lift and an emergency bypass. An inspection tape grants a temporary shield and an alternate scoring route.
- **Applies when:** Building a campaign, arcade loop, traversal course or challenge mode.
- **Verify:** Describe what a player learns in each space. Change any stage distinguishable only by its counts or tint. Complete the route, reload, retry a loss and replay for a different reward.

### Make sound and interface part of the setting

- **Invariant:** Players can understand the changing world with the mix muted or with the prompts hidden.
- **Technique:** Give each location a bed, a distant mechanical source and a small set of spatial events. Vary close impacts with material and speed. Carry a local type treatment and restrained accent colour from the world to menu and HUD. Keep repeated captions stable.
- **Reference configuration:** The dam uses painted warning signs, condensed numerals, amber gauges and a live town square behind the title. A short mechanical cue confirms the interlock before the door moves.
- **Applies when:** Designing boot, menu, settings, play, captions, failure, results or replay.
- **Verify:** Cold-start with each supported input. Repeat the first action several times. Look for swallowed input, repeated voice lines, unreadable text and feedback that starts before contact.

## Finish

Capture the actual game from its ordinary menu. Report reference choices, measured
performance, a solved route, failure recovery, the strongest remaining mismatch
and devices or input paths still untested. A technically healthy frame can still
need another art pass.
