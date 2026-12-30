// Every lighting change is a coordinated set of sky, water and surface paints.
// Order: zenith, sky, mist, surface, marine blue, shoal, cloud light, cloud shadow, shadow floor, key, sun.
export const hours={
 lagoon:[0x2148c7,0x458cfb,0x9fdff7,0x0387d8,0x0558ba,0x12dacc,0xfffdf2,0xb0cef1,0xb5b3e2,0xfffbea,0xfff9be],
 jade:[0x2a49b2,0x1d94e7,0xaeefef,0x099bba,0x0057ab,0x32e4c1,0xffffe9,0xafdadf,0x90b6d7,0xfffdea,0xfffaac],
 sunset:[0x603b9c,0xe67588,0xffd288,0x7546aa,0x2b3882,0xe6807b,0xffe9bf,0xd97480,0xa783ca,0xffdec0,0xfffbc0],
 night:[0x0d114d,0x2d4584,0x768dc6,0x143c80,0x14194d,0x267cac,0x8297e4,0x434693,0x7c78bd,0xb0d7ff,0xdeffd7],
 ruby:[0x22265d,0x793b77,0xf49280,0x403d8b,0x222057,0xb75978,0xfab794,0x873a63,0x9c80c9,0xf3d8d7,0xffdfa0]
}
export function lightFor(hour='lagoon'){
 const colors=hours[hour];return {shade:colors[8],fill:colors[9],haze:colors[2],near:44,far:181}
}
export function seeded(seed=1){let x=seed>>>0;return()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296)}
const {PI,sin,cos}=Math
export function coast(T,world,{hour='lagoon',canvas=()=>document.createElement('canvas')}={}){
 const palette=hours[hour],dark=hour==='night'
 const uniforms={time:{value:0},palette:{value:palette.map(n=>new T.Color(n))}}
 const sky=new T.Mesh(new T.SphereGeometry(390,32,24),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec3 ray;
 uniform vec3 palette[11];
 void main(){
 vec3 d=normalize(ray);
 float h=max(0.,d.y);
 vec3 sky=mix(palette[2],palette[1],smoothstep(.0,.24,h));
 sky=mix(sky,palette[0],smoothstep(.22,.81,h));
 vec3 sun=normalize(vec3(-.4,.36,-1.));
 float dist=length(d-sun);
 sky=mix(sky,palette[10],.23*exp(-dist*5.));
 sky=mix(sky,palette[10],step(dist,.083)*.16+step(dist,.069)*.21+step(dist,.053)*.63);
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`}))
 sky.renderOrder=-50;world.add(sky)
 // Follow the camera by whole mesh cells. Absolute coordinates keep the painted marks stable.
 const water=new T.Mesh(new T.PlaneGeometry(560,560,180,180).rotateX(-PI/2),new T.ShaderMaterial({uniforms,
 vertexShader:`
 varying vec3 at;
 uniform float time;
 void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 w.y+=.085*sin(w.x*.79+w.z*.31+time*1.8)+.044*sin(w.z*1.41-time*2.1)-.04;
 at=w.xyz;
 gl_Position=projectionMatrix*viewMatrix*w;
 }`,
 fragmentShader:`
 uniform float time;
 uniform vec3 palette[11];
 varying vec3 at;
 float hash(vec2 p){return fract(sin(dot(p,vec2(141.4,27.6)))*8172.22);}
 void main(){
 vec2 p=at.xz;
 float d=length(at-cameraPosition);
 float wind=sin(p.x*.42-time*.79)+sin(p.y*.74+p.x*.23-time*1.35)+.42*sin(p.y*1.52+.6*sin(p.x*.79)+time*1.62);
 vec3 surface=mix(palette[3],palette[4],.28*step(wind,-.84)+.48*smoothstep(4.,37.,d));
 surface=mix(surface,palette[5],.12*step(.68,wind)+.21*step(1.76,wind)+.21*(1.-smoothstep(5.,20.,d)));
 vec2 cell=p*vec2(.53,1.23);
 cell.y+=sin(cell.x*3.14+time)*.092;
 cell.x+=.05*time;
 float r=hash(floor(cell));
 vec2 off=abs(fract(cell)-.5);
 float blink=sin(time*2.2+r*43.);
 float flake=step(.76,r)*step(off.x+(off.y*4.7),.22+.18*blink);
 float mark=abs(sin(p.y*1.43+p.x*.31+time*1.7+sin(.57*p.x+time)*.52));
 float foam=max(step(1.25,wind)*step(mark,.08),flake);
 float fade=1.-smoothstep(29.,76.,d);
 surface=mix(surface,palette[6],fade*foam*.92);
 float reflection=abs(normalize(at-cameraPosition).x+.366);
 surface=mix(surface,palette[10],max(0.,.8-reflection*4.)*step(1.22,wind)*smoothstep(7.,30.,d));
 surface=mix(surface,palette[2],smoothstep(87.,240.,d));
 gl_FragColor=vec4(surface,1.);
 #include <colorspace_fragment>
 }`}))
 water.renderOrder=-10;world.add(water)
 const clouds=[],R=seeded(67),hex=c=>'#'+c.toString(16).padStart(6,'0')
 function paint(index){
  const cv=canvas();cv.width=768;cv.height=320
  const ctx=cv.getContext('2d')
  const puffs=[[236,196,205,67],[443,186,260,85],[579,199,175,42],[130,206,117,45]]
  for(let j=0;j<12;j++){
   const x=110+R()*549,d=1-Math.abs(x-384)/285
   const r=42+R()*69*d
   puffs.push([x,198-d*R()*81,r*(1.08+R()*.36),r])
  }
  for(const [x,y,w,h] of puffs){
    ctx.fillStyle=hex(palette[7]);ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,PI*2);ctx.fill()
  }
  for(const [x,y,w,h] of puffs){
    ctx.fillStyle=hex(palette[6]);ctx.beginPath();ctx.ellipse(x-5,y-h*.19,w*.96,h*.81,0,0,PI*2);ctx.fill()
  }
  ctx.fillStyle=hex(palette[6])
  for(let i=0;i<5;i++){
    const y=248+R()*36,x=110+R()*536
    ctx.beginPath();ctx.ellipse(x,y,32+R()*64,3+R()*8,0,0,PI*2);ctx.fill()
  }
  // A small curl cut into the lit cloud mass.
  if(index!==1){
   ctx.strokeStyle=hex(palette[7]);ctx.lineWidth=6;ctx.lineCap='round'
   const x=230+index*107,y=219-index*9
   ctx.beginPath();ctx.moveTo(x-129,y+14)
   ctx.bezierCurveTo(x-45,y+6,x-15,y+24,x,y-12)
   ctx.bezierCurveTo(x+14,y-59,x-53,y-61,x-37,y-27)
   ctx.bezierCurveTo(x-32,y-17,x-17,y-23,x-18,y-30)
   ctx.stroke()
  }
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
  return new T.SpriteMaterial({map:tex,depthWrite:false,alphaTest:.32})
 }
 const paints=[paint(0),paint(1),paint(2)]
 for(let j=0;j<33;j++){
  const cloud=new T.Sprite(paints[j%3]),size=41+R()*98
  cloud.scale.set(size,size*.416,1)
  const angle=j*2.399,h=j<15?9+R()*32:39+R()*75
  cloud.renderOrder=-41+j%3
  world.add(cloud);clouds.push({cloud,angle,h})
 }
 if(dark){
  const points=[]
  for(let j=0;j<450;j++){
   const a=j*2.399,e=.1+R()*1.34
   points.push(202*cos(a)*cos(e),202*sin(e),202*sin(a)*cos(e))
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  sky.add(new T.Points(g,new T.PointsMaterial({size:.52,color:0xffffea})))
 }
 return (t,camera)=>{
  uniforms.time.value=t;sky.position.copy(camera.position)
  const cell=560/180
  water.position.set(Math.round(camera.position.x/cell)*cell,0,Math.round(camera.position.z/cell)*cell)
  for(const {cloud,angle,h} of clouds){
   const a=angle+.0019*t
   cloud.position.set(sin(a)*232,h,cos(a)*232).add(camera.position)
  }
 }
}
// Multi-band horizontal surf ring. Repeat with slightly different phases to draw breakers.
export function surf(studio,x,z,r,{phase=0,y=.117,color=0xf5ffe8}={}){
 const b=studio.batch(),n=58
 const pos=(i,d)=>[x+sin(i*2*PI/n)*d,y,z+cos(i*2*PI/n)*d]
 function edge(i){return r+.31*sin(i*10*PI/n+phase)+.15*cos(i*24*PI/n)}
 for(let j=0;j<n;j++){
  const d=edge(j),e=edge(j+1)
  b.quad(pos(j,d-1.55),pos(j,d),pos(j+1,e),pos(j+1,e-1.55),0x60dfcc)
  b.quad(pos(j,d),pos(j,d+.45),pos(j+1,e+.45),pos(j+1,e),color)
  if(j%4)b.quad(pos(j,d+.62),pos(j,d+.78),pos(j+1,e+.78),pos(j+1,e+.62),color)
 }
 return b
}
