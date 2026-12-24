import {home,lamps,tower,dist,gates,caches,stones,finds,wrap} from './atlas.js'
import {water,wind,recover} from './tide.js'
export const remaining=s=>lamps.filter(p=>!s.lit.includes(p.name)).sort((a,b)=>dist(a,s)-dist(b,s))
export function target(s){
 const p=remaining(s)[0]
 if(p===lamps[4]&&s.gate<3)return gates[s.gate]
 if(p===lamps[2]&&s.keys.length<2)return caches.find(v=>!s.keys.includes(v.name))
 return p||tower
}
function tell(s,text){s.msg=text;s.until=s.t+4}
export function progress(s){
 if(!s.trace.length||dist(s,s.trace.at(-1))>9)s.trace.push({x:s.x,z:s.z})
 if(s.gate>0&&s.gate<3&&s.t>s.limit){s.gate=0;tell(s,'Run expired • start at Gate I')}
 if(s.ship&&s.gate<3&&dist(s,gates[s.gate])<14){
  if(!s.gate)s.limit=s.t+56
  s.gate++;tell(s,`Sail gates  ${s.gate} / 3`)
 }
 if(s.king&&s.t>s.king){recover(s);s.king=s.t+300;tell(s,'The wave broke • another 5 minutes')}
 if(s.climb&&(Math.abs(s.x-lamps[1].x+5)>5.1-s.climb||Math.abs(s.z-lamps[1].z)>6-s.climb))s.climb=0
}
export function action(s){
 const near=(p,d=9)=>dist(p,s)<d
 const find=finds.find(p=>near(p)&&!s.found.includes(p.name))
 if(find)return [`Salvage ${find.name}`,()=>{s.found.push(find.name);s.oil=Math.min(6,s.oil+2);tell(s,find.name+' • +2 oil (max 6) / +3% sail') }]
 const stone=stones.find(p=>near(p)&&!s.posts.includes(p.name))
 if(stone&&s.oil)return ['Light waystone • 1 oil',()=>{s.oil--;s.posts.push(stone.name);s.safe=stone;tell(s,'Rescue point changed')}]
 if(s.ship)return ['Step off Sandpiper',()=>{s.ship=s.auto=false;s.v=0;s.x+=2.4*Math.cos(s.a);s.z+=2.4*Math.sin(s.a)}]
 const lens=caches.find(p=>near(p)&&!s.keys.includes(p.name))
 if(lens)return ['Collect '+lens.name,()=>{s.keys.push(lens.name);tell(s,`Lenses  ${s.keys.length} / 2`)}]
 if(near(tower,20)&&s.king)return ['Ignite the Hollow Light',()=>{s.done=true;s.auto=false}]
 const p=remaining(s).find(p=>near(p,13))
 if(p){
  const i=lamps.indexOf(p)
  if(i===1&&s.climb===0&&dist(s,p)>6)return ['Walk to the cargo stack • within 6m',()=>tell(s,'Approach the cargo from the east')]
  if(i===1&&s.climb<3)return [`Climb cargo ledge  ${s.climb+1}/3`,()=>{if(!(s.lock>s.t)){s.climb++;s.lock=s.t+.6;s.x=p.x-1.1-(s.climb-1)*1.3;s.z=p.z;s.a=s.look=-Math.PI/2;s.jump=s.vy=0;s.auto=false}}]
  if(i===1&&s.lock>s.t)return ['Pulling up…',()=>{s.v=0}]
  if(i===0&&Math.abs(wrap(wind(s.t)-s.vane))>.48)return [`Turn vane clockwise • wind ${Math.round(((wind(s.t)*180/Math.PI)%360+360)%360)}° / vane ${s.vane*45/Math.PI*4|0}°`,()=>s.vane=(s.vane+Math.PI/4)%(2*Math.PI)]
  if(i===2&&s.keys.length<2)return ['Locate two lenses • M chart',()=>tell(s,'Look northwest and northeast of the spires')]
  if(i===3&&water(s.t)>0)return ['Wait for low water • rest 10s',()=>s.t+=10]
  if(i===4&&s.gate<3)return ['Sail gates I → II → III first',()=>tell(s,'Start southwest of the bank')]
  if(s.oil)return ['Light '+p.name+' • 1 oil',()=>{
   s.oil--;s.lit.push(p.name);s.flame=s.t+1.3;s.safe=p;tell(s,'Beacon lit • '+p.name)
   if(s.lit.length===5){s.king=s.t+300;tell(s,'King Tide! Run for the Hollow Light')}
  }]
 }
 if(near(home,16)&&s.oil<4)return ['Refill oil',()=>s.oil=6]
 if(dist(s,s.boat)<7||s.climb>0)return ['Board Sandpiper',()=>{s.ship=true;s.climb=s.jump=s.vy=0;s.x=s.boat.x;s.z=s.boat.z}]
 if(near(home,16))return ['Refill oil',()=>s.oil=6]
 return ['Call Sandpiper • +8s',()=>{s.boat={x:s.x+3,z:s.z};s.t+=8}]
}
export function use(s){action(s)[1]()}
