import {clamp,dist,bearing,wrap} from './atlas.js'
import {wind} from './tide.js'
import {region} from './terrain.js'
import {slide,pilotPoint} from './obstacles.js'
export function move(s,k,dt){
 if(s.lock>s.t&&!s.ship){s.v=0;return}
 let turn=+!!k.KeyD-!!k.KeyA,go=+!!k.KeyW-!!k.KeyS,side=0
 if(turn||go||k.Space)s.auto=false
 const target=s.route[0]
 if(s.auto&&target){
  const error=wrap(bearing(s,pilotPoint(s,target))-s.a)
  turn=clamp(error*5,-1,1);go=Math.abs(error)<.55?1:0
  if(dist(s,target)<4){s.route.shift();s.v=0;s.auto=s.route.length>0;return}
  if(Math.abs(error)>.61)s.v*=Math.exp(-dt*5)
 }else if(!s.ship){side=turn;turn=0;s.a=s.look}
 if(!target)s.auto=false
 s.a+=turn*dt*(s.ship?1.32:3)
 const fast=k.ShiftLeft||k.ShiftRight
 if(s.ship){
  const power=(1+s.found.length*.03)*(1+.52*Math.cos(wind(s.t)-s.a))
  const speed=(fast?15:10)*power*[1.15,.9,.56,1.38,.72][region(s.x,s.z)]
  s.v+=((k.Space?0:go*speed)-s.v)*(1-Math.exp(-dt*(k.Space?6:go?1.15:.62)))
  s.lean=turn*.16
 }else{
  s.v=go*(fast?6:3.6);side*=fast?6:3.6
  if(k.Space&&!s.jump)s.vy=6
  s.vy-=17*dt;s.jump=Math.max(0,s.jump+s.vy*dt)
 }
 slide(s,dt*(s.v*Math.sin(s.a)+side*Math.cos(s.a)),dt*(-s.v*Math.cos(s.a)+side*Math.sin(s.a)))
 if(s.ship)s.boat={x:s.x,z:s.z}
 if(s.ship||s.auto)s.look+=wrap(s.a-s.look)*(1-Math.exp(-3*dt))
}
