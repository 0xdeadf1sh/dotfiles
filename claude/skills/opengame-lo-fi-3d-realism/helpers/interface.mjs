// A mechanical ratchet dial. Render once per frame in 960 by 720 logical units.
// Use the same graduation pattern for lamp temperature, audio levels and saves.
export function ratchet(c,x,y,value,limit=10){
 const n=Math.max(0,Math.min(limit,Math.round(value)))
 c.save()
 c.translate(x,y)
 c.fillStyle='#100f0a';c.fillRect(-4,-13,limit*13+6,27)
 for(let i=0;i<limit;i++){
  c.fillStyle=i<n?'#eace96':'#474137'
  c.fillRect(i*13,-7-i%2*2,10,15+i%2*2)
  c.fillStyle=i<n?'#ffebbe':'#625548';c.fillRect(i*13,-7-i%2*2,10,2)
 }
 c.restore()
}
export function chapterMark(c,x,y,n,t){
 c.save();c.translate(x,y);c.rotate(-.18)
 c.globalAlpha=.58*Math.min(1,Math.max(0,t*8))
 c.scale(1+Math.exp(-12*t),1+Math.exp(-12*t))
 for(let r of [89,84,68]){
  c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.strokeStyle='#8b3a26';c.lineWidth=r===89?6:3;c.stroke()
 }
 c.font='bold 82px serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ae5136'
 c.fillText(String(n).padStart(2,'0'),0,4)
 c.restore()
}
