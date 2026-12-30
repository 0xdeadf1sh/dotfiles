// Painted at logical 960 by 720. Keep the labels outside this element so the
// user can enlarge them without moving the endpoints of the pointer track.
export function ratchet(c,x,y,value,limit=10){
 const n=Math.max(0,Math.min(limit,Math.round(value)))
 c.save();c.translate(x,y)
 c.fillStyle='#302c21';c.fillRect(0,-4,130,9)
 c.fillStyle='#fca32d';c.fillRect(0,-3,130*n/limit,7)
 c.fillStyle='#e2e2dc'
 for(let i=0;i<=limit;i++)c.fillRect(Math.round(130*i/limit),8,1,i%5?3:6)
 c.fillStyle='#efefdd';c.fillRect(Math.round(130*n/limit)-4,-10,9,20)
 c.restore()
}
export function chapterMark(c,x,y,n,t){
 c.save();c.translate(x-232,y-98);c.globalAlpha=.5
 c.fillStyle='#d6bf9d'
 for(let i=0;i<36;i++)c.fillRect(i*13,0,1,i%5===0?19:7)
 c.fillStyle='#ffac34';c.fillRect(0,24,Math.min(t*2.4,1)*460,2)
 c.font='17px monospace';c.fillText(' / '+String(n).padStart(2,'0'),418,-8)
 c.restore()
}
