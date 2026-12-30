// Project one complete colour picture through a curved phosphor screen.
// Positions are normalized to the visible canvas. UI and input use the same lens.
const [bowX,bowY,rows,noise,scan,spread] = [.066,.087,288,.034,.086,1.18]
export function tubeUV(u,v){
 const x=u*2-1,y=v*2-1
 return [.5+.5*x*(1.009+bowX*y*y),.5+.5*y*(1.009+bowY*x*x)]
}
export function createCRT(T,renderer,hud,{width=960,height=Math.round(width*.75),displayRGB=false}={}){
 const plate=new T.WebGLRenderTarget(width,height,{
   colorSpace:displayRGB?T.NoColorSpace:T.SRGBColorSpace,samples:displayRGB?0:2,
   minFilter:T.LinearFilter,magFilter:T.LinearFilter
 })
 const ink=new T.CanvasTexture(hud)
 ink.minFilter=ink.magFilter=T.LinearFilter
 ink.generateMipmaps=false
 const uniforms={picture:{value:plate.texture},ink:{value:ink},time:{value:0},warm:{value:0},size:{value:new T.Vector2()}}
 const material=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,toneMapped:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 v;
 uniform sampler2D picture,ink;
 uniform vec2 size;
 uniform float time,warm;
 float noise2(vec2 p){
   vec3 r=fract(p.xyx*vec3(.1031,.103,.0973));
   r+=dot(r,r.yzx+33.33);
   return fract((r.x+r.y)*r.z)-.5;
 }
 vec3 colour(vec2 q){
   vec4 paper=texture2D(ink,q);
   vec4 image=texture2D(picture,q);
   return mix(${displayRGB?'image':'sRGBTransferOETF(image)'}.rgb,paper.rgb,paper.a);
 }
 void main(){
   vec2 p=v*2.-1.;
   vec2 q=.5+.5*p*(1.009+vec2(${bowX},${bowY})*p.yx*p.yx);
   vec2 edge=abs(q-.5)*vec2(2.,1.5);
   vec2 a=edge-vec2(.864,.614);
   float dist=.136-length(max(a,0.))-min(max(a.x,a.y),0.);
   if(dist<-.018){gl_FragColor=vec4(0.,0.,0.,1.);return;}
   float field=floor(time*30.);
   float line=floor(q.y*${rows}.);
   float roll=1.-smoothstep(.0,.098,abs(fract(q.y+.117*time)-.5));
   float snow=noise2(floor(v*size)+field*vec2(11.,37.));
   float jitter=noise2(vec2(line,field));
   q.x+=.00018*jitter+.00013*roll+warm*(.012*jitter+.009*sin(33.*q.y+time*32.));
   vec2 off=vec2((.67+dot(p,p)*.53+warm*4.)*${spread}/1440.,0.);
   vec3 mid=colour(q), l=colour(q-off), r=colour(q+off);
   vec3 rgb=mix(mid,(l+r)*.5,.195);
   rgb.rb=mix(rgb.rb,vec2(l.r,r.b),.29);
   rgb+=max((l+r)*.5-.58,vec3(0.))*.086;
   float detail=1.-smoothstep(.33,.51,fwidth(q.y)*${rows}.);
   float beam=cos(q.y*6.2831853*${rows}.);
   float luma=dot(rgb,vec3(.299,.587,.114));
   vec3 grid=cos(2.094395*(floor(gl_FragCoord.x)+vec3(0.,1.,2.)));
   rgb*=1.+detail*(beam*${scan}*(1.-.49*luma)+.016*grid);
   rgb*=1.025-.129*pow(dot(p,p)*.5,1.64)-.022*roll;
   rgb+=(snow+jitter*.22)*(${noise}+warm*.45)+.005;
   float lip=exp(-abs(dist-.006)*135.);
   rgb*=.68+.32*smoothstep(0.,.047,dist);
   rgb+=vec3(.68,.81,1.)*(.036*exp(-abs(dist)*29.)+lip*(.035+.038*v.y));
   vec3 result=rgb*smoothstep(-.003,.008,dist);
   gl_FragColor=vec4(result,1.);
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
 quad.frustumCulled=false
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 function begin(){renderer.setRenderTarget(plate)}
 function present(seconds,warmup=0){
   renderer.setRenderTarget(null)
   renderer.getDrawingBufferSize(uniforms.size.value)
   uniforms.time.value=seconds
   uniforms.warm.value=Math.max(0,Math.min(1,warmup))
   ink.needsUpdate=true
   renderer.render(quad,camera)
 }
 function dispose(){plate.dispose();ink.dispose();quad.geometry.dispose();material.dispose()}
 return {begin,present,dispose}
}
