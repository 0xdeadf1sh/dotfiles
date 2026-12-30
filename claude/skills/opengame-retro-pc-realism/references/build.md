# Working scene

For a browser project with Three.js installed, copy the helper directory unchanged
beside your scene module. The modules use your Three namespace and generate their
own textures. There are no external asset URLs. Choose the modules you need after
the first comparison. Keep local imports together.

## A lit street, a worker and a moving gauge

This is a runnable visual test in an ES module bundler. Set an opaque canvas in
a 4:3 frame and arrange it to fit the window. The caller owns the render loop
and input. Replace the street and device with new, playable art for your game.

```js
import * as T from 'three'
import {workshop} from './helpers/workshop.mjs'
import {climate, foliage} from './helpers/climate.mjs'
import {building, tower, mast, bench, rail, pump} from './helpers/street.mjs'
import {createCast} from './helpers/figure.mjs'
import {induction} from './helpers/pickup.mjs'

export function openStreet(canvas) {
  const renderer = new T.WebGLRenderer({canvas, antialias:true})
  renderer.setSize(1152, 864, false)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(63, 4/3, .047, 220)
  camera.position.set(0, 1.6, 0)
  camera.lookAt(0, 1.52, -8)
  const kit = workshop(T)
  const sky = climate(T)
  const cast = createCast(T)
  sky.set(scene, {dir:[-.4,.73,.46], haze:0xd6e0e4})
  const sun = new T.DirectionalLight(0xffdfb6, 2.45)
  sun.position.set(-12, 21.9, 13.8)
  sun.target.position.set(0, 0, -8)
  sun.position.z -= 8
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left:-20,right:20,top:20,bottom:-20,near:1,far:68
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = .022
  scene.add(sun, sun.target, new T.HemisphereLight(0xe5f2ff,0x91715d,1.55))

  const b = kit.batch()
  b.box(0,-.32,-8,14,.64,26,'screed')
  building(b,-5,-19,12,10,'brick',0xb77453)
  building(b,7,-21,11,13,'plaster',0xd6c9ad)
  tower(b,-12,-1,-39,6,29,true)
  bench(b,3,-7)
  pump(b,-2,1.75,-18.85,1.15)
  mast(b,5,-4,7)
  mast(b,5,-15,8)
  b.cable([5,7,-4],[5,8,-15],1.12)
  rail(b,-6.75,4,23)
  const greens = foliage(kit)
  greens.tree(b,-4.6,0,-10,7)
  greens.grass(b,-4.2,0,-9,.58)
  b.face(1.4,2,-18.79,3.1,.92,kit.sign('NORTH', {caption:'SERVICE ENTRY'}))
  b.finish(scene)
  const guide = cast.actor({variant:1, coat:0xbf6926, hat:0xf6c147})
  guide.root.position.set(-1.2,0,-3.5)
  guide.root.rotation.y = Math.PI
  guide.root.traverse(o => { if(o.isMesh) o.castShadow = true })
  scene.add(guide.root)
  const gauge = induction(T,kit,cast)
  return {
    draw(time) {
      guide.pose({time,turn:.16*Math.sin(time)})
      sky.update(time,camera)
      renderer.render(scene,camera)
      gauge.draw(renderer,{time,load:.5+.5*Math.sin(time)})
    },
    dispose() {
      scene.clear()
      sun.shadow.dispose()
      sky.dispose()
      cast.dispose()
      kit.dispose()
      renderer.dispose()
    }
  }
}
```

Pass seconds into `draw`. In a real loop, move the camera and actor from the
simulation, update the projection for any aspect change and set the near
camera to the same aspect. Reuse the cast and plates. Disposing a workshop also
disposes the plates passed to it, so do not share those between workshop owners.

## People and foreground

