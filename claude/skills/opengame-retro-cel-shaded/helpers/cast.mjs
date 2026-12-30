// Original courier. Upright, +Z front, unit scale about 1.95m tall.
// Paint on a conforming shell so the eyes turn with the head at profile angles.
const {sin,cos,PI,max,min,abs}=Math
const clamp=(n)=>max(0,min(1,n))
const rows=[[-.34,.08,.115,.048],[-.295,.195,.207,.04],[-.22,.306,.272,.027],[-.13,.361,.324,.011],[.035,.382,.351,0],[.19,.362,.32,-.014],[.306,.29,.282,-.03],[.392,.137,.145,-.03],[.41,.04,.044,-.03]]
function portrait(T,parent,canvas,iris) {
 canvas.width=512;canvas.height=384
 const g=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const geo=new T.BufferGeometry(),pos=[],uv=[],ix=[]
 let j=0
 for(const [y,r,d,z] of rows){
  for(let i=0;i<=28;i++){
   const a=(i/28-.5)*2.16
   pos.push((r+.004)*sin(a),y,z+(d+.004)*cos(a));uv.push(i/28,(y+.34)/.75)
   if(i&&j){const k=j*29+i;ix.push(k-30,k-29,k,k-30,k,k-1)}
  }
  j++
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix)
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const decal=new T.Mesh(geo,mat);decal.renderOrder=3;parent.add(decal)
 const fill=(c)=>{g.fillStyle=c;g.fill()}
 const path=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))}
 const oval=(x,y,w,h,c)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);fill(c)}
 let stamp=''
 return (time,look,emotion,blink,talk)=>{
  const seek=Math.round(look*8),b=Math.round(blink*5),m=Math.round(talk*4)
  const p=[seek,b,emotion,m].join('/')
  if(p===stamp)return
  stamp=p;g.clearRect(0,0,512,384)
  for(const side of [-1,1]){
    g.save();g.translate(256+side*104,207);g.scale(side,1)
    oval(33,55,46,14,'#f5786470')
    for(const [x,y] of [[15,53],[29,49],[37,56]])oval(x,y,3,3,'#c3544d')
    g.save();g.translate(0,17*b/5);g.scale(1,max(.05,1-b/5))
    const dark='#271c36'
    const d='M-62 18 Q-67 -45 -10 -58 Q41 -68 66 -24 Q75 22 35 38 Q-34 59 -62 18Z'
    path('M-62 20 Q-77 -47 -17 -68 Q30 -82 62 -53 L86 -62 L73 -40 L84 -40 L70 -27 Q76 30 29 42 Q-39 61 -62 20Z',dark)
    if(b<5){
     g.save();g.clip(new Path2D(d));path(d,'#fffcdb')
     const x=-10+side*seek*2.5
     oval(x,-8,41,56,dark);oval(x,-4,33,49,iris);oval(x,-17,27,46,dark)
     oval(x+side*11,-29,12,16,'#fffdec');oval(x-side*16,21,6,6,'#fffdec')
     g.restore()
    }
    g.restore()
    g.save();g.translate(0,emotion==='alarm'?-14:0);g.rotate(emotion==='focus'?-.29:emotion==='alarm'?.23:0)
    path('M-63 -78 Q-6 -112 45 -86 Q6 -98 -47 -69 Z','#842642')
    g.restore();g.restore()
  }
  g.save();g.translate(256,287)
  if(emotion==='alarm')oval(0,6,18,23,'#6d233b')
  else if(m||emotion==='smile'){
    g.scale(1,emotion==='smile'?1:.35+.14*m)
    path('M-40 -8 Q-7 -1 44 -14 Q22 35 1 33 Q-23 35 -40 -8Z','#562038')
    path('M-22 18 Q0 0 22 21 Q2 42 -22 18Z','#ff8080')
    path('M-36 -7 Q0 -1 39 -13 Q19 6 -28 1Z','#ffefd4')
  } else path('M-32 -2 Q0 10 36 -10 Q6 19 -28 3Z','#813040')
  g.restore();map.needsUpdate=true
 }
}
export function courier(studio,{skin=0xffbf83,hair=0xe94337,lock=0xff7647,shade=0x942b53,coat=0x1478ab,scarf=0xffcc33,iris='#1aa598',canvas=()=>document.createElement('canvas')}={}){
 const {T,batch,group}=studio
 const root=group(),hips=group(root,[0,.61,0]),body=group(hips),head=group(body,[0,.875,.03])
 const cream=0xfff4d4,navy=0x23355e,boot=0x793743,strap=0xb45437,metal=0xffbd3c,blue=0x15bbc0
 let b=batch()
 b.sweep([[0,-.15,0,.214,.162],[0,-.11,0,.233,.173],[0,.14,-.007,.167,.138],[0,.32,0,.202,.15],[0,.413,0,.15,.115]],[cream,coat,coat,blue],13)
 b.sweep([[0,-.04,0,.212,.165],[0,.04,0,.194,.158]],[navy],13)
 b.block([0,-.005,.164],[.089,.07,.026],metal)
 b.rod([0,.33,0],[0,.61,.018],.102,.085,skin)
 b.sphere([0,.395,.01],[.238,.085,.195],scarf,13)
 b.sphere([-.195,.385,.07],[.084,.079,.079],metal)
 b.sweep([[-.2,.379,.069,.045],[-.265,.285,.105,.078],[-.216,.19,.148,.018]],scarf)
 b.sweep([[.15,.343,.083,.032],[.105,.26,.147,.032],[.023,.177,.161,.032],[-.134,.046,.137,.029]],strap)
 b.sphere([-.149,.004,.089],[.086,.077,.093],boot)
 b.sphere([0,.14,-.145],[.169,.171,.083],strap,10)
 b.block([0,.161,-.221],[.211,.086,.021],boot)
 b.hoop([0,.145,-.237],.052,.014,metal,[0,0,1],12)
 b.bake(body,true)
 const stream=group(body,[.04,.39,-.147])
 b=batch();b.sweep([[0,0,0,.11,.029],[-.063,-.05,-.196,.092,.024],[.046,-.015,-.36,.09,.03],[.028,-.04,-.55,.106,.022],[-.104,-.05,-.74,.011,.008]],[scarf,scarf,cream,scarf],7);b.bake(stream,true)
 b=batch()
 // Match the portrait's latitude rows exactly. A transported sweep would tilt a row
 // wherever the centerline bends, leaving a sliver of unpainted skin over the eyes.
 const points=rows.map(([y,r,d,z],j)=>Array.from({length:40},(_,i)=>{
   const a=i*PI/20
   const above=rows[min(rows.length-1,j+1)],below=rows[max(0,j-1)]
   const ny=((below[1]-above[1])*sin(a)**2+(below[2]-above[2])*cos(a)**2)/(above[0]-below[0])
   return [[r*sin(a),y,z+d*cos(a)],new T.Vector3(sin(a),ny,cos(a)).normalize().toArray()]
 }))
 for(let j=1;j<points.length;j++)for(let i=0;i<40;i++){
   const n=(i+1)%40,a=points[j-1][i],e=points[j-1][n],c=points[j][n],d=points[j][i]
   b.tri(a[0],e[0],c[0],skin,a[1],e[1],c[1]);b.tri(a[0],c[0],d[0],skin,a[1],c[1],d[1])
 }
 for(const s of [-1,1]){
   b.sphere([.37*s,-.09,.01],[.072,.102,.065],skin)
   b.sphere([.389*s,-.101,.061],[.039,.049,.016],0xf38864)
   b.hoop([.405*s,-.187,.049],.052,.015,metal,[0,0,1],13)
 }
 b.sphere([0,-.116,.34],[.018,.021,.024],0xe5895c,8)
 b.bake(head,true)
 const face=portrait(T,head,canvas(),iris)
 b=batch()
 b.sphere([0,.097,-.127],[.423,.436,.347],shade,17,12)
 b.sphere([-.036,.222,-.091],[.444,.351,.411],hair,17,11)
 for(const s of [-1,1]){
   b.sweep([[.263*s,.28,.09,.154,.11],[.381*s,.09,.074,.088,.112],[.375*s,-.139,.111,.055,.081],[.356*s,-.249,.127,.011,.016]],[hair,hair,lock],9)
   b.sweep([[.31*s,.204,-.11,.132],[.38*s,-.064,-.146,.112],[.448*s,-.169,-.202,.059],[.518*s,-.148,-.223,.005]],[hair,shade,shade])
 }
 b.sweep([[.236,.284,.194,.14,.109],[.046,.284,.314,.115,.121],[-.133,.206,.354,.064,.046],[-.22,.152,.348,.012,.017]],hair,9,[0,1,0])
 b.sweep([[.188,.24,.246,.071,.051],[.297,.174,.291,.071,.062],[.341,.079,.26,.009,.014]],lock,7,[0,1,0])
 b.sweep([[.03,.469,.067,.111],[-.25,.407,.178,.124],[-.4,.247,.197,.086],[-.513,.223,.146,.005]],lock,9,[0,1,0])
 for(let j=0;j<5;j++){
   const t=(j-2)*.124
   b.sweep([[t,.357,-.31,.086],[t*1.39,.114,-.428+Math.abs(t)*.27,.09],[t*1.17,-.102,-.412+Math.abs(t)*.27,.082],[t*1.53,-.216-j%2*.048,-.33+Math.abs(t)*.14,.018]],j%2?[hair,hair,shade]:[hair,shade,shade],8)
 }
 b.sphere([0,.444,-.221],[.161,.133,.158],blue)
 b.hoop([0,.49,-.257],.141,.032,scarf,[0,1,-.6],15)
 // Tinted racing goggles sit above the brows, with a slanted reflected stripe.
 for(const s of [-1,1]){
   b.rod([.335*s,.348,.238],[.423*s,.24,-.127],.048,.044,navy)
   const at=[.169*s,.367,.309]
   b.sphere(at,[.163,.125,.07],navy,12,8,[-.44,.31*s,0])
   b.hoop([.18*s,.391,.342],.116,.022,metal,[s*.29,.42,.86],16)
   b.sphere([.183*s,.396,.349],[.106,.104,.047],0x22639b,12,8,[-.44,.31*s,0])
   b.sphere([.157*s,.437,.39],[.058,.022,.016],0x96fff4,8,5,[-.44,.31*s,.61])
 }
 b.rod([-.09,.368,.324],[.09,.368,.324],.029,.029,strap);b.bake(head,true)
 const tuft=group(head,[0,.49,-.258])
 b=batch()
 b.sweep([[0,0,0,.103],[.038,.12,-.084,.156],[.168,.156,-.232,.159],[.276,.112,-.379,.098],[.339,.19,-.445,.004]],[hair,lock,hair,hair],11)
 b.sweep([[0,0,-.03,.071],[-.115,.082,-.148,.12],[-.211,.046,-.271,.118],[-.248,-.012,-.401,.063],[-.299,.06,-.443,.005]],[hair,hair,shade,shade],9)
 b.bake(tuft,true)
 const limbs=[]
 for(const s of [-1,1]){
   const shoulder=group(body,[s*.175,.308,0]),elbow=group(shoulder,[0,-.228,0]),leg=group(hips,[s*.111,-.06,0]),knee=group(leg,[0,-.225,0])
   b=batch();b.sweep([[0,-.202,0,.087],[0,-.154,0,.116],[0,-.055,0,.11],[0,.039,0,.068]],[cream,blue,coat],10)
   b.rod([0,-.12,0],[0,-.25,0],.068,.062,skin)
   b.bake(shoulder,true)
   b=batch();b.rod([0,.04,0],[0,-.18,0],.063,.049,skin)
   b.sweep([[0,-.185,0,.061],[0,-.115,0,.074],[0,-.079,0,.076]],[navy,scarf],10)
   b.sphere([0,-.218,0],[.068,.087,.078],navy)
   b.sphere([-s*.048,-.2,.056],[.042,.052,.041],skin)
   for(let j=0;j<3;j++)b.sphere([-.016*s,-.269,-.042+.042*j],[.049,.045,.025],skin,7,5)
   b.bake(elbow,true)
   b=batch();b.sweep([[0,-.23,0,.078],[0,-.18,0,.098],[0,-.08,0,.108],[0,.09,0,.104]],[cream,navy,navy],10)
   b.rod([0,-.14,0],[0,-.243,0],.08,.069,skin);b.bake(leg,true)
   b=batch();b.sweep([[0,-.271,.008,.089],[0,-.159,0,.079],[0,-.098,0,.09],[0,-.039,0,.098],[0,.023,0,.07]],[boot,strap,scarf,skin],10)
   b.sphere([0,-.246,.052],[.104,.075,.154],boot)
   b.sphere([0,-.29,.059],[.108,.036,.154],navy)
   b.block([0,-.199,.116],[.089,.027,.032],metal)
   b.bake(knee,true);limbs.push({s,shoulder,elbow,leg,knee})
 }
 function pose({time=0,distance=0,run=0,sail=0,air=0,cast=0,turn=0,look=0,wave=0,hurt=0,joy=0,talk=0}={}){
  const phase=distance*3.9,sw=sin(phase),idle=sin(time*2.53)
  const blink=clamp(1-abs(((time+.69)%3.72)-.15)*12)
  face(time,look,hurt?'alarm':joy||wave?'smile':run||cast?'focus':'idle',blink,talk)
  hips.position.y=.605+abs(sw)*run*.058-.074*sail-.027*air
  hips.rotation.set(run*.11+sail*.06-hurt*.19,-sw*.07*run+.24*sail,-.07*turn)
  body.rotation.set(.021*idle+cast*.11,-.15*sail-.39*cast+sw*.18*run,-turn*.16-.06*wave)
  head.rotation.set(-.049*idle-.082*joy-.14*wave+.069*sail,.38*look-sw*.13*run,.088*wave*idle+turn*.17)
  stream.rotation.set(.26+.15*sin(time*7),.26*sin(time*5)+turn*.31,turn*.38)
  tuft.rotation.set(.14*sin(time*4)+.28*run-.15*air,.25*sin(time*3.5)+turn*.33,.06*idle)
  for(const {s,shoulder,elbow,leg,knee} of limbs){
    const greet=s<0?wave:0
    shoulder.rotation.set(.59*sw*s*run-.54*sail-.72*cast-.26*air-.48*greet,0,s*(.21+.12*sail+.94*air+.27*cast+1.6*greet))
    elbow.rotation.set(-.25-.56*run-.32*sail-.42*cast-.31*greet,0,s*(.56+.41*sin(time*11))*greet)
    leg.rotation.set(-sw*s*.72*run-.17*sail-.18*air+s*(.16*air+.19*sail),0,s*(.061+.24*sail+.19*air))
    knee.rotation.x=.077+.69*max(0,-s*cos(phase))*run+.29*sail+.38*air
  }
 }
 return {root,head,body,limbs,pose}
}

