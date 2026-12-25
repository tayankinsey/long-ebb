import {height} from './terrain.js'
import {water} from './tide.js'
import {solids} from './obstacles.js'
import {waveAt,ampAt,boreAt,boreFront,BORE_HEIGHT} from './water.js'
export function follow(cam,s,h){
 const level=water(s.t),floor=level+.8,dx=Math.sin(s.look),dz=-Math.cos(s.look)
 // The boom pulls back as the Sandpiper gathers speed so the sea ahead stays in view.
 let d=s.ship?13+Math.min(4,Math.abs(s.v)*.16):6.5
 for(const p of solids){
  const x=s.x-p.x,z=s.z-p.z,depth=x*dx+z*dz,side=x*dz-z*dx
  if(depth>0&&Math.abs(side)<p.r+.15)d=Math.min(d,Math.max(.9,depth-Math.sqrt((p.r+.15)**2-side*side)-.25))
 }
 const pivot=Math.max(floor,h+(s.ship?2.1:1.65))
 let y=Math.max(floor+1.5,h+(s.ship?5.0:d*.435),pivot+.6)
 const camX=s.x-dx*d,camZ=s.z-dz*d
 if(s.ship){
  // Stay clear of the swell and of the King Tide bore between the camera and the skiff.
  for(const f of [.25,.5,.75,1]){
   const px=s.x-dx*d*f,pz=s.z-dz*d*f
   const surf=level+waveAt(px,pz,s.t)*ampAt(s.t)+boreAt(pz,boreFront(s))*(s.king?BORE_HEIGHT:0)
   y=Math.max(y,Math.max(height(px,pz),surf)+1.2)
  }
 }
 for(let i=1;i<=24;i++){
  const u=i/24,ground=height(s.x-dx*d*u,s.z-dz*d*u)
  y=Math.max(y,pivot+(ground+.48-pivot)/u)
 }
 cam.position.set(camX,y,camZ)
 cam.lookAt(s.x+dx*12,pivot,s.z+dz*12)
 cam.fov=53+Math.abs(s.v)*.45;cam.updateProjectionMatrix()
}
