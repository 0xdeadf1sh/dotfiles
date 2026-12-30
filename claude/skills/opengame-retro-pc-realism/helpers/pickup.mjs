const meters=new WeakMap()
// Original induction meter and articulated near layer. One moving wrist frame
// owns the two hands, enamel housing, dial and battery. The instrument draws
// power from fictional bearings. All its controls operate in the game.
export function induction(T,kit,cast){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,4/3,.014,3)
  const hands=cast.view({variant:2,shirt:0x805032,coat:0x76502d,glove:0x856842})
  scene.add(hands.root)
  const b=kit.batch(),{box,cylinder,ring,rod,cable,face}=b
  const {PI,cos,sin}=Math
  const enamel=0xd99634,iron=0x464640,steel=0xc2baaa,rubber=0x302e29,blue=0x61ecf7,brass=0xbf8557
  const plate=meters.get(kit)||kit.card(256,256,g=>{
    g.beginPath();g.arc(128,128,128,0,2*PI);g.clip();g.fillStyle='#e8dfb9';g.fillRect(0,0,256,256)
    g.translate(128,126)
    for(let i=0;i<=50;i++){
      g.save();g.rotate((i/50-.5)*4.7)
      g.fillStyle=i<40?'#292c30':'#b02f16';g.fillRect(-2,-118,i%5?3:6,i%5?11:24)
      if(i%10===0){g.textAlign='center';g.font='bold 23px Arial';g.fillText(i,-1,-71)}
      g.restore()
    }
    g.textAlign='center';g.font='bold 40px Arial';g.fillStyle='#2f3230';g.fillText('Δ',0,-16)
    g.font='bold 21px monospace';g.fillText('M-6',0,53)
    g.fillRect(-34,66,68,3)
    const tint=g.createLinearGradient(0,-105,0,93);tint.addColorStop(0,'#38271184');tint.addColorStop(.6,'#775e1713');tint.addColorStop(1,'#ffffea56')
    g.fillStyle=tint;g.fillRect(-128,-126,256,256)
  })
  meters.set(kit,plate)
  // Shaft runs inside a palm. A ridged heel and collar meet visible cuffs.
  cylinder(0,-.021,-.085,.0235,.19,'iron',rubber)
  cylinder(0,-.116,-.085,.031,.013,'iron',iron)
  cylinder(0,.057,-.085,.046,.032,'iron',iron)
  for(let k=0;k<8;k++)cylinder(0,-.094+k*.016,-.085,.0248,.005,'iron',rubber)
  for(const [z,r,l,key,c] of [
    [-.143,.059,.24,'iron',rubber],[-.064,.073,.094,'enamel',enamel],[-.122,.067,.019,'iron',steel],
    [-.205,.055,.148,'iron',brass],[-.269,.074,.053,'enamel',enamel],[-.313,.054,.041,'iron',steel],
    [-.341,.039,.056,'lit',blue],[-.369,.03,.036,'iron',iron]
  ])cylinder(0,.122,z,r,l,key,c,PI/2,0,0,24)
  for(let k=0;k<11;k++)ring(0,.122,-.132-k*.011,.056,.005,'iron',k===6?steel:brass)
  for(const x of [-1,1]){
    // Arched outer frames and soldered leads leave a view to the coil.
    const outline=[[.058*x,.105,-.048],[.082*x,.14,-.083],[.08*x,.165,-.233],[.065*x,.171,-.305],[.047*x,.15,-.375]]
    for(let i=1;i<outline.length;i++)rod(outline[i-1],outline[i],.011,'iron',i===3?steel:iron,8)
    cable([.05*x,.104,-.034],[.068*x,.087,-.256],.045,.006,x===1?0xbb4121:rubber)
    rod([.046*x,.182,-.065],[.04*x,.182,-.263],.008,'iron',iron)
    cylinder(.047*x,.157,-.01,.007,.028,'iron',steel,PI/2,0,0,6)
    for(let i=0;i<4;i++)box(.055*x,.138,-.099+i*.018,.012,.034,.006,'iron',rubber)
  }
  // Recessed dial and witness nuts on the camera-facing side.
  cylinder(0,.12,-.003,.058,.042,'iron',rubber,PI/2,0,0,30)
  ring(0,.12,.018,.052,.0055,'iron',steel)
  ring(0,.12,.007,.059,.003,'iron',brass)
  ring(0,.12,-.01,.062,.005,'iron',iron)
  face(0,.12,.019,.099,.099,plate)
  cylinder(0,.12,.022,.007,.012,'iron',iron,PI/2)
  box(0,.192,-.07,.057,.025,.087,'iron',rubber)
  for(let i=0;i<4;i++)box((i-1.5)*.011,.205,-.071,.008,.003,.052,'lit',i===3?0xffaa45:blue)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    cylinder(.063*sin(a),.122+.063*cos(a),-.01,.005,.014,'iron',i%2?steel:iron,PI/2,0,0,6)
  }
  // Diagonal lead guard, weathered face bolts and a separate cool strip.
  for(let i=0;i<4;i++)box(-.071,.12,-.093+i*.019,.017,.04,.008,'iron',iron)
  for(let i=0;i<6;i++)cylinder(-.03+i*.011,.187,-.047,.003,.019,'iron',iron,0,0,0,6)
  for(const x of [-1,1]){
    rod([.066*x,.136,-.057],[.067*x,.19,-.095],.006,'iron',brass)
    rod([.067*x,.19,-.095],[.05*x,.19,-.251],.006,'iron',brass)
  }
  b.finish(hands.socket,false)
  const nb=kit.batch()
  nb.box(0,.021,0,.0028,.044,.001,'lit',0xbc3012)
  const needle=nb.finish(hands.socket,false);needle.position.set(0,.12,.021)
  const sparks=kit.batch()
  sparks.ring(0,.122,-.255,.075,.003,'lit',blue)
  sparks.ring(0,.122,-.285,.074,.004,'lit',blue)
  for(let i=0;i<4;i++)sparks.rod([0,.12,-.24],[.119*cos(i*PI/2),.12+.119*sin(i*PI/2),-.36],.002,'lit',blue)
  const glow=sparks.finish(hands.socket,false)
  const key=new T.DirectionalLight(0xffe0ad,2.13);key.position.set(-3,5,3)
  const rim=new T.DirectionalLight(0x89c3e4,1.15);rim.position.set(2,1,-4)
  const fill=new T.HemisphereLight(0xd9efff,0x856048,1.66)
  scene.add(key,fill,rim)
  function draw(renderer,{time=0,distance=0,speed=0,react=0,load=0,kick=0,sway=0}={}){
    hands.pose({time,distance,speed,react})
    const q=hands.socket
    q.position.x+=.064+.004*load-.019*react-.013*kick
    q.position.y+=.004*load-.012*kick
    q.position.z+=-.071+kick*.022-.015*react
    q.rotation.y+=sway-.103
    q.rotation.x+=kick*.12+.03
    q.rotation.z+=.04*load-.049
    needle.rotation.z=1.84-3.55*load-.31*kick+.04*sin(time*15)
    glow.visible=load>.05||kick>.05
    const auto=renderer.autoClear
    renderer.autoClear=false
    renderer.clearDepth()
    renderer.render(scene,camera)
    renderer.autoClear=auto
  }
  return {draw,hands,scene,camera,key,fill,rim}
}
