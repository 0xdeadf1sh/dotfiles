import {makePlates,canvasMap,random} from './weather.mjs'

// One vertex stream per material, world metre UVs. Consecutive utility calls
// append into the batch. Keep the batch small enough to cull as a whole.
export function workshop(T,{make,plates=makePlates(T,make)}={}){
  const p=new T.Vector3(),n=new T.Vector3(),tint=new T.Color(),rot=new T.Euler()
  const ms=new Map(),maps=new Set(),base=new Map(),made=new Set()
  const material=key=>{
    if(typeof key!=='string')return key
    if(!ms.has(key)){
      const plate=plates[key],map=plate?.map??null
      const spec=['enamel','iron','steel'].includes(key)
      ms.set(key,key==='lit'?new T.MeshBasicMaterial({vertexColors:true}):
        new T.MeshPhongMaterial({map,vertexColors:true,specular:spec?0x45443d:0x111010,shininess:spec?18:6,
          bumpMap:spec?map:null,bumpScale:spec?.022:0}))
    }
    return ms.get(key)
  }
  const card=(w,h,paint,basic=false)=>{
    const map=canvasMap(T,w,h,paint,make);maps.add(map)
    const mat=new (basic?T.MeshBasicMaterial:T.MeshLambertMaterial)({map,vertexColors:true,alphaTest:.38,side:T.DoubleSide})
    ms.set(mat.uuid,mat);return mat
  }
  const proto=(id,fn)=>{
    if(!base.has(id))base.set(id,fn())
    return base.get(id)
  }
  function batch(){
    const bins=new Map()
    function add(g,key,c,x,y,z,w=1,h=1,l=1,rx=0,ry=0,rz=0,uvScale=null,ao=0){
      const plate=plates[key],mat=material(key)
      if(!bins.has(mat))bins.set(mat,{pos:[],norm:[],color:[],uv:[],idx:[]})
      const bin=bins.get(mat),index=bin.pos.length/3
      const {position:xyz,normal,uv}=g.attributes
      const pitch=uvScale||plate?.pitch
      tint.set(c??plate?.color??0xffffff);rot.set(rx,ry,rz,'YXZ')
      for(let i=0;i<xyz.count;i++){
        p.fromBufferAttribute(xyz,i)
        n.fromBufferAttribute(normal,i)
        const u=pitch?(Math.abs(n.x)>.8?l:w)/pitch:1
        const v=pitch?(Math.abs(n.y)>.8?l:h)/pitch:1
        const k=1-ao*Math.min(1,Math.max(0,.5-p.y))
        p.set(p.x*w,p.y*h,p.z*l).applyEuler(rot)
        n.set(n.x/w,n.y/h,n.z/l).normalize().applyEuler(rot)
        bin.pos.push(p.x+x,p.y+y,p.z+z)
        bin.norm.push(n.x,n.y,n.z)
        bin.color.push(tint.r*k,tint.g*k,tint.b*k)
        bin.uv.push(uv.getX(i)*u,uv.getY(i)*v)
      }
      if(g.index)for(const j of g.index.array)bin.idx.push(index+j)
      else for(let i=0;i<xyz.count;i++)bin.idx.push(index+i)
    }
    const box=(x,y,z,w,h,l,key='plaster',c,rx=0,ry=0,rz=0,ao=.16)=>
      add(proto('box',()=>new T.BoxGeometry()),key,c,x,y,z,w,h,l,rx,ry,rz,null,ao)
    const face=(x,y,z,w,h,key,c,rx=0,ry=0,rz=0)=>
      add(proto('face',()=>new T.PlaneGeometry()),key,c,x,y,z,w,h,1,rx,ry,rz)
    const cylinder=(x,y,z,r,h,key='iron',c,rx=0,ry=0,rz=0,sides=12,ratio=1)=>
      add(proto('c'+sides+','+ratio,()=>new T.CylinderGeometry(ratio,1,1,sides)),key,c,x,y,z,r,h,r,rx,ry,rz)
    const ring=(x,y,z,r,thick,key='iron',c,rx=0,ry=0,rz=0,seg=24)=>
      add(proto('r'+thick/r+','+seg,()=>new T.TorusGeometry(1,thick/r,6,seg)),key,c,x,y,z,r,r,r,rx,ry,rz)
    function rod(a,b,r,key='iron',c,sides=6){
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
      const h=Math.hypot(x,y,z)
      if(h<1e-5)return
      cylinder(a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,r,h,key,c,Math.acos(y/h),Math.atan2(x,z),0,sides)
    }
    function cable(a,b,sag,r=.023,c=0x221f1e,count=9){
      let p=a
      for(let i=1;i<=count;i++){
        const t=i/count
        const q=a.map((v,j)=>v+t*(b[j]-v)-(j===1?4*t*(1-t)*sag:0))
        rod(p,q,r,'flat',c,5);p=q
      }
    }
    function finish(parent,shadow=true){
      const group=new T.Group()
      for(const [mat,b] of bins){
        const g=new T.BufferGeometry()
        for(const [key,data,size] of [['position',b.pos,3],['normal',b.norm,3],['color',b.color,3],['uv',b.uv,2]])
          g.setAttribute(key,new T.Float32BufferAttribute(data,size))
        g.setIndex(b.idx);g.computeBoundingSphere()
        const m=new T.Mesh(g,mat)
        m.castShadow=shadow&&!mat.isMeshBasicMaterial;m.receiveShadow=true
        group.add(m);made.add(g)
      }
      bins.clear()
      parent?.add(group)
      return group
    }
    return {add,box,face,cylinder,ring,rod,cable,finish}
  }
  function sign(text,{ink='#f9e8ba',bg='#31453f',caption='',wear=true,basic=false}={}){
    const id=JSON.stringify([text,ink,bg,caption,wear,basic])
    if(ms.has(id))return ms.get(id)
    const mat=card(512,160,(g,w,h)=>{
      g.fillStyle=bg;g.fillRect(0,0,w,h)
      g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(9,9,w-18,h-18)
      g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink
      g.font='900 '+(caption?92:115)+'px Arial, sans-serif';g.fillText(text,256,caption?66:87,467)
      if(caption){g.font='bold 32px monospace';g.fillText(caption,256,126,443)}
      if(wear){
        const rand=random(32+text.length)
        for(let i=0;i<1650;i++){
          g.fillStyle=i%2?'#1e180d30':'#e3d4b336'
          g.fillRect(rand()*512,rand()*160,rand()*4,rand()*7)
        }
      }
    },basic)
    ms.set(id,mat);return mat
  }
  function clear(){
    for(const g of made)g.dispose()
    made.clear()
  }
  function dispose(){
    clear()
    for(const g of base.values())g.dispose()
    for(const m of new Set(ms.values()))m.dispose()
    for(const m of maps)m.dispose()
    for(const m of Object.values(plates))m.map.dispose()
  }
  return {batch,sign,card,material,plates,clear,dispose}
}
