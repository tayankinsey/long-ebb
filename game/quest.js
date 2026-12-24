import {lamps,tower,dist} from './atlas.js'
export function target(s){return lamps.find(p=>!s.lit.includes(p.name))||tower}
export function use(s){
 let p=target(s)
 if(dist(s,p)<12){if(p===tower)s.done=true;else s.lit.push(p.name);return}
 if(s.ship||dist(s,s.boat)<5){s.ship=!s.ship;s.v=0;s.jump=0}
}
