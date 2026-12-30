// World-space follow camera and independent near layer for the Three.js cast.
// Pass the returned layer (or null) to createTube.draw as its fifth argument.
export function createViews(T,{camera,player,hands,clip,shoulder=.49,boom=1.86}){
  const scene=new T.Scene()
  const near=new T.PerspectiveCamera(55,camera.aspect,.015,3)
  const fill=new T.HemisphereLight(0xfff5e4,0x9696ac,1.5)
  const key=new T.DirectionalLight(0xffdfba,2.2)
  key.position.set(-3,4,2)
  scene.add(near,fill,key)
  near.add(hands.root)
  const overlay={scene,camera:near}
  const eye=new T.Vector3(),offset=new T.Vector3()
  let fraction=1,confined=false

  // clip(start,offset,radius) returns a safe fraction of the whole displacement.
  // Use a sphere sweep against level geometry. Never smooth through a new wall.
  function update({yaw=0,pitch=0,eyeHeight=1.55,focus=false,dt=1/60,lookAt=null}={}){
    player.root.getWorldPosition(eye)
    eye.y+=eyeHeight
    camera.rotation.set(pitch,yaw,0,'YXZ')
    offset.set(shoulder,.13,boom).applyQuaternion(camera.quaternion)
    const safe=clip?T.MathUtils.clamp(clip(eye,offset,.14),0,1):1
    if(!Number.isFinite(safe))throw TypeError('Expected a finite camera sweep fraction')
    fraction=Math.min(safe,1-(1-fraction)*Math.exp(-10*Math.max(0,dt)))
    confined=fraction*boom<(confined ? .86 : .68)
    const first=focus||confined
    player.root.visible=!first
    hands.root.visible=first
    camera.position.copy(eye)
    if(!first)camera.position.addScaledVector(offset,fraction)
    // Supply one visible world point when both views must frame the same detail.
    if(lookAt)camera.lookAt(lookAt)
    if(near.aspect!==camera.aspect){
      near.aspect=camera.aspect
      near.updateProjectionMatrix()
    }
    near.quaternion.copy(camera.quaternion)
    return first?overlay:null
  }
  function reset(){fraction=1;confined=false}
  return {update,reset,overlay,fill,key}
}
