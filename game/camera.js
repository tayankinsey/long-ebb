import {height} from './terrain.js'
import {water} from './tide.js'
import {solids} from './obstacles.js'
export function follow(cam,s,h){
 const floor=water(s.t)+.8,dx=Math.sin(s.look),dz=-Math.cos(s.look)
 let d=s.ship?13:6.5
 for(const p of solids){
  const x=s.x-p.x,z=s.z-p.z,depth=x*dx+z*dz,side=x*dz-z*dx
  if(depth>0&&Math.abs(side)<p.r+.15)d=Math.min(d,Math.max(.9,depth-Math.sqrt((p.r+.15)**2-side*side)-.25))
 }
 const pivot=Math.max(floor,h+1.65)
 let y=Math.max(floor+1.5,h+d*.435,pivot+.6)
 for(let i=1;i<=24;i++){
  const u=i/24,ground=height(s.x-dx*d*u,s.z-dz*d*u)
  y=Math.max(y,pivot+(ground+.48-pivot)/u)
 }
 cam.position.set(s.x-dx*d,y,s.z-dz*d)
 cam.lookAt(s.x+dx*12,pivot,s.z+dz*12)
 cam.fov=53+Math.abs(s.v)*.45;cam.updateProjectionMatrix()
}
