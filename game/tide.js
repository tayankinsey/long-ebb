import {height} from './terrain.js'
import {home,dist} from './atlas.js'
export const water=t=>0.4-4.6*Math.cos(t*Math.PI/80)
export const wind=t=>.55*Math.sin(t/17)+t/47-.4
export function recover(s){
 const {x,z}=s.safe||home
 Object.assign(s,{x,z,boat:{x:x+3,z},wet:0,climb:0,lock:0,v:0,t:s.t+18,auto:false,ship:false,jump:0,vy:0,msg:'Rescued  /  +18 seconds',until:s.t+23})
}
export function flood(s,dt){
 const depth=water(s.t)-height(s.x,s.z)
 s.wet=depth>.35?s.wet+dt*(s.ship&&Math.abs(s.v)>5?.23:1):0
 if(s.wet>4)recover(s)
}
