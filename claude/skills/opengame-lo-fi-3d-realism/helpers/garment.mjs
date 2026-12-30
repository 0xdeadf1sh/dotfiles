// Four cuts on one skeleton. Dimensions in the patterns are millimetres.
// Cross sections include the centre offset and a baked fold or contact shadow.
const iron = 0x928778, welt = 0x332b27, chalk = 0xd7c9ab
const {sin, cos, PI} = Math

export function garment(m, part, look, side = 0) {
  const {variant: v, skin, coat, shirt, pants, shoe} = look
  const bomber = v === 0, work = v === 1, vest = v === 2, sport = v === 3
  const outer = bomber ? 'leather' : work ? 'denim' : vest ? 'canvas' : 'cloth'
  const leg = work || vest ? 'canvas' : 'denim'
  const s = side || 1
  const point = ([x,y,z,k = 1]) => [x/1000,y/1000,z/1000,k]
  const patch = (tile, c, ...p) => m.patch(tile,c,...p.map(point))
  const trim = (tile, c, r, ...p) =>
    m.tube(tile,c,p.map(([x,y,z,k = 1]) => [x/1000,y/1000,z/1000,r/1000,k]),5)
  // The twist runs across the grain. Keep the two sides of the UV seam coincident.
  function cut(tile,c,rows,n = 12,power = .91,crush = 0) {
    const surface = []
    m.rings(tile,c,rows.map(([h,w,d,z=0,x=0,k=1]) =>
      [h/1000,w/1000,d/1000,z/1000,x/1000,k]),n,power,([x,y,z,k],a,i)=>{
      const phase = a*s + i*.84 + v
      const pressure = crush*sin(phase*3)
      const p = [x + pressure*.0025*sin(a), y + crush*.004*sin(2*a + .7*i),
        z - pressure*.003*cos(a), k*(1 + .067*pressure)]
      const ring = surface[i] ??= []
      ring.push(p)
      return p
    })
    return surface
  }
  // Tailor appliqués directly on the cut. Sample a fractional column so a
  // zipper, cuff or stripe follows the taper through every row of the cloth.
  function panel(surface,tile,c,columns,from,to,raise = 3,back = false) {
    const rows = []
    for (let i=from;i<=to;i++) {
      const ring = surface[i], n = ring.length-1
      const row = (typeof columns === 'function' ? columns(i) : columns).map(t=>{
        const at = ((back ? n : n/2) + t + n) % n, a = Math.floor(at)
        const p = ring[a].map((q,j) => q+(ring[a+1][j]-q)*(at-a))
        const angle = 2*PI*(at/n-.5)
        p[0] += sin(angle)*raise/1000
        p[2] -= cos(angle)*raise/1000
        return p
      })
      rows.push(row)
    }
    m.grid(tile,c,rows)
  }

  if (part === 'hips') {
    cut(leg,pants,[[-95,82,71,9,0,.52],[-61,148,100,15,0,.78],[-23,173,122,17],
      [18,177,119,14],[52,172,111,12],[90,157,104,9,0,.58],[124,152,98,8,0,.67]],16,.88)
    cut('leather',welt,[[37,178,119,12],[42,181,121,12],[78,172,114,11],[82,167,111,11]],16,.86)
    patch('metal',iron,[-30,77,-111],[30,77,-111],[30,41,-113],[-30,41,-113])
    patch('leather',welt,[-23,70,-112],[22,70,-112],[22,48,-114],[-23,48,-114])
    for(const f of [-1,1]) {
      // Flapped rear pocket and the turned edge over the hip seam.
      patch(leg,pants,[21*f,28,139],[123*f,28,114],[113*f,-38,112],[36*f,-54,134])
      trim('seam',pants,2,[26*f,24,141],[75*f,22,135],[123*f,22,117])
      trim(leg,pants,7,[109*f,83,-82],[116*f,60,-84],[119*f,33,-87])
    }
    return
  }
  if (part === 'torso') {
    const bulk = [10,0,19,-5][v]
    // A recessed abdomen, chest mass pitched forward and sloped trapezius.
    const body = cut(outer,sport ? shirt : coat,[
      [-45,166,112,9,0,.52],[-31,173,117,10],[-6,174,120,11],
      [8,182,127,10,0,.74],[28,184,126,9],[64,169,116,7,0,.86],
      [89,162,108,6],[134,155,101,4,0,.84],[158,159,106,2],
      [208,167,111,0],[273,188,122,-7],[322,202,130,-9],
      [371,212,124,-6],[403,210,108,0],[424,192,96,5],
      [452,141,89,8,0,.94],[473,81,76,8,0,.76],[481,62,65,7,0,.56]
    ].map(([y,w,d,z,x,k],i)=>[y,w+bulk*(i<14?1:.4),d+bulk*.88,z,x,k]),20,.93,vest?.52:.83)
    // Across the shoulder blades the back yoke changes the grain direction.
    panel(body,'seam',sport?coat:bomber?welt:coat,[-3,-2,-1,0,1,2,3],12,13,4,true)
    if (bomber) {
      cut('rib',welt,[[-49,172,118,10],[-41,181,124,10],[-8,185,129,11],[0,182,128,11]],16,.89)
      cut('leather',coat,[[434,116,97,8,0,.61],[457,117,96,9],[485,100,86,14],
        [503,92,78,16],[510,92,77,15,0,.69]],16,.81,.32)
      const opening = i => .80 + (i-2)*.058
      panel(body,'rib',shirt,i=>[-opening(i),-opening(i)*.6,0,opening(i)*.6,opening(i)],2,15,8)
      for(const f of [-1,1]) {
        panel(body,'metal',iron,i=>[f*opening(i)-.036,f*opening(i)+.036],2,14,10)
        const edges=[[1.23,1.34,1.44],[1.24,1.52,1.79],[1.21,1.67,2.19],
          [1.15,1.72,2.41],[1.08,1.58,2.17],[1.07,1.58,2.03],[1.17,1.48,1.57]]
        const lapel=i=>edges[i-10]
        panel(body,'leather',coat,i=>lapel(i).map(x=>x*f),10,16,13)
        panel(body,'seam',welt,i=>[lapel(i)[0]*f,(lapel(i)[0]+.046)*f],10,16,14)
        trim('seam',welt,5,[f*138,175,-86],[f*97,105,-105],[f*89,85,-117])
      }
    } else if (work) {
      panel(body,'seam',coat,[-.15,.15],2,15,5)
      for(const f of [-1,1]) {
        const cols = f>0 ? [.57,1,2,2.37] : [-2.37,-2,-1,-.57]
        panel(body,'canvas',coat,cols,9,11,6)
        panel(body,'seam',coat,cols,11,12,9)
        panel(body,'cloth',coat,i=>[.48,1,i===12?1.09:1.92].map(x=>x*f),12,16,7)
      }
      // Messenger bag, strap and contrasting piping visible to a chase camera.
      panel(body,'leather',welt,i=>[(i-9)*.32-.31,(i-9)*.32,(i-9)*.32+.31],2,15,10,true)
      panel(body,'leather',welt,i=>[(9-i)*.32-.28,(9-i)*.32,(9-i)*.32+.28],2,15,17)
      cut('canvas',0x6d5d49,[[-89,59,26,82,171,.61],[-72,74,49,83,174],
        [45,76,54,82,171],[86,71,50,82,175],[97,58,42,82,175]],10,.47)
      trim('leather',welt,6,[115,39,131],[171,34,141],[237,44,130])
    } else if (vest) {
      for(const j of [3,6,9,11]) {
        for(const back of [false,true]) {
          const cols=[-3,-2,-1,0,1,2,3]
          panel(body,'rib',coat,cols,j,j+1,5,back)
        }
      }
      panel(body,'leather',welt,[-.18,.18],1,16,9)
      panel(body,'metal',iron,[-.04,.04],1,16,11)
      cut('canvas',coat,[[431,117,98,8],[456,115,94,4],[502,101,84,0],[510,94,81,0]],16,.88)
      trim('metal',iron,4,[0,380,-155],[0,353,-163])
    } else {
      // Athletic shirt with inset bands and a rib-knit neckline.
      cut('rib',coat,[[454,97,92,7],[477,89,82,8],[488,75,76,6]],16)
      for(const back of [false,true]) {
        panel(body,'cloth',coat,[-4,-3,-2,-1,0,1,2,3,4],10,11,4,back)
        panel(body,'rib',coat,[-4,-3,-2,-1,0,1,2,3,4],1,2,4,back)
      }
    }
    return
  }
  if (part === 'upper') {
    // The sleeve cap turns from the shoulder into the arm above the biceps.
    const finish = sport ? -167 : work ? -220 : -323
    const fabric = vest || sport ? shirt : coat
    const rows = [[finish,63,67,3,6*s,.54],[finish+7,69,73,2,6*s,.87]]
    if (finish < -250) rows.push([-286,68,71,4,6*s],[-262,65,72,5,7*s, .74],
      [-242,74,77,3,6*s],[-207,66,74,-3,8*s,.81])
    rows.push([-142,72,83,-9,12*s],[-98,77,92,-6,10*s],[-52,80,94,-1,7*s],
      [-4,75,88,2,3*s],[25,66,75,3,-4*s],[46,47,64,7,-16*s],[54,25,38,9,-32*s,.81])
    const sleeve = cut(vest?'rib':outer,fabric,rows,12,.96,.68)
    if (sport || work) {
      cut('skin',skin,[[-327,41,46,10,0,.66],[-307,52,55,9],[-278,55,55,8],
        [-240,53,57,2],[-199,58,65,-4,4*s,.89],[-156,61,71,-6,6*s,.64],[-125,54,62,-7,6*s,.57]])
      cut(work?'denim':'rib',coat,[[finish-8,65,69,2,7*s, .67],[finish,72,77,3,7*s],
        [finish+21,75,79,2,8*s],[finish+31,70,75,2,8*s,.79]],12,.94,.46)
      const col = s===1 ? [2,3,4] : [-4,-3,-2]
      const top = sleeve.length-1
      panel(sleeve,'seam',sport?coat:chalk,col,top-5,top-3,4)
      if(work){
        const mark=(coords,i,j,colour,raise)=>panel(sleeve,'canvas',colour,coords.map(x=>x*s),top-i,top-j,raise)
        mark([2.1,3,3.9],5,3,0x644638,7)
        mark([2.23,3,3.77],5,4,0xc4ab78,9)
        mark([2.23,3,3.77],4,3,0x9d432d,9)
        mark([2.83,3,3.17],5,3,0x513224,10)
      }
    }
    return
  }
  if (part === 'forearm') {
    if (work || sport) {
      cut('skin',skin,[[-267,21,21,0,0,.61],[-256,25,23,0,0,.74],[-246,28,24,0,0,.95],[-239,28,25,0,0,.77],[-225,30,26,-1],
        [-184,33,29,-2,1*s],[-129,43,39,-3,5*s],[-88,51,47,-5,7*s],
        [-46,56,54,-1,5*s],[-8,51,53,5,2*s],[24,41,44,5,0,.78]])
      if (s<0) {
        cut('leather',welt,[[-233,32,30],[-228,33,31],[-208,36,33],[-205,35,32]],10)
        cut('seam',iron,[[-229,34,32],[-227,34,32]],10)
        patch('metal',iron,[-34,-203,-22],[-39,-205,10],[-39,-234,10],[-34,-234,-22])
      } else if(work) {
        cut('leather',welt,[[-235,33,30],[-228,35,31],[-216,35,31],[-213,33,30]],12)
        cut('seam',iron,[[-223,36,32],[-220,36,32]],12)
      }
    } else {
      const c=vest?shirt:coat
      cut(vest?'rib':outer,c,[[-256,35,34,0,0,.67],[-228,39,38,-1],[-205,44,41,-2],
        [-189,55,51,-1],[-171,52,50,-2,0,.68],[-155,59,55,-2,3*s],
        [-111,61,58,-3,6*s],[-66,69,65,-1,7*s],[-31,68,71,4,4*s,.82],
        [3,63,66,7,3*s],[28,49,51,7,2*s,.62]],12,.91,.9)
      cut('rib',vest?shirt:welt,[[-257,36,34,0,0,.63],[-253,39,37],[-225,42,41],[-214,43,42,0,0,.78]],12,.93,.21)
    }
    return
  }
  if (part === 'thigh') {
    const bag = vest ? 9 : work ? 5 : 0
    const rows = [[-454,57,61,-4,0,.58],[-429,66,72,-6],[-402,69,78,-8],
      [-378,74,78,-3,0,.81],[-347,67,74,3,0,.73],[-312,73,81,4],
      [-252,77,92,3,2*s],[-180,84,102,4],[-117,91,111,6,-3*s,.92],
      [-78,94,113,8,-4*s,.78],[-49,87,111,13,-6*s,.7],[6,81,94,12,-5*s,.64],
      [38,71,81,11,-6*s,.58]]
    const cloth = cut(leg,pants,rows.map(([y,w,d,z,x,k])=>[y,w+bag,d+bag,z,x,k]),12,.91,.96)
    panel(cloth,'seam',pants,[s*2.8-.07,s*2.8+.07],2,10,5)
    if (work || vest) {
      // Bellows pleats on the outer side, with a folded top.
      cut('canvas',pants,[[-312,14,64,6,86*s,.47],[-300,23,77,6,88*s],
        [-251,21,79,5,93*s],[-194,15,76,3,98*s,.78],[-181,12,71,4,97*s]],8,.53,.34)
      cut('seam',pants,[[-227,14,76,5,105*s,.73],[-219,19,83,5,103*s],
        [-179,16,83,5,101*s],[-175,11,74,4,99*s]],8,.43)
    }
    return
  }
  if (part === 'calf') {
    // Pinch behind the bent knee, swell below it and hang the cloth over
    // the shoe. Draw the ankle folds diagonally to break up regular rings.
    const cloth = cut(leg,pants,[[-432,68,84,-6,0,.54],[-422,74,85,-6],
      [-404,66,78,-6,0,.74],[-387,79,86,-3,3*s],[-366,66,67,0,0,.74],
      [-346,70,71,2],[-298,63,64,5],[-211,65,73,14,2*s],
      [-144,71,81,15,4*s],[-91,71,75,12,2*s,.88],[-62,64,67,6,1*s,.72],
      [-40,67,70,2],[-10,68,73,-3],[21,60,63,-4,0,.71]],12,.92,1)
    panel(cloth,'seam',pants,[s*2.8-.07,s*2.8+.07],1,12,5)
    return
  }
  if (part === 'shoe') {
    const outsole = sport ? chalk : 0x211e1e
    // Broad ball, square heel, raised toe. A second contour along the length
    // keeps the arch narrower than the forefoot in the walk cycle.
    function last([x,y,z,k],a) {
      const arch = Math.exp(-(((z+.018)/.043)**2))
      return [x*(1-.17*arch) + s*.007*sin(z*17),y + .007*Math.max(0,cos(a))**6,
        z,k]
    }
    m.rings('sole',outsole,[[-.090,.066,.141,-.064,0,.48],[-.085,.073,.148,-.064],
      [-.065,.073,.148,-.064],[-.059,.069,.144,-.064,0,.76]],14,.64,last)
    m.rings('leather',shoe,[[-.064,.071,.144,-.064,0,.67],[-.046,.071,.145,-.063],
      [-.026,.066,.137,-.059],[-.012,.065,.112,-.038],[.023,.061,.085,-.013],
      [.066,.056,.067,0,0,.8],[.102,.053,.061,0,0,.54]],14,.72,last)
    for(let i=0;i<4;i++) {
      const y=-14+10*i, z = -165+17*i
      trim('seam',sport?chalk:iron,2.4,[-34,y-2,z+12],[0,y+3,z-1],[34,y-2,z+12])
    }
  }
}
