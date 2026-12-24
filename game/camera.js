import {height} from './terrain.js'
export function follow(cam,s,h){
 const d=s.ship?13:6.5,dx=Math.sin(s.look),dz=-Math.cos(s.look)
 let y=h+d*.435
 for(let i=1;i<=12;i++){
  const u=i/12,ground=height(s.x-dx*d*u,s.z-dz*d*u)
  y=Math.max(y,h+1.6+(ground-h-.75)/u)
 }
 cam.position.set(s.x-dx*d,y,s.z-dz*d)
 cam.lookAt(s.x+dx*12,h+1.65,s.z+dz*12);cam.fov=53+Math.abs(s.v)*.45;cam.updateProjectionMatrix()
}
