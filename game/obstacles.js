import {home,lamps,tower,clamp,dist} from './atlas.js'

// Circles are shared by the runners, the keeper and the camera boom.
export const solids=[]
function add(p,x,z,r){solids.push({x:p.x+x,z:p.z+z,r})}
for(let i=0;i<12;i++)add(home,(i%2?1:-1)*(20+i%3*14),15-i*7,5)
for(let i=0;i<8;i++)add(lamps[2],Math.cos(i)*50,Math.sin(i)*50,5.5+i*.6)
for(let i=0;i<6;i++)add(lamps[4],-36-i*7,-15,9)
for(const side of [-1,1])add(lamps[3],53*side,0,12)
for(const p of lamps)add(p,6,-7,1.7)
add(tower,0,-36,32)
add(lamps[1],-26,-20,17)

export function slide(s,dx,dz){
 const count=Math.ceil(Math.hypot(dx,dz)/.65)||1
 const radius=s.ship?1.65:.38
 for(let j=0;j<count;j++){
  s.x=clamp(s.x+dx/count,-990,990)
  s.z=clamp(s.z+dz/count,-990,990)
  for(const p of solids){
   const x=s.x-p.x,z=s.z-p.z,r=radius+p.r
   if(x*x+z*z>=r*r)continue
   const a=Math.atan2(z,x)
   s.x=p.x+r*Math.cos(a);s.z=p.z+r*Math.sin(a)
   if(s.ship)s.v*=.93
  }
 }
}
export function pilotPoint(s,goal){
 const length=dist(s,goal)||1,dx=(goal.x-s.x)/length,dz=(goal.z-s.z)/length
 let best=Infinity,aim=goal
 for(const p of solids){
  const x=p.x-s.x,z=p.z-s.z,along=x*dx+z*dz,cross=x*dz-z*dx
  const safe=p.r+(s.ship?3:1)
  if(along<=0||along>length||along>safe+24||along>=best||Math.abs(cross)>=safe)continue
  if(dist(goal,p)<safe&&length<safe+4)continue
  const offset=(cross<0?1:-1)*(safe+3)
  aim={x:p.x+dz*offset,z:p.z-dx*offset};best=along
 }
 return aim
}
