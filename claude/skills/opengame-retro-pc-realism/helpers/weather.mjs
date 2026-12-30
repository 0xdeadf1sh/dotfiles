// Original tile art. Everything generated here is local, seeded and replaceable.
export function random(seed=17){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
export function pattern(seed){
  const rnd=random(seed)
  const values=Float32Array.from({length:65536},()=>rnd()-.5)
  return function noise(x,y,scale=1,period=256){
    const u=x/scale,v=y/scale,i=Math.floor(u),j=Math.floor(v),r=u-i,t=v-j
    const a=r*r*(3-2*r),b=t*t*(3-2*t),n=Math.min(256,period)
    const row=(j%n)*256,below=((j+1)%n)*256,k=i%n,l=(i+1)%n
    return (1-b)*((1-a)*values[row+k]+a*values[row+l])+b*((1-a)*values[below+k]+a*values[below+l])
  }
}
export function canvasMap(T,w,h,paint,make=()=>document.createElement('canvas')){
  const c=make();c.width=w;c.height=h
  const g=c.getContext('2d');paint(g,w,h)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
}
export function makePlates(T,make){
  const rng=random(7821),n=pattern(163)
  const {max,min,floor,sin,abs}=Math
  const maps={}
  const size=512
  // Bake a common multiscale height field once. Tile frequency follows the plate.
  const height=new Float32Array(size*size),streak=new Float32Array(size*size)
  for(let j=0,i=0;j<size;j++)for(let x=0;x<size;x++,i++){
    height[i]=n(x,j,128,4)*.83+n(x,j,64,8)*.62+n(x,j,32,16)*.51+n(x,j,16,32)*.42+n(x,j,8,64)*.28+n(x,j,4,128)*.34+n(x,j,2)*.21
    streak[i]=n(x,j/12,8,64)*.83+n(x,j/16,2)*.55+.25*n(x,j/12)
  }
  function key(name,pitch,color,recipe){
    const map=canvasMap(T,size,size,g=>{
      const img=g.createImageData(size,size),a=img.data
      for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
        const h=height[i],s=streak[i],r=rng()-.5
        const k=recipe(x,y,h,s,r)
        const rust=typeof k==='number'?0:k[1],l=typeof k==='number'?k:k[0]
        a[i*4]=l+rust*.34;a[i*4+1]=l-rust*.21;a[i*4+2]=l-rust*.51;a[i*4+3]=255
      }
      g.putImageData(img,0,0)
      // Small mineral inclusions and broken patches, not clear-coated noise.
      if(['screed','plaster','brick','rock'].includes(name)){
        for(let i=0;i<3200;i++){
          g.fillStyle=rng()<.63?'#1a151327':'#ffe8c126'
          g.fillRect(rng()*512,rng()*512,1+rng()*3,1+rng()*2)
        }
        for(let i=0;i<6;i++){
          let x=rng()*512,y=rng()*512
          g.strokeStyle='#1713133c';g.lineWidth=rng()*1.42+.35;g.beginPath();g.moveTo(x,y)
          for(let j=0;j<18;j++){x+=rng()*8-3.2;y+=rng()*6-1;g.lineTo(x,y)}
          g.stroke()
        }
      }
    },make)
    maps[name]={map,pitch,color};return map
  }
  key('screed',3.85,0xa59f91,(x,y,h,s,r)=>{
    const z=x%256,w=y%256
    const seam=z<2||w<2?-88:z===3||w===3?34:z>251||w>251?-24:0
    const p=min(z,w,256-z,256-w)
    const patch=p<19&&h+r<-.2?-29:0
    return [200+seam+patch+h*54+s*8+r*58+sin(x*.31)*3,(s+h)*18]
  })
  key('plaster',4.6,0xe0daca,(x,y,h,s,r)=>{
    const nail=(x%128-64)**2+(y%128-64)**2
    const pit=nail<6?-97:nail<13?30:0
    const line=x%256<2||y%128<2?-35:0
    return [196+pit+line+h*37+s*56+r*44-(h<-.49?32:0),max(0,-s-h)*36]
  })
  key('brick',3.2,0xa96748,(x,y,h,s,r)=>{
    const row=floor(y/32),v=y%32,u=(x+32*(row%2))%64
    const w=min(u,v,64-u,32-v)
    const tone=sin(row*8421+floor((x+32*(row%2))/64)*23)*19
    return [w<1.6+h?153+28*r:w<3?118+31*h:189+h*45+s*25+r*51+tone+(v<5?36:0),w<2?-10:36]
  })
  key('enamel',2.5,0x647379,(x,y,h,s,r)=>{
    const seam=min(x,512-x,y%256,256-y%256)
    const rust=h+s*.5+r*.3-(seam<9?.28:0)<-.61
    const bolt=(x%64-8)**2+(y%256-11)**2
    if(bolt<12)return bolt<6?132:243
    return rust?[120+h*46+r*42,106]:[213+22*h+s*21+r*23+(seam<2?-92:seam<4?28:0),max(0,-h*34)]
  })
  key('wood',2,0xb1956b,(x,y,h,s,r)=>{
    const p=x%52,k=sin(x*1.3+7*s+sin(y*.048+11*h))*.45+.5
    return [201+22*h+60*s+28*r-43*k+(p<3?-83:p<5?34:0),13]
  })
  key('iron',1.5,0xaca79a,(x,y,h,s,r)=>[183+h*49+s*18+r*33+9*sin(x*.095+y*.14),h<-.26?58:9])
  key('rock',6.4,0x888b72,(x,y,h,s,r)=>[167+h*80+s*34+r*74+32*sin(6*h+y*.231+x*.16),s*35])
  key('stripe',1,0xf5ae39,(x,y,h,s,r)=>[(((x+y)%128)<64?46:223)+24*r+h*44,h<-.3?44:0])
  key('steel',1.8,0x8c9396,(x,y,h,s,r)=>{
    const a=(x+y)%32,b=(x-y+512)%32
    return 169+h*42+s*13+r*32+(a<3||b<3?56:a<8||b<8?-38:0)
  })
  return maps
}
