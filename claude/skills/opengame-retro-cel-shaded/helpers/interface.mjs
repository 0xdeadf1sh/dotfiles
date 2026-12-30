// Paint in the same palette and logical resolution as the game. One full
// diamond is one step. The upper face stays bright under every sky.
export function ratchet(c,x,y,value,limit=10){
 c.save();c.translate(x,y)
 for(let i=0;i<limit;i++){
  c.beginPath();c.moveTo(-6,0);c.lineTo(0,-10);c.lineTo(6,0);c.lineTo(0,10);c.closePath()
  c.fillStyle=i<value?'#ffbc33':'#e4c781';c.fill();c.strokeStyle='#733c1a';c.stroke()
  c.fillStyle=i<value?'#fff7a3':'#977543';c.fillRect(-2,-4,4,4);c.translate(14,0)
 }
 c.restore()
}
export function chapterMark(c,x,y,n,t){
 c.save();c.translate(x,y)
 for(let i=0;i<2;i++){
  c.save();c.scale(i?-1:1,1);c.translate(230+8*Math.sin(t*6),0)
  for(let j=0;j<3;j++){
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(44,-62,88,-44);c.quadraticCurveTo(43,-40,0,0)
   c.fillStyle=j===0?'#ffd244':'#6acecb';c.fill();c.translate(9,7);c.rotate(.26)
  }
  c.restore()
 }
 c.restore()
}
