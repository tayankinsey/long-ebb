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
// Map glyphs: a lantern tower for the lamps, a striped light for Hollow Light, a house for Highmoor, a gate for the gates.
const INK='#0b3041'
function lampIcon(ctx,x,y,color,lit,size=1){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size)
 if(lit){
  const g=ctx.createRadialGradient(0,-1,0,0,-1,15)
  g.addColorStop(0,'#ffd24acc');g.addColorStop(.5,'#ffb92a55');g.addColorStop(1,'#ffb92a00')
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-1,15,0,7);ctx.fill()
 }
 ctx.lineWidth=1.5;ctx.strokeStyle=INK;ctx.lineJoin='round'
 ctx.beginPath();ctx.moveTo(-5.2,7);ctx.lineTo(-2.6,-4);ctx.lineTo(2.6,-4);ctx.lineTo(5.2,7);ctx.closePath()
 ctx.fillStyle=color;ctx.fill();ctx.stroke()
 ctx.beginPath();ctx.arc(0,-7,2.7,0,7);ctx.fillStyle=lit?'#fff7c9':color;ctx.fill();ctx.stroke()
 ctx.fillStyle=INK;ctx.fillRect(-7,6.6,14,2.4)
 if(lit){
  ctx.strokeStyle='#ffe68a';ctx.lineWidth=1.6;ctx.lineCap='round'
  for(const [ax,ay] of [[-11,-7],[11,-7],[-8,-13],[8,-13]]){
   ctx.beginPath();ctx.moveTo(ax*.5,ay*.5-1);ctx.lineTo(ax,ay);ctx.stroke()
  }
 }
 ctx.restore()
}
function towerIcon(ctx,x,y,color,lit,size=1){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size)
 if(lit){
  const g=ctx.createRadialGradient(0,-8,0,0,-8,17)
  g.addColorStop(0,'#fff2b0dd');g.addColorStop(.5,'#ffc94a55');g.addColorStop(1,'#ffc94a00')
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,-8,17,0,7);ctx.fill()
 }
 ctx.lineWidth=1.6;ctx.strokeStyle=INK;ctx.lineJoin='round'
 ctx.beginPath();ctx.moveTo(-5.6,9);ctx.lineTo(-3.2,-4);ctx.lineTo(3.2,-4);ctx.lineTo(5.6,9);ctx.closePath()
 ctx.fillStyle=color;ctx.fill();ctx.stroke()
 ctx.beginPath();ctx.moveTo(-4.4,-1);ctx.lineTo(4.4,-1);ctx.moveTo(-5,4);ctx.lineTo(5,4)
 ctx.strokeStyle=lit?'#b0412a':INK;ctx.lineWidth=1.6;ctx.stroke()
 ctx.beginPath();ctx.arc(0,-8,3,0,7);ctx.fillStyle=lit?'#fff7c9':color;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=1.4;ctx.stroke()
 ctx.fillStyle=INK;ctx.fillRect(-7.6,8.6,15.2,2.4)
 ctx.restore()
}
function houseIcon(ctx,x,y,color){
 ctx.save();ctx.translate(x,y)
 ctx.lineWidth=1.5;ctx.strokeStyle=INK;ctx.lineJoin='round'
 ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(0,-7.5);ctx.lineTo(7,0);ctx.closePath()
 ctx.fillStyle='#e2573f';ctx.fill();ctx.stroke()
 ctx.beginPath();ctx.rect(-5.2,0,10.4,7);ctx.fillStyle=color;ctx.fill();ctx.stroke()
 ctx.fillStyle=INK;ctx.fillRect(-1.2,3,2.4,4)
 ctx.restore()
}
function gateIcon(ctx,x,y,color){
 ctx.save();ctx.translate(x,y)
 ctx.lineWidth=1.4;ctx.strokeStyle=INK
 ctx.fillStyle=color
 ctx.fillRect(-5.6,-5,2.8,11);ctx.strokeRect(-5.6,-5,2.8,11)
 ctx.fillRect(2.8,-5,2.8,11);ctx.strokeRect(2.8,-5,2.8,11)
 ctx.fillRect(-5.6,-6.6,11.2,2.6);ctx.strokeRect(-5.6,-6.6,11.2,2.6)
 ctx.restore()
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
 function line(path,color,width,dash=[]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash(dash);ctx.beginPath();for(const p of path)ctx.lineTo(p.x*m,p.z*m);ctx.stroke();ctx.setLineDash([])}
 // The wake of the voyage: a solid amber line. The course still to sail: dashed, brighter.
 line(s.trace,'#2b1524',full?9:7);line(s.trace,'#ffb456',full?4.5:3.5)
 line([s,...s.route],'#2b1524',full?9:7);line([s,...s.route],'#fffacd',full?4.5:3.5,[9,6])
 function dot(p,color,size){ctx.beginPath();ctx.arc(p.x*m,p.z*m,size,0,7);ctx.fillStyle=color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=INK;ctx.stroke()}
 for(const p of finds)if(!s.found.includes(p.name))dot(p,'#ffe655',4.5)
 for(const p of stones)dot(p,s.posts.includes(p.name)?'#ff8133':'#97edff',6)
 for(const p of caches)if(!s.keys.includes(p.name))dot(p,'#fff',4.5)
 const glyph=full?1:.72
 for(const p of gates){gateIcon(ctx,p.x*m,p.z*m,'#ec5452');if(full){ctx.fillStyle='#153848';ctx.fillText(p.name,p.x*m-43,p.z*m+4)}}
 for(const p of s.route)dot(p,'#ffd447',5)
 for(const p of lamps){
  const lit=s.lit.includes(p.name)
  lampIcon(ctx,p.x*m,p.z*m,lit?'#ffc93c':'#fff8e4',lit,glyph)
 }
 const hollow=sites.find(p=>p.name==='Hollow Light'),moor=sites.find(p=>p.name==='Highmoor')
 towerIcon(ctx,hollow.x*m,hollow.z*m,s.king||s.done?'#ffc93c':'#fff8e4',!!(s.king||s.done),glyph*1.25)
 houseIcon(ctx,moor.x*m,moor.z*m,'#fff8e4')
 if(full){
  ctx.font='bold 13px system-ui';ctx.textAlign='center'
  // Label boxes try below, above, then either side, and skip any spot that would sit on a marker.
  const marks=[
   ...finds.filter(p=>!s.found.includes(p.name)).map(p=>({x:p.x,z:p.z,r:7})),
   ...stones.map(p=>({x:p.x,z:p.z,r:8})),
   ...caches.filter(p=>!s.keys.includes(p.name)).map(p=>({x:p.x,z:p.z,r:7})),
   ...s.route.map(p=>({x:p.x,z:p.z,r:7})),
   ...gates.map(p=>({x:p.x,z:p.z,r:9})),
   ...lamps.map(p=>({x:p.x,z:p.z,r:10})),
   {x:hollow.x,z:hollow.z,r:11},{x:moor.x,z:moor.z,r:11}
  ]
  const boxes=[]
  const clear=(bx,by)=>!marks.some(q=>q.x*m>bx-q.r&&q.x*m<bx+114+q.r&&q.z*m>by-15-q.r&&q.z*m<by+6+q.r)
   &&!boxes.some(b=>bx<b[0]+b[2]+4&&bx+114+4>b[0]&&by<b[1]+b[3]+4&&by+21+4>b[1])
  for(const p of sites){
   const sx=p.x*m,sy=p.z*m
   let spot=null
   for(const [dx,dy] of [[0,27],[0,-23],[76,4],[-76,4],[0,54],[0,-50]]){
    if(clear(sx+dx-57,sy+dy-15)){spot=[sx+dx,sy+dy];break}
   }
   if(!spot)spot=[sx,sy-23]
   const x=spot[0],y=spot[1]
   boxes.push([x-57,y-15,114,21])
   ctx.fillStyle='#103746';ctx.fillRect(x-57,y-15,114,21)
   ctx.fillStyle=p.name==='Hollow Light'&&(s.king||s.done)?'#ffd447':p.name==='Highmoor'?'white':s.lit.includes(p.name)?'#ffd447':'white'
   ctx.fillText(p.name,x,y)
  }
 }
 if(!s.ship)dot(s.boat,'#21417c',4)
 ctx.translate(s.x*m,s.z*m);ctx.rotate(s.a);ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(9,10);ctx.lineTo(0,6);ctx.lineTo(-9,10);ctx.closePath();ctx.fillStyle='#fa4930';ctx.fill();ctx.stroke();ctx.restore()
 if(!full)return
 ctx.save();ctx.translate(w*.76,h*.19);ctx.textAlign='left'
 ctx.fillStyle='#ffda8d';ctx.font='italic 32px Georgia';ctx.fillText(s.done?'Highmoor is safe':'Ebb atlas',0,0)
 ctx.font='bold 15px system-ui';ctx.fillStyle='#fff1d5'
 ctx.fillText(`${s.lit.length} / 5  lights   ·   ${s.found.length} / 12  finds`,0,34)
 ctx.fillText(`${Math.floor(s.t/60)}m ${s.t%60|0}s at sea`,0,60)
 const legend=[['#ffe655','Gold','Oil & sailcloth'],['#97edff','Blue','Waystone'],['#fff8e4','White','Beacon / lens'],['#137d88','Teal','Under water'],['#70c5b6','Mint','Flood risk • 40s']]
 legend.forEach(([color,name,meaning],i)=>{
  const y=100+i*24
  ctx.beginPath();ctx.arc(7,y-5,6,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
  ctx.strokeStyle='#fff1d580';ctx.lineWidth=1;ctx.stroke()
  ctx.fillStyle='#fff1d5';ctx.font='bold 15px system-ui';ctx.fillText(name,23,y);ctx.fillText(meaning,98,y)
 })
 // Status of the five lamps, right column.
 const listTop=250
 ctx.font='bold 16px system-ui';ctx.fillStyle='#ffda8d';ctx.fillText(`LIGHTS   ${s.lit.length} / 5`,0,listTop)
 ctx.fillStyle='#fff1d540';ctx.fillRect(0,listTop+9,282,1.5)
 lamps.forEach((p,i)=>{
  const y=listTop+40+i*27,lit=s.lit.includes(p.name)
  ctx.beginPath();ctx.arc(8,y-5,7,0,7);ctx.fillStyle=lit?'#ffbb21':'#103746';ctx.fill()
  ctx.lineWidth=2;ctx.strokeStyle=lit?'#ffbb21':'#fff8e4aa';ctx.stroke()
  ctx.font='bold 15px system-ui';ctx.fillStyle=lit?'#ffe08a':'#e7dfc9';ctx.textAlign='left';ctx.fillText(p.name,26,y)
  ctx.textAlign='right';ctx.fillStyle=lit?'#ffcf3a':'#9fb0b3';ctx.fillText(lit?'LIT':'dark',282,y)
 })
 const controls=s.done?['Your lights brought the','fleet home through the fog.','','Esc   Voyage menu']:['Click to plot a course','Right click to clear','G   Follow after closing','M   Return to world']
 ctx.textAlign='left';ctx.font='bold 15px system-ui';ctx.fillStyle='#fff1d5'
 controls.forEach((v,i)=>ctx.fillText(v,0,h*.81-96+i*24))
 ctx.restore()
}