export function wingmate(studio,{back=0xf9b627,breast=0xfff2c6,tips=0x1d647f,feet=0xf46b38}={}){
 const {batch,group}=studio,root=group(),wings=[]
 let b=batch()
 b.sphere([0,0,0],[.182,.191,.259],back,12)
 b.sphere([0,.003,-.083],[.185,.155,.154],breast,11)
 b.sphere([0,-.036,.066],[.161,.162,.219],breast,10)
 b.sphere([0,.106,.113],[.202,.17,.177],back,12)
 b.sweep([[0,.202,.075,.055],[0,.305,-.004,.05],[0,.335,-.103,.003]],back)
 b.sweep([[0,.085,.22,.079,.053],[0,.08,.33,.068,.039],[0,.059,.427,.001]],feet,8)
 for(const s of [-1,1]){
   b.sphere([s*.095,.126,.251],[.048,.062,.031],0x282043)
   b.sphere([s*.091,.148,.279],[.016,.018,.008],0xffffff)
   b.sweep([[s*.031,.034,-.131,.093,.031],[s*.088,.059,-.308,.073,.025],[s*.14,.129,-.45,.006,.004]],[back,tips],8)
   const w=group(root,[s*.118,.011,.039]),part=batch()
   part.sweep([[0,0,0,.12,.043],[s*.158,.041,-.02,.112,.035],[s*.317,.094,-.11,.065,.027],[s*.426,.093,-.221,.004,.004]],[breast,back,tips],8,[0,0,1])
   part.bake(w,true);wings.push(w)
 }
 b.bake(root,true)
 return {root,pose(time){wings[0].rotation.z=-.79*sin(time*18);wings[1].rotation.z=.79*sin(time*18)}}
}
