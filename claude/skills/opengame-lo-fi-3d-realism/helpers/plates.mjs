// Draw the right hierarchy of detail for a late-90s frame. Fractures cross
// courses, runoff starts at a seam and light catches the lower lip of each panel.
export function seedStream(seed=711){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function field(seed=14){
  const rand=seedStream(seed),values=Float32Array.from({length:65536},()=>rand()-.5)
  const mix=(a,b,t)=>a+(b-a)*t*t*(3-2*t)
  const at=(x,y)=>values[(x&255)+((y&255)<<8)]
  return (x,y,z=1)=>{
    x/=z;y/=z
    const i=Math.floor(x),j=Math.floor(y)
    return mix(mix(at(i,j),at(i+1,j),x-i),mix(at(i,j+1),at(i+1,j+1),x-i),y-j)
  }
}
export function makePlate(T,paint,{seed=481,width=128,height=width,weather=.78,create=()=>document.createElement('canvas')}={}){
  const el=create(),rand=seedStream(seed)
  el.width=width;el.height=height
  const c=el.getContext('2d')
  c.save();c.scale(width/128,height/128)
  const rect=(fill,...xywh)=>{c.fillStyle=fill;c.fillRect(...xywh)}
  const line=(col,w,...pts)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);c.stroke()}
  const text=(s,y,size,col='#e8dacc',face='serif',x=64,max=115)=>{
    c.fillStyle=col;c.font='bold '+size+'px '+face;c.textAlign='center';c.fillText(s,x,y,max)
  }
  paint({c,rect,line,text,rand})
  c.restore()
  if(weather>0){
    const img=c.getImageData(0,0,width,height),a=img.data
    const grain=field(seed+155)
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=(x+y*width)*4
      const u=x*128/width,v=y*128/height
      const bloom=grain(u,v,18)+.56*grain(u,v,6)
      const run=grain(u,v*.23,3.8)+.33*grain(u,v*.14,1.7)
      const dirt=grain(u,v,2.4)
      const raw=(rand()-.5)*64+dirt*58+run*27+bloom*76
      const rust=run>.23&&bloom+.55*dirt<-.13
      const ink=raw*weather
      a[i]+=ink
      a[i+1]+=ink*(rust?1.3:.96)-(rust?13:0)
      a[i+2]+=ink*(rust?1.42:.82)-(rust?21:0)
    }
    c.putImageData(img,0,0)
  }
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.NearestFilter
  map.minFilter=T.NearestMipmapLinearFilter
  return map
}
export function surface(T,kind,seed=148){
  return makePlate(T,({c,rect,rand:r,line})=>{
    const seam=(x,y,w,h)=>{
      rect('#100f0fd8',x,y,w,h);rect('#dbccb865',x+(w<h?1:0),y+(w<h?0:1),w,h)
    }
    const chip=(x,y,size,tone)=>{
      for(let j=0;j<25;j++)rect(tone,x+(r()+r()-1)*size,y+(r()+r()-1)*size*.48,.5+r()*3,.62+r()*3)
    }
    const crack=(x,y,n=8)=>{
      const dx=r()*4-2
      for(let i=0;i<n;i++){
        const a=x+dx+r()*8-4,b=y+1+r()*5
        line('#211710ce',.75,x,y,a,b);x=a;y=b
      }
    }
    if(kind==='road'||kind==='paving'){
      rect(kind==='road'?'#807767':'#9a9584',0,0,128,128)
      if(kind==='paving')for(let i=0;i<128;i+=32){seam(0,i,128,1);seam(i,0,1,128)}
      for(let i=0;i<22;i++)chip(r()*128,r()*128,10,'#30282156')
      for(let i=0;i<7;i++)crack(r()*128,r()*128)
      for(let i=0;i<70;i++)rect('#ece5d85c',r()*128,r()*128,.4+r()*2,.3+r())
    }else if(kind==='brick'){
      rect('#4d4a41',0,0,128,128)
      for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
        const x=i*16+(j%2)*8,y=j*8
        rect(['#a0725c','#8a6650','#ab8b76','#ac795c','#8c7062'][r()*5|0],x,y,15,7)
        rect('#ffebbc50',x+1,y+6,14,1)
        if(r()<.17)chip(x+7,y+4,7,'#20181447')
      }
      for(let i=0;i<3;i++)crack(r()*128,r()*128)
    }else if(kind==='boards'||kind==='sheet'){
      const sheet=kind==='sheet',step=sheet?8:16
      rect(sheet?'#907f69':'#887057',0,0,128,128)
      for(let xo=0;xo<128;xo+=step){
        rect('#1614153b',xo+1,0,r()*3+2,128)
        seam(xo,0,1,128)
        for(let j=0;j<14;j++){
          rect('#331d102c',xo+1+r()*(step-2),r()*127,.3+r(),r()*86)
        }
        for(const y of [4,123]){rect('#211b16',xo+3,y,2,2);rect('#dfd5c7',xo+3,y,1,1)}
      }
      for(let i=0;i<13;i++)chip(r()*128,r()*128,10,'#44231250')
    }else if(kind==='metal'){
      rect('#998570',0,0,128,128)
      for(let i=0;i<64;i++)chip(r()*128,r()*128,r()*12,'#56321f77')
      for(let i=0;i<14;i++){rect('#4e311f99',r()*128,0,2+r()*5,r()*47);rect('#d9ccc0a4',r()*128,r()*128,r()*14,1)}
      seam(0,0,1,128);seam(0,0,128,1)
    }else{
      rect('#b9ac8f',0,0,128,128)
      rect('#514c40',0,86,128,2);rect('#6d7969',0,88,128,40)
      for(let j=0;j<23;j++)chip(r()*128,84+r()*55,r()*22,'#37302668')
      for(let i=0;i<17;i++){const x=r()*128
        rect('#442b1752',x,0,r()*4,4+r()*60)
        chip(x,r()*22,6,'#4a322040')
      }
      for(let i=0;i<5;i++)crack(r()*128,r()*128)
    }
  },{seed,weather:kind==='road'?.98:.83})
}
