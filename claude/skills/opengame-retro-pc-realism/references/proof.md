# Proof and porting

## Matched route

Repeat a route at ordinary speed from a fresh launch. Use the actual controls.
A hidden camera study can expose defects but cannot prove play. Save the engine,
device, aspect, renderer, build identifier, input and elapsed time beside each shot.

| Moment | Review | Failure to reproduce |
|---|---|---|
| Title after a clean load | Live scene, type contrast, believable town or terrain, stable keyboard selection | Holding confirmation across the introduction enters the wrong mode |
| First decision | Human scale, readable objective, visible hand and sleeve, detailed material at the feet | Near object or dial cut off by an aspect change |
| Closest person | Facial shading, gaze, seams, hands, foot plant and personal space | Wall or props intersect a moving body |
| Interaction | Correct prompt, contact, weight, sound, moving shadow and visible result | Loose object escapes behind a gate or cue points through the wall |
| Alternate route | Distinct risk and persistent reward | Trigger works only from one side |
| Bright exterior | Clear sky, foreground contrast, distant haze, filtered vegetation and water | Flat blue falling water, floating poles or stretched terrain |
| Dark interior | Lit path, visible worker, readable hazard timing and steady aim | Particle clouds hide the safe interval |
| Failure and return | Correct checkpoint, input edges and quiet reset | Restored object duplicates an already completed lock |
| Final challenge | Combined mechanics and evidence of changed world | Timer resumes during pause or tally fires twice |

For a quick comparison, match field of view, actor size and light direction
first. Downsample both captures to a phone-size crop. Measure the skyline
height, visible hand area, dark and bright regions, route clarity, fog falloff
and label size. Inspect full resolution for material type, eye detail, missing
normals, contact and text. Compare consecutive frames during a moving-platform
transfer. Document the cause of each gap and recapture the same moment after
the repair. Compare the full route again after any global material change.

## Performance and lifecycle

Measure a quiet frame without capture, then inspect a dense scene during
normal movement. Record frame-time percentiles, draw calls, visible triangles,
upload cost and tab memory across retries. Cull world chunks as units, reuse
materials and instance repeated small objects. Limit alpha overlap in foliage
and mist. Preserve the face, hands and cues when reducing distant detail. Cache
the texture plates and turn shadow resolution down before reducing gameplay
resolution. Break generation into loading slices if synchronous work stalls
the opening. Check repeated starts for growing material, geometry or listener
counts. Test a slow first visit and a warm replay.

## Other engines and genres

- **Unity.** Keep tool and world cameras on distinct layers. Clear only depth between them. Bake stable indirect lighting, give dynamic workers light probes and use a local cubemap for industrial enamel. Run simulation in fixed updates and collect input edges separately.
- **Unreal.** Set real-world units and verify the conversion from metres. Match the player camera first. Use masked canopy materials, a modest specular response, fixed exposure across a test corridor and a separate foreground projection where needed.
- **Godot.** Use metre-scale bodies, physics ticks, environment fog, baked light and probes. Put the tool in a transparent SubViewport with matching aspect. Profile that second render pass on mobile hardware.
- **Custom renderer.** Decode diffuse textures as sRGB, keep normals linear, accumulate lighting in linear space, share the horizon between sky and water and encode only at the display boundary. Match collision and animation transforms after interpolation.
- **Third-person or driving.** Preserve the material and lighting rules. Replace wrist checks with driver, wheel, steering linkage and suspension contacts. Sweep the chase camera against walls and let the landmark remain visible when turning.
- **Strategy or isometric.** Keep the small-scale surface logic while simplifying distant geometry. Judge unit and prop identity at normal zoom. Tie interactions to visible motion and use a world-space selection cue that survives haze.
