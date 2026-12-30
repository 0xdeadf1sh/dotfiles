// Portable Three.js cel workshop. All paints are sRGB hex. One geometry per moving part.
// The outline is optional. Use a closed surface and avoid outlining background objects.
export function celStudio(T, {sun=[-.48,.86,.52],shade=0xaca0db,fill=0xfff4db,ink=0x32274b,haze=0xa5edf2,near=45,far=190,weight=1.35,resolution=720}={}){
 const v=(p)=>new T.Vector3(...p)
 const colors=new Map(), color=n=>{if(!colors.has(n))colors.set(n,new T.Color(n));return colors.get(n)}
 const uniforms={sun:{value:v(sun).normalize()},shade:{value:color(shade)},fill:{value:color(fill)},ink:{value:color(ink)},mist:{value:color(haze)},span:{value:new T.Vector2(near,far)},stroke:{value:2*weight/resolution}}
 const finish=`
  #include <colorspace_fragment>
 }`
 const vert=`
 varying vec3 paint;
 varying vec3 normalW;
 varying vec3 eye;
 varying float depth;
 void main(){
 vec4 p=vec4(position,1.);
 vec3 n=normal;
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 n=mat3(instanceMatrix)*n;
 #endif
 vec4 world=modelMatrix*p;
 vec4 mv=viewMatrix*world;
 paint=color;
 normalW=normalize(mat3(modelMatrix)*n);
 eye=cameraPosition-world.xyz;
 depth=-mv.z;
 gl_Position=projectionMatrix*mv;
 }`
 const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms,vertexShader:vert,fragmentShader:`
 varying vec3 paint;
 varying vec3 normalW;
 varying vec3 eye;
 varying float depth;
 uniform vec3 sun,shade,fill,mist;
 uniform vec2 span;
 void main(){
  vec3 n=normalize(normalW);
  float d=dot(n,sun);
  float softness=max(.012,min(.04,fwidth(d)));
  float key=smoothstep(.055-softness,.055+softness,d);
  vec3 halfLight=mix(shade,fill,.34);
  vec3 shadow=mix(shade,halfLight,smoothstep(-.44,-.415,d));
  vec3 c=paint*mix(shadow,fill,key);
  float rim=1.-abs(dot(n,normalize(eye)));
  c+=step(.84,rim)*step(.37,d)*paint*.24;
  c=mix(c,mist,smoothstep(span.x,span.y,depth));
  gl_FragColor=vec4(c,1.);
 `+finish})
 const line=new T.ShaderMaterial({uniforms,side:T.BackSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,vertexShader:`
 uniform float stroke;
 varying float depth;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  depth=-p.z;
  vec3 n=normalize(normalMatrix*normal);
  vec4 clip=projectionMatrix*p;
  vec2 tangent=n.xy/max(.2,length(n.xy));
  clip.xy+=tangent*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*stroke*clip.w*clamp(10./depth,.06,1.);
  clip.z+=clip.w*.00016;
  gl_Position=clip;
 }`,fragmentShader:`
 uniform vec3 ink,mist;
 uniform vec2 span;
 varying float depth;
 void main(){
 gl_FragColor=vec4(mix(ink,mist,smoothstep(span.x,span.y,depth)),1.);
 `+finish})
 function group(parent,at=[0,0,0]){const g=new T.Group();g.position.set(...at);parent?.add(g);return g}
 // This builder accumulates triangles directly. It creates no per-primitive GPU buffers.
 function batch(){
  let xyz=[],norm=[],rgb=[]
  function point(p,n,c){xyz.push(...p);norm.push(...n);rgb.push(c.r,c.g,c.b)}
  function tri(a,b,c,col,na,nb,nc){
   const p=color(col)
   if(!na){na=v(b).sub(v(a)).cross(v(c).sub(v(a))).normalize().toArray();nb=na;nc=na}
   point(a,na,p);point(b,nb,p);point(c,nc,p)
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
  function sphere(center,radii,col,segments=10,rings=7,rot=[0,0,0]){
    const q=new T.Quaternion().setFromEuler(new T.Euler(...rot))
    const o=v(center),r=v(radii),ring=[]
    for(let y=0;y<=rings;y++){
     const h=Math.PI*y/rings
     const strip=[]
     for(let x=0;x<segments;x++){
      const a=2*Math.PI*x/segments
      const p=new T.Vector3(Math.sin(h)*Math.sin(a),Math.cos(h),Math.sin(h)*Math.cos(a))
      strip.push([p.clone().multiply(r).applyQuaternion(q).add(o).toArray(),p.divide(r).normalize().applyQuaternion(q).toArray()])
     }
     ring.push(strip)
    }
    for(let y=0;y<rings;y++)for(let x=0;x<segments;x++){
     const k=(x+1)%segments,a=ring[y][x],b=ring[y+1][x],c=ring[y+1][k],d=ring[y][k]
     if(y<rings-1)tri(a[0],b[0],c[0],col,a[1],b[1],c[1])
     if(y>0)tri(a[0],c[0],d[0],col,a[1],c[1],d[1])
    }
  }
  // Tube sweep. Adjacent stations share a transported frame. Each is [x,y,z,radius,depthRadius?].
  function sweep(stations,col,n=8,side=[1,0,0],smooth=true,cap=true){
    let u=v(side),prev
    for(let j=0;j<stations.length;j++){
     const p=stations[j],o=v(p)
     const forward=v(stations[Math.min(j+1,stations.length-1)]).sub(v(stations[Math.max(0,j-1)])).normalize()
     u.addScaledVector(forward,-u.dot(forward))
     if(u.lengthSq()<.001)u.crossVectors(forward,Math.abs(forward.z)<.8?v([0,0,1]):v([0,1,0]))
     u.normalize()
     const w=u.clone().cross(forward).normalize(),row=[]
     for(let k=0;k<n;k++){
      const a=k*Math.PI*2/n,x=Math.sin(a),z=Math.cos(a)
      const r=p[3]||.00001,b=p[4]||r
      row.push([o.clone().addScaledVector(u,r*x).addScaledVector(w,b*z).toArray(),u.clone().multiplyScalar(x/r).addScaledVector(w,z/b).normalize().toArray()])
     }
     const c=Array.isArray(col)?col[Math.max(0,j-1)%col.length]:col
     for(let k=0;k<n;k++){
      const next=(k+1)%n,a=row[k],b=row[next]
      if(prev){
       const d=prev[k],e=prev[next]
       if(smooth){tri(d[0],e[0],b[0],c,d[1],e[1],b[1]);tri(d[0],b[0],a[0],c,d[1],b[1],a[1])}
       else quad(d[0],e[0],b[0],a[0],c)
      }
      if(cap&&j===0)tri(o.toArray(),b[0],a[0],c)
      if(cap&&j===stations.length-1)tri(o.toArray(),a[0],b[0],c)
     }
     prev=row
    }
  }
  const rod=(a,b,r1,r2,c,n=8)=>sweep([[...a,r1],[...b,r2]],c,n)
  function hoop(center,r,t,c,axis=[0,1,0],n=24){
    const a=v(axis).normalize(),u=a.clone().cross(Math.abs(a.x)<.8?v([1,0,0]):v([0,0,1])).normalize(),w=a.clone().cross(u)
    const path=Array.from({length:n+1},(_,k)=>[...v(center).addScaledVector(u,r*Math.sin(k*2*Math.PI/n)).addScaledVector(w,r*Math.cos(k*2*Math.PI/n)).toArray(),t])
    sweep(path,c,5,axis,true,false)
  }
  function block(center,dim,c,rot=[0,0,0]){
   const q=new T.Quaternion().setFromEuler(new T.Euler(...rot))
   const pts=Array.from({length:8},(_,k)=>v(dim.map((d,j)=>(k>>j&1?.5:-.5)*d)).applyQuaternion(q).add(v(center)).toArray())
   for(const [a,b,d,e] of [[4,5,7,6],[1,0,2,3],[2,6,7,3],[0,1,5,4],[1,3,7,5],[0,4,6,2]])quad(pts[a],pts[b],pts[d],pts[e],c)
  }
  function geometry(){
   const g=new T.BufferGeometry()
   for(const [name,data] of [['position',xyz],['normal',norm],['color',rgb]])g.setAttribute(name,new T.Float32BufferAttribute(data,3))
   g.computeBoundingSphere()
   return g
  }
  function bake(parent,outline=false){
    const g=geometry(),obj=new T.Mesh(g,mat)
    if(outline){const edge=new T.Mesh(g,line);obj.add(edge)}
    parent?.add(obj);return obj
  }
  return {tri,quad,sphere,rod,sweep,block,hoop,bake,geometry}
 }
 return {T,mat,line,uniforms,batch,group}
}