[Figure](../helpers/figure.mjs) imports a [sculpt and diffuse atlas builder](../helpers/form.mjs),
a [portrait painter](../helpers/portrait.mjs) and [garment patterns](../helpers/garment.mjs).
These are editable OpenGame character studies with work helmets, glove colours,
fitted hand poses and lit material response. Units are metres, Y points up,
actors face -Z, and the root origin is on the floor. A standing human gives
doorways and railings scale.

- Create a shared `createCast(T)`. Call `actor({variant,skin,hair,coat,shirt,pants,shoe,glove,hat})` for people. All colour overrides are optional numeric sRGB. Variants 0 through 3 select different heads and garment cuts. Alter the underlying pattern for a new role.
- Use `pose({time,distance,speed,pitch,turn,crouch,react,aim})`. Accumulate actual distance after collision. Angles are radians. The last three weights run from 0 to 1. A paused world also pauses the actor clock. Apply a head or hand override after posing.
- [The induction meter](../helpers/pickup.mjs) pairs a near camera and gloves with a fictional instrument. `draw(renderer,{time,distance,speed,react,load,kick,sway})` draws that layer after the world. Load changes the needle, kick is a short release response and sway is an additive yaw in radians. Keep the lower right readable and tune the lights to room colour through `key`, `fill` and `rim`.
- For a new prop use `cast.view({variant:2,glove:0x76503c})`. Attach art to `socket`. The default grip wraps a vertical handle at x=0, z=-.085. For two distinct supports pass `contacts:[[lx,ly,lz],[rx,ry,rz]]` in socket space. These are wrist anchors. Refit the finger arcs and thumb poses to the surface. Update the hand rig after the final animation change before sampling transforms.
- Stop the renderer, remove the roots and call `cast.dispose()` on final teardown. For a supplied `{map}`, the caller retains texture ownership.

## Material and world tools

[Weather](../helpers/weather.mjs) produces seeded weathered plates. Use
`makePlates(T)` or let [workshop](../helpers/workshop.mjs) create them once.
Plate names are `screed`, `plaster`, `brick`, `enamel`, `wood`, `iron`, `rock`,
`stripe` and `steel`. Plain `flat` uses the supplied tint and lights. `lit`
is unlit, useful for a small indicator. Preserve mipmaps. Build custom decals
through `kit.card(width,height,paint,basic)`. Alpha-tested artwork works for
leaves, fences and cutouts. A material slot means one draw call per batch.

A batch holds static vertex streams until `finish(parent,castsShadow)`.
Use a separate batch for independently moving assemblies. `box` takes position,
size, plate, tint and optional rotations X, Y, Z in radians. `face` takes
position, width, height, material, tint and rotations. It faces +Z before rotation.
`cylinder` runs along Y. `ring` lies in XY. `rod` connects two arrays of
coordinates. `cable` adds gravitational sag between supports. Art is visual
geometry. Add matching collision in the simulation. After removing an entire
level, `kit.clear()` disposes all finished geometry, including the foreground.
Recreate the foreground when building the next level. `kit.dispose()` handles
final teardown. Dispose any custom materials you supply directly.

[Street and plant](../helpers/street.mjs) contains editable recessed facades,
cooling towers, chimneys, poles, benches, rails, bolted pressure lines, service
racks, lamps, beams and pumps. `building` places its front at z and recedes
toward -Z. `rail` starts at z and extends toward -Z. `pipe` is centred.
`rack` and `overhead` accept positive distance upstream and place the mesh
at negative Z. Replace repeated assemblies with local landmarks before shipping.

[Climate](../helpers/climate.mjs) shares the colours and clock of sky and water.
Set `top`, `haze`, `key`, `dir`, `ocean` and `fog` for the route. Keep the far
plane beyond the dome radius. Set water height and hide the water in a dry world.
`spill(T,sky)` adds animated aerated sheets at each waterfall lip via
`add(scene,x,y,z,yaw)`. Align the lower edge with the pool. Add restrained spray at
the base and dispose the spill before disposing its sky. `foliage(kit)` supplies
branching trunks, painted leaf clusters and ground cover. Sink trunks into terrain
and check their silhouettes against haze.
