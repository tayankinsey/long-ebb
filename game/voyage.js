import {render} from './view.js'
import {move} from './motion.js'
import {use} from './quest.js'
import {hud,canvas,plot} from './hud.js'
import {flood,recover} from './tide.js'
import {fresh,load,save} from './save.js'
import {progress} from './quest.js'
let s=load(),map=false,k={},last=performance.now(),stamp=0
if(s.t)start.textContent='Continue'
onpagehide=()=>save(s)
canvas.oncontextmenu=e=>{e.preventDefault();s.route=[]}
import {listen,sound} from './audio.js'
start.onclick=()=>{listen();menu.hidden=true;start.textContent='Resume';document.activeElement.blur()}
again.onclick=()=>{s=fresh();map=false;start.click()}
onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Escape'){save(s);if(map)map=false;else menu.hidden=!menu.hidden;k={};return}
 if(!menu.hidden||s.done)return
 k[e.code]=true
 if(e.code==='KeyM')map=!map
 if(map)return
 if(e.code==='KeyE'){use(s);save(s)}
 if(e.code==='KeyR')recover(s)
 if(e.code==='KeyG')s.auto=!s.auto
}
onkeyup=e=>delete k[e.code]
onblur=()=>{k={}}
canvas.onpointermove=e=>{if(e.buttons&&!map&&menu.hidden)s.look+=e.movementX*(+.001+look.value*.0001)}
canvas.onclick=e=>{if(map)plot(s,e)}
function frame(now){
 const dt=Math.min(.1,(now-last)/1000);last=now
 const active=menu.hidden&&!map&&!s.done
 if(active){
  const fast=k.KeyF&&s.auto
  for(let i=0;i<(fast?40:1);i++){
   s.t+=dt;move(s,k,dt);flood(s,dt);progress(s)
   if(!s.auto||s.wet>2)break
  }
  if(now-stamp>1500||fast&&!s.auto){save(s);stamp=now}
 }
 sound(s,active);if(!map&&!s.done)render(s);hud(s,map);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
