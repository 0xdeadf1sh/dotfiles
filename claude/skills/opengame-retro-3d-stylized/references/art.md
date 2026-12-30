# Build the look in play space

## Draw with depth

Start at the point of decision. Trace a ribbon from the player's feet to the next target.
A bank or arch can intrude on the ribbon only where the player can react. Lift landmarks above
the horizon. Frame a gap with different heights on either side. Turn the camera around. The back
of a landmark needs a distinctive shape too.

In a bright coastal scene let orange roofs interrupt the cyan sky. Put a violet shadow shelf below
a yellow grass lip. At distance merge windows into a dark band. Cut a notch in the cliff where the
route turns. Repeat the notch farther ahead, larger and brighter at the final goal. Keep little
flowers beside the route and put large flat leaves where the camera sees their silhouette.
Leave open sky behind a jump. A cloud at landing height can look like a platform.

Try the same hierarchy elsewhere.

| Scene | Near action | Middle landmark | Far plane | Reserved cue |
| --- | --- | --- | --- | --- |
| Surf | Crest and foam | Windmill on a peach cliff | Blue stacks | Gold pearl with dark amber edge |
| Snow | Sloping blue shadow | Orange cable station | Lavender peaks | Red striped slalom flag |
| Puzzle | Cream petal switch | Folded jade leaves | Hazy lilac greenhouse | Black seed with a white spiral |
| Arena | Sand ring | Purple stands | Aqua towers | Scalloped lime pads and pointed plum hazards |

## Paint a tile

Sketch a 64 × 64 grass tile using four local values. Fill with the middle green. Paint a few
irregular groups of three or four lighter blades. Under each group put one darker wedge, biased
away from the sun. Wrap every stroke crossing a border. Offset the tile by half its width and
height to check seams. Inspect a field of tiles from the real camera. Remove dots you notice
repeating and add broad tints per clump or vertex. Keep the darkest green for the underside of
the turf. Model that lip so the edge casts a real shape at the skyline.

Give planks, feathers, shingles and scales the same treatment. Put the brightest stroke on a
rounded top and shade the joint. Add a second UV channel or vertex colors for baked corners.
Avoid baking a shadow across something that rotates. Paint the underside of a passing whale
lighter so its face reads from below. Leave a clean patch at the eye.

## Animated layers

A cheap water material can use a mesh strip with lateral distance in U and absolute distance
along the path in V. Carry V across segment boundaries. Use depth or distance from the bank for
color. Let a slow sine offset move a second, broken foam threshold near the edge. Mix large
flat patches of a lighter cyan where opposing masks meet. Break the bright rim where land
occludes it. Give the surface one depth owner. Draw foam in the same material or offset it along
the normal. Compute board height with the same wave function. Derive spray direction from velocity.
Stop emissions on leaving the water and let existing droplets fall.

For a sprite, sketch the silhouette at 16 × 16 first. A pearl has a dark crescent on its lower
edge, a broad warm center and one white reflection. A glint expands on one diagonal and contracts
on the other. Use cutout depth testing where possible. Cull the sprite behind the wall that hides
the object. Keep its collection volume independent of the billboard size. Guide the eye with its
siblings along the route. On a miss, leave the object in the world.

## Prove the illusion

Test a port with the camera still, a long pan, a bank at speed and a sudden stop. Look for
shimmer on oblique faces, vanishing pickup trails at seams, halos on transparent edges,
feet inside slopes and shadows across empty air. Check UI at the smallest output, including
the longest score. Toggle the tube. If a player can only spot the action without it, start by
reducing glare, bend and line contrast. Test reduced motion and quiet audio separately.
