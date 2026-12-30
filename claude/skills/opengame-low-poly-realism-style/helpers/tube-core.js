// All signal operations here are in display-referred RGB. Convert linear inputs first.
// Supply sampleFrame(uv) containing both the game and HUD, origin at bottom left.
// The strength-zero path is an exact passthrough for comparisons.
export const signal = /* glsl */`
float staticNoise(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec2 faceplate(vec2 uv,float strength){
  vec2 p=uv*2.-1.;
  return .5+.5*p*(1.+strength*(vec2(.048,.07)*p.yx*p.yx-.012));
}
vec3 tube(vec2 uv,vec2 source,vec2 display,float clock,float strength){
  if(strength<=0.)return sampleFrame(uv);
  vec2 texel=1./source;
  vec2 q=faceplate(uv,strength);
  float field=floor(clock*30.);
  float line=floor(q.y*source.y);
  float band=fract(q.y-clock*.105);
  float roll=1.-smoothstep(0.,.13,abs(band-.5));
  q.x+=strength*texel.x*((staticNoise(vec2(line,field))-.5)*.32+sin(q.y*40.+clock*2.3)*(.14+.63*roll));
  vec2 edge=abs(q-.5)*2.;
  vec2 corner=max(edge-vec2(.91,.88),0.)/vec2(.09,.12);
  float mask=1.-smoothstep(.96,1.03,length(corner));
  float bleed=(.52+.62*edge.x*edge.x)*strength;
  vec2 off=vec2(texel.x*bleed,0.);
  vec3 c=sampleFrame(q);
  vec3 a=sampleFrame(q-off);
  vec3 b=sampleFrame(q+off);
  vec3 v=c*.68+(a+b)*.16;
  v.rb=mix(v.rb,vec2(a.r,b.b),.31);
  vec3 glow=max((a+b)*.5-.57,0.)*.084;
  v+=glow;
  float y=dot(v,vec3(.299,.587,.114));
  v=mix(vec3(y),v,1.028);
  float flyback=.5-.5*cos(6.283185*q.y*source.y);
  float detail=smoothstep(1.,2.,display.y/source.y);
  float scan=1.+(.5-flyback)*detail*(.142-.055*y);
  float grain=staticNoise(floor(uv*display)+field*vec2(7.,47.))-.5;
  vec3 grid=cos(2.094395*(floor(uv.x*display.x)+vec3(0.,1.,2.)));
  v*=scan*(1.+.024*grid*detail)*(.996-.032*roll);
  v+=grain*.033+(staticNoise(vec2(line,field))-.5)*.011;
  v*=1.-.21*pow(dot(edge,edge)*.5,1.8);
  v=v*1.035+.007;
  return clamp(mix(c,v*mask,strength),0.,1.);
}
`

// Map a pointer in the displayed rectangle into the source raster before hit tests.
export function pointerUV(u,v,strength=1){
 const x=2*u-1,y=2*v-1
 return [.5+.5*x*(1+strength*(.048*y*y-.012)),.5+.5*y*(1+strength*(.07*x*x-.012))]
}
