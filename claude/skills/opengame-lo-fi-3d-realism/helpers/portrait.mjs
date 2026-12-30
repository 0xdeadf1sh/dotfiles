// A diffuse portrait plate. Work in the same frontal coordinates as the
// mesh so a change to cheek width also moves the outer corner of the eye.
const span = 80, height = 235
export function paintFace(ctx) {
  ctx.save()
  ctx.translate(128,256)
  ctx.scale(128/span,-256/height)
  ctx.fillStyle='#f6eee7'
  ctx.fillRect(-80,0,160,235)
  function wash(x,y,w,h,colour) {
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(w,h)
    const g=ctx.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,colour)
    g.addColorStop(1,colour.slice(0,7)+'00')
    ctx.fillStyle=g
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  function mark(colour,points,width=0) {
    ctx.beginPath()
    for (let j=0;j<points.length;j+=2) ctx.lineTo(points[j],points[j+1])
    if (width) {
      ctx.lineWidth=width
      ctx.strokeStyle=colour
      ctx.stroke()
    } else {
      ctx.fillStyle=colour
      ctx.fill()
    }
  }
  ctx.lineJoin='round'
  wash(0,158,53,43,'#ffffeead')
  wash(0,40,76,47,'#726d7163')
  wash(0,31,17,6,'#4b2b2a70')
  wash(0,17,26,14,'#fdf5e9a5')
  wash(0,78,22,7,'#733f3287')
  for(let i=0;i<3;i++) {
    const h=149+i*6
    mark('#865e482d',[-35,h,-11,h+2,9,h+1,34-i*4,h+3],1)
  }
  for (const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    wash(77,104,24,130,'#753e3860')
    wash(53,73,25,25,'#8f533f56')
    wash(42,96,29,16,'#f7937e7c')
    wash(44,98,19,6,'#fff5df9a')
    wash(32,119,34,22,'#46212ee2')
    wash(27,110,22,9,'#75403c68')
    wash(13,99,10,21,'#75362f88')
    wash(5,99,6,20,'#fff9dcbb')
    wash(10,83,9,7,'#dd897860')
    mark('#68393359',[13,79,20,77,27,68,30,56],1.5)
    mark('#583432be',[4,80,8,83,14,83,15,81,10,80,7,79])
    mark('#66403b66',[3,77,5,62],1.6)
    // Upper and lower eyelids have different radii and meet at the canthi.
    mark('#5b332997',[16,119,23,124,33,126,45,123,50,119],1.6)
    mark('#fff0dc80',[17,113,27,110,38,110,47,114],1.9)
    mark('#6637326b',[20,109,30,105,41,106,49,110],1.1)
    mark('#fffaf1',[17,115,24,119,32,121,40,120,48,117,41,114,29,112,22,113])
    ctx.fillStyle='#563932'
    ctx.beginPath();ctx.arc(32,116.5,5.15,0,2*Math.PI);ctx.fill()
    ctx.fillStyle='#201d1d'
    ctx.beginPath();ctx.arc(32,117,3.1,0,2*Math.PI);ctx.fill()
    ctx.fillStyle='#fffef2'
    ctx.fillRect(31+side*2,117,2,2)
    mark('#382626',[16,115,24,120,33,121.6,41,120.5,49,117,43,118,32,119.2,23,117.6])
    mark('#63363382',[47,115,56,111],1)
    mark('#382624',[12,130,15,135+side,34,139+side,45,137,56,130,42,133,30,133,17,129])
    for(let k=0;k<10;k++){
      const x=14+3.7*k,y=132+side+Math.sin(k*.38)*4
      mark('#52342ca1',[x,y-1,x+3,y+2],1)
    }
    mark('#ad564b98',[0,54,6,58,14,56,28,51,14,51,0,51])
    mark('#e294878c',[0,51,25,51,13,45,0,44])
    mark('#562f2bce',[0,52,9,53,26,51,29,49,19,50,0,50])
    mark('#ffdfc7ad',[1,47,12,48],1.4)
    wash(26,49,6,10,'#743d346e')
    ctx.restore()
  }
  // Broken nose, cold hollow temples and a stained gauze strip. Keep a deeper
  // shadow under the brow so the eye line survives the two-stage reduction.
  wash(-29,103,24,12,'#44232f9a')
  wash(34,105,23,13,'#38212b8d')
  wash(-11,92,10,27,'#58201490')
  wash(-57,66,16,32,'#50211b83')
  wash(-5,55,25,4,'#4a241989')
  wash(24,77,13,16,'#a547278d')
  wash(-34,154,16,16,'#a245249d')
  mark('#ffd9b19c',[-32,148,-43,138,-54,117,-58,106],2)
  mark('#713326d2',[-30,151,-39,138,-51,114,-57,106],2)
  mark('#c18158ac',[-51,104,-60,80],1.5)
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1)
    mark('#39231e',[10,133,18,139,37,143,55,140,44,135,19,132,12,129])
    mark('#492e28a5',[13,124,24,130,46,128,52,121],2)
    mark('#372329b4',[24,107,42,106,51,108],1.5)
    mark('#463228c2',[15,76,21,70,31,56,34,49],1.9)
    mark('#52271dbc',[23,76,35,68,49,65],1.4)
    mark('#d79073c1',[19,76,29,66,32,60],1.5)
    ctx.restore()
  }
  // Subtle diffuse grain, seeded independently of the game's random stream.
  let seed=12347
  const next=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<1530;i++){
    const x=next()*134-67,y=next()*81
    if(y<37+.7*Math.abs(x)||Math.abs(x)<23&&y>55&&y<63){
      ctx.fillStyle='#321d1774';ctx.fillRect(x,y,.8+next(),1+next()*2)
    }
  }
  for(let i=0;i<5300;i++){
    const x=next()*160-80,y=next()*220
    ctx.fillStyle=y<59&&Math.abs(x)>16?'#39271e24':'#55352d10'
    ctx.fillRect(x,y,.85,next()*1.7+.3)
  }
  ctx.restore()
}

