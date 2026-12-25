import {T,group,cone,box,piece,blue,red,gold,wood,cream} from './parts.js'
export function keeper(hero){
 const body=group(hero),arms=[],legs=[],scarf=[]
 cone(body,0x156379,0,1.04,0,.26,.42,.87);cone(body,gold,0,.67,0,.414,.43,.075)
 cone(body,wood,0,1,0,.345,.35,.1);box(body,wood,0,1.19,.31,.42,.45,.2);box(body,cream,0,1.25,.42,.31,.05,.03)
 cone(body,0xb86542,0,1.72,0,.25,.22,.44);box(body,wood,0,1.74,.15,.46,.45,.28)
 cone(body,gold,0,1.96,0,.23,.31,.31);cone(body,0xff8322,0,1.84,0,.42,.46,.08)
 cone(body,red,0,1.52,0,.34,.38,.18)
 for(const side of [-1,1]){
  const leg=group(body,side*.16,.75,0),arm=group(body,side*.33,1.4,0)
  box(leg,blue,0,-.31,0,.21,.63,.22);box(leg,wood,0,-.63,-.05,.23,.22,.35)
  cone(arm,blue,0,-.26,0,.15,.093,.57);box(arm,gold,0,-.57,0,.19,.18,.19)
  arms.push(arm);legs.push(leg)
 }
 const lamp=group(arms[1],0,-.81,0);cone(lamp,gold,0,0,0,.12,.12,.29);cone(lamp,wood,0,.17,0,.05,.16,.1)
 const glow=new T.PointLight(0xffaa34,1.1,4);lamp.add(glow)
 for(let i=0;i<10;i++)scarf.push(box(body,red,0,0,0,.22,.115,.23))
 return s=>{
  const step=s.ship?0:Math.min(1,Math.abs(s.v)/4),phase=s.t*(Math.abs(s.v)>4?13:8)
  body.position.y=Math.sin(s.t*3)*.018+Math.abs(Math.sin(phase))*step*.09
  body.rotation.z=s.ship?-(s.lean||0):0
  for(let i=0;i<2;i++){
   legs[i].rotation.x=s.jump?.65-i:Math.sin(phase+i*Math.PI)*.78*step
   arms[i].rotation.x=s.lock>s.t?2.55:s.flame>s.t?2:s.ship?1.18:-legs[i].rotation.x*.8
  }
  glow.intensity=s.flame>s.t?45:3
  scarf.forEach((p,i)=>p.position.set(.1+i*.092,1.55+Math.sin(s.t*7-i*.58)*.09-i*(s.ship?.01:.045),.3+i*.135))
 }
}
