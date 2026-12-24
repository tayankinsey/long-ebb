import {T} from './parts.js'
import {height} from './terrain.js'
import {wind} from './tide.js'
import {dist} from './atlas.js'
export function effects(scene){
 const o=new T.Object3D()
 function batch(count,geometry,color){const m=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({color}),count);m.frustumCulled=false;scene.add(m);return m}
 const rocks=batch(5400,new T.IcosahedronGeometry(1),0x996452)
 for(let i=0;i<5400;i++){
  const x=Math.sin(i*239.65)*950,z=Math.sin(i*187.3)*950,r=.3+Math.abs(Math.cos(i*42))**12*(x>400?9:3)
  o.position.set(x,height(x,z)-.1,z);o.scale.set(r,r*.66,r*.84);o.rotation.y=i;rocks.setMatrixAt(i,o.matrix.makeRotationY(i).scale(o.scale).setPosition(o.position))
 }
 const tracks=batch(210,new T.BoxGeometry(1,.02,1),0xb7835d),sand=batch(180,new T.BoxGeometry(1,.013,.024),0xffefd1)
 let prev={x:-5000,z:0},index=0;tracks.count=0
 return (s,preset)=>{
  rocks.count=preset.rocks;sand.count=preset.sand
  if(dist(prev,s)>(s.ship?.68:.7)&&!s.jump){
   prev={x:s.x,z:s.z};o.rotation.y=-s.a
   for(let j=0;j<(s.ship?2:1);j++){
    const d=s.ship?(j?1.34:-1.34):index%2?.15:-.15,x=s.x+Math.cos(s.a)*d,z=s.z+Math.sin(s.a)*d
    o.position.set(x,height(x,z)+.048,z);o.scale.set(.14,1,s.ship?1.25:.31);o.updateMatrix();tracks.setMatrixAt(index++%preset.tracks,o.matrix)
   }
   tracks.count=Math.min(preset.tracks,index);tracks.instanceMatrix.needsUpdate=true
  }
  o.rotation.y=Math.PI/2-wind(s.t);o.scale.set(1,1,1)
  for(let j=0;j<preset.sand;j++){
   const x=s.x+((j*17+s.t*Math.sin(wind(s.t))*5)%72+72)%72-36,z=s.z+((j*33.3-s.t*Math.cos(wind(s.t))*5)%72+72)%72-36
   o.position.set(x,height(x,z)+.24+j%8*.18,z);o.updateMatrix();sand.setMatrixAt(j,o.matrix)
  }sand.instanceMatrix.needsUpdate=true
 }
}
