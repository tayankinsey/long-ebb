import {T} from './parts.js'
import {height} from './terrain.js'
import {dist,sites} from './atlas.js'

export function reef(scene){
 let seed=3317
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tiles=new Map(),pose=new T.Object3D()
 function branch(x,y,z,r,h,tilt,color){
  const id=Math.floor(x/200)+16*Math.floor(z/200)
  if(!tiles.has(id))tiles.set(id,[])
  pose.position.set(x,y,z);pose.scale.set(r,h,r);pose.rotation.set(0,random()*6,tilt,'ZYX');pose.updateMatrix()
  tiles.get(id).push([pose.matrix.clone(),color])
 }
 for(let i=0;i<650;i++){
  const x=405+random()*510,z=1800*random()-900,h=2+random()**3*16,y=height(x,z)
  if(sites.some(p=>dist(p,{x,z})<85))continue
  const c=[0xef493e,0xe76a42,0xae3150,0xff9564][i%4]
  branch(x,y+h*.35,z,h*.07,h*.83,.07,c)
  for(const side of [-1,1]){
   branch(x+side*.14*h,y+.54*h,z,.05*h,h*.41,-side*.82,c)
   branch(x+side*.29*h,y+.78*h,z,.043*h,h*.33,-side*.08,0xff8560)
  }
 }
 for(let i=0;i<1400;i++){
  const x=1840*random()-920,z=1840*random()-920,h=.4+random()*1.3
  for(let j=-1;j<=1;j++)branch(x+j*.3,height(x,z)+h*.3,z,.18,h*(1-.27*Math.abs(j)),-j*.43,x< -500?0x775963:0xf8e5bf)
 }
 for(let j=1;j<=12;j++){
  const z=780-29*j,x=(z-780)*.39
  for(const side of [-1,1]){
   const px=x+side*11,y=height(px,z)
   branch(px,y+2,z,.16,4.5,0,0x552e29);branch(px,y+4,z,.51,1.2,0,0xec4928);branch(px,y+4.66,z,.35,.5,0,0xffdb7c)
  }
 }
 const shape=new T.CylinderGeometry(.55,1,1,5),mat=new T.MeshLambertMaterial({flatShading:true}),groups=[]
 for(const list of tiles.values()){
  const m=new T.InstancedMesh(shape,mat,list.length)
  list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(c))});m.computeBoundingSphere();scene.add(m);m.userData.count=list.length;groups.push(m)
 }
 return (s,preset)=>{for(const m of groups){
  m.visible=dist(s,m.boundingSphere.center)<preset.reefRange
  m.count=Math.max(1,Math.round(m.userData.count*preset.reefDensity))
 }}
}