// Height, temple radius, frontal depth, depth of the rear contour and
// projection of the nose measured from the skin. All dimensions below are mm.
const sections=[
  [0,17,71,-45,0],[6,39,84,-29,0],[17,52,87,-12,0],
  [32,61,82,7,0],[44,65,86,23,0],[52,66,87,36,0],
  [59,67,88,45,0],[73,69,85,60,0],[79,71,85,65,10],
  [86,73,86,69,25],[93,75,87,74,18],[103,76,86,79,12],
  [114,76,83,84,11],[123,76,84,87,7],[133,77,91,90,3],
  [146,78,91,92,0],[169,79,87,94,0],[187,77,79,90,0],
  [204,68,65,78,0],[218,53,48,60,0],[228,33,28,39,0],[233,9,3,14,0]
]
const coordinates=[-80,-76,-67,-55,-47,-32,-19,-13,-8,0,8,13,19,32,47,55,67,76,80]
const mm=([x,y,z,s=1])=>[x*.001,y*.001,z*.001,s]
const curve=(t,w)=>Math.exp(-(t*t)/(w*w))

export function portrait(m,look){
  const {skin,hair,variant:id}=look
  const broad=[1,1.04,.96,.95][id]
  const jaw=[1.05,1.11,1,.91][id]
  const ratio=h=>broad+(jaw-broad)*Math.max(0,1-h/87)
  const dimensions=sections.map(([h,w,f,b,n])=>[h,w*ratio(h),f+(h<65?[1,3,-2,-3][id]:0),b,n*[1,.88,1.05,.91][id]])
  const shell=dimensions.map(([h,w,f,b,n])=>coordinates.map(u=>{
    const x=u*w/span
    const r=Math.abs(u)/span
    const socket=curve(Math.abs(u)-32,19)*curve(h-116,11)
    const cheek=curve(Math.abs(u)-43,22)*curve(h-97,12)
    const ridge=n*curve(u,h<90?12:8)
    const z=(b-f)*.5-(b+f)*.5*Math.sqrt(1-r**2.65)-ridge+socket*5-cheek*5
    const shadow=1-.22*r*r-.19*socket-.12*curve(h-79,3)*curve(u,18)-.36*curve(h,9)
    return mm([x,h,z,shadow])
  }))
  m.grid('face',skin,shell,(_,i,j)=>[.5+coordinates[j]/160,dimensions[i][0]/height])
  const rear=dimensions.map(([h,w,f,b])=>Array.from({length:11},(_,k)=>{
    const a=k*Math.PI/10
    return mm([Math.cos(a)*w,h,(b-f)*.5+(b+f)*.5*Math.sin(a),.76])
  }))
  m.grid('skin',skin,rear)
  for(const i of [0,shell.length-1]){
    const loop=[...shell[i],...rear[i].slice(1,-1)]
    if(i)loop.reverse()
    for(let k=2;k<loop.length;k++)m.patch('skin',skin,loop[0],loop[k-1],loop[k])
  }
  const rings=(tile,tint,rows,n=10)=>m.rings(tile,tint,rows.map(r=>r.map((v,i)=>i<5?v*.001:v)),n)
  const strip=(tile,tint,points)=>m.tube(tile,tint,points.map(([x,y,z,r,l=1])=>[x*.001,y*.001,z*.001,r*.001,l]),6)
  for(const side of [-1,1]){
    const x=side*75*broad
    rings('skin',skin,[[79,4,6,2,x,.58],[86,8,10,2,x,.84],[103,11,16,0,x,.7],[124,13,15,3,x],[133,7,10,5,x,.9]],8)
    const ear=x+side*10
    strip('skin',skin,[[ear,89,1,3,.6],[ear,103,11,4],[ear,124,12,4],[ear,129,1,4],[ear,120,-9,3,.8]])
    strip('skin',skin,[[ear,97,-5,4,.55],[ear+side*2,107,2,5,.4],[ear+side*2,114,-3,3,.65]])
  }
  // Alternate cuts and hairlines retain a distinctive profile from behind.
  if(id===2){
    rings('rib',look.coat,[[137,80,98,0,0,.6],[150,84,100],[184,83,96],[217,67,75,4],[237,37,40,9],[242,6,8,14]],16)
    rings('rib',look.coat,[[131,82,98,0,0,.62],[134,88,102],[159,88,102],[164,84,99]],16)
  }else{
    const long=id===3, short=id===1
    const scalp=Array.from({length:8},(_,j)=>Array.from({length:25},(_,k)=>{
      const a=(k-12)*Math.PI/12, c=Math.cos(a)
      const front=Math.max(c,0)
      const line=short?94+72*c:long?86+73*c+19*front:130+43*c+14*Math.sin(a*3)**2*front
      const t=j/7,h=line+(235-line)*t+Math.sin(a*4)*(1-t)*2
      if(!long){
        // Match the temple and crown sections. A spherical hairline would
        // sink through a broad forehead above the outer corners of the eyes.
        const i=dimensions.findIndex(([y])=>y>=Math.min(h,233))
        const low=dimensions[i-1], high=dimensions[i]
        const mix=(Math.min(h,233)-low[0])/(high[0]-low[0])
        const [,w,f,b]=low.map((p,k)=>p+(high[k]-p)*mix)
        const u=Math.sin(a),v=c<0?c:Math.sqrt(1-Math.abs(u)**2.65)
        const pad=short?7:7
        return mm([u*(w+pad),h,(b-f)/2-v*((b+f)/2+pad),.65+.35*t+.09*Math.cos(11*a)])
      }
      const s=Math.sqrt(Math.max(.002,1-(Math.max(0,h-158)/78)**2))
      const sweep=Math.sin(t*Math.PI/2)
      return mm([Math.sin(a)*(80*broad+17)*s-8*sweep,h+sweep*10,
        4-c*111*s,.65+.35*t+.09*Math.cos(11*a)])
    }))
    scalp.unshift(scalp[0].map(([x,y,z])=>[x*.75,y+.001,z*.74,.42]))
    m.grid('hair',hair,scalp)
    const rim=scalp.at(-1), peak=mm([long?-12:0,long?246:236,4])
    for(let k=1;k<rim.length;k++)m.patch('hair',hair,rim[k],rim[k-1],peak)
    for(const s of [-1,1]){
      if(!short)strip('hair',hair,[[s*74*broad,98,-20,long?10:4],[s*75*broad,133,-24,10],[s*72*broad,160,-34,14]])
      if(long)strip('hair',hair,[[s*60,44,34,7],[s*69,80,39,18],[s*67,125,47,21],[s*58,170,58,22]])
      if(short)strip('hair',hair,[[s*68,79,-36,7],[s*75,105,-43,10],[s*73,150,-45,12]])
      if(id===0){
        strip('hair',hair,[[0,61,-87,2],[s*12,61,-88,3.4],[s*23,58,-85,2.8],[s*28,52,-82,1.1]])
        for(let j=0;j<9;j++)strip('hair',hair,[[s*(2+j*2.6),63-j*.6,-88+j*.45,1.4],[s*(5+j*2.7),58-j*.53,-88.5+j*.46,.53]])
      }
    }
  }
}
