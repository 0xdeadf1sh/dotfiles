// A delivery-worker costume, a hand lamp and four original wax-and-paper
// apparitions. Adapt the coat, crest, ritual material and action profile together.
import {createCast} from './figure.mjs'
import {sculpt} from './form.mjs'
const {sin,cos,min,max,PI}=Math
function mantle(m,coat){
  const cream=0xe2c995,shell=0x9b6d4d,oxblood=0x9e392d
  m.rings('cloth',coat,[[.417,.188,.098,0,0,.8],[.452,.15,.103],[.479,.1,.094,.005],[.537,.105,.106,.023]],12,.85)
  m.rings('rib',0xc29a6c,[[.51,.104,.104,.015],[.535,.111,.112,.017],[.54,.105,.104,.018]],12,.86)
  // Back yoke, courier stripe, brass studs, slung oilskin bag.
  for(const s of [-1,1]){
    m.patch('canvas',cream,[0,.389,.121],[s*.186,.37,.073],[s*.193,.333,.081],[0,.35,.133])
    m.patch('plain',oxblood,[0,.377,.125],[s*.184,.36,.079],[s*.187,.345,.086],[0,.363,.134])
    m.patch('leather',0x453229,[s*.086,.452,.075],[s*.18,.412,.063],[s*.18,.406,-.07],[s*.091,.46,-.079])
    m.tube('metal',cream,[[s*.119,.449,-.028,.013],[s*.119,.46,-.028,.012]],7)
  }
  m.rings('canvas',shell,[[-.123,.102,.044,.148,.105,.55],[-.1,.142,.074,.148,.108],
    [.043,.15,.089,.14,.103],[.102,.13,.069,.13,.091],[.127,.106,.04,.13,.086]],9,.53)
  m.patch('leather',0x80573e,[-.032,.093,.211],[.211,.091,.209],[.24,-.032,.229],[-.03,-.058,.238])
  m.patch('seam',cream,[.035,.076,.226],[.144,.076,.224],[.147,.018,.233],[.044,.016,.236])
  m.patch('canvas',oxblood,[.038,.062,.23],[.141,.061,.23],[.142,.053,.232],[.04,.054,.234])
  m.tube('leather',0x5b3a28,[[-.145,.448,.066,.029],[-.092,.345,.121,.03],[.024,.206,.13,.033],[.13,.086,.179,.032]],6)
  for(const x of [.008,.194]){
    m.patch('leather',0x452b22,[x,.063,.223],[x+.024,.063,.221],[x+.019,-.098,.227],[x,-.086,.228])
    m.patch('metal',0xba8a5c,[x,-.024,.236],[x+.021,-.024,.236],[x+.021,-.045,.238],[x,-.045,.238])
  }
}
function crown(m,coat){
  const brim=0x302b27,gold=0xc09864
  // Damp service cap. Model the peak, braid and the set of the band at the ear.
  m.rings('denim',coat,[[.124,.089,.105,.006,0,.62],[.155,.096,.11],[.193,.122,.136,-.005],
    [.221,.124,.143,-.012],[.242,.093,.106,-.021],[.25,.037,.029,-.016]],12,.9,
    ([x,y,z,k])=>[x,y-x*.107-z*.24,z,k*(1-.14*cos(x*75))])
  m.rings('leather',brim,[[.137,.096,.116],[.149,.099,.117],[.167,.104,.123]],12,.9,
    ([x,y,z,k])=>[x,y-x*.107-z*.24,z,k])
  m.tube('seam',gold,[[-.096,.157,-.044,.004],[-.066,.17,-.099,.004],[0,.176,-.12,.004],[.071,.159,-.098,.004],[.091,.139,-.042,.004]],5)
  m.grid('leather',brim,[0,.41,1].map(k=>Array.from({length:11},(_,i)=>{
    const t=i/10*PI,x=.099*cos(t),z=-.042-(.069+.066*k)*sin(t)
    return [x,.16+.013*sin(t)-k*.024-x*.1,z,.98-.31*k]
  })))
  m.patch('metal',gold,[-.026,.237,-.154],[.024,.231,-.155],[.017,.204,-.154],[-.014,.207,-.154])
  m.patch('plain',0x843914,[-.018,.23,-.155],[.017,.226,-.156],[0,.212,-.155])
  for(const side of [-1,1]){
    m.tube('metal',gold,[[side*.093,.144,-.035,.009],[side*.102,.144,-.035,.009]],6)
    for(let i=0;i<5;i++){
      const x=side*(.039+i*.009)
      m.patch('hair',0x483023,[x,.176,-.104+i*.007],[x+side*.024,.15,-.092+i*.009],
        [x+side*.014,.148-i*.008,-.092+i*.007])
    }
  }
}
function lamp(m){
  const brass=0xcaa467,black=0x3c3228
  m.rings('leather',black,[[-.142,.031,.031,-.085],[-.128,.026,.026,-.085],[.058,.025,.025,-.085],[.076,.046,.039,-.085]],8)
  const shaft=(segments,tint,tile='metal')=>{
    const path=segments.map(([z,r,k=1])=>[0,.107,z,r,k])
    m.tube(tile,tint,path,12)
  }
  shaft([[.068,.034,.55],[.05,.048],[.033,.05],[.026,.06],[-.105,.061],[-.136,.066,.6],[-.18,.093],[-.238,.089]],0x68543d)
  shaft([[.055,.052],[.046,.057],[.042,.055]],brass)
  for(let i=0;i<4;i++)shaft([[-.034*i,.063],[-.034*i-.01,.065]],black)
  shaft([[-.16,.086],[-.173,.09]],brass)
  shaft([[-.225,.093],[-.247,.094]],black)
  m.rings('metal',brass,[[.155,.027,.032,-.095],[.17,.027,.035,-.095],[.18,.016,.024,-.095]],7)
  // Raised knurled back, porcelain indicator and winding screw.
  for(let j=0;j<9;j++){
    const a=j*PI*2/9
    m.tube('metal',brass,[[sin(a)*.044,.107+cos(a)*.044,.055,.006],[sin(a)*.041,.107+cos(a)*.041,.064,.004]],5)
  }
  shaft([[.053,.035],[.063,.035]],0x795336)
  shaft([[.063,.023],[.068,.024]],0x1c201a)
  shaft([[.068,.011],[.07,.011]],0xbecca8)
  m.patch('plain',0xc74e32,[-.04,.127,.056],[.038,.127,.056],[.036,.09,.056],[-.031,.09,.056])
  m.patch('plain',0xefe0b1,[-.029,.116,.057],[.028,.116,.057],[.028,.105,.057],[-.027,.105,.057])
}
function revenant(m,role,part){
  const elder=role==='M',runner=role==='R',widow=role==='W'
  const bone=runner?0xb5987b:widow?0xc1b29c:0xb59d81,ink=0x231817,wax=0x843019
  const sack=elder?0x574035:runner?0x855644:widow?0x8b877b:0x716455
  if(part==='face'){
    m.rings('canvas',bone,[[-.054,.067,.06,-.03,0,.57],[-.023,.091,.107,-.038],[.04,.099,.12,-.041],
      [.106,.127,.131,-.027],[.189,.122,.124,-.014],[.258,.095,.106,.011],[.286,.048,.061,.024]],8,.81,(p,a,i)=>{
        p[0]+=sin(5*a+i)*.008;p[1]+=sin(a+i*.2)*.015;p[3]*=.82+.18*cos(a*3);return p
      })
    for(const s of [-1,1]){
      const x=s*.051
      m.patch('skin',ink,[x-.052,.158,-.151],[x+.037,.141,-.153],[x+.026,.098,-.159],[x-.04,.122,-.163])
      m.patch('plain',0xe4b071,[x-.013,.132,-.166],[x+.017,.131,-.166],[x+.011,.12,-.166],[x-.012,.117,-.166])
      m.tube('leather',ink,[[x,.13,-.157,.01],[x,.081,-.163,.008],[x+.005,.004,-.145,.002]],4)
      m.tube('seam',0x786147,[[s*.06,.17,-.14,.009],[s*.115,.19,-.084,.011],[s*.127,.216,.038,.01],[s*.052,.241,.11,.013]],5)
      if(widow)for(let j=0;j<7;j++)m.tube('hair',ink,[[s*.059,.21,.032,.039],[s*.098,.083,-.058+j*.024,.024],[s*(.085+j*.013),-.256+sin(j)*.112,.057,.003]],4)
      if(elder)for(let j=0;j<3;j++)m.tube('sole',sack,[[s*.064,.222,-.047+j*.068,.025],[s*.197,.37,-.04+j*.047,.025],[s*(.25+.06*j),.51+.16*sin(j),j*.044,.008]],5)
    }
    m.patch('skin',ink,[-.064,.06,-.164],[.056,.045,-.165],[.03,-.018,-.16],[-.039,-.012,-.16])
    for(let i=0;i<7;i++){
      const x=-.046+.014*i
      m.tube('seam',0x9e7346,[[x,.067,-.167,.004],[x+.018,-.017,-.168,.004]],4)
    }
    if(!widow)for(let i=0;i<5;i++){
      const x=(i-2)*.028
      m.patch('cloth',sack,[x-.016,.284,.023],[x+.018,.282,.045],[x+.039,.33+.036*sin(i),.073])
    }
    return
  }
  if(part==='torso'){
    m.rings('cloth',sack,[[-.29,.16,.14,.034,0,.57],[-.17,.191,.14,.035],[-.037,.178,.107,.015],[.118,.129,.102,-.003,0,.64],
      [.224,.177,.147,-.025],[.313,.203,.155,-.043],[.401,.247,.146,-.059],[.478,.13,.119,-.067],[.532,.074,.093,-.089,0,.65]],9,.91,
      (p,a,i)=>{p[1]+=.021*cos(a*3)+.012*sin(i*4+a);p[3]*=.88+.15*cos(a*4+i*.9);return p})
    m.rings('leather',ink,[[.08,.155,.122],[.117,.161,.124],[.148,.15,.117]],9)
    for(let j=0;j<6;j++){
      const y=.19+j*.039
      m.tube('seam',bone,[[-.17,y,-.112,.012],[0,y-.032,-.207,.023],[.18,y+.028,-.127,.015]],4)
    }
    for(let j=0;j<14;j++){
      const a=j*PI/7,u=sin(a),v=cos(a),h=(widow?-.88:elder?-.62:-.38)+.106*cos(a*6)
      m.patch('cloth',sack,[.17*u-.068,-.093,.143*v+.023],[.17*u+.052,-.112,.14*v+.023],[.248*u,h,.249*v+.072])
    }
    m.patch('cloth',0xd5bc91,[-.06,.368,-.216],[.05,.352,-.221],[.063,.234,-.223],[-.051,.24,-.22])
    m.tube('leather',wax,[[.014,.31,-.222,.038],[.014,.31,-.239,.034]],7)
    return
  }
  const arm=part==='arm',scale=runner?1.22:1
  if(arm){
    m.tube('cloth',sack,[[0,.043,0,.067],[0,-.036,-.01,.095],[.053,-.199,.026,.076],[.054,-.367,.083,.06],[.051,-.398,.04,.076]],7)
    m.tube('skin',bone,[[.054,-.371,.067,.051],[.071,-.51,-.035,.058],[.033,-.724,-.193,.031],[.02,-.788,-.21,.053],[.022,-.83,-.235,.032]],6)
    for(let j=0;j<5;j++)m.tube('skin',j%2?bone:0x927965,[[.023,-.792,-.23+j*.014,.016],[.02+(j-2)*.024,-.88,-.32+j*.021,.014],
      [.012+(j-2)*.032,-.99+.018*j,-.452+j*.036,.006]],4)
    m.tube('leather',ink,[[.041,-.66,-.161,.049],[.036,-.69,-.176,.045]],6)
  }else{
    m.tube('denim',ink,[[0,.08,0,.089],[0,-.05,0,.095],[.012,-.24,-.014,.081],[.013,-.46,-.086,.069]],7)
    m.tube('leather',sack,[[.013,-.41,-.076,.07],[.02,-.53,-.015,.071],[0,-.86,.106,.048],[0,-.92,.073,.056]],6)
    m.tube('leather',ink,[[0,-.9,.118,.056],[0,-.924,.032,.076],[0,-.946,-.076,.06],[.024,-.962,-.144,.041]],6)
  }
}
export function nightCast(T,print){
  const cast=createCast(T)
  const ink=print.ink(cast.material.map,{actor:true,colour:true})
  const shapes=new Map()
  function part(parent,name,build){
    if(!shapes.has(name))shapes.set(name,sculpt(T,build))
    const mesh=new T.Mesh(shapes.get(name),ink)
    parent.add(mesh)
    return mesh
  }
  function courier({coat=0x435364,...look}={}){
    const actor=cast.actor({variant:1,held:true,coat,...look})
    actor.root.traverse(o=>{if(o.isMesh)o.material=ink})
    part(actor.torso,'coat'+coat,m=>mantle(m,coat))
    part(actor.socket,'lamp',lamp)
    part(actor.head,'cap'+coat,m=>crown(m,coat))
    const lens=new T.Object3D()
    lens.position.set(0,.107,-.254)
    actor.socket.add(lens)
    return {...actor,lens}
  }
  function apparition(role='H'){
    const root=new T.Group()
    const add=(parent,key)=>part(parent,role+key,m=>revenant(m,role,key))
    const body=add(root,'torso'),face=add(body,'face')
    const limbs=[-1,1].map(sign=>{
      const arm=add(body,'arm'),leg=add(root,'leg')
      arm.scale.x=sign;leg.scale.x=sign
      return {sign,arm,leg}
    })
    const elder=role==='M',runner=role==='R',widow=role==='W'
    const size=elder?1.31:runner?.91:widow?1.09:1.035
    function pose({time=0,distance=0,speed=0,stagger=0,strike=0,lunge=0,heat=0,awake=true}={}){
      const phase=distance*3.8,run=min(1,speed/2.4)
      const twitch=sin(time*23)*max(0,cos(time*2))**8
      root.scale.set(size*(elder?1.12:1),size*(1-heat*.14),size)
      const shrug=(runner?.3:.11)+.068*cos(phase*2)*run
      const hip=1.006-.044*run-.042*run*cos(phase*2)-stagger*.21
      body.position.set(.02*sin(phase),hip,-.032*run)
      body.rotation.set(-shrug-.15*run+stagger*1.7-(lunge?.68:0)+(strike?.22:0),.15*sin(phase)*run,.08*sin(time*2.5)+.27*stagger)
      face.position.set(0,.509,-.128)
      face.rotation.set(.1+.06*cos(time*2)+twitch*.37-(awake?0:.8),.17*sin(time*1.7),.19+(widow?.51:.06)*sin(time*3)+.21*twitch)
      for(const {sign,arm,leg} of limbs){
        arm.position.set(sign*.208,.393,-.057)
        arm.rotation.set(.13+.39*run*sign*cos(phase)+(lunge?1.55:strike?1.78:0)+.09*sin(time*4+sign)+heat*1.62,0,sign*(.16+.16*run+.34*stagger+.051*twitch))
        leg.position.set(sign*.086,hip,0)
        leg.rotation.set(-sign*.416*cos(phase)*run-.022,sign*.07,sign*.041)
      }
    }
    pose()
    return {root,body,face,limbs,pose}
  }
  return {courier,apparition,dispose(){for(const g of shapes.values())g.dispose();cast.dispose()}}
}
