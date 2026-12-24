import {T,piece,cream} from './parts.js'
import {clamp} from './atlas.js'
export function sky(scene,sun){
 const dome=new T.SphereGeometry(2600,48,36),pos=dome.attributes.position
 const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3);dome.setAttribute('color',colors)
 const sky=new T.Mesh(dome,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false}));scene.add(sky)
 const disk=new T.Mesh(new T.SphereGeometry(93,32,24),new T.MeshBasicMaterial({color:0xfff3bc,fog:false}));scene.add(disk)
 const clouds=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:cream,transparent:true,opacity:.37,depthWrite:false}),130)
 const o=new T.Object3D();for(let i=0;i<130;i++){o.position.set(Math.sin(i*75)*1500,90+Math.sin(i)*55,Math.cos(i*75)*1500);o.scale.set(120+64*Math.cos(i),4+i%8,68);o.updateMatrix();clouds.setMatrixAt(i,o.matrix)}scene.add(clouds)
 return (s,cam)=>{
  const dusk=s.king?1:clamp(s.t/1120,0,.84),a=new T.Color(0xffedc7).lerp(new T.Color(0xff915c),dusk),b=new T.Color(0x198fb5).lerp(new T.Color(0x563562),dusk)
  for(let i=0;i<pos.count;i++)colors.setXYZ(i,...a.clone().lerp(b,clamp(pos.getY(i)/1150)**.66).toArray())
  colors.needsUpdate=true;sky.position.copy(cam.position);scene.fog.color.copy(a);clouds.position.copy(cam.position)
  disk.position.copy(cam.position).add(new T.Vector3(-680,465-dusk*266,-2050));sun.intensity=2.2-dusk*.9;sun.color.set(0xffdda1).lerp(new T.Color(0xff793b),dusk)
  sun.target.position.set(s.x,0,s.z);sun.position.set(s.x-60,70-42*dusk,s.z-36)
 }
}
