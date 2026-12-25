import {T,piece,cream} from './parts.js'
import {clamp} from './atlas.js'
const lowA=new T.Color(0xffedc7),lowB=new T.Color(0xff915c),highA=new T.Color(0x198fb5),highB=new T.Color(0x563562)
const sunA=new T.Color(0xffdda1),sunB=new T.Color(0xff793b)
// The dusk mix is shared so the sea and the tide pools reflect the same sky the dome paints.
export const duskAt=s=>s.king?1:clamp(s.t/1120,0,.84)
export function skyColors(dusk,low,high){
 low.copy(lowA).lerp(lowB,dusk);high.copy(highA).lerp(highB,dusk)
 return {low,high}
}
export function sunColor(dusk,out){return out.copy(sunA).lerp(sunB,dusk)}
export function sunDirection(dusk,out){return out.set(-680,465-dusk*266,-2050).normalize()}
export function sky(scene,sun){
 const dome=new T.SphereGeometry(2600,48,36),pos=dome.attributes.position
 const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3);dome.setAttribute('color',colors)
 const sky=new T.Mesh(dome,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false}));scene.add(sky)
 const disk=new T.Mesh(new T.SphereGeometry(93,32,24),new T.MeshBasicMaterial({color:0xfff3bc,fog:false}));scene.add(disk)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d'),falloff=ctx.createRadialGradient(64,64,0,64,64,64)
 falloff.addColorStop(0,'#fffbc7');falloff.addColorStop(.23,'#ffe39566');falloff.addColorStop(1,'#ff9b4400')
 ctx.fillStyle=falloff;ctx.fillRect(0,0,128,128)
 const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}))
 halo.scale.set(820,820,1);scene.add(halo)
 const clouds=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:cream,transparent:true,opacity:.37,depthWrite:false}),130)
 const o=new T.Object3D();for(let i=0;i<130;i++){o.position.set(Math.sin(i*75)*1500,90+Math.sin(i)*55,Math.cos(i*75)*1500);o.scale.set(120+64*Math.cos(i),4+i%8,68);o.updateMatrix();clouds.setMatrixAt(i,o.matrix)}scene.add(clouds)
 const a=new T.Color(),b=new T.Color(),offset=new T.Vector3()
 let painted=-1
 return (s,cam,preset)=>{
  const dusk=duskAt(s)
  skyColors(dusk,a,b)
  if(Math.abs(dusk-painted)>.002){
   painted=dusk
   for(let i=0;i<pos.count;i++){
    const k=clamp(pos.getY(i)/1150)**.66
    colors.setXYZ(i,a.r+(b.r-a.r)*k,a.g+(b.g-a.g)*k,a.b+(b.b-a.b)*k)
   }
   colors.needsUpdate=true
  }
  clouds.count=preset.clouds;sky.position.copy(cam.position);scene.fog.color.copy(a);clouds.position.copy(cam.position)
  disk.position.copy(cam.position).add(offset.set(-680,465-dusk*266,-2050));sun.intensity=2.2-dusk*.9;sunColor(dusk,sun.color)
  halo.position.copy(disk.position)
  sun.target.position.set(s.x,0,s.z);sun.position.set(s.x-60,70-42*dusk,s.z-36)
 }
}
