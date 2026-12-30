// Original character study for Three.js. Metres, Y up, facing -Z, feet at the origin.
import {diffuse,sculpt} from './form.mjs'
import {portrait} from './portrait.mjs'
import {garment} from './garment.mjs'


const {sin,cos,PI,min,max,hypot,sqrt}=Math
const clamp=x=>min(1,max(0,x))
const palette=[
  [0xd69770,0x261e1e,0x58433d,0xe2d9be,0x50616a,0x3b2c26],
  [0x975d42,0x201a1b,0x3e657a,0xb89668,0x736351,0x432f26],
  [0xe1ae89,0x674735,0x867d58,0x483b36,0x4c5346,0x302e2c],
  [0xb87855,0x251e1b,0x983e36,0xddd6b8,0x333546,0x584540]
]

// Wrist at origin. Palm runs forward, thumb toward the middle of the body.
function hand(m,{skin},side,closed){
  const p=([x,y,z,r,k=1])=>[side*x*.001,y*.001,z*.001,r*.001,k]
  const stroke=(...path)=>m.tube('skin',skin,path.map(p),8)
  m.rings('skin',skin,[
    [-39,12,27,-61,6*side,.6],[-32,19,39,-51,3*side,.79],
    [-17,23,53,-41,0,.92],[2,26,55,-40],[21,24,50,-42],
    [32,19,44,-49,0,.94],[39,11,24,-61,3*side,.76]
  ].map(([y,w,d,z,x=0,k])=>[y*.001,w*.001,d*.001,z*.001,x*.001,k]),12,.86)
  for(let i=0;i<4;i++){
    const y=27-i*18,z=-84+[0,-5,0,9][i],r=11.3-.52*i
    if(closed){
      // Flatten the pads, vary the curls and sink the folds between fingers.
      // A common inner radius keeps every joint in contact throughout the pose.
      const end=[3.24,3.46,3.29,2.96][i],h=10.2-i*.45
      const rows=[[.12,14,.77],[.42,12,1],[.82,11,.91],
        [1.13,h,1.14],[1.23,h-1,.74],[1.36,h,1.04],[1.85,h+.5,.88],
        [2.18,h,1.07],[2.26,h-.7,.69],[2.34,h,.95],
        [end-.31,h-.4,.96],[end-.15,h-1,.93],[end-.04,h-3,.85],[end,.01,.6]]
      const curve=v=>Math.sign(v)*Math.abs(v)**.64
      m.grid('skin',skin,rows.map(([a,w,k],j)=>Array.from({length:13},(_,l)=>{
        const t=l*PI/6,u=curve(cos(t)),v=curve(sin(t))
        const radius=23+w*(1+u)+(j===0?7:0)
        const dip=[-4,-1,1,4][i]*(a/end)**2
        const shade=k*(1-.40*v*v)*(j>8&&u>.9?1.21:1)
        return [side*(radius*cos(a)-47)*.001,(y+v*w+dip)*.001,
          (-85-radius*sin(a))*.001,shade]
      })))
    }
    else stroke([6,y,z+10,r+1],[3,y,z-12,r+1],[-2,y+(1-i)*2,z-38+i*2,r],
      [-12,y+(1-i)*4,z-58+i*4,r-1,.96],[-20,y+(1-i)*5,z-67+i*4,r-4,.81])
  }
  stroke([-6,8,-24,20,.86],[-19,19,-33,18,.84],[-32,28,-42,15,1.06],
    [-49,33,-46,12],[-62,32,-50,11,.97],[-70,29,-55,10,.95],[-74,27,-59,7,.76])
  const nail=[[-60,40,-43],[-64,32,-39],[-74,28,-47],[-72,36,-49]]
  m.patch('skin',skin,...nail.map(([x,y,z])=>[side*x*.001,y*.001,z*.001,1.3]))
  for(let i=0;i<3;i++){
    const y=17-i*15
    stroke([19, .5*y,-12,2,.69],[25,.82*y,-32,2,.93],[23,y,-57,1.7,.88],[17,y,-74,1,.61])
  }
}

