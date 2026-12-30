# Three.js workshop

Copy the helper files into the project's source tree, preserving their relative
paths. Import the project's own Three.js once. The helpers accept its namespace
and have no network or asset-loader dependencies.

- [ink.mjs](../helpers/ink.mjs) creates the paint materials, line shader and geometry builder.
- [cast.mjs](../helpers/cast.mjs) supplies a courier with animated expression and a winged guide.
- [coast.mjs](../helpers/coast.mjs) provides the horizon, layered clouds, water, shore marks and light palettes.
- [harbor.mjs](../helpers/harbor.mjs) builds original trees, houses, cliffs, mills and a decorated hull.

## First integrated camera

This compact browser example assembles a pose and view. Replace the sample
motion with the game's physical position and pose inputs. Use an opaque canvas
with depth, an sRGB output and a standard perspective camera.

```js
import * as T from 'three'
import {celStudio} from './helpers/ink.mjs'
import {courier,wingmate} from './helpers/cast.mjs'
import {coast,lightFor,surf} from './helpers/coast.mjs'
import {palm,crag,mill,skiff} from './helpers/harbor.mjs'

const renderer = new T.WebGLRenderer({antialias:true})
renderer.setSize(960,720)
document.body.append(renderer.domElement)
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(45,4/3,.06,465)
const hour = 'lagoon'
const studio = celStudio(T,lightFor(hour))
const sky = coast(T,scene,{hour})
const pier = studio.batch()
crag(pier,-8,-.35,-18,6,5.5,37)
palm(pier,-10,5.15,-18,1.2,2.5)
pier.bake(scene)
surf(studio,-8,-18,7.3).bake(scene)
const rotor = mill(studio,scene,-6,5.15,-18,.84)
const hero = courier(studio)
const pip = wingmate(studio)
const boat = skiff(studio)
scene.add(hero.root,pip.root,boat.root)
boat.root.rotation.y = Math.PI
camera.position.set(.43,2.2,4.8)
camera.lookAt(-.79,1.54,0)

renderer.setAnimationLoop(ms => {
  const time = ms*.001
  boat.root.position.y = .045*Math.sin(2.2*time)
  hero.root.position.set(0,.34+boat.root.position.y,.62)
  hero.pose({time,look:.47*Math.sin(time),wave:.9,sail:1})
  pip.root.position.set(1,2.39+.15*Math.sin(time*3),0)
  pip.pose(time)
  rotor.rotation.z = time*.7
  sky(time,camera)
  renderer.render(scene,camera)
})
```

All positions are local to their parent. The courier and hull face positive Z,
the ground is XZ and positive Y is up. The water surface is near world Y zero.
Use a far plane beyond the enclosing sky sphere. The sky and water track
the supplied camera. Call the sky update after moving that camera each frame.
Select lagoon, jade, sunset, night or ruby in both light and coast. The cast and
coast default to a browser canvas. Pass a canvas factory to either when the
runtime supplies its own canvas. The face painter also needs Path2D.

## Shape tools

A batch collects triangles in CPU memory. Call bake once per static cluster or
moving piece. Geometry applies a shared vertex-colour shader. Every primitive
accepts an sRGB paint as a hex integer. Keep the named halves of a moving
joint in separate groups.

```js
const b = studio.batch()
b.sweep([[0,0,0,.28,.21],[0,.31,0,.23,.2],[.02,.53,0,.34,.23]],
        [0x3b6295,0x83aeac],12)
b.hoop([0,.36,0],.27,.028,0xffdb44,[0,1,0],18)
b.sphere([.04,.67,0],[.26,.22,.23],0xffc456,12,8)
const part = b.bake(scene,true)
```

Sweep stations store position, cross-section radius and optional depth radius.
The fourth argument is the initial cross-section direction. Choose one nearly
perpendicular to the path. The next arguments control smooth normals and caps.
A sphere takes centre, radii, colour, slices, stacks and optional XYZ Euler
angles in radians. For planar features use tri or quad with positions then
colour. Use consistent outward winding and inspect the shade from both sides.

The line material assumes a perspective camera. The resolution option is the
active drawing height. If it changes, set the stroke uniform to twice the
desired pixel width divided by the new height. Scale parts using radii in the
builder, especially when the shader expects unit-scale normals. For
non-uniform model transforms use an inverse-transpose normal transform.

Use one shared studio for the scene. At teardown stop animation callbacks,
release canvas textures, dispose each unique geometry and material once,
dispose instanced meshes and release the renderer only when its owner is done.
A map change should leave the renderer reusable.
