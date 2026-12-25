import {height,terrainTint} from './terrain.js'
import {water} from './tide.js'
import {sites,lamps,stones,finds,caches,gates,dist} from './atlas.js'
const paper=document.createElement('canvas'),c=paper.getContext('2d')
paper.width=paper.height=400
const tint=Uint32Array.from({length:160000},(_,i)=>terrainTint(i%400*5-1000,(i/400|0)*5-1000))
let tick=-1
function repaint(t){
 if(tick===Math.floor(t/3))return
 tick=Math.floor(t/3)
 const level=water(t),next=Math.max(level,water(t+20),water(t+40))
 const image=c.createImageData(400,400),data=image.data

 for(let i=0;i<160000;i++){
  const x=i%400*5-1000,z=(i/400|0)*5-1000,h=height(x,z)
  const color=h<level?0x137d88:h<next?0x70c5b6:tint[i]
  const f=Math.max(.74,Math.min(1.06,.96+.16*(height(x+5,z+5)-h)+(h%4<.35?-.12:0)))
  for(let j=0;j<3;j++)data[i*4+j]=(color>>16-j*8&255)*f
  data[i*4+3]=255
 }
 c.putImageData(image,0,0)
}
const scale=()=>Math.min(innerHeight-84,innerWidth*.69)/2000
export function plot(s,e){
 const p={x:(e.clientX-innerWidth*.38)/scale(),z:(e.clientY-innerHeight/2)/scale()}
 if(Math.max(Math.abs(p.x),Math.abs(p.z))>990)return
 const node=[...sites,...finds,...stones,...gates,...caches].find(n=>dist(p,n)<20)
 s.route.push(node||p)
}
export function drawChart(ctx,s,full){
 repaint(s.t);ctx.save()
 const w=innerWidth,h=innerHeight,r=full?1000*scale():82,m=full?scale():.29
 if(full){ctx.fillStyle='#092c39f7';ctx.fillRect(0,0,w,h)}
 ctx.translate(full?w*.38:w-117,full?h/2:h-124)
 ctx.beginPath();if(full)ctx.rect(-r,-r,2*r,2*r);else ctx.arc(0,0,r,0,7)
 ctx.strokeStyle='#fff0ca';ctx.lineWidth=6;ctx.stroke();ctx.clip();ctx.fillStyle='#144350';ctx.fillRect(-r,-r,2*r,2*r)
 if(!full)ctx.translate(-s.x*m,-s.z*m)
 ctx.drawImage(paper,-1000*m,-1000*m,m*2000,m*2000)
 ctx.textAlign='center';ctx.font='bold 13px system-ui'
 if(full){
  ctx.strokeStyle='#51372930';ctx.lineWidth=1;ctx.beginPath()
  for(let i=-800;i<=800;i+=200){ctx.moveTo(-r,i*m);ctx.lineTo(r,i*m);ctx.moveTo(i*m,-r);ctx.lineTo(i*m,r)}ctx.stroke()
  ctx.fillStyle='#462731df';for(const [x,z,n] of [[-720,350,'S H E L V E S'],[0,550,'S A L T   F L A T S'],[735,0,'C O R A L'],[-245,-855,'D U N E S'],[20,-220,'T R E N C H']])ctx.fillText(n,x*m,z*m)
 }
 function line(path,color,width,dash=[]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();for(const p of path)ctx.lineTo(p.x*m,p.z*m);ctx.stroke();ctx.setLineDash([])}
 line(s.trace,'#753744',3);line([s,...s.route],'#542339',6);line([s,...s.route],'#fffacd',3,[7,5])
 function dot(p,color,size){ctx.beginPath();ctx.arc(p.x*m,p.z*m,size,0,7);ctx.fillStyle=color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#0b3041';ctx.stroke()}
 for(const p of finds)if(!s.found.includes(p.name))dot(p,'#ffe655',4)
 for(const p of stones)dot(p,s.posts.includes(p.name)?'#ff8133':'#97edff',6)
 for(const p of caches)if(!s.keys.includes(p.name))dot(p,'#fff',4)
 for(const p of gates){dot(p,'#ec5452',4);if(full){ctx.fillStyle='#153848';ctx.fillText(p.name,p.x*m-43,p.z*m+4)}}
 for(const p of sites){dot(p,s.lit.includes(p.name)?'#ffbb21':'#fff8e4',8);if(full){const x=p.x*m,y=p.z*m+(p===lamps[4]?-17:23);ctx.fillStyle='#103746';ctx.fillRect(x-57,y-15,114,21);ctx.fillStyle='white';ctx.fillText(p.name,x,y)}}
 for(const p of s.route)dot(p,'#fc5741',5)
 if(!s.ship)dot(s.boat,'#21417c',4)
 ctx.translate(s.x*m,s.z*m);ctx.rotate(s.a);ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(9,10);ctx.lineTo(0,6);ctx.lineTo(-9,10);ctx.closePath();ctx.fillStyle='#fa4930';ctx.fill();ctx.stroke();ctx.restore()
 if(!full)return
 ctx.save();ctx.translate(w*.76,h*.19);ctx.fillStyle='#ffda8d';ctx.font='italic 32px Georgia';ctx.fillText(s.done?'Highmoor is safe':'Ebb atlas',0,0)
 const legend=[['#ffe655','Gold','Oil & sailcloth'],['#97edff','Blue','Waystone'],['#fff8e4','White','Beacon / lens'],['#137d88','Teal','Under water'],['#70c5b6','Mint','Flood risk • 40s']]
 ctx.textAlign='left';ctx.font='bold 15px system-ui'
 legend.forEach(([color,name,meaning],i)=>{
  const y=(i+4)*h*.046
  ctx.beginPath();ctx.arc(7,y-5,6,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
  ctx.strokeStyle='#fff1d580';ctx.lineWidth=1;ctx.stroke()
  ctx.fillStyle='#fff1d5';ctx.fillText(name,23,y);ctx.fillText(meaning,98,y)
 })
 const notes=[`${s.lit.length} / 5  lights   ·   ${s.found.length} / 12  finds`,`${Math.floor(s.t/60)}m ${s.t%60|0}s at sea`,...Array(7).fill(''),'Click to plot a course','Right click to clear','G   Follow after closing','M   Return to world']
 if(s.done)notes.splice(9,4,'Your lights brought the','fleet home through the fog.','','Esc   Voyage menu')
 ctx.font='bold 15px system-ui';ctx.fillStyle='#fff1d5';notes.forEach((v,i)=>ctx.fillText(v,0,(i+1)*h*.046));ctx.restore()
}
