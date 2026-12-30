// Descriptive measures for art direction. Supply aligned crops with black borders removed.
// Browser use: pass ImageData to measure. Node CLI: give one or more binary RGB PPM files.
export function measure({width,height,data},roi=[0,0,width,height]){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1)throw Error('Invalid image size')
 const channels=data.length/(width*height)
 if(channels!==3&&channels!==4)throw Error('Expected RGB or RGBA bytes')
 const [x,y,w,h]=roi
 if(!roi.every(Number.isInteger)||x<0||y<0||w<1||h<1||x+w>width||y+h>height)throw Error('Crop outside frame')
 const bins=new Uint32Array(16),hues=new Uint32Array(12),values=new Float32Array(w*h)
 let black=0,bright=0,chroma=0,edges=0,planes=0,count=0
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=((y+j)*width+x+i)*channels
  const r=data[k],g=data[k+1],b=data[k+2]
  const l=.213*r+.715*g+.072*b
  const hi=Math.max(r,g,b),lo=Math.min(r,g,b),c=hi-lo
  values[j*w+i]=l
  bins[Math.min(15,Math.floor(l/16))]++
  if(l<60)black++
  if(l>219)bright++
  if(c>45){
   const hue=hi===r?(g-b)/c:hi===g?2+(b-r)/c:4+(r-g)/c
   hues[Math.floor((hue+6)%6*2)]++
  }
  chroma+=c/255
  if(i>0&&j>0){
   const diff=Math.max(Math.abs(l-values[j*w+i-1]),Math.abs(l-values[(j-1)*w+i]))
   count++
   if(diff>=37)edges++
   if(diff<5)planes++
  }
 }
 const ratio=(n,k=w*h)=>Math.round(n*1000/Math.max(1,k))/1000
 return {width:w,height:h,dark:ratio(black),highlights:ratio(bright),chroma:ratio(chroma),edges:ratio(edges,count),flat:ratio(planes,count),
  values:Array.from(bins,b=>ratio(b)),hue:Array.from(hues,b=>ratio(b))}
}
export function ppm(bytes){
 let i=0
 function word(){
  while(i<bytes.length){
   if(bytes[i]===35){while(i<bytes.length&&bytes[i]!==10)i++}
   if(bytes[i]<=32)i++;else break
  }
  let token=''
  while(i<bytes.length&&bytes[i]>32)token+=String.fromCharCode(bytes[i++])
  return token
 }
 if(word()!=='P6')throw Error('Expected binary P6 PPM')
 const width=Number(word()),height=Number(word())
 if(word()!=='255')throw Error('Expected 8-bit channels')
 if(bytes[i]===13&&bytes[i+1]===10)i+=2
 else if(bytes[i]<=32)i++
 const data=bytes.subarray(i)
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||data.length!==width*height*3)throw Error('Wrong PPM length')
 return {width,height,data}
}
if(typeof process!=='undefined'&&process.argv?.[1]&&import.meta.url.startsWith('file:')){
 const {pathToFileURL}=await import('node:url')
 if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const {readFile}=await import('node:fs/promises')
  const names=process.argv.slice(2)
  if(!names.length){console.error('node proof.mjs reference.ppm game.ppm');process.exitCode=1}
  for(const name of names)console.log(JSON.stringify({name,...measure(ppm(await readFile(name)))}))
 }
}
