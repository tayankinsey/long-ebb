import {sites,dist,bearing,wrap} from './atlas.js'
import {target,action} from './quest.js'
import {water,wind} from './tide.js'
import {drawChart} from './chart.js'
export {plot} from './chart.js'
export const canvas=document.querySelector('#ink'),pen=canvas.getContext('2d')
const navy='#092c39e8',cream='#fff5da',gold='#ffd078'
function panel(x,y,w,h){pen.fillStyle=navy;pen.beginPath();pen.roundRect(x,y,w,h,9);pen.fill()}
function label(t,x,y,c=cream,size=15,align='left'){pen.textAlign=align;pen.fillStyle=c;pen.font=`bold ${size}px system-ui`;pen.fillText(t,x,y)}
export function hud(s,map){
 const w=innerWidth,h=innerHeight
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}pen.clearRect(0,0,w,h)
 if(!menu.hidden)return
 if(map||s.done)return drawChart(pen,s,true)
 const p=s.route[0]||target(s)
 panel(24,24,356,124);label(s.king?`KING TIDE   /   ${Math.max(0,Math.ceil(s.king-s.t))} s`:'RELIGHT THE COAST',44,49,gold,13)
 label(`LIGHTS   ${s.lit.length} / 5`,44,82,cream,23)
 for(let i=0;i<5;i++){
  pen.beginPath();pen.arc(250+i*25,73,8,0,7);pen.fillStyle=i<s.lit.length?gold:'#0d3442';pen.fill()
  pen.lineWidth=2;pen.strokeStyle=i<s.lit.length?gold:'#fff5da99';pen.stroke()
 }
 label(`${p.name||'Waypoint'}   ·   ${Math.round(dist(s,p))} m`,44,110,cream,18)
 label(`OIL   ${'◆'.repeat(s.oil)}${'◇'.repeat(6-s.oil)}      FINDS   ${s.found.length}/12`,44,133,gold,12)
 panel(w-222,24,198,74);label(`${water(s.t+1)>water(s.t)?'RISING':'EBBING'}   ${Math.ceil(80-s.t%80)}s`,w-204,51,'#9df3e8');label('WIND',w-204,78)
 pen.save();pen.translate(w-68,64);pen.rotate(wind(s.t)-s.look);label('↑',0,10,gold,34,'center');pen.restore()
 if(w>840){panel(w/2-145,25,290,42);for(let i=0;i<8;i++){
 const a=wrap(i*Math.PI/4-s.look);if(Math.abs(a)<1.42)label(['N','NE','E','SE','S','SW','W','NW'][i],w/2+a*92,49,cream,13,'center')}
 for(const n of sites){let a=wrap(bearing(s,n)-s.look);if(Math.abs(a)<1.48)label('◆',w/2+a*92,64,n.name===p.name||s.lit.includes(n.name)?gold:'#65c5c0',10,'center')}}
 drawChart(pen,s,false);label('N',w-117,h-188,navy,13,'center');panel(w-175,h-33,116,25);label('M   CHART',w-117,h-15,gold,12,'center')
 panel(24,h-72,190,48);label(s.ship?`SAIL    ${Math.abs(s.v).toFixed(1)} m/s`:'ON FOOT   /   SHIFT',40,h-42)
 const tip=s.wet>1?`Flooding!   ${Math.ceil(4-s.wet)} s to rescue`:s.until>s.t?s.msg:
  s.gate>0&&s.gate<3?`${s.ship?'Pass':'Board for'} gate ${s.gate+1}  •  ${Math.ceil(s.limit-s.t)} s`:
  !s.oil&&!s.king?'No oil • seek gold marks or Highmoor':
  s.auto&&s.route.length?'Following chart   /   WASD override':
  !s.ship?(action(s)[0]==='Board Sandpiper'?'WASD to walk  •  E to board':''):
  s.king&&dist(s,sites[1])<20?'Step off to ignite Hollow Light':
  s.route.length?'G to follow your course':s.t<120?(Math.abs(s.v)<2?'W to sail  •  Shift trims downwind':'M to plot a route  •  G to follow'):''
 if(tip){panel(w/2-210,h-106,420,35);label(tip,w/2,h-83,gold,15,'center')}
 panel(w/2-196,h-63,392,39);label('E    '+action(s)[0],w/2,h-38,cream,15,'center')
}
