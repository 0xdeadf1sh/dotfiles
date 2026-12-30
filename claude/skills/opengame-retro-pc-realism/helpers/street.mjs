// Street and plant kit. Append parts to workshop.batch(), then finish once
// per cullable district. Angles are in radians. Positions are in metres.
const {PI,sin,cos}=Math
const tar=0x343435,stone=0xa3947c,glass=0x435766
const steel=0xa6aaa1,oxide=0x974b35,gold=0xe6ad40,black=0x373832
export function building(b,x,z,w,h,material,tint,back=0){
  const depth=7.5,base=back,top=base+h
  b.box(x,base+h/2,z-depth/2,w,h,depth,material,tint)
  for(const y of [base+.34,base+3.5,top-.35,top]){
    b.box(x,y,z-depth/2,w+.44,.18,depth+.4,'plaster',stone)
    b.box(x,y-.17,z-depth/2,w+.24,.1,depth+.22,'iron',0x625643)
  }
  b.box(x,top+.4,z-depth*.5,w+.36,.35,depth+.4,'iron',0x57483b)
  for(let i=0;i<4;i++){
    const dx=x+i*1.61-w*.24
    b.box(dx,top+.83,z-3,.45,1.65,.56,'brick',0x956853)
    b.box(dx,top+1.62,z-3,.57,.21,.66,'iron',tar)
  }
  const cols=Math.floor(w/2.36)
  for(let j=0;j<cols;j++){
    const u=x-w*.5+w/cols*(j+.5)
    for(let v=base+1.88;v<top-1;v+=3){
      const k=(j+Math.floor(v))%4
      b.box(u,v,z+.02,1.52,2.22,.15,'plaster',0xe2d2ac)
      b.box(u,v,z+.11,1.25,1.91,.13,'iron',k===2?0x6e7372:k===1?glass:0x2e343b)
      b.box(u,v+.21,z+.18,1.25,.06,.055,'wood',0xc6c1ae)
      b.box(u,v,z+.18,.075,1.92,.055,'wood',0xc6c1ae)
      b.box(u,v-1.14,z+.11,1.69,.12,.38,'plaster',stone)
      if(k===1)b.box(u,v+.71,z+.181,1.15,.36,.045,'wood',0x7d7770)
    }
  }
}
export function tower(b,x,y,z,r,h,industrial){
  if(industrial){
    b.cylinder(x,y+h*.29,z,r,h*.58,'plaster',0x9ca4a4,0,0,0,24,.59)
    b.cylinder(x,y+h*.79,z,r*.59,h*.42,'plaster',0xa4a4a2,0,0,0,24,1.18)
    b.ring(x,y+h,z,r*.69,.27,'iron',0x64534f,PI/2)
    for(let j=0;j<20;j++){
      const a=j*PI/10
      b.rod([x+r*cos(a),y,z+r*sin(a)],[x+r*.59*cos(a),y+h*.58,z+r*.59*sin(a)],.1,'plaster',0x9c9b8f)
    }
  }else{
    b.cylinder(x,y+h/2,z,r,h,'plaster',0x876857,0,0,0,16,.7)
    for(let i=0;i<8;i++)b.cylinder(x,y+h*(.44+.07*i),z,r*(.88-.021*i),h*.068,'enamel',i%2?0x9c3a26:0xdecbb5,0,0,0,16)
    b.ring(x,y+h,z,r*.7,.12,'iron',tar,PI/2)
    b.cylinder(x,y+h+.27,z,.15,.42,'lit',0xff4f2d)
  }
}
export function mast(b,x,z,h=8){
  b.cylinder(x,h/2,z,.105,h,'wood',0x534735,0,0,0,10,.74)
  b.cylinder(x,-.63,z,.19,3.26,'iron',tar)
  for(const i of [0,1]){
    b.box(x,h-.53*i,z,1.6,.096,.096,'wood',0x433b32)
    for(const s of [-1,1])b.cylinder(x+.63*s,h+.135-.53*i,z,.051,.24,'iron',0xc6beab)
  }
}
export function bench(b,x,z){
  for(const k of [-1,1]){
    b.box(x+k*.88,.24,z,.11,.48,.49,'iron',tar)
    b.box(x+k*.88,.61,z-.19,.078,.84,.09,'iron',tar,-.15)
  }
  for(let i=0;i<4;i++){
    b.box(x,.51,z-.25+i*.14,2.55,.055,.12,'wood',0x377070)
    b.box(x,.63+i*.115,z-.17-i*.021,2.55,.095,.055,'wood',0x367371,-.15)
  }
}
export function rail(b,x,z,len,h=0){
  for(let d=0;d<=len+.01;d+=len/Math.ceil(len/2.6)){
    b.cylinder(x,h+.54,z-d,.043,1.12,'enamel',gold)
    b.box(x,h+.055,z-d,.16,.11,.16,'iron',black)
  }
  for(const y of [.53,1.09])b.cylinder(x,h+y,z-len/2,.044,len,'enamel',gold,PI/2)
}
export function pipe(b,x,y,z,l,r=.32,color=oxide){
  b.cylinder(x,y,z,r,l,'enamel',color,PI/2,0,0,16)
  for(let i=-l*.5;i<=l*.5;i+=3.2){
    b.cylinder(x,y,z+i,r*1.22,.19,'iron',steel,PI/2)
    b.cylinder(x,y,z+i,r*1.26,.032,'iron',black,PI/2)
    for(let k=0;k<6;k++){
      const a=k*PI/3
      b.cylinder(x+sin(a)*r*1.08,y+cos(a)*r*1.08,z+i,.034,.245,'iron',black,PI/2,0,0,6)
    }
  }
}
export function overhead(b,x,y,d,w){
  const z=-d
  for(const off of [-.38,.38])b.box(x,y+off,z,w,.1,.33,'iron',black)
  const n=Math.ceil(w/.96)
  for(let i=0;i<n;i++){
    const p=x-w/2+i*w/n
    b.rod([p,y+(i%2?.38:-.38),z],[p+w/n,y+(i%2?-.38:.38),z],.058,'iron',0x64645b)
  }
}
export function lamp(b,x,y,z,w,shade=0xffe4b2){
  b.box(x,y,z,w+.12,.18,.31,'iron',black)
  b.box(x,y-.02,z+.08,w,.109,.23,'lit',shade)
  for(const k of [-.37,.37])b.box(x+w*k,y,z+.18,.045,.146,.07,'iron',black)
}
export function pump(b,x,y,z,r,color=oxide){
  b.cylinder(x,y,z,r,.35,'iron',black,PI/2)
  b.cylinder(x,y,z+.18,r*.9,.15,'enamel',color,PI/2)
  b.ring(x,y,z+.25,r*.89,.056,'iron',steel)
  for(let i=0;i<9;i++){
    const a=i*PI*2/9
    b.cylinder(x+sin(a)*r*.72,y+cos(a)*r*.72,z+.25,.047,.068,'iron',steel,PI/2,0,0,6)
  }
  b.cylinder(x,y,z+.33,r*.52,.25,'iron',0x303832,PI/2)
  b.ring(x,y,z+.46,r*.39,.038,'iron',steel)
}
export function rack(b,x,d,y,r,theme){
  const z=-d,h=theme==='reactor'?5.8:4.1
  b.cylinder(x,y+h*.5,z,r,h,'enamel',theme==='reactor'?0x507978:0x829495,0,0,0,18)
  for(const offset of [.2,h*.33,h-.5,h]){
    b.cylinder(x,y+offset,z,r+.11,.16,'iron',black)
    b.ring(x,y+offset,z,r+.13,.029,'iron',steel,PI/2)
  }
  for(const side of [-1,1])b.cylinder(x+.22*side,y+h*.5,z+r+.15,.026,h,'enamel',gold)
  for(let off=.23;off<h;off+=.31)b.cylinder(x,y+off,z+r+.15,.017,.45,'iron',0x64574a,0,0,PI/2,6)
  b.cylinder(x,y+h+.16,z,r*.39,.37,'iron',steel)
}
