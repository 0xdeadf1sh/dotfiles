# A playable view in Three.js

Copy the helper modules together into a local folder. Import Three from the
host game. Use a browser canvas and a perspective camera. The code below is a
look-development scene that plugs into a game loop. It uses original
procedural art and no runtime asset downloads. Replace the study geometry and
cast choices as the game takes shape.

```js
import * as T from 'three'
import {createPrint} from './print.mjs'
import {nightCast} from './night.mjs'
import {shoulder} from './shoulder.mjs'
import {surface} from './plates.mjs'
import {masonry} from './masonry.mjs'

export function study(renderer, sweep) {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(54, 4/3, .045, 45)
  const print = createPrint(T, {height:384, snap:.55, affine:.17})
  const u = print.uniforms
  scene.background = u.fogTint.value.clone()
  const rig = shoulder(camera, {sweep})
  const cast = nightCast(T, print)
  const player = cast.courier({coat:0x52616b})
  const visitor = cast.apparition('H')
  visitor.root.position.set(.75,0,-3.6)
  visitor.root.rotation.y = Math.PI
  scene.add(player.root, visitor.root)

  const road = surface(T, 'road')
  const wall = surface(T, 'brick')
  const floor = print.ink(road, {colour:true})
  const brick = print.ink(wall, {colour:true})
  const block = masonry(T, scene, (x,y,z,nx,ny,nz) => {
    const g = .48 + .22*ny + .1*nz + .13*nx
    const light = 2.6/(1+(x-1)**2+(y-2)**2+(z+4)**2)
    return [g+light,g+.58*light,g+.23*light]
  })
  for (let j=-4; j<3; j++) {
    block.ground(floor, 0,0,j*2.6, 5.2,2.6, 0xffffff,2)
  }
  for (const side of [-1,1]) {
    block.place(side*2.6,0,-side*Math.PI/2)
    for (let j=-2; j<2; j++) {
      block.face(brick,j*5.2,0,0,5.2,3.5,0xd2b79b,2)
    }
  }
  const parts = block.flush()

  function frame(p,time,dt) {
    const view = rig.pose(p,time,dt)
    player.root.visible = view.visible
    player.root.position.set(p.x,p.y || 0,p.z)
    player.root.rotation.y = -p.yaw
    player.pose({time,speed:p.speed,distance:p.distance,aim:p.focus})
    player.lens.getWorldPosition(u.beamOrigin.value)
    camera.getWorldDirection(u.beamDir.value)
    u.focus.value = p.focus
    visitor.pose({time})
    print.draw(renderer,scene,camera,time)
  }
  function dispose() {
    for (const part of parts) part.geometry.dispose()
    road.dispose()
    wall.dispose()
    cast.dispose()
    print.dispose()
  }
  return {scene,camera,player,visitor,frame,dispose,reset:rig.reset}
}
```

Supply a state such as `{x:0,z:0,yaw:0,pitch:0,distance:0,speed:0,focus:0}`.
Advance seconds and metres from the simulation. The sweep receives a start
point, an end point and a radius in metres. Return a safe fraction from zero to
one. A flat test floor can use the default clear sweep. Wire real level
collision before testing doors and backtracking. Call reset after a teleport.

**Colour management.** The helper expects sRGB texture data. It lights in
linear space and writes a display-ready frame in the last pass. Keep additive
light and fog before that conversion. Render the HUD separately with the same
active aspect. Additional tone mapping or a second gamma transform can wash
the haze into the architecture. Check a mid-grey chip.

**Resource ownership.** Reuse the atlas and print across one session. At a
level change remove shared rig roots before disposing local geometry, then
reparent them. Materials from `print.ink` belong to the print. The caller owns
its supplied textures, scene meshes and batched geometry. Keep hot render
paths free of texture decodes and canvas repaints.

**Other games.** The helpers are separable. `surface` works with ordinary
lit materials, `masonry` accepts arbitrary Three materials, and the shoulder
helper is independent of the cast. Treat the worked forms as a starting point.
Change the person, costume, place and encounter. Take the principles to another
engine using the [surface workshop](materials.md).
