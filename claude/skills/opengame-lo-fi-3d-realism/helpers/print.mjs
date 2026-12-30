// Low resolution colour plate for Three.js. A snapped position, a partial affine
// UV correction and distance loss happen in scene space before display grain.
// Inputs are linear. Post converts to monitor space before dithering the ramp.
export function createPrint(T,{height=336,aspect=4/3,snap=.68,affine=.31,steps=32}={}){
  const w=Math.round(height*aspect)
  const target=new T.WebGLRenderTarget(w,height,{depthBuffer:true,magFilter:T.NearestFilter,minFilter:T.NearestFilter})
  const vec=(...v)=>new T.Vector3(...v)
  const uniforms={
    grid:{value:new T.Vector2(w,height)},snap:{value:snap},warp:{value:affine},
    fogTint:{value:new T.Color(0x8c8374)},fogRange:{value:new T.Vector2(5,23)},
    beamOrigin:{value:vec()},beamDir:{value:vec(0,0,-1)},focus:{value:0},power:{value:1},
    keyDir:{value:vec(.52,.71,.45).normalize()},keyTint:{value:new T.Color(0xffdbac)},ambient:{value:new T.Color(0x9ea5aa)},
    dim:{value:1},clock:{value:0},hurt:{value:0},grain:{value:.027},steps:{value:steps}
  }
  const materials=[]
  function ink(map,{actor=false,glow=0,cutout=0,tint=0xffffff,colour=false,transparent=false,depthWrite=!transparent}={}){
    const m=new T.ShaderMaterial({
      uniforms:{...uniforms,plate:{value:map},baseTint:{value:new T.Color(tint)},glow:{value:glow},cutout:{value:cutout},fade:{value:1}},
      defines:{...(actor?{ACTOR:1}:{}),...(map?{PLATE:1}:{})},
      side:T.DoubleSide,vertexColors:colour,transparent,depthWrite,
      vertexShader:`
        uniform vec2 grid;
        uniform float snap,warp;
        varying vec3 st,world,surface,baked;
        varying float eye;
        void main(){
          vec4 pos=projectionMatrix*modelViewMatrix*vec4(position,1.);
          world=(modelMatrix*vec4(position,1.)).xyz;
          surface=normalize(mat3(modelMatrix)*normal);
          eye=pos.w;
          if(pos.w>.16){
            vec2 uv=pos.xy/pos.w*.5*grid;
            pos.xy=mix(uv,floor(uv+.5),snap)*pos.w*2./grid;
          }
          float k=mix(1.,clamp(pos.w,.7,12.),warp);
          st=vec3(uv*k,k);
          #ifdef USE_COLOR
            baked=color;
          #else
            baked=vec3(1.);
          #endif
          gl_Position=pos;
        }
      `,
      fragmentShader:`
        uniform sampler2D plate;
        uniform vec2 fogRange;
        uniform vec3 fogTint,beamOrigin,beamDir,keyDir,keyTint,ambient,baseTint;
        uniform float focus,power,dim,glow,cutout,fade;
        varying vec3 st,world,surface,baked;
        varying float eye;
        void main(){
          vec4 texel=vec4(1.);
          #ifdef PLATE
            texel=texture2D(plate,st.xy/st.z);
            if(texel.a<cutout) discard;
          #endif
          vec3 n=normalize(surface);
          vec3 to=world-beamOrigin;
          float dist=length(to);
          float front=dot(to/max(.001,dist),beamDir);
          float core=smoothstep(.901+focus*.039,.993,front);
          float cone=(core+.043*smoothstep(.70,.97,front))*(1.-smoothstep(2.,11.,dist));
          vec3 lamp=vec3(1.,.76,.49)*(.84+focus*.89)*cone*power;
          lamp+=vec3(.39,.90,1.)*focus*cone*power*1.3;
          vec3 base=baseTint*texel.rgb;
          #ifdef ACTOR
            float d=dot(n,keyDir);
            vec3 body=(ambient*(.50+.16*n.y)+keyTint*(.016+1.13*max(0.,d)))*dim;
            float rim=pow(1.-abs(dot(n,normalize(cameraPosition-world))),3.);
            body+=rim*keyTint*.37+.14*max(0.,-d)*vec3(.68,.81,1.);
            vec3 value=base*baked*(body+lamp+glow);
          #else
            vec3 value=base*(baked*dim+lamp+glow);
          #endif
          float mist=smoothstep(fogRange.x,fogRange.y,eye+.04*dist);
          value=mix(value,fogTint*mix(.68,1.13,smoothstep(-.5,3.6,world.y)),mist);
          gl_FragColor=vec4(value,texel.a*fade);
        }
      `
    })
    materials.push(m)
    return m
  }
  const quad=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const poly=new T.PlaneGeometry(2,2)
  const display=new T.ShaderMaterial({
    uniforms:{...uniforms,src:{value:target.texture}},
    vertexShader:'varying vec2 v;void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D src;
      uniform vec2 grid;
      uniform float clock,hurt,grain,steps;
      float hash(vec2 p){
        vec3 x=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        x+=dot(x,x.yzx+33.33);
        return fract((x.x+x.y)*x.z);
      }
      float threshold(vec2 i){
        vec2 t=mod(i,2.);
        return 2.*t.x+3.*t.y-4.*t.x*t.y;
      }
      void main(){
        vec2 p=floor(v*grid);
        vec2 q=(p+.5)/grid;
        vec3 c=texture2D(src,q).rgb;
        float edge=dot(v-.5,v-.5);
        c*=1.02-1.21*edge;
        c=pow(max(c,vec3(.0001)),vec3(.465));
        c=mix(c,vec3(.72,.095,.025),hurt*min(1.,edge*2.67));
        c+=(hash(p+floor(clock*17.))-.5)*grain;
        float d=(threshold(p)*4.+threshold(floor(p/2.)))/16.;
        c=floor(c*(steps-1.)+d)/(steps-1.);
        gl_FragColor=vec4(c,1.);
      }
    `
  })
  quad.add(new T.Mesh(poly,display))
  function draw(renderer,scene,camera,time){
    const previous=renderer.getRenderTarget(),auto=renderer.autoClear
    uniforms.clock.value=time
    renderer.autoClear=true
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(previous)
    renderer.render(quad,screen)
    renderer.autoClear=auto
  }
  return {target,uniforms,ink,draw,dispose(){
    poly.dispose();display.dispose();target.dispose()
    for(const m of materials)m.dispose()
  }}
}
