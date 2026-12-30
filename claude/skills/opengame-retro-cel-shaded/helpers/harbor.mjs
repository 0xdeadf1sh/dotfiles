// Original set dressing. Author in a local frame; combine a static island into one batch.
import {seeded} from './coast.mjs'
const {sin,cos,PI}=Math
const cream=0xffecbf,teal=0x16818e,deep=0x273752,bark=0x8d4937,coral=0xe94941,gold=0xffbf30,leaf=0x479944
const pt=(x,y,z,a,r)=>[x+sin(a)*r,y,z+cos(a)*r]
export function palm(b,x,y,z,s=1,angle=1){
 const at=(h,d)=>pt(x,y+s*h,z,angle,s*d)
 const trunk=[]
 for(let j=0;j<=9;j++)trunk.push([...at(j*.49,.15*j+.34*sin(j*.69)),s*(.24-j*.009)])
 b.sweep(trunk,[bark,0xbb7040,0x9b5340,0xbe8249],7,[1,0,0],false)
 const [cx,cy,cz]=at(4.41,1.328)
 for(let n=0;n<11;n++){
  const a=n*2.399+angle,k=n%3,L=s*(2.25+k*.31)
  const point=(u,w)=>pt(...pt(cx,cy+(sin(u*2.8)*.65+u*(k*.65-.78))*s,cz,a,L*u),a+PI/2,s*w)
  for(let j=0;j<6;j++){
   const u=j/6,v=(j+1)/6
   for(const d of [-1,1]){
    const side=(t,m)=>{const p=point(t,d*.5*sin(t*PI)*m);p[1]-=.18*s;return p}
    const center=point(u,0),end=point(v,0)
    const one=side(u,j===3?.5:1),two=side(v,1)
    const c=d===1?[0x24764d,leaf,0x78b42b][k]:[0x4a9b47,0x84c439,0xb4df46][k]
    if(d===1)b.quad(center,end,two,one,c);else b.quad(center,one,two,end,c)
   }
  }
 }
 for(let j=0;j<3;j++)b.sphere(pt(cx,cy-.18*s,cz,j*2.1,.23*s),[.21*s,.31*s,.22*s],j===0?0xc67237:0x754235,7,4)
}
export function cottage(b,x,y,z,s=1,roof=coral){
 const P=(a,h,d)=>[x+a*s,y+h*s,z+d*s]
 const bar=(a,h,d,w,l,r,c,rot)=>b.block(P(a,h,d),[w*s,l*s,r*s],c,rot)
 bar(0,.21,0,4.8,.48,3.7,bark)
 bar(0,1.63,0,4.22,2.6,3.08,cream)
 for(const side of [-1,1]){
  bar(2.05*side,1.65,1.53,.21,2.5,.21,bark)
  bar(1.31*side,1.75,1.55,.84,1.07,.14,teal)
  bar(1.31*side,1.73,1.63,.59,.78,.09,deep)
  bar(1.31*side,1.73,1.69,.07,.84,.05,cream)
  bar(1.31*side,1.83,1.69,.6,.07,.05,cream)
  bar(1.31*side,1.19,1.67,1.12,.18,.36,bark)
  bar(1.31*side,1.31,1.69,.98,.15,.26,leaf)
  for(let i=-1;i<=1;i++)b.sphere(P(1.31*side+i*.28,1.47,1.73),[.16*s,.15*s,.14*s],i?coral:gold,6,4)
  bar(2.11*side,1.44,0,.15,1,.76,deep)
 }
 bar(0,1.34,1.568,1.18,2.11,.2,bark)
 bar(0,1.34,1.67,.91,2.01,.07,teal)
 bar(.27,1.28,1.73,.14,.14,.12,gold)
 bar(0,2.76,0,5.16,.19,3.84,bark)
 for(const d of [-1,1]){
   b.tri(P(-2.38,2.8,d*1.7),P(2.38,2.8,d*1.7),P(0,4.55,d*1.7),cream)
   bar(1.31*d,3.66,0,3.28,.29,4.35,roof,[0,0,-d*.64])
   bar(1.31*d,3.59,2.18,3.38,.19,.16,bark,[0,0,-d*.64])
   for(let i=0;i<6;i++){
    const t=i*.45+.14
    bar(d*t,4.8-t*.737,0,.109,.14,4.29,i%3===0?0xffc55c:0xf78d36,[0,0,-d*.64])
   }
 }
 bar(0,4.62,0,.38,.32,4.63,bark)
 b.hoop(P(0,3.49,1.78),.34*s,.085*s,bark,[0,0,1],12)
 bar(-1.64,4.12,-.84,.58,1.81,.65,cream);bar(-1.64,5.02,-.84,.77,.19,.81,bark)
}
export function mill(studio,parent,x,y,z,s=1){
 const b=studio.batch()
 b.sweep([[x,y,z,2*s],[x,y+3*s,z,1.68*s],[x,y+6*s,z,1.33*s],[x,y+6.35*s,z,1.78*s],[x,y+8*s,z,.1*s]],[cream,0xfff3cd,bark,coral],11,[1,0,0],false)
 b.hoop([x,y+4.5*s,z],1.5*s,.17*s,teal,[0,1,0],12)
 b.block([x,y+1*s,z+1.86*s],[1.13*s,2*s,.37*s],bark)
 for(let j=0;j<10;j++){
   const a=j*PI/5
   b.rod(pt(x,y+3*s,z,a,1.67*s),pt(x,y+4*s,z,a,1.5*s),.13*s,.12*s,deep,6)
 }
 b.bake(parent)
 const blades=studio.group(parent,[x,y+5.45*s,z+2*s])
 blades.scale.setScalar(s)
 const a=studio.batch()
 for(let j=0;j<4;j++){
  const angle=j*PI*.5,k=sin(angle),m=cos(angle)
  const p=(r,w)=>[k*r+m*w,m*r-k*w,0]
  a.rod(p(0,0),p(4.1,0),.129,.078,bark,7)
  for(let i=0;i<5;i++){
   const u=1+.6*i
   a.quad(p(u,0),p(u,.39+.162*u),p(u+.58,.39+.162*(u+.58)),p(u+.58,0),i===3?coral:cream)
  }
  a.rod(p(4,0),p(4,1.12),.055,.055,bark,6)
 }
 a.sphere([0,0,.12],[.46,.46,.31],gold)
 a.bake(blades)
 return blades
}
export function crag(b,x,y,z,r,h,seed=0,grass=0x82bc38){
 const rng=seeded(seed),n=17,colors=[0x66597a,0x594b68,0x5c597c,0x79718c,0x7e7387,0x887e93]
 const col=Array.from({length:n},()=>colors[Math.floor(rng()*colors.length)])
 const columns=Array.from({length:n},(_,i)=>{
   const a=i*2*PI/n,d=r*(.9+.2*rng()),s=.79+.17*rng()
   return [[0,1.15],[.42,1],[.84,.85],[.94,.855],[.962,.91],[1,.857]].map(([f,k])=>pt(x+f*r*.21,y+f*h,z,a,d*k*(f>.1?s:1)))
 })
 for(let i=0;i<n;i++){
   const a=columns[i],d=columns[(i+1)%n]
   for(let j=0;j<a.length-1;j++)b.quad(a[j],d[j],d[j+1],a[j+1],j===3?0x307e44:j===4?grass:col[(i+(j===0?2:0))%n])
   // Folded strokes of lichen and exposed sediment follow the two cliff planes.
   for(let j=0;j<3;j++){
    const mark=(u,t)=>{
      const lerp=(v1,v2,q)=>v1.map((v,k)=>v+(v2[k]-v)*q)
      const p=lerp(lerp(a[j],d[j],u),lerp(a[j+1],d[j+1],u),t)
      p[0]+=(p[0]-x)*.005;p[2]+=(p[2]-z)*.005;return p
    }
    const f=rng()*.63+.15
    b.tri(mark(f,.04),mark(f+.084,.79),mark(f+.135,.94),j===2?0x82a747:col[(i+1)%n])
    b.tri(mark(.04,.21),mark(.07,.79),mark(.132,.34),j===2?0x5d9647:col[(i+5)%n])
   }
   b.tri([x,y+h,z],a.at(-1),d.at(-1),grass)
   if(i%2===0){
    const a0=i*2*PI/n,l=r*(.86+.13*rng())
    b.sweep([[...pt(x,y,z,a0,l),.18*r],[...pt(x+r*.05,y+h*.38,z,a0,l*.89),.11*r],[...pt(x+r*.1,y+h*(.43+rng()*.25),z,a0,l*.71),.045*r]],col[(i+3)%n],5,[1,0,0],false)
   }
 }
}
export function skiff(studio,{paint=0x107a9f,cloth=coral,trim=gold}={}){
 const root=studio.group(),b=studio.batch()
 // Curved hull, broad planks, deck inlays and a carved prow. Stern at negative Z.
 const sections=[[-1.82,.44,.51],[-1.45,.73,.46],[.15,.81,.45],[1.13,.67,.51],[1.86,.34,.72],[2.24,.04,1.08]]
 for(const sign of [1,-1]){
  const layers=[[.38,-.2],[.85,.09],[1,.16],[1.02,.25],[1,.34],[1,.43],[.86,.43],[.84,.34],[0,.34]]
  const profile=([z,w,y],[m,k])=>[sign*w*m,k+y-.45,z]
  for(let j=1;j<sections.length;j++){
   const prev=sections[j-1],next=sections[j]
   for(let i=1;i<layers.length;i++){
    const a=layers[i-1],c=layers[i]
    const points=[profile(prev,a),profile(next,a),profile(next,c),profile(prev,c)]
    if(sign===1)points.reverse()
    b.quad(...points,[deep,paint,cream,paint,bark,trim,bark,0xd88544][i-1])
   }
  }
 }
 b.sweep([[0,-.056,-1.809,.227,.033],[0,.246,-1.809,.454,.049],[0,.428,-1.809,.44,.046]],[paint,paint],7)
 b.block([0,.295,-1.826],[.882,.201,.045],paint)
 for(const sign of [-1,1]){
  b.rod([0,.16,-1.861],[.232*sign,.319,-1.86],.031,.021,cream,6)
  b.sphere([.341*sign,.328,-1.866],[.032,.033,.028],trim,6,4)
 }
 b.sphere([0,.229,-1.886],[.057,.058,.035],trim,7,5)
 b.block([0,.45,-1.825],[.97,.089,.083],trim)
 for(const s of [-1,1])for(let i=-1;i<=1;i++)b.block([s*(.18+i*.12),.352,-.29],[.024,.027,2.81],bark)
 for(const s of [-1,1]){
  b.sweep([[s*.64,.33,.52,.14],[s*.93,.44,.12,.213],[s*1.11,.56,-.58,.18],[s*1.2,.79,-1.04,.025]],[paint,teal,trim],8,[0,1,0])
  b.sweep([[s*.65,.39,.39,.13],[s*1.14,.37,-.06,.13],[s*1.34,.49,-.53,.025]],cream,7,[0,1,0])
 }
 b.sweep([[0,.53,1.7,.253],[0,.94,2,.23],[0,1.238,2.104,.18]],paint)
 b.sphere([0,1.249,2.14],[.297,.279,.306],teal)
 b.sweep([[0,1.202,2.267,.215,.126],[0,1.204,2.543,.133,.083],[0,1.143,2.865,.006]],gold)
 for(const s of [-1,1]){
   b.sphere([s*.239,1.313,2.251],[.054,.093,.112],cream)
   b.sphere([s*.263,1.317,2.272],[.039,.064,.068],deep)
 }
 b.bake(root,true)
 const wing=studio.group(root,[-.56,.378,.1])
 const clothMesh=studio.batch()
 clothMesh.rod([0,0,0],[-.76,2.98,.16],.041,.022,bark)
 const clothPoint=(u,v)=>[-u*.69-v*(1.36-.8*u),u*2.52+.36-.15*v,.15*u+.384*sin(v*PI)+.12*v]
 for(let i=0;i<7;i++)for(let j=0;j<9;j++){
  const u=i/7,v=j/9
  clothMesh.quad(clothPoint(u,v),clothPoint(u+1/7,v),clothPoint(u+1/7,v+1/9),clothPoint(u,v+1/9),[trim,cloth,cream,cream,cloth,cloth,trim][i])
 }
 for(let k=0;k<7;k++){
  const v=k/7,w=v+1/7
  const at=(x,y)=>{const a=clothPoint(x,y);a[2]-=.009;return a}
  clothMesh.tri(at(.57,v),at(.57,w),at(.659,(v+w)*.5),trim)
 }
 clothMesh.rod(clothPoint(0,0),clothPoint(0,1),.028,.028,bark)
 clothMesh.rod(clothPoint(1,0),clothPoint(1,1),.027,.018,bark)
 clothMesh.sphere([-.762,2.994,.16],[.085,.089,.085],trim)
 clothMesh.bake(wing)
 return {root,wing}
}
