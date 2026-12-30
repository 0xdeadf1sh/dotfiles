// Metres, seconds. d increases forward, mapped to -Z at render time.
// The caller supplies rectangles each tick, so kinematic decks can move first.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function body(x,d,y=0,r=.33,h=1.77){
  return {x,d,y,r,h,vx:0,vd:0,vy:0,grounded:true,ride:null,coyote:.095,buffer:0}
}
export function overlaps(a,b,padding=0){
  return Math.abs(a.x-b.x)<a.r+b.w*.5+padding && Math.abs(a.d-b.d)<a.r+b.l*.5+padding
}
// Snapshot the displacement before steering. Only advance knows the obstacles.
export function carry(a){
  const deck=a.grounded&&a.ride
  a.carryX=deck?.dx||0
  a.carryD=deck?.dd||0
  a.carryY=deck?.dy||0
}
// A supported body can have zero velocity even when its deck crosses a wall.
// Stop only the blocked component. Platform motion never becomes launch speed.
function moveDeck(a,dt,solids,decks,hit){
  let dx=a.carryX,dd=a.carryD,dy=a.carryY
  a.carryX=a.carryD=a.carryY=0
  const count=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dd),Math.abs(dy))/Math.max(.05,a.r*.8)))
  for(let i=0;i<count;i++){
    if(dx&&slide(a,'x',dx/count,solids,hit,Math.abs(dx)/dt))dx=0
    if(dd&&slide(a,'d',dd/count,solids,hit,Math.abs(dd)/dt))dd=0
    if(!dy)continue
    const foot=a.y
    a.y+=dy/count
    if(dy>0){
      for(const b of solids)if(!b.open&&foot+a.h<=b.y+.001&&a.y+a.h>b.y&&overlaps(a,b)){
        a.y=b.y-a.h
        dy=0
        hit(b,0,'ceiling')
      }
    }else{
      for(const b of decks)if(b!==a.ride&&foot>=b.y&&a.y<=b.y&&overlaps(a,b,-a.r*.56)){
        a.y=b.y;dy=0
      }
      for(const b of solids)if(!b.open&&b!==a.ride&&foot>=b.y+b.h&&a.y<=b.y+b.h&&overlaps(a,b)){
        a.y=b.y+b.h;dy=0
      }
    }
  }
}
function slide(a,axis,delta,solids,hit,speed){
  const prev=a[axis]
  a[axis]+=delta
  let blocked=false
  for(const b of solids){
    if(b.open||a.y>=b.y+b.h-.001||a.y+a.h<=b.y+.001||!overlaps(a,b))continue
    const dir=prev<b[axis]?-1:1
    if(dir*delta>=0||hit(b,speed,axis))continue
    a[axis]=b[axis]+dir*(a.r+(axis==='x'?b.w:b.l)*.5)
    blocked=true
  }
  return blocked
}
export function steer(a,dt,input,speed){
  const c=Math.cos(a.yaw),s=Math.sin(a.yaw),n=speed/Math.max(1,Math.hypot(input.x,input.y))
  const gain=1-Math.exp(-dt*(a.grounded?17:3.6))
  a.vx+=((input.x*c+input.y*s)*n-a.vx)*gain
  a.vd+=((input.y*c-input.x*s)*n-a.vd)*gain
  a.coyote=a.grounded?.095:a.coyote-dt
  a.buffer=input.hit.jump?.11:a.buffer-dt
  if(a.buffer>0&&a.coyote>0){
    a.vy=6.2
    a.coyote=0
    a.buffer=0
    a.grounded=false
    return true
  }
  return false
}
// Critically damped, mass-dependent acceleration. Pull a rigid object toward a point.
export function tether(a,target,dt,stiffness=16){
  const w=stiffness/Math.sqrt(a.mass||1)
  for(const key of ['x','d','y']){
    const v='v'+key
    const acc=w*w*(target[key]-a[key])-2*w*a[v]
    a[v]+=dt*clamp(acc,-230,230)
  }
}
// Axis-aligned sweep. A body origin is its foot. Decks have a top y, solids a base y.
// Substeps keep rapid throws from jumping through the thinnest barrier.
export function advance(a,dt,solids,decks,{gravity=18,bounce=0,hit=()=>{}}={}){
  if(a.carryX||a.carryD||a.carryY)moveDeck(a,dt,solids,decks,hit)
  const count=Math.max(1,Math.ceil(dt*Math.max(Math.abs(a.vx),Math.abs(a.vd),Math.abs(a.vy))/Math.max(.05,a.r*.8)))
  const t=dt/count
  for(let step=0;step<count;step++){
    const wasGrounded=a.grounded
    for(const axis of ['x','d']){
      const vel='v'+axis
      if(a[vel]&&slide(a,axis,a[vel]*t,solids,hit,Math.abs(a[vel])))a[vel]*=-bounce
    }
    a.vy-=t*gravity
    const foot=a.y
    a.y+=a.vy*t
    a.ride=null
    a.grounded=false
    let top=-Infinity,land=null
    if(a.vy<=0){
      const ledge=wasGrounded?.21:.007
      for(const b of decks)if(b.y>top&&foot>=b.y-ledge&&a.y<=b.y+ledge&&overlaps(a,b,-a.r*.56)){
        if(b.y>foot&&solids.some(s=>!s.open&&s.y>=foot+a.h-.001&&s.y<b.y+a.h&&overlaps(a,s)))continue
        top=b.y;land=b
      }
      for(const b of solids)if(!b.open&&foot>=b.y+b.h-.002&&b.y+b.h>top&&a.y<=b.y+b.h&&overlaps(a,b)){
        top=b.y+b.h;land=b
      }
      if(land){
        const speed=-a.vy
        if(speed>1.3)hit(land,speed,'y')
        a.y=top
        a.vy=speed>2.4?speed*bounce:0
        if(!a.vy){a.ride=land;a.grounded=true}
      }
    }else for(const b of solids)if(!b.open&&foot+a.h<=b.y&&a.y+a.h>=b.y&&overlaps(a,b)){
      a.vy=0
      a.y=b.y-a.h
      hit(b,0,'ceiling')
    }
  }
}
export function visible(from,to,solids){
  for(const b of solids){
    if(b.open)continue
    let lo=.001,hi=.999
    for(const k of ['x','d','y']){
      const min=b[k]-(k==='y'?0:.5*(k==='x'?b.w:b.l))
      const max=min+(k==='x'?b.w:k==='d'?b.l:b.h)
      const delta=to[k]-from[k]
      if(Math.abs(delta)<1e-7){
        if(from[k]<min||from[k]>max){hi=-1;break}
      }else{
        const t0=(min-from[k])/delta,t1=(max-from[k])/delta
        lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1))
      }
    }
    if(lo<=hi)return false
  }
  return true
}
