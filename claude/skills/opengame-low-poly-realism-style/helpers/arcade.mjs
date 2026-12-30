// Cosmetic handheld for a fictional arcade world. The facets, painted glass,
// concentric light rings and charge markings are one static decorative mesh.
export function arcade(m,{enamel=0x4e5963,trim=0xaf8052,light=0x77caaf}={}){
  const dark=0x232630,edge=0xb7b9b3,rubber=0x343335
  const mm=([x,y,z,k=1])=>[x*.001,y*.001,z*.001,k]
  const plate=(color,...corners)=>m.patch('metal',color,...corners.map(mm))
  const strip=(color,r,...path)=>m.tube('metal',color,path.map(([x,y,z,k])=>[x*.001,y*.001,z*.001,r*.001,k]),6)
  const band=(tile,color,rows,n=14)=>m.rings(tile,color,
    rows.map(([y,w,k])=>[y*.001,w*.001,w*.001,-.085,0,k]),n)
  // This curved part has the same space claim as the default palm contacts.
  band('leather',rubber,[[-126,19,.38],[-121,24,.56],[-104,24,.68],
    [-44,24,.82],[32,24,.95],[59,24,.58],[67,22,.41]])
  band('metal',dark,[[-126,21,.53],[-124,26],[-115,26],[-112,23]])
  band('metal',edge,[[55,24,.5],[58,27],[64,27],[67,24]])
  // Sections along the optical axis. Every lip has a separate bevel highlight.
  function shell(color,rows,exponent=.55,n=16){
    m.rings('metal',color,rows.map(([z,w,d,y,k=1])=>[z*.001,w*.001,d*.001,-y*.001,0,k]),
      n,exponent,([x,y,z,k])=>[x,-z,y,k])
  }
  shell(dark,[[-251,24,17,89,.43],[-238,28,24,88],[-136,30,30,87],
    [-112,30,32,85],[-62,31,32,85],[-43,28,27,88],[-33,23,19,89,.69]])
  shell(enamel,[[-254,26,22,94,.49],[-250,30,25,94,1.37],[-242,30,25,94],
    [-151,32,25,94,.77],[-142,35,30,94,1.31],[-134,35,30,94],
    [-69,35,30,94],[-64,35,30,94,1.45],[-57,31,27,94,.99],[-51,28,25,94,.67]])
  shell(dark,[[-285,18,18,94,.55],[-280,26,26,94],[-246,26,26,94]],1)
  for(const z of [-275,-262,-228,-217]){
    const r=z<-240?28:33
    shell(z===-262?trim:dark,[[z-3,r-3,r-4,94,.55],[z-2,r,r-1,94,1.31],
      [z+2,r,r-1,94],[z+3,r-3,r-4,94,.51]],z<-240?1:.64)
  }
  shell(light,[[-286,11,11,94,1.8],[-284,16,16,94]],1)
  shell(trim,[[-149,33,27,94],[-146,36,31,94,1.2],[-140,36,31,94],[-139,34,29,94,.61]])
  // Scuffed enamel ribs, inset panels and asymmetric wear.
  for(const s of [-1,1]){
    strip(edge,1.15,[s*16,119,-237],[s*17,119,-171,.47],[s*20,122,-146])
    strip(edge,1.35,[s*22,119,-138],[s*22,119,-65])
    strip(dark,2.3,[s*28,109,-204],[s*29,109,-153])
    for(let j=0;j<5;j++){
      const z=-130+j*9
      strip(dark,2.5,[s*32,111,z],[s*35,95,z+5],[s*34,83,z+5])
      strip(edge,.74,[s*34,105,z+3],[s*36,97,z+6,.57])
    }
    plate(trim,[s*33,104,-204],[s*34,104,-166],[s*34,92,-171],[s*33,92,-209])
    for(let j=0;j<8;j++){
      const z=-236+j*17.4,k=Math.sin(j*25+s)
      strip(edge,.52,[s*13,119,z],[s*(14+k*3),119.5,z+3+k*3])
    }
  }
  // A high-value island reads even with the room behind it in shadow.
  shell(dark,[[-121,13,4,123],[-81,13,5,123],[-77,11,4,122]])
  for(let i=0;i<4;i++){
    const z=-114+9*i
    plate(i<3?light:trim,[-7,129,z,1.7],[7,129,z,1.7],[7,129,z+4,1.6],[-7,129,z+4,1.6])
  }
  shell(edge,[[-57,26,21,94,.68],[-50,27,22,94],[-45,26,21,94,.91]])
  shell(dark,[[-46,25,20,94],[-39,24,19,94,.65],[-36,21,16,94]])
  shell(rubber,[[-38,16,14,94],[-32,16,14,94]],1)
  shell(trim,[[-33,13,13,94],[-31,13,13,94]],1)
  shell(dark,[[-31,10,10,94],[-30,10,10,94]],1)
  shell(light,[[-30,6,6,94],[-29,6,6,94,2]],1)
}
