// Batch immobile textured surfaces by material. Local +Z points out of the wall,
// local Y remains vertical. Vertex paint is linear before it reaches the shader.
export function masonry(T,parent,shade=()=>[1,1,1]){
  const cache=new Map(),tint=new T.Color()
  let ox=0,oz=0,c=1,s=0
  const place=(x,z,yaw=0)=>{ox=x;oz=z;c=Math.cos(yaw);s=Math.sin(yaw)}
  function batch(mat){
    if(!cache.has(mat))cache.set(mat,{xyz:[],rgb:[],uv:[],normal:[],indices:[]})
    return cache.get(mat)
  }
  function quad(mat,a,b,d,e,colour=0xffffff,u=1,v=1,light=1){
    const g=batch(mat),k=g.xyz.length/3
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2]
    const vx=e[0]-a[0],vy=e[1]-a[1],vz=e[2]-a[2]
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
    const n=Math.hypot(nx,ny,nz)||1
    const X=(nx*c+nz*s)/n,Y=ny/n,Z=(nz*c-nx*s)/n
    tint.set(colour)
    for(const [x,y,z,k=1] of [a,b,d,e]){
      const wx=ox+x*c+z*s,wz=oz+z*c-x*s
      const [r,gc,b]=shade(wx,y,wz,X,Y,Z)
      g.xyz.push(wx,y,wz)
      g.rgb.push(r*tint.r*k*light,gc*tint.g*k*light,b*tint.b*k*light)
      g.normal.push(X,Y,Z)
    }
    g.indices.push(k,k+1,k+2,k,k+2,k+3)
    g.uv.push(0,0,u,0,u,v,0,v)
  }
  function face(mat,x,y,z,w,h,colour,u=1,v=1,light=1){
    const a=x-w/2,b=x+w/2
    quad(mat,[a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],colour,u,v,light)
  }
  function ground(mat,x,y,z,w,d,colour,u=1,v=1,light=1){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
    quad(mat,[a,y,r],[b,y,r],[b,y,l],[a,y,l],colour,u,v,light)
  }
  function box(mat,x,y,z,w,h,d,colour,u=1,v=1,full=true){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
    face(mat,x,y,r,w,h,colour,u,v)
    quad(mat,[b,y,r],[b,y,l],[b,y+h,l],[b,y+h,r],colour,1,v)
    quad(mat,[a,y,l],[a,y,r],[a,y+h,r],[a,y+h,l],colour,1,v)
    ground(mat,x,y+h,z,w,d,colour,u)
    if(full){
      quad(mat,[b,y,l],[a,y,l],[a,y+h,l],[b,y+h,l],colour,u,v)
      ground(mat,x,y,z,w,d,colour,u,1,.42)
    }
  }
  function tube(mat,a,b,ra,rb=ra,colour=0xffffff,n=5){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),axis=B.clone().sub(A).normalize()
    if(!axis.lengthSq())return
    const reference=Math.abs(axis.y)>.95?new T.Vector3(0,0,1):new T.Vector3(0,1,0)
    const x=axis.clone().cross(reference).normalize()
    // The ring tangent crossed with the span must point away from the axis.
    const y=axis.clone().cross(x).normalize()
    function point(base,i,r){
      const t=i*Math.PI*2/n
      return base.clone().addScaledVector(x,r*Math.cos(t)).addScaledVector(y,r*Math.sin(t)).toArray()
    }
    for(let i=0;i<n;i++)quad(mat,point(A,i,ra),point(A,i+1,ra),point(B,i+1,rb),point(B,i,rb),colour)
  }
  function flush(){
    const result=[]
    for(const [mat,g] of cache){
      const geometry=new T.BufferGeometry()
      for(const [key,data,size] of [['position',g.xyz,3],['uv',g.uv,2],['normal',g.normal,3],['color',g.rgb,3]])geometry.setAttribute(key,new T.Float32BufferAttribute(data,size))
      geometry.setIndex(g.indices);geometry.computeBoundingSphere()
      const obj=new T.Mesh(geometry,mat)
      parent.add(obj);result.push(obj)
    }
    cache.clear()
    return result
  }
  return {place,quad,face,ground,box,tube,flush}
}