export function createCast(T,options={}){
  const ownsMap=options.map===undefined
  const map=ownsMap?diffuse(T):options.map
  const material=new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,shininess:13,specular:0x1d1915})
  const shapes=new Map()
  const V=(...args)=>new T.Vector3(...args)
  const down=V(0,-1,0)
  // A game can animate the socket after pose(). Fit held hands before Three
  // propagates the matrices, including world queries made before rendering.
  class CastRoot extends T.Group{
    updateMatrixWorld(force){
      this.fitHands?.()
      super.updateMatrixWorld(force)
    }
    updateWorldMatrix(...args){
      this.fitHands?.()
      super.updateWorldMatrix(...args)
    }
  }
  function make({variant=0,held=false,contacts=null,...overrides}={},near=false){

    if(!Number.isInteger(variant)||!palette[variant])throw RangeError('variant must be 0 to 3')
    const [skin,hair,coat,shirt,pants,shoe]=palette[variant]
    const look={variant,skin,hair,coat,shirt,pants,shoe,...overrides}
    const root=new CastRoot(),socket=new T.Group()
    root.add(socket)
    function piece(part,side=0,parent=root){
      const key=JSON.stringify([look,part,side,part==='hand'&&held])
      if(!shapes.has(key))shapes.set(key,sculpt(T,m=>{
        if(part==='head'){
          portrait(m,look)
          if(look.hat){
            const h=look.hat
            m.rings('metal',h,[[.14,.102,.119,0,0,.7],[.153,.105,.159,-.026],[.159,.104,.15,-.025],[.166,.098,.117],[.222,.086,.106],[.246,.068,.085],[.254,.041,.059],[.255,.007,.008]],22)
            m.rings('rib',0x343532,[[.157,.103,.12,0],[.17,.1,.12]],20)
            for(const i of [-1,1])m.tube('metal',h,[[.03*i,.181,-.106,.005],[.03*i,.25,-.069,.008],[.03*i,.259,.02,.009],[.03*i,.243,.068,.007]],8)
          }
        }
        else if(part==='neck')m.rings('skin',look.skin,[
          [-.09,.08,.077,0,0,.5],[0,.073,.067,0,0,.67],[.043,.061,.059,-.005,0,.86],
          [.088,.054,.056,-.013,0,.61],[.126,.057,.058,-.02,0,.55],[.142,.041,.044,-.02,0,.47]])
        else if(part==='hand')hand(m,look.glove?{skin:look.glove}:look,side,held)
        else garment(m,part,look,side)
      }))
      const mesh=new T.Mesh(shapes.get(key),material)
      mesh.name=part+(side===1?'R':side===-1?'L':'')
      parent.add(mesh)
      return mesh
    }
    const torso=!near&&piece('torso'),hips=!near&&piece('hips')
    const head=!near&&piece('head',0,torso)
    if(head)head.scale.setScalar(1.045)
    if(torso)piece('neck',0,torso).position.set(0,.47,.014)
    const curl=s=>s<0?-.37:.33
    const limbs=[-1,1].map(s=>({
      s,twist:contacts?0:curl(s),
      contact:contacts?V(...contacts[s<0?0:1]):V(.047*s,s<0?-.067:.01,.085)
        .applyAxisAngle(V(0,1,0),curl(s)).add(V(0,0,-.085)),
      upper:!near&&piece('upper',s),forearm:piece('forearm',s),hand:piece('hand',s),
      thigh:!near&&piece('thigh',s),calf:!near&&piece('calf',s),shoe:!near&&piece('shoe',s)
    }))
    const vec=V(),pole=V(),elbow=V(),target=V()
    function aimBone(part,a,b){
      part.position.copy(a)
      part.quaternion.setFromUnitVectors(down,vec.subVectors(b,a).normalize())
    }
    function arm({s,upper,forearm,hand,contact,twist},walk,move,tuck){
      if(near||held){
        hand.position.copy(contact).applyQuaternion(socket.quaternion).add(socket.position)
        hand.quaternion.copy(socket.quaternion)
        hand.rotateY(twist)
      }else{
        hand.position.set(s*(.26+.023*move),torso.position.y-.091+.14*move+.055*walk*walk,
          -.074-.218*walk-.105*move)
        hand.rotation.set(-1.22+.43*walk+.55*move,0,s*.09)
      }
      if(near){
        elbow.set(s*.292,-.42,-.037)
        // Stop just beyond the bottom edge. Keep the cuff at its authored scale.
        vec.subVectors(elbow,hand.position).setLength(.255)
        elbow.copy(hand.position).add(vec)
      }else{
        const shoulder=upper.position
        const line=target.subVectors(hand.position,shoulder)
        const len=min(.555,max(.05,line.length()))
        line.normalize()
        hand.position.copy(shoulder).addScaledVector(line,len)
        const along=(.301**2-.255**2+len**2)/(2*len)
        pole.set(s*(.45+tuck*.25),-1,1.1)
        pole.addScaledVector(line,-pole.dot(line)).normalize()
        elbow.copy(shoulder).addScaledVector(line,along).addScaledVector(pole,sqrt(max(0,.301**2-along**2)))
        aimBone(upper,shoulder,elbow)
      }
      aimBone(forearm,elbow,hand.position)
    }
    const lastPosition=V(),lastRotation=new T.Quaternion()
    let tuckWeight=0
    function fitHands(){
      // Move the shared object into reach before solving either elbow.
      if(!near)for(let i=0;i<3;i++)for(const {upper,contact} of limbs){
        vec.copy(contact).applyQuaternion(socket.quaternion).add(socket.position).sub(upper.position)
        const reach=vec.length()
        if(reach>.553)socket.position.addScaledVector(vec,.553/reach-1)
      }
      for(const limb of limbs)arm(limb,0,0,tuckWeight)
      lastPosition.copy(socket.position)
      lastRotation.copy(socket.quaternion)
    }
    if(held)root.fitHands=()=>{
      if(!lastPosition.equals(socket.position)||!lastRotation.equals(socket.quaternion))fitHands()
    }
    function pose({time=0,distance=0,speed=0,aim=0,crouch=0,turn=0,pitch=0,react=0}={}){
      const move=clamp(Math.abs(speed)/1.6),run=clamp((Math.abs(speed)-1.6)/3)
      const phase=distance/1.44,t=phase*2*PI,lean=clamp(crouch),focus=clamp(aim),hit=clamp(react)
      const breath=sin(time*2.9+variant*1.73)*.004
      const hip=.916-lean*.23-move*(.053+.022*cos(t*2)+run*.025)-.075*hit
      const swing=cos(t)*move
      const rest=(1-move)*([.049,-.034,.024,-.052][variant]+.012*sin(time*1.64))
      if(near){
        socket.position.set(.184-.012*focus+swing*.009,-.202+.036*focus+breath-.009*move*cos(t*2),-.469+.03*hit)
        socket.rotation.set(.035-.105*(1-focus)+.16*hit,.473-.069*focus,.024*swing-.12)
      }else{
        hips.position.set(0,hip,0)
        hips.rotation.set(0,.125*swing-rest,-.035*swing-rest*.65)
        torso.position.set(rest*.30,hip+.09+breath,.004-.022*run)
        torso.rotation.set(-.081-.078*move-.235*run-.24*lean+.28*hit,turn*.52+rest-.225*swing*(1-focus),.045*swing+.13*hit+rest,'YXZ')
        head.position.set(0,.517,-.022)
        head.rotation.set(pitch-.74*torso.rotation.x,turn*.48+.06*swing-rest*1.5,-.5*torso.rotation.z,'YXZ')
        socket.rotation.set(-.39+.43*focus+pitch+.24*hit,turn,.04*swing,'YXZ')
        socket.position.set(.032,0,-.355-.052*focus).applyQuaternion(socket.quaternion)
        socket.position.y+=hip+.42+.088*focus+breath
        socket.position.z-=.055*lean
        for(const {s,upper} of limbs)
          upper.position.set(.176*s,.385,0).applyQuaternion(torso.quaternion).add(torso.position)
      }
      tuckWeight=focus
      if(held)fitHands()
      if(near)return
      for(const limb of limbs){
        const {s,thigh,calf,shoe}=limb
        if(!held)arm(limb,-s*swing,move,focus)
        // Linear stance, then a smooth return with clearance under the toe.
        const f=(phase+(s<0?.5:0))%1
        const u=f<0?f+1:f
        const flight=max(0,2*u-1),rise=sin(PI*flight)
        const stance=[.085,-.053,.035,-.103][variant]
        const z=move*(u<.5?(u-.25)*1.44:.36*cos(PI*flight))+(1-move)*stance*s
        const h=hip-.09-rise*(.128+.164*run)*move
        const d=min(.8399,hypot(h,z))
        const a=Math.atan2(-z,h)+Math.acos((d*d+.426**2-.414**2)/(.852*d))
        const b=a-Math.acos((d*d-.426**2-.414**2)/(2*.426*.414))
        const spread=(1-move)*[.014,.004,.022,.009][variant]+lean*.029
        const width=s*(.094+spread)
        thigh.position.set(s*.094,hip,0)
        thigh.rotation.set(a,0,s*spread*1.2)
        calf.position.set(s*(.094+.5*spread),hip-.426*cos(a),-.426*sin(a))
        calf.rotation.set(b,0,s*spread*1.2)
        shoe.position.set(width,calf.position.y-.414*cos(b),calf.position.z-.414*sin(b))
        shoe.rotation.set(-rise*(.25+.33*run+.31*cos(PI*flight))*move,-s*(.095+spread*4),0)
      }
    }
    pose()
    return {root,head,torso,hips,limbs,socket,pose}
  }
  return {
    actor:options=>make(options),
    view:options=>make({...options,held:true},true),
    material,
    dispose(){for(const g of shapes.values())g.dispose();shapes.clear();material.dispose();if(ownsMap)map.dispose()}
  }
}
