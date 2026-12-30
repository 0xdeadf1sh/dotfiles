// Small surface builder for the figure study. Units are metres, +Y up, -Z forward.
// A job can share one atlas across all the moving pieces of its cast.
import {paintFace} from './portrait.mjs'

const tiles=['face','skin','hair','cloth','leather','denim','sole','metal','plain','rib','seam','canvas']
export function diffuse(T,makeCanvas=()=>document.createElement('canvas')){
  const canvas=makeCanvas()
  canvas.width=canvas.height=1024
  const ctx=canvas.getContext('2d')
  let seed=98235
  const rnd=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296)
  // Coarse dye variation and fine scuffing should survive different mip levels.
  const field=Float32Array.from({length:65536},()=>rnd()-.5)
  function noise(x,y,scale){
    const u=x/scale,v=y/scale,a=Math.floor(u),b=Math.floor(v)
    const at=(i,j)=>field[(i&255)+256*(j&255)]
    const lerp=(x,y,t)=>x+(y-x)*t*t*(3-2*t)
    return lerp(lerp(at(a,b),at(a+1,b),u-a),lerp(at(a,b+1),at(a+1,b+1),u-a),v-b)
  }
  tiles.forEach((tile,i)=>{
    const ox=i%4*256,oy=(i>>2)*256
    ctx.save()
    ctx.translate(ox,oy)
    ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip()
    ctx.fillStyle='white';ctx.fillRect(0,0,256,256)
    if(tile==='face')paintFace(ctx)
    else if(tile!=='plain'){
      const img=ctx.createImageData(256,256)
      const {sin,cos,exp}=Math
      const cloth=['cloth','denim','leather','canvas'].includes(tile)
      const grain={hair:48,metal:12,skin:19,leather:50}[tile]||27
      for(let y=0;y<256;y++)for(let x=0;x<256;x++){
        const k=(y*256+x)*4
        const ripple=y+12*sin(x*.044+y*.023)+6*sin(y*.041-x*.08)+14*noise(x,y,46)
        const fold=ripple*.15+x*.024
        let l=234+(rnd()-.5)*grain+4*sin(x*.12+sin(y*.07))+4*cos(ripple*.079)
        if(cloth){
          const stress=.36+.72*(y/256)**2+.27*cos(x*.064)
          const mottling=noise(x,y,24)*43+noise(x,y,9)*27+noise(x,y,3)*41
          l+=mottling*(tile==='leather'?1.4:.89)-10
          l-=stress*(79*exp(-9*(1-cos(fold)))-24*sin(fold))
          l+=tile==='denim'?9*sin(2.3*x+y):tile==='leather'?7*sin(x*.76+sin(y)) : 5*sin(x*2)*cos(y*1.67)
          if(x%128<3)l-=48
          if(x%128===5&&y%7<4)l+=22
          l-=22*exp(-y*.065)+17*exp((y-256)*.04)
        }
        if(tile==='skin')l+=noise(x,y,16)*12+noise(x,y,4)*7
        if(tile==='hair')l-=31*cos(.69*x+sin(y*.08))+17*sin(2*x-.08*y)
        if(tile==='metal')l+=11*cos(y*.1)+((y<7||y>247)&&rnd()<.7?27:0)
        if(tile==='rib')l+=23*sin(x*.94)-13
        if(tile==='seam')l-=y%16<4?45:x%17<11&&y%16<7?-14:0
        if(tile==='sole')l-=y%27<7?50:0
        img.data.set([l,l,l,255],k)
      }
      ctx.putImageData(img,ox,oy)
    }
    ctx.restore()
  })
  const plate=makeCanvas()
  plate.width=plate.height=512
  plate.getContext('2d').drawImage(canvas,0,0,512,512)
  const map=new T.CanvasTexture(plate)
  map.magFilter=T.NearestFilter
  map.minFilter=T.NearestMipmapLinearFilter
  map.colorSpace=T.SRGBColorSpace
  return map
}

export function sculpt(T,draw){
  const xyz=[],uvs=[],colors=[],tri=[],tint=new T.Color()
  function point(tile,color,[x,y,z,shade=1],u,v){
    const k=tiles.indexOf(tile)
    if(k<0)throw Error('Unknown swatch '+tile)
    const i=xyz.length/3
    xyz.push(x,y,z)
    tint.set(color).multiplyScalar(shade).toArray(colors,i*3)
    uvs.push((k%4+.015+.97*u)/4,1-((k>>2)+.985-.97*v)/4)
    return i
  }
  function grid(tile,color,rows,uv){
    const width=rows[0].length
    rows.forEach((row,i)=>row.forEach((p,j)=>{
      const k=point(tile,color,p,...(uv?uv(p,i,j):[j/(width-1),i/(rows.length-1)]))
      if(i&&j)tri.push(k-width-1,k-1,k,k,k-width,k-width-1)
    }))
  }
  function cap(tile,color,row,reverse){
    const n=row.length-1
    const ids=row.slice(0,n).map((p,j)=>point(tile,color,p,.5+.46*Math.cos(j*2*Math.PI/n),.5+.46*Math.sin(j*2*Math.PI/n)))
    if(reverse)ids.reverse()
    for(let j=2;j<n;j++)tri.push(ids[0],ids[j-1],ids[j])
  }
  function rings(tile,color,profile,n=12,power=1,warp){
    const s=x=>Math.sign(x)*Math.abs(x)**power
    const rows=profile.map(([y,w,d=w,z0=0,x0=0,shade=1],i)=>
      Array.from({length:n+1},(_,j)=>{
        const a=2*Math.PI*((j%n)/n-.5)
        const p=[x0+w*s(Math.sin(a)),y,z0-d*s(Math.cos(a)),shade]
        return warp?warp(p,a,i,j):p
      }))
    grid(tile,color,rows)
    cap(tile,color,rows[0],false);cap(tile,color,rows.at(-1),true)
  }
  function patch(tile,color,...corners){
    const [a,b,c,d]=corners.map((p,i)=>point(tile,color,p,+(i===1||i===2),+(i<2)))
    tri.push(a,b,c)
    if(d!==undefined)tri.push(a,c,d)
  }
  function tube(tile,color,path,n=6){
    let normal=new T.Vector3(0,0,1)
    const at=i=>new T.Vector3(...path[Math.min(path.length-1,Math.max(0,i))])
    const rows=path.map(([x,y,z,r,shade=1],i)=>{
      const axis=at(i+1).sub(at(i-1)).normalize()
      if(Math.abs(axis.dot(normal))>.99)normal.set(0,1,0)
      if(Math.abs(axis.dot(normal))>.99)normal.set(1,0,0)
      const across=axis.clone().cross(normal).normalize()
      normal=across.clone().cross(axis).normalize()
      return Array.from({length:n+1},(_,j)=>{
        const t=2*Math.PI*(j%n)/n
        return [...new T.Vector3(x,y,z).addScaledVector(normal,r*Math.cos(t)).addScaledVector(across,-r*Math.sin(t)).toArray(),shade]
      })
    })
    grid(tile,color,rows)
    cap(tile,color,rows[0],false);cap(tile,color,rows.at(-1),true)
  }
  draw({rings,grid,patch,tube})
  const mesh=new T.BufferGeometry()
  for(const [name,data,size] of [['position',xyz,3],['color',colors,3],['uv',uvs,2]])
    mesh.setAttribute(name,new T.Float32BufferAttribute(data,size))
  mesh.setIndex(tri);mesh.computeVertexNormals();mesh.computeBoundingSphere()
  return mesh
}
