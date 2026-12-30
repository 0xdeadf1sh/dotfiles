# From the first button press to the replay

## Stage an interaction

At the depot a porter has to load a case before the last bus leaves. The example
below assumes a game where the latch closing commits the action. Keep an existing
game's actual commit point and adapt the animation to meet it.

| Beat | Body and camera | Sound and display | Game event |
| --- | --- | --- | --- |
| Approach | Turn the head toward the open hold. Leave room to see its edge. | Lit handle, low idle and a short "Load" prompt | The case enters reach |
| Press | The leading hand starts moving immediately. The torso follows. | Depress the prompt once | The game accepts the input |
| Load | Bend the knees, tuck the case in and shift weight across the feet. | A fabric scrape follows the case across the sill | The case crosses the sill |
| Contact | Stop the hand on the latch. Let the shoulder follow through. | Metallic click, hollow body and one punched ticket mark | Commit and increment the count once |
| Recover | Pull the hand clear. Let the handle swing and settle. | Let the short room tail finish | Return to locomotion |
| Miss | The door closes and the porter checks the reach. | Two short mechanical knocks and "Gate closed" | Leave the count unchanged |

Test three interruptions. Step out of reach before pressing, cancel during an allowed
wind-up and pause just after contact. A cancelled action must leave the case in a
valid location. On resume the same event must not increment the count or play the
sample twice. Make the outcome depend on the game state, even if a frame is skipped.

## Animation that survives low resolution

**Gait.** Use stride length measured from one left foot plant to the next left foot
plant. Advance the unwrapped cycle by actual distance travelled along the ground
divided by that length. For a 1.5 m stride at 3 m/s this yields two full cycles per
second. Detect crossings of plant markers between the old and new phase, including
wraps. Trigger each marker once. On a moving walkway use motion relative to the
walkway. Reset the previous point on teleports and respawn.

Drive the hips over the supporting leg. Counter-rotate the shoulders, trail the
wrist and let a jacket hem arrive later. At a stop shorten the last stride, keep
the planted foot fixed and lift the other into the idle. During a turn rotate the
head and upper body before the hips catch up. If motion is authored into the root,
account for the displacement once. A controller applying a second displacement
makes the model skate.

**Vehicle.** For rolling contact accumulate wheel rotation in radians as signed
distance divided by wheel radius. During a slide use the simulated wheel speed
if available. Steer the front pivots, compress the outside suspension in a turn
and dip the nose under braking. Keep contact patches on the road as the body
rolls. Let a loose mirror or aerial settle after a bump. For a boat, give the hull
separate bow and stern water samples, lag the bank and start the wake at the hull.

**Camera.** Sweep toward the desired camera from a stable pivot to prevent wall
penetration. Move in promptly on obstruction and ease out when clear. For a follow
offset with response rate `k` per second and timestep `dt` in seconds, try
`offset += (target - offset) * (1 - exp(-k * dt))`. Check the eased position against
the environment too. Keep direct look responsive. Limit impulse length and horizon
roll. Reset springs on cuts. In a change of view, preserve the point of interest
and keep the interaction prompt on it.

**Feedback.** A tyre scuff begins at the wheel, a puff of dust at the shoe and
a reflection ripples from the hull. Anchor cues to the event position. Let a
brief deformation, a small sound and a changed state carry the impact. Preserve a
clear view through the recovery. Allow players to disable shake and flashes.

## Build a small sample bank

Keep clean source recordings or licensed samples and record the right to ship
them. Record a few versions of a real action, a quiet bed of room tone and longer
sustained sounds where loops are needed. Keep the original masters. Design the
in-game bank from the distances and spaces in the playable route.

| Bus | Source and edit | Playback |
| --- | --- | --- |
| Contacts | Isolated sole on tile, sole on grit and a heavier landing. Trim lead silence and keep the transient. | Pick by material under the planted foot and impact speed. Use a shuffled bag for each surface. |
| Mechanisms | A latch, a short hollow knock and an air release, each with a clean tail. | Play the onset once, then the body at contact. Position at the door. |
| Motor | Stable idle, light load and heavy load recorded at known operating points where available. | Crossfade neighbouring loops by speed and load. Keep pitch shifts modest. |
| Space | Quiet depot, yard traffic and occasional distant activity. | Crossfade at the doorway. Reduce high frequencies through closed walls. |
| Interface | A dry ticket punch, a paper flick and a softer return. | Distinct cues for move, confirm and back, independent of the world listener. |
| Music | An original loop with an uncluttered middle register and an ending sting. | Leave room for speech. Hand off to the sting once, on the result event. |

Cut loops at compatible waveforms and listen across repeated boundaries. If a join
clicks, match level and phase, then try a short crossfade. Keep positional one-shots
mono where the spatialiser expects mono. Try a gently limited bandwidth on a cheap
speaker or radio source. Leave the direct confirmation and speech clear. Check the
shipped codec on a quiet loop and a short click.

Queue audio on the same event timeline as the visual marker. In a browser, unlock
or resume the audio context on a supported user gesture. Decode short samples
before the first interaction. If an event cannot play until long after it happened,
drop the stale sound. Limit simultaneous voices by priority, fade stolen tails and
keep headroom for the loudest overlapping events. Test on small speakers, in mono
and with music, dialogue and effects individually muted. Caption required cues.

## Design the entire console flow

Draw the wordmark, selector, gauge ends and prompt symbols at the game raster.
Start with one motif. The depot uses the destination blind's condensed lettering,
ticket perforations and a narrow amber selection bar. Save the widest lettering
for the title and the clearest face for captions. Draw numerals on a fixed-width
grid. Back light type with a dark strip or a firm offset shadow. Keep essential
information out of the rounded corners and test a larger text option.

In the 640 × 480 example an inset of 40 horizontal and 30 vertical pixels leaves
a 560 × 420 working rectangle. Start with a single reading order. Place destination
above the time remaining, count by the case icon and captions below the action.
Increase the backing before making the entire world darker. Check how 0, 6, 8 and
9 survive a moving background and filtered output.

| State | Content and input |
| --- | --- |
| Boot | Apply saved volume and display preferences before the first sound or effect. Show an original short ident. Allow skip when ready. |
| Title | Frame an in-engine close shot of the empty bay as the bus idles. Put the wordmark against the shutter. Start with one device-aware prompt. |
| Main menu | Offer the actions the game actually supports. Use a tab, pointer or indentation as well as colour. Back returns to the title. |
| Load | Show real progress when available or an activity indicator during work. Enter play when ready. Give a failed load a retry path. |
| Play | Show the current task, persistent resources and context-sensitive prompts. A changed count stays readable after its animation ends. |
| Pause | Stop local simulation, settle audio and mark the current selection. For an online game explain what continues. Back resumes safely. |
| Settings | Preview text, display, motion and sound changes. Save choices. Returning restores the previous selection. |
| Result | State the outcome and reason. Show the score breakdown and best result where meaningful. Any tally can be skipped. |
| Retry | Reset the camera, time, held inputs, samples, pending events and temporary effects together. Keep the user's settings. |

Treat confirm and back as edge events. Require release across a screen change.
Give held directional navigation a delay and a bounded repeat rate. Use a stick
dead zone and a lower release threshold so the selector stays still at rest.
Switch prompts on deliberate input, ignore stick drift and keep one visible focus
owner. Support any existing remapping and pointer or touch route. Check focus loss,
controller disconnect, resume and reconnect from the title, pause and results.
