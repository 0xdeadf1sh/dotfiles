import {canvasMap,random,pattern} from './weather.mjs'
const {sin,cos,PI}=Math
// A painted cloud sheet, a distant sky hemisphere and a low-cost water surface.
// The water uses the same sky colors as the sky dome. No screen-space refraction.
export function climate(T,{make}={}){
  const resources=[]
  const keep=o=>(resources.push(o),o)
  const map=keep(canvasMap(T,512,512,(g,w,h)=>{
    const f=pattern(326),img=g.createImageData(w,h)
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      let v=.5
      for(let k=128;k>=2;k/=2)v+=f(x,y,k,512/k)*Math.sqrt(k/128)*.47
      img.data[i]=img.data[i+1]=img.data[i+2]=v*255;img.data[i+3]=255
    }
    g.putImageData(img,0,0)
  },make))
  map.colorSpace=T.NoColorSpace
  const uniforms={cloud:{value:map},time:{value:0},zenith:{value:new T.Color()},horizon:{value:new T.Color()},
    sun:{value:new T.Vector3()},light:{value:new T.Color()},sea:{value:new T.Color()}}
  const header=`
    uniform vec3 zenith, horizon, sun, light, sea;
    uniform float time;
    uniform sampler2D cloud;
    varying vec3 place;
  `
  const vertexShader=`
    varying vec3 place;
    void main(){
      place=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(place,1.);
    }`
  const display=`
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
  const sky= new T.Mesh(keep(new T.SphereGeometry(160,40,24)),keep(new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,vertexShader,fragmentShader:header+`
    void main(){
      vec3 rd=normalize(place-cameraPosition);
      vec3 base=mix(horizon,zenith,pow(clamp(rd.y*1.46,0.,1.),.63));
      vec2 uv=rd.xz*.27/(.19+max(rd.y,0.));
      float cover=texture2D(cloud,uv+time*.001).r*.7+texture2D(cloud,1.62*uv-time*.0014).r*.3;
      float clouds=smoothstep(.42,.72,cover)*smoothstep(-.02,.28,rd.y);
      base=mix(base,horizon*mix(.87,1.35,cover),clouds*.89);
      float a=max(0.,dot(sun,rd));
      base+=light*(pow(a,11.)*.17+pow(a,191.)*.73+smoothstep(.99970,.99983,a)*2.);
      gl_FragColor=vec4(base,1.);`+display})))
  sky.renderOrder=-10
  const water=new T.Mesh(keep(new T.PlaneGeometry(245,245)),keep(new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:header+`
    void main(){
      vec2 p=place.xz;
      float a=texture2D(cloud,p*vec2(.125,.30)+time*vec2(.023,.109)).r;
      float b=texture2D(cloud,p*vec2(.07,.21)+time*vec2(.008,.081)).r;
      vec3 v=normalize(cameraPosition-place);
      vec3 n=normalize(vec3((b-.5)*.53,1.,(a-.5)*.54));
      vec3 r=reflect(-v,n);
      float edge=pow(1.-max(0.,dot(n,v)),3.);
      vec3 reflected=mix(horizon,zenith,clamp(r.y*1.5,0.,1.));
      float mask=smoothstep(2.,30.,abs(place.x)+(a-.5)*4.);
      vec3 col=mix(sea*(.67+a*.64),reflected,(.22+edge*.69)*(.54+.46*mask));
      float bright=pow(max(0.,dot(r,sun)),240.);
      col+=light*bright*1.2;
      col+=smoothstep(.735,.93,a*.43+b*.57)*.17;
      gl_FragColor=vec4(mix(col,horizon,smoothstep(24.,107.,distance(place,cameraPosition))*.9),1.);`+display})))
  water.rotation.x=-PI/2;water.position.y=-1.24
  function set(scene,{top=0x5e91c5,haze=0xd7e2e2,key=0xffdfaa,ocean=0x246667,dir=[-.45,.57,-.64],fog=.016}={}){
    scene.add(sky,water)
    uniforms.zenith.value.set(top);uniforms.horizon.value.set(haze);uniforms.light.value.set(key)
    uniforms.sea.value.set(ocean);uniforms.sun.value.set(...dir).normalize()
    scene.fog=new T.FogExp2(haze,fog)
    scene.background=new T.Color(haze)
  }
  function update(time,camera){
    uniforms.time.value=time
    sky.position.copy(camera.position)
    water.position.z=camera.position.z
  }
  return {sky,water,set,update,dispose(){for(const r of resources)r.dispose()}}
}

export function foliage(kit,seed=103){
  const rand=random(seed)
  function leaves(color){
    return kit.card(256,256,(g)=>{
      g.lineCap='round'
      for(let i=0;i<50;i++){
        const a=rand()*PI*2,r=rand()*95
        const x=128+r*cos(a),y=128+r*sin(a)
        g.strokeStyle='#4f4c34';g.lineWidth=2
        g.beginPath();g.moveTo(128,167);g.lineTo(x,y);g.stroke()
        for(let j=0;j<42;j++){
          const t=rand()*PI*2,q=rand()*41
          g.fillStyle=color[Math.floor(rand()*color.length)]
          g.beginPath();g.ellipse(x+cos(t)*q,y+sin(t)*q,3+rand()*7,2+rand()*2,rand()*PI,0,2*PI);g.fill()
        }
      }
    })
  }
  const leaf=leaves(['#4a502c','#737b36','#859048','#505d34','#b1af6c','#cac176'])
  const tree=(b,x,y,z,h=7,bare=false)=>{
    const t=h*.024
    b.cylinder(x,y+h*.31,z,t,h*.62,'wood',0x493c32,0,0,.039,7,.49)
    for(let j=0;j<9;j++){
      const a=j*2.39996,r=h*(.13+rand()*.16)*(1-j*.052)
      const end=[x+cos(a)*r,y+h*(.52+j*.05),z+sin(a)*r]
      const start=[x,y+h*(.19+j*.043),z],knee=[end[0],end[1]-.15*h,end[2]]
      b.rod(start,knee,t*.36,'wood',0x463931,6)
      b.rod(knee,end,t*.22,'wood',0x43372e,5)
      for(let k=0;k<4;k++){
        const p=a+k*2.45
        b.rod(knee,[end[0]+r*.56*sin(p),end[1]+r*.4*rand(),end[2]+r*.56*cos(p)],t*.083,'flat',0x2e2925,5)
      }
      if(bare&&rand()<.71)continue
      const span=bare?h*.18:h*(.34+rand()*.18)
      for(let k=0;k<3;k++)b.face(...end,span,span,leaf,j<3?0xadb891:0xffffff,(rand()-.5)*1.8,a+k*1.0472,k*.6)
    }
  }
  const grass=(b,x,y,z,r=.55)=>{
    for(let i=0;i<11;i++){
      const a=rand()*6.28,h=(.6+rand())*r
      const offX=x+rand()*r-.5*r,offZ=z+rand()*r-.5*r
      b.rod([offX,y,offZ],[offX+h*.47*sin(a),y+h*.72,offZ+h*.47*cos(a)],.02,'flat',i%2?0x9f964e:0x73742f,3)
    }
    b.face(x,y+r*.45,z,r*2.2,r*1.21,leaf,0xffffff,.18,rand()*PI)
  }
  return {tree,grass}
}

// A sheet of water leaves a lip, accelerates down and breaks into aerated
// streaks. Its froth shares the surface noise with the receiving pool.
export function spill(T,sky){
  const map=sky.water.material.uniforms.cloud
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{cloud:map,time:sky.water.material.uniforms.time,horizon:sky.water.material.uniforms.horizon},
    vertexShader:`
      varying vec2 flow;
      varying vec3 place;
      uniform float time;
      void main(){
        flow=uv;
        vec3 p=position;
        float h=1.-uv.y;
        p.z+=.13*sin(uv.x*28.+h*4.+time*2.)*h;
        p.z+=.31*sin(h*1.72);
        place=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(place,1.);
      }`,
    fragmentShader:`
      varying vec2 flow;
      varying vec3 place;
      uniform sampler2D cloud;
      uniform vec3 horizon;
      uniform float time;
      void main(){
        float h=1.-flow.y;
        float u=flow.x;
        float f=texture2D(cloud,vec2(1.1*u,.27*flow.y+time*.39)).r;
        float g=texture2D(cloud,vec2(4.1*u+sin(h*7.)*.017,.8*flow.y+time*.85)).r;
        float v=texture2D(cloud,vec2(.71*u,2.*flow.y+time*1.29)).r;
        float froth=smoothstep(.34,.79,.5*f+.32*g+v*.18+h*.17);
        float edge=smoothstep(.0,.085,min(u,1.-u));
        vec3 base=mix(vec3(.043,.116,.115),vec3(.59,.71,.72),froth);
        base*=.54+.56*edge;
        base*=.4+.6*smoothstep(0.,.26,h);
        base=mix(base,horizon,smoothstep(6.,55.,distance(place,cameraPosition))*.87);
        gl_FragColor=vec4(base,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const geom=new T.PlaneGeometry(6.77,10.12,27,12)
  function add(scene,x,y,z,yaw){
    const m=new T.Mesh(geom,mat)
    m.rotation.y=yaw;m.position.set(x,y,z);scene.add(m)
    return m
  }
  return {add,dispose(){mat.dispose();geom.dispose()}}
}
