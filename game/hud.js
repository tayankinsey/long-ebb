import {sites,dist} from './atlas.js'
import {target} from './quest.js'
export const canvas=document.querySelector('#ink'),pen=canvas.getContext('2d')
export function hud(s,map){
 canvas.width=innerWidth;canvas.height=innerHeight
 const p=target(s);pen.fillStyle='#092e3a';pen.font='bold 20px system-ui';pen.fillText(s.done?'Highmoor is safe!':`${p.name}   ${Math.round(dist(s,p))} m   ·   E interact`,25,44)
 if(map){pen.fillRect(0,70,500,500);pen.fillStyle='white';for(const n of [...sites,s])pen.fillText(n.name||'▲',250+n.x/4,320+n.z/4)}
}
export function plot(s,e){s.route.push({x:(e.clientX-250)*4,z:(e.clientY-320)*4})}
