import {height} from './terrain.js'
import {water} from './tide.js'
import {solids} from './obstacles.js'
import {waveAt,ampAt,boreAt,boreFront,BORE_HEIGHT} from './water.js'

// Three-quarter chase view: under sail the camera sits off the starboard quarter
// and raised, so the sail, the hull, the wake and the coast ahead all read at once.
export const SIDE=28*Math.PI/180
export const RISE=.26
export function follow(cam,s,h){
 const level=water(s.t),floor=level+.8,dx=Math.sin(s.look),dz=-Math.cos(s.look)
 // The boom pulls back as the Sandpiper gathers speed so the whole skiff, the sea ahead and
 // the coast all fit. Under the King Tide it runs long and low so the bore sits in the frame.
 let d=s.ship?(s.king?22:13+Math.min(6,Math.abs(s.v)*.6)):6.5
 // Boom direction from the skiff out to the camera: straight astern on foot, swung aside under sail.
 const swing=s.ship?SIDE:0,cs=Math.cos(swing),sn=Math.sin(swing)
 const bx=-(dx*cs-dz*sn),bz=-(dz*cs+dx*sn)
 for(const p of solids){
  const x=s.x-p.x,z=s.z-p.z,depth=x*bx+z*bz,across=x*bz-z*bx
  if(depth>0&&Math.abs(across)<p.r+.15)d=Math.min(d,Math.max(.9,depth-Math.sqrt((p.r+.15)**2-across**2)-.25))
 }
 const pivot=Math.max(floor,h+(s.ship?2.1:1.65))
 // Under the King Tide the boom drops low so the bore rises into the frame instead of passing under it.
 const rise=s.king?.24:RISE
 let y=Math.max(floor+1.5,h+(s.ship?d*rise:d*.435),pivot+.6)
 const camX=s.x+bx*d,camZ=s.z+bz*d
 if(s.ship){
  // Stay clear of the swell and of the King Tide bore between the camera and the skiff.
  for(const f of [.25,.5,.75,1]){
   const px=s.x+bx*d*f,pz=s.z+bz*d*f
   const surf=level+waveAt(px,pz,s.t)*ampAt(s.t)+boreAt(pz,boreFront(s))*(s.king?BORE_HEIGHT:0)
   y=Math.max(y,Math.max(height(px,pz),surf)+1.2)
  }
 }
 // Never let the boom dip below a rise of ground between the skiff and the lens.
 for(let i=1;i<=28;i++){
  const u=i/28,ground=height(s.x+bx*d*u,s.z+bz*d*u)
  y=Math.max(y,pivot+(ground+.48-pivot)/u)
 }
 cam.position.set(camX,y,camZ)
 // Aim further ahead and a little higher under sail so tall landmarks stay whole in frame.
 const ahead=s.ship?24:10,lift=s.ship?(s.king?.4:2.4):0
 cam.lookAt(s.x+dx*ahead,pivot+lift,s.z+dz*ahead)
 cam.fov=53+Math.abs(s.v)*.45;cam.updateProjectionMatrix()
}
