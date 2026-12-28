// Generate the original owner-approved YG lettermark in mask-safe raster sizes.
import {writeFileSync} from 'node:fs'
import {deflateSync,crc32} from 'node:zlib'
function chunk(type,data){
  const header=Buffer.alloc(8),checksum=Buffer.alloc(4)
  header.writeUInt32BE(data.length);header.write(type,4);checksum.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type),data])))
  return Buffer.concat([header,data,checksum])
}
function line(x,y,x1,y1,x2,y2,r){
  const dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy)))
  return Math.hypot(x-x1-dx*t,y-y1-dy*t)<=r
}
function white(x,y){
  const Y=line(x,y,154,190,197,256,15)||line(x,y,240,190,197,256,15)||line(x,y,197,256,197,322,15)
  const dx=x-322,dy=y-256,r=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)
  const G=(r>=54&&r<=83&&(angle>=.42||angle<=-.54))||line(x,y,322,261,390,261,14)||line(x,y,390,261,390,286,14)
  return Y||G
}
for(const [size,name] of [[192,'icon-192.png'],[512,'icon-512.png'],[180,'apple-touch-icon.png']]){
  const pixels=Buffer.alloc(size*(1+size*3)),head=Buffer.alloc(13)
  head.writeUInt32BE(size,0);head.writeUInt32BE(size,4);head[8]=8;head[9]=2
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    let cover=0
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(white((x+(i+.5)/4)*512/size,(y+(j+.5)/4)*512/size))cover++
    const k=y*(1+size*3)+1+x*3
    for(const [c,b] of [201,32,42].entries())pixels[k+c]=Math.round(b+(255-b)*cover/16)
  }
  writeFileSync(new URL('../public/'+name,import.meta.url),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]))
}
