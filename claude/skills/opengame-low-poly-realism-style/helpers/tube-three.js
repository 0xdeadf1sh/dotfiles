import * as T from 'three'
import { signal, pointerUV } from './tube-core.js'
// Owns one canvas. CSS sets the element's aspect ratio to the source aspect.
// Render the HUD into the returned 2D context in source coordinates. Clear it each frame.
export function createTube(canvas,{width=640,height=480,uiWidth=width,uiHeight=height,maxHeight=1440,preserveDrawingBuffer=false}={}){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,preserveDrawingBuffer,antialias:false,powerPreference:'high-performance'})
 const surface=document.createElement('canvas')
 surface.width=uiWidth; surface.height=uiHeight
 const hud=surface.getContext('2d')
 const ink=new T.CanvasTexture(surface)
 ink.generateMipmaps=false
 ink.minFilter=ink.magFilter=T.LinearFilter
 const target=new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace,depthBuffer:true,samples:0})
 const uniforms={frame:{value:target.texture},ink:{value:ink},src:{value:new T.Vector2(width,height)},dst:{value:new T.Vector2()},clock:{value:0},strength:{value:1}}
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
   varying vec2 vUv;
   uniform sampler2D frame,ink;
   uniform float clock,strength;
   uniform vec2 src,dst;
   vec3 sampleFrame(vec2 q){
     vec4 ui=texture2D(ink,q);
     vec3 scene=sRGBTransferOETF(texture2D(frame,q)).rgb;
     return mix(scene,ui.rgb,ui.a);
   }
   `+signal+`
   void main(){gl_FragColor=vec4(tube(vUv,src,dst,clock,strength),1.);}
   `})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
 quad.frustumCulled=false
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 function resize(){
   const h=Math.max(1,Math.min(maxHeight,Math.round((canvas.clientHeight||height)*window.devicePixelRatio)))
   const w=Math.round(h*width/height)
   renderer.setSize(w,h,false)
   uniforms.dst.value.set(w,h)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas);resize()
 function draw(scene,camera,seconds,amount=1,overlay=null){
   renderer.setRenderTarget(target)
   renderer.render(scene,camera)
   if(overlay){renderer.clearDepth();const ac=renderer.autoClear;renderer.autoClear=false
     renderer.render(overlay.scene,overlay.camera);renderer.autoClear=ac}
   renderer.setRenderTarget(null)
   ink.needsUpdate=true
   uniforms.clock.value=seconds;uniforms.strength.value=T.MathUtils.clamp(amount,0,1)
   renderer.render(quad,ortho)
 }
 function pointer(clientX,clientY){
   const r=canvas.getBoundingClientRect()
   const [u,v]=pointerUV((clientX-r.left)/r.width,(clientY-r.top)/r.height,uniforms.strength.value)
   return {x:u*uiWidth,y:v*uiHeight}
 }
 function dispose(){observer.disconnect();target.dispose();ink.dispose();quad.geometry.dispose();material.dispose();renderer.dispose()}
 return {renderer,hud,draw,resize,pointer,dispose}
}
