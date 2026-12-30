// A swept third-person shoulder camera. World metres, Y up. A positive input
// yaw turns right toward +X from -Z. Pitch is positive when looking down.
const {sin,cos,min,max,PI}=Math
const clamp=(n,lo=0,hi=1)=>min(hi,max(lo,n))
export function shoulder(camera,{sweep=()=>1,radius=.14,travel=1.73,close=.51,side=.51,aimSide=.37,hand=1}={}){
  let boom=travel
  function reset(){boom=travel}
  function pose({x=0,y=0,z=0,yaw=0,pitch=0,speed=0,distance=0,focus=0,stagger=0,flash=0},time,dt){
    const run=clamp((speed-2.8)/2)
    const weight=clamp(focus)
    const step=distance*PI/.72,bob=sin(step*2)*clamp(speed,0,4)*.0027
    const downward=-.189-clamp(pitch,-.9,.9)+weight*.109+sin(time*1.7)*.0019
    const offset=hand*(side*(1-weight)+aimSide*weight)
    const depth=travel*(1-weight)+close*weight+.41*run
    const D=sin(yaw),N=cos(yaw)
    const ax=N*offset-D*depth,az=D*offset+N*depth
    const height=y+1.768-.135*weight+bob+run*.079+stagger*.27
    const pivot=y+1.53
    const safe=sweep({x,y:pivot,z},{x:x+ax,y:height,z:z+az},radius)
    const rate=clamp(Number.isFinite(safe)?safe:0)*depth
    boom=min(rate,boom+clamp(dt,0,.1)*3)
    const fraction=boom/depth
    camera.position.set(x+ax*fraction,pivot+(height-pivot)*fraction,z+az*fraction)
    camera.rotation.set(downward+flash*.033*cos(time*25),-yaw+.054*hand,stagger*.095+sin(step)*run*.009,'YXZ')
    const fov=54+run*3-weight*6
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    return {visible:boom>.41||weight>.2&&boom>.32,boom,fraction}
  }
  return {reset,pose}
}
