import {T,group,box,cone,piece,blue,cream,red,wood,gold} from './parts.js'
import {wind} from './tide.js'
export function rig(boat){
 for(const side of [-1,1]){
  box(boat,blue,side*1.34,.19,0,.19,.29,4.9)
  box(boat,gold,side*1.34,.39,-2.37,.2,.22,.91).rotation.x=.45
  box(boat,red,side*.88,.89,0,.15,.44,4.6).rotation.z=-side*.22
  box(boat,gold,side*.91,1.12,0,.18,.09,4.6)
  for(const z of [-1.5,1.5])box(boat,wood,side*1.02,.49,z,.95,.18,.27).rotation.z=-side*.6
 }
 for(let i=0;i<14;i++)box(boat,i%2?0xb1643e:0xc87942,0,.66,i*.34-2.22,1.75,.4,.33)
 box(boat,blue,0,.8,2.25,1.83,.65,.19);box(boat,cream,0,.85,2.36,1.35,.1,.04)
 const mast=group(boat,-.63,0,-1.45)
 cone(mast,wood,0,3.96,0,.049,.1,7);cone(mast,gold,0,7.49,0,.1,.1,.2)
 const sail=group(mast),panels=[]
 for(let j=0;j<12;j++){
  const geo=new T.PlaneGeometry(1,1,10,1)
  const mesh=piece(sail,geo,[cream,red,red,gold,cream,cream,cream,cream,red,red,red,gold][j],0,0,0)
  mesh.material.side=T.DoubleSide;mesh.frustumCulled=false;panels.push(geo)
 }
 const flag=group(mast,0,7.22,0);box(flag,red,.83,0,0,1.66,.32,.03)
 return s=>{
  const angle=wind(s.t)-s.a
  flag.rotation.y=Math.PI/2-angle;sail.rotation.y=.22+.43*Math.sin(angle)
  panels.forEach((geo,j)=>{
   let p=geo.attributes.position
   for(let i=0;i<p.count;i++){
    const u=i%11/10,v=(j+(i<11?1:0))/12,belly=Math.sin(u*3.1416)
    p.setXYZ(i,-u*(.1+3.28*(1-v))*(1+s.found.length*.03)*(1+.13*Math.sin(v*3.1416)),1.75+v*5.3+.66*u*(1-v),belly*(.34+.62*Math.cos(angle))+u*.16*Math.sin(s.t*6+v*4))
   }
   p.needsUpdate=true;geo.computeVertexNormals()
  })
 }
}
