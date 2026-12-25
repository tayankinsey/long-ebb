import {T} from './parts.js'
import {height} from './terrain.js'
import {wind,water} from './tide.js'
import {dist} from './atlas.js'

// Soft billboard puffs: one quad per particle, round falloff, faded by age.
const PUFF_VERT=`
attribute float aAlpha;
varying vec2 vUv;
varying float vAlpha;
void main(){
 vUv=uv;
 vAlpha=aAlpha;
 vec4 center=modelViewMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0);
 float size=length(instanceMatrix[0].xyz);
 center.xy+=position.xy*size;
 gl_Position=projectionMatrix*center;
}`
const PUFF_FRAG=`
uniform vec3 uColor;
varying vec2 vUv;
varying float vAlpha;
void main(){
 float d=length(vUv-0.5)*2.0;
 float a=1.0-smoothstep(0.0,1.0,d);
 gl_FragColor=vec4(uColor,a*a*vAlpha);
}`

export function effects(scene){
 const o=new T.Object3D()
 function batch(count,geometry,color){const m=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({color}),count);m.frustumCulled=false;scene.add(m);return m}
 const rocks=batch(5400,new T.IcosahedronGeometry(1),0x996452)
 for(let i=0;i<5400;i++){
  const x=Math.sin(i*239.65)*950,z=Math.sin(i*187.3)*950,r=.3+Math.abs(Math.cos(i*42))**12*(x>400?9:3)
  o.position.set(x,height(x,z)-.1,z);o.scale.set(r,r*.66,r*.84);o.rotation.y=i;rocks.setMatrixAt(i,o.matrix.makeRotationY(i).scale(o.scale).setPosition(o.position))
 }
 const tracks=batch(420,new T.BoxGeometry(1,.02,1),0xb7835d),sand=batch(180,new T.BoxGeometry(1,.013,.024),0xffefd1)
 let prev={x:-5000,z:0},index=0;tracks.count=0
 // Soft puffs: dry sand kicked up on the flats, white spray off the hull once the tide is in.
 const MAX=160
 function puff(color){
  const geo=new T.PlaneGeometry(1,1),alpha=new T.InstancedBufferAttribute(new Float32Array(MAX),1)
  geo.setAttribute('aAlpha',alpha)
  const mat=new T.ShaderMaterial({uniforms:{uColor:{value:new T.Color(color)}},vertexShader:PUFF_VERT,fragmentShader:PUFF_FRAG,transparent:true,depthWrite:false})
  const m=new T.InstancedMesh(geo,mat,MAX);m.frustumCulled=false;m.count=0;scene.add(m)
  return {m,alpha}
 }
 const spray=puff(0xffd59d),foam=puff(0xf2fbf8)
 const parts=Array.from({length:MAX*2},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,life:0,max:1,size:0,kind:0}))
 let spawnAcc=0,lastT=0
 return (s,preset)=>{
  rocks.count=preset.rocks;sand.count=preset.sand
  // Two connected track lines: every stretch is stamped as a strip from the last position to this one.
  if(dist(prev,s)>115||s.jump)prev={x:s.x,z:s.z}
  if(dist(prev,s)>.62&&!s.jump){
   const dx=s.x-prev.x,dz=s.z-prev.z,len=Math.hypot(dx,dz),ang=Math.atan2(dx,dz)
   const lx=Math.cos(ang),lz=-Math.sin(ang),steps=Math.max(1,Math.ceil(len/.6))
   for(let i=1;i<=steps;i++){
    const u=i/steps,x=prev.x+dx*u,z=prev.z+dz*u
    const sides=s.ship?[-1.32,1.32]:[index%2?.17:-.17]
    for(const side of sides){
     const px=x+lx*side,pz=z+lz*side
     o.position.set(px,height(px,pz)+.048,pz);o.rotation.set(0,ang,0);o.scale.set(s.ship?.16:.17,1,len/steps+.12);o.updateMatrix()
     tracks.setMatrixAt(index++%preset.tracks,o.matrix)
    }
   }
   tracks.count=Math.min(preset.tracks,index);tracks.instanceMatrix.needsUpdate=true
   prev={x:s.x,z:s.z}
  }
  o.rotation.set(0,Math.PI/2-wind(s.t),0);o.scale.set(1,1,1)
  for(let j=0;j<preset.sand;j++){
   const x=s.x+((j*17+s.t*Math.sin(wind(s.t))*5)%72+72)%72-36,z=s.z+((j*33.3-s.t*Math.cos(wind(s.t))*5)%72+72)%72-36
   o.position.set(x,height(x,z)+.24+j%8*.18,z);o.updateMatrix();sand.setMatrixAt(j,o.matrix)
  }sand.instanceMatrix.needsUpdate=true
  const frameDt=Math.max(0,s.t-lastT);lastT=s.t
  const dt=Math.min(.12,frameDt),spawnDt=Math.min(.5,frameDt)
  const level=water(s.t),speed=Math.abs(s.v)
  const onSand=height(s.x,s.z)>level+.05
  if(s.ship&&speed>2.5&&dt>0){
   spawnAcc=Math.min(32,spawnAcc+spawnDt*speed*(onSand?10:4))
   const sgn=s.v>=0?1:-1,fx=Math.sin(s.a)*sgn,fz=-Math.cos(s.a)*sgn,rx=Math.cos(s.a),rz=Math.sin(s.a),ground=height(s.x,s.z)
   for(let n=0;n<32&&spawnAcc>1;n++){
    spawnAcc-=1
    const p=parts.find(q=>q.life<=0)
    if(!p)break
    const side=Math.random()<.5?-1:1
    const back=onSand?1.65+Math.random()*2.1:-(1.2+Math.random()*1.2),lat=side*(1.15+Math.random()*.4)
    p.x=s.x-fx*back+rx*lat
    p.z=s.z-fz*back+rz*lat
    p.y=Math.max(ground,level)+.14+Math.random()*.22
    const kick=.9+speed*.1
    p.vx=-fx*kick-rx*side*(.9+Math.random()*1.9)+(Math.random()-.5)*1.4
    p.vz=-fz*kick-rz*side*(.9+Math.random()*1.9)+(Math.random()-.5)*1.4
    p.vy=(onSand?1.5:1.3)+Math.random()*(onSand?2.3:1.9)+speed*.04
    p.max=p.life=.3+Math.random()*.35
    p.size=(onSand?.42:.2)+Math.random()*(onSand?.52:.28)
    p.kind=onSand?0:1
   }
  }
  let ns=0,nw=0
  for(const p of parts){
   if(p.life<=0)continue
   p.life-=dt
   p.vy-=7.5*dt
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
   if(p.life<=0)continue
   // Fade out with distance behind the hull so the dust always reads as a short trail.
   const lag=Math.hypot(s.x-p.x,s.z-p.z),fade=Math.max(0,1-Math.max(0,lag-3)/7)
   if(fade<=0){p.life=0;continue}
   const k=Math.min(p.life/p.max,fade),sc=p.size*(1.15-.75*(1-k))
   o.position.set(p.x,p.y,p.z);o.rotation.set(0,0,0);o.scale.set(sc,sc,sc);o.updateMatrix()
   if(p.kind){if(nw<MAX){foam.m.setMatrixAt(nw,o.matrix);foam.alpha.array[nw++]=k*k}}
   else{if(ns<MAX){spray.m.setMatrixAt(ns,o.matrix);spray.alpha.array[ns++]=k*.55}}
  }
  spray.m.count=ns;foam.m.count=nw
  spray.m.instanceMatrix.needsUpdate=true;foam.m.instanceMatrix.needsUpdate=true
  spray.alpha.needsUpdate=true;foam.alpha.needsUpdate=true
 }
}
