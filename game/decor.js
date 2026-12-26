import {T,box,cone,piece,wood,gold} from './parts.js'
import {height,region} from './terrain.js'
import {water as tideLevel} from './tide.js'
import {sites,lamps,home,tower,gates,finds,dist,clamp} from './atlas.js'
import {duskAt,skyColors,sunColor,sunDirection} from './sky.js'
import {WAVES,ampAt,swellAt} from './water.js'

function rng(seed){let s=seed>>>0;return()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}

const POOL_VERT=`
attribute float aRad;
varying vec3 vWorld;
varying float vRad;
void main(){
 vec4 w=modelMatrix*vec4(position,1.0);
 vWorld=w.xyz;
 vRad=aRad;
 gl_Position=projectionMatrix*viewMatrix*w;
}`

const POOL_FRAG=`
uniform float uTime,uLevel,uSwell;
uniform vec3 uSkyLow,uSkyHigh,uSunDir,uSunColor,uFogColor;
uniform float uFogDensity;
varying vec3 vWorld;
varying float vRad;
${WAVES}
void main(){
 if(vWorld.y<uLevel-0.03)discard;
 float amp=0.22+0.95*uSwell,e=0.8,k=amp*0.4;
 float h0=swell(vWorld.xz,uTime)*k;
 float hx=swell(vWorld.xz+vec2(e,0.0),uTime)*k;
 float hz=swell(vWorld.xz+vec2(0.0,e),uTime)*k;
 vec3 n=normalize(vec3(-(hx-h0)/e,1.0,-(hz-h0)/e));
 float fdist=length(cameraPosition-vWorld);
 float fine=clamp(1.0-fdist/130.0,0.0,1.0);
 n.x+=fine*(0.16*sin(vWorld.x*1.6+vWorld.z*.7+uTime*4.1)+fine*(0.09*sin(vWorld.x*4.1-vWorld.z*1.1-uTime*6.3)+0.10*sin(vWorld.x*8.3+vWorld.z*6.1+uTime*11.0)));
 n.z+=fine*(0.16*sin(vWorld.z*1.9-vWorld.x*.5-uTime*3.7)+fine*(0.09*sin(vWorld.z*3.4+vWorld.x*.9+uTime*5.1)+0.10*sin(vWorld.z*7.7-vWorld.x*5.3-uTime*12.0)));
 n=normalize(n);
 vec3 V=normalize(cameraPosition-vWorld);
 float fres=pow(1.0-max(dot(n,V),0.0),2.2);
 vec3 R=reflect(-V,n);
 vec3 refl=mix(uSkyLow,uSkyHigh,pow(clamp(R.y,0.0,1.0),0.55));
 float sd=max(dot(R,normalize(uSunDir)),0.0);
 refl+=uSunColor*(pow(sd,6.0)*0.3+pow(sd,160.0)*3.5);
 vec3 base=mix(vec3(0.30,0.72,0.66),vec3(0.04,0.30,0.36),0.45);
 vec3 col=mix(base,refl,clamp(0.10+fres*0.60,0.0,1.0));
 col+=uSunColor*pow(sd,600.0)*2.0;
 float ripple=0.5+0.5*abs(sin(vWorld.x*1.9+vWorld.z*1.6+uTime*2.6));
 float radius=vRad+0.04*sin(vWorld.x*1.6+sin(vWorld.z*2.1));
 float foam=(1.0-smoothstep(0.0,0.06,abs(radius-0.77)))*ripple;
 col=mix(col,vec3(0.94,0.97,0.95),foam*0.8);
 float edge=1.0-smoothstep(0.64,0.96,radius);
 float alpha=clamp(edge*0.84,0.0,0.94);
 float fog=1.0-exp(-uFogDensity*uFogDensity*fdist*fdist);
 col=mix(col,uFogColor,fog);
 gl_FragColor=vec4(col,alpha);
}`

// Small pieces of old hulls and cargo half buried in the drained seabed.
function wreckCluster(parent,x,z,turn){
 const g=new T.Group()
 g.position.set(x,height(x,z),z);g.rotation.y=turn;parent.add(g)
 const keel=box(g,wood,0,.22,0,13,.55,.95);keel.rotation.z=.05
 for(let i=0;i<5;i++){
  const rib=piece(g,new T.TorusGeometry(2.9,.3,4,8,Math.PI*.82),i%2?0xbd7947:0x905234,-5+i*2.6,.15,0)
  rib.rotation.y=Math.PI/2
  rib.rotation.z=.25-i*.11
 }
 for(let i=0;i<4;i++){
  const plank=box(g,i%2?0x6b4030:0x59342c,-3.6+i*2.5,.62,(i%2?1:-1)*1.7,4.3,.28,1.15)
  plank.rotation.x=(i%2?1:-1)*.42
  plank.rotation.z=(i-1.5)*.07
 }
 const mast=cone(g,wood,5.4,3.4,.3,.2,.42,7.5,6)
 mast.rotation.z=-.55;mast.rotation.x=.2
 box(g,0x7a4b2c,-3.4,.8,3.2,1.6,1.4,1.4)
 box(g,gold,-3.4,.8,3.2,1.66,.22,1.46)
 box(g,0x7a4b2c,-3.4,.8,3.2,1.66,1.46,.22)
 const ring=piece(g,new T.TorusGeometry(.55,.12,4,8),0x3a3f45,2.7,.35,3.3)
 ring.rotation.x=Math.PI/2
 box(g,0x3a3f45,2.7,.9,3.3,.16,1.5,.16)
}

// Stitch a prop out of simple primitives so one InstancedMesh can draw it many times.
function mergeParts(list){
 const pos=[],nor=[]
 for(const it of list){
  const g=it.geo.clone()
  g.applyMatrix4(new T.Matrix4().compose(
   new T.Vector3(it.x||0,it.y||0,it.z||0),
   new T.Quaternion().setFromEuler(new T.Euler(it.rx||0,it.ry||0,it.rz||0)),
   new T.Vector3(it.sx||1,it.sy||1,it.sz||1)))
  const ng=g.index?g.toNonIndexed():g
  const p=ng.attributes.position.array,n=ng.attributes.normal.array
  for(let i=0;i<p.length;i++)pos.push(p[i])
  for(let i=0;i<n.length;i++)nor.push(n[i])
 }
 const out=new T.BufferGeometry()
 out.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 out.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 return out
}

function birdGeometry(){
 const g=new T.BufferGeometry()
 const v=new Float32Array([
  0,0,.55,  -1.45,.24,.05,  -1.0,0,-.5,   // left wing
  0,0,.55,   1.45,.24,.05,   1.0,0,-.5,   // right wing
  0,0,.62,   .17,0,-.55,  -.17,0,-.55     // body
 ])
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.computeVertexNormals()
 return g
}

export function decor(scene){
 const o=new T.Object3D(),c=new T.Color()
 const rand=rng(9921)

 // Scallop and spiral shells, heaped in little beds on the sand flats and dunes.
 const shellColors=[0xfff1d6,0xf3b9a6,0xffe3b0,0xe8a56b,0xf7decb,0xd9c7b0]
 const shellMat=new T.MeshLambertMaterial({flatShading:true})
 const SHELLS=6000
 const shells=new T.InstancedMesh(new T.SphereGeometry(1,5,3),shellMat,SHELLS)
 let shellCount=0
 // Fixed beds first so the well travelled flats always show shells, then scatter the rest.
 const beds=[[45,-200],[25,-212],[58,-190],[50,-226],[20,-186],[70,-215],[35,-236],[80,-200],[92,-246],[8,-176]]
 for(let bed=0;bed<1500&&shellCount<SHELLS-8;bed++){
  let cx,cz,spread=7,n
  if(bed<beds.length){cx=beds[bed][0];cz=beds[bed][1];spread=4.5;n=10+Math.floor(rand()*7)}
  else{
   cx=rand()*1900-950;cz=rand()*1900-950
   const r=region(cx,cz)
   if((r!==0&&r!==1)||sites.some(p=>dist(p,{x:cx,z:cz})<60))continue
   n=3+Math.floor(rand()*6)
  }
  for(let j=0;j<n&&shellCount<SHELLS;j++){
   const x=cx+(rand()-.5)*spread,z=cz+(rand()-.5)*spread
   const sc=bed<beds.length?.7+rand()*1.0:.45+rand()*rand()*1.05
   o.position.set(x,height(x,z)+.04,z)
   o.rotation.set((rand()-.5)*.32,rand()*6.283,0)
   o.scale.set(sc,sc*.2,sc*(.8+rand()*.4))
   o.updateMatrix()
   shells.setMatrixAt(shellCount,o.matrix)
   c.setHex(shellColors[Math.floor(rand()*shellColors.length)])
   shells.setColorAt(shellCount,c)
   shellCount++
  }
 }
 shells.count=shellCount
 shells.instanceMatrix.needsUpdate=true
 if(shells.instanceColor)shells.instanceColor.needsUpdate=true
 shells.frustumCulled=false
 scene.add(shells)

 const SPIRALS=1500
 const spirals=new T.InstancedMesh(new T.ConeGeometry(.5,1,5),shellMat,SPIRALS)
 let spiralCount=0
 for(let bed=0;bed<520&&spiralCount<SPIRALS-6;bed++){
  const cx=rand()*1900-950,cz=rand()*1900-950,r=region(cx,cz)
  if((r!==0&&r!==1)||sites.some(p=>dist(p,{x:cx,z:cz})<60))continue
  const n=2+Math.floor(rand()*4)
  for(let j=0;j<n&&spiralCount<SPIRALS;j++){
   const x=cx+(rand()-.5)*6,z=cz+(rand()-.5)*6
   const sc=.45+rand()*rand()*.9
   o.position.set(x,height(x,z)+sc*.42,z)
   o.rotation.set((rand()-.5)*.5,rand()*6.283,(rand()-.5)*.5)
   o.scale.set(sc,sc,sc)
   o.updateMatrix()
   spirals.setMatrixAt(spiralCount,o.matrix)
   c.setHex(shellColors[Math.floor(rand()*shellColors.length)])
   spirals.setColorAt(spiralCount,c)
   spiralCount++
  }
 }
 spirals.instanceMatrix.needsUpdate=true
 if(spirals.instanceColor)spirals.instanceColor.needsUpdate=true
 spirals.count=spiralCount
 spirals.frustumCulled=false
 scene.add(spirals)

 // Tide pools: thin sheets of the same water as the channel, caught in the hollows of the sand.
 const prand=rng(4421),pools=[]
 function poolSpot(x,z,r,maxSpread){
  let best=null
  for(let ox=-24;ox<=24;ox+=8)for(let oz=-24;oz<=24;oz+=8){
   const px=x+ox,pz=z+oz,rg=region(px,pz)
   if(rg!==0&&rg!==1)continue
   if(sites.some(p=>dist(p,{x:px,z:pz})<100))continue
   let lo=Infinity,hi=-Infinity
   for(let dx=-r;dx<=r;dx+=1.5)for(let dz=-r;dz<=r;dz+=1.5){
    if(dx*dx+dz*dz>r*r)continue
    const h=height(px+dx,pz+dz)
    lo=Math.min(lo,h);hi=Math.max(hi,h)
   }
   const spread=hi-lo
   if(spread<=maxSpread&&(!best||spread<best.spread))best={x:px,z:pz,r,spread}
  }
  return best
 }
 const fixed=[[100,-222,5.4],[132,-248,5.0],[62,-200,4.6],[28,-180,4.4],[58,-186,4.2],[14,-196,4.0],[72,-208,4.4],[30,-222,4.4],[86,-234,4.6],[48,-244,4.0],[106,-200,4.0],[96,-448,5.4],[-52,-414,5.0],[174,-402,5.0],[-16,-676,4.8],[128,-702,4.8]]
 for(const [x,z,r] of fixed){
  const spot=poolSpot(x,z,r,.65)
  if(spot&&!pools.some(p=>Math.hypot(p.x-spot.x,p.z-spot.z)<p.r+spot.r+5))pools.push(spot)
 }
 for(let guard=0;guard<5000&&pools.length<118;guard++){
  const x=prand()*1800-900,z=prand()*1800-900,rg=region(x,z)
  if(rg!==0&&rg!==1)continue
  if(sites.some(p=>dist(p,{x,z})<110))continue
  const r=3.2+prand()*5
  let lo=Infinity,hi=-Infinity
  for(let a=0;a<12;a++)for(const rr of [0,.6,1]){
   const h=height(x+Math.cos(a/12*6.283)*r*rr,z+Math.sin(a/12*6.283)*r*rr)
   lo=Math.min(lo,h);hi=Math.max(hi,h)
  }
  if(hi-lo>0.55)continue
  if(pools.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+r+8))continue
  pools.push({x,z,r})
 }
 const poolPos=[],poolRad=[],poolIdx=[],seg=48
 let pbase=0
 for(const p of pools){
  if(Math.abs(p.x-35)<35&&Math.abs(p.z+190)<46)continue
  // Follow the sand so the water sits in the hollow instead of hovering over it.
  poolPos.push(p.x,height(p.x,p.z)+.07,p.z);poolRad.push(0)
  for(let a=0;a<seg;a++){
   const ang=a/seg*Math.PI*2,x=p.x+Math.cos(ang)*p.r,z=p.z+Math.sin(ang)*p.r
   poolPos.push(x,height(x,z)+.07,z);poolRad.push(1)
  }
  for(let a=0;a<seg;a++)poolIdx.push(pbase,pbase+1+a,pbase+1+(a+1)%seg)
  pbase+=seg+1
 }
 const poolGeo=new T.BufferGeometry()
 poolGeo.setAttribute('position',new T.Float32BufferAttribute(poolPos,3))
 poolGeo.setAttribute('aRad',new T.Float32BufferAttribute(poolRad,1))
 poolGeo.setIndex(poolIdx)
 poolGeo.computeBoundingSphere()
 const poolUniforms={
  uTime:{value:0},uLevel:{value:0},uSwell:{value:0},
  uSkyLow:{value:new T.Color()},uSkyHigh:{value:new T.Color()},uSunDir:{value:new T.Vector3()},
  uSunColor:{value:new T.Color()},uFogColor:{value:new T.Color()},uFogDensity:{value:.00061}
 }
 const poolMesh=new T.Mesh(poolGeo,new T.ShaderMaterial({uniforms:poolUniforms,vertexShader:POOL_VERT,fragmentShader:POOL_FRAG,transparent:true,depthWrite:false,side:T.DoubleSide}))
 poolMesh.frustumCulled=false
 poolMesh.renderOrder=0
 scene.add(poolMesh)

 // Wreckage set pieces, plus loose debris everywhere on the sand.
 const sitesAt=[[165,-212,.6],[-55,-442,2.1],[-45,-690,.3],[-330,140,1.2],[255,520,2.8],[-540,430,.9],[520,-290,1.7],[-160,-105,2.4],[215,-715,1.1],[-620,-415,.5],[430,640,2.0],[-385,700,1.4],[48,-232,1.4],[10,-208,2.7]]
 for(const [x,z,turn] of sitesAt)wreckCluster(scene,x,z,turn)
 const DEBRIS=420
 const debris=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0x996444,flatShading:true}),DEBRIS)
 let debrisCount=0
 for(let guard=0;debrisCount<DEBRIS&&guard<8000;guard++){
  const x=rand()*1900-950,z=rand()*1900-950,rg=region(x,z)
  if(rg!==0&&rg!==1)continue
  if(sites.some(p=>dist(p,{x,z})<50))continue
  const len=1.6+rand()*3.4
  o.position.set(0,0,0)
  o.rotation.set((rand()-.5)*.25,rand()*6.283,(rand()-.5)*.25)
  o.scale.set(len,.34,.55+rand()*.65)
  o.updateMatrix()
  // Seat the plank against the lowest ground under its corners so tilted ends sink into the
  // sand instead of hovering above it.
  const corner=new T.Vector3()
  let low=Infinity
  for(const sx of [-.5,.5])for(const sz of [-.5,.5]){
   corner.set(sx,-.5,sz).applyMatrix4(o.matrix)
   low=Math.min(low,height(x+corner.x,z+corner.z)-corner.y)
  }
  o.position.set(x,low-.06,z)
  o.updateMatrix()
  debris.setMatrixAt(debrisCount,o.matrix)
  debrisCount++
 }
 debris.count=debrisCount
 debris.instanceMatrix.needsUpdate=true
 debris.frustumCulled=false
 scene.add(debris)

 // Coast life: mooring poles with drying nets, stranded boats and baskets along the sailed
 // route and around Highmoor; gulls wheel overhead and crabs scuttle on the flats.
 // Props stay clear of the sailed line and of landmarks, and Low keeps a thinner scatter.
 const routeLine=[home,finds[0],lamps[0],lamps[1],gates[0],gates[1],gates[2],lamps[4],lamps[3],lamps[2],tower]
 const segDist=(px,pz,a,b)=>{const vx=b.x-a.x,vz=b.z-a.z,L=vx*vx+vz*vz||1,u=clamp(((px-a.x)*vx+(pz-a.z)*vz)/L,0,1);return Math.hypot(px-(a.x+vx*u),pz-(a.z+vz*u))}
 const routeDist=(x,z)=>{let d=Infinity;for(let i=0;i<routeLine.length-1;i++)d=Math.min(d,segDist(x,z,routeLine[i],routeLine[i+1]));return d}
 const siteDist=(x,z)=>{let d=Infinity;for(const q of sites)d=Math.min(d,dist(q,{x,z}));return d}
 const aboveTide=(x,z)=>height(x,z)>5.6

 const poleGeo=mergeParts([
  {geo:new T.CylinderGeometry(.12,.2,6.2,6),y:3.1},
  {geo:new T.CylinderGeometry(.24,.28,.34,6),y:.12},
  {geo:new T.CylinderGeometry(.22,.16,.3,6),y:6.1}
 ])
 // A drying net is a real rope lattice so it still reads at a distance (a textured plane mips away).
const netGeo=mergeParts((()=>{
 const parts=[]
 for(let i=0;i<9;i++)parts.push({geo:new T.BoxGeometry(.11,2.4,.11),x:-2.4+i*.6,y:3.1})
 for(let j=0;j<5;j++)parts.push({geo:new T.BoxGeometry(4.9,.11,.11),y:1.95+j*.6})
 return parts
})())
 const boatGeo=mergeParts([
  {geo:new T.BoxGeometry(4.4,.72,1.5),y:.46},
  {geo:new T.BoxGeometry(5.0,.22,1.72),y:.84},
  {geo:new T.ConeGeometry(.86,.9,4),x:2.55,y:.55,rz:-Math.PI/2,sy:1.7},
  {geo:new T.BoxGeometry(.16,.52,1.3),x:-1.2,y:.72},
  {geo:new T.BoxGeometry(.16,.52,1.3),x:.5,y:.72},
  {geo:new T.BoxGeometry(.2,2.0,.2),x:-.2,y:1.75,rz:.12},
  {geo:new T.BoxGeometry(2.6,.12,.12),x:-.2,y:2.32}
 ])
 const basketGeo=mergeParts([
  {geo:new T.CylinderGeometry(.52,.36,.62,8),y:.33},
  {geo:new T.TorusGeometry(.5,.07,4,10),y:.64,rx:Math.PI/2}
 ])

 const poles=[],nets=[],boats=[],baskets=[]
 const used=[]
 const roomFor=(x,z,r)=>used.every(p=>Math.hypot(p.x-x,p.z-z)>p.r+r)
 const placeNet=(x,z,ang)=>{
  const dx=Math.cos(ang)*2.3,dz=Math.sin(ang)*2.3
  for(const sgn of [-1,1]){const px=x+sgn*dx,pz=z+sgn*dz;poles.push({x:px,y:height(px,pz),z:pz,tilt:(rand()-.5)*.14,rot:rand()*6.283,sc:.88+rand()*.28})}
  nets.push({x,y:height(x,z),z,ry:-ang,sc:.9+rand()*.25})
  used.push({x,z,r:3.2})
 }
 const tryNet=(x,z)=>{
  if(!aboveTide(x,z)||siteDist(x,z)<26||routeDist(x,z)<8||!roomFor(x,z,3))return false
  placeNet(x,z,rand()*Math.PI);return true
 }
 const tryBoat=(x,z)=>{
  if(!aboveTide(x,z)||siteDist(x,z)<30||routeDist(x,z)<12||!roomFor(x,z,3.4))return false
  boats.push({x,y:height(x,z),z,rot:rand()*6.283,sc:.95+rand()*.35,tilt:(rand()-.5)*.14})
  used.push({x,z,r:3.6});return true
 }
 const tryBasket=(x,z)=>{
  if(!aboveTide(x,z)||siteDist(x,z)<22||routeDist(x,z)<9||!roomFor(x,z,1.3))return false
  const n=1+Math.floor(rand()*3)
  for(let i=0;i<n;i++){
   const px=x+(rand()-.5)*1.5,pz=z+(rand()-.5)*1.5
   if(!aboveTide(px,pz))continue
   baskets.push({x:px,y:height(px,pz),z:pz,rot:rand()*6.283,sc:.75+rand()*.5,tilt:(rand()-.5)*.18})
  }
  used.push({x,z,r:1.4});return true
 }
 const cand=[]
 for(let i=0;i<routeLine.length-1;i++){
  const a=routeLine[i],b=routeLine[i+1],len=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/len,nz=(b.x-a.x)/len
  for(let d=16;d<len-10;d+=22)for(const side of [-1,1]){
   const off=side*(12+rand()*24)
   cand.push([a.x+(b.x-a.x)*d/len+nx*off,a.z+(b.z-a.z)*d/len+nz*off])
  }
 }
 for(let ang=0;ang<Math.PI*2;ang+=Math.PI/14){
  const rr=28+rand()*38
  cand.push([home.x+Math.sin(ang)*rr,home.z+Math.cos(ang)*rr])
 }
 // Banks of the north channel, so the run up the Trench toward Hollow Light has life on both sides.
 for(let z=-120;z>=-620;z-=26)for(const x of [-140,-100,-60,-20,20,60,100,140,180,220,260,300])cand.push([x+(rand()-.5)*16,z+(rand()-.5)*16])
 for(let i=cand.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]]}
 let netNum=0,boatNum=0,basketNum=0
 for(const [x,z] of cand){
  const roll=rand()
  if(roll<.36){if(netNum<34&&tryNet(x,z))netNum++}
  else if(roll<.54){if(boatNum<16&&tryBoat(x,z))boatNum++}
  else{if(basketNum<42&&tryBasket(x,z))basketNum++}
 }

 const poleMesh=new T.InstancedMesh(poleGeo,new T.MeshLambertMaterial({flatShading:true}),Math.max(1,poles.length))
 const poleTones=[0x6a4429,0x7c5233,0x57351f,0x8b5e3c]
 poles.forEach((q,i)=>{
  o.position.set(q.x,q.y,q.z);o.rotation.set(q.tilt,q.rot,q.tilt*.6);o.scale.setScalar(q.sc)
  o.updateMatrix();poleMesh.setMatrixAt(i,o.matrix)
  c.setHex(poleTones[i%poleTones.length]);poleMesh.setColorAt(i,c)
 })
 poleMesh.count=poles.length;poleMesh.instanceMatrix.needsUpdate=true
 if(poleMesh.instanceColor)poleMesh.instanceColor.needsUpdate=true
 poleMesh.castShadow=true;poleMesh.frustumCulled=false;scene.add(poleMesh)

 const netMesh=new T.InstancedMesh(netGeo,new T.MeshLambertMaterial({flatShading:true}),Math.max(1,nets.length))
 const netTones=[0xfff3d8,0xf6e2bc,0xfff8e6]
 nets.forEach((q,i)=>{
  o.position.set(q.x,q.y,q.z);o.rotation.set(0,q.ry,0);o.scale.setScalar(q.sc)
  o.updateMatrix();netMesh.setMatrixAt(i,o.matrix)
  c.setHex(netTones[i%netTones.length]);netMesh.setColorAt(i,c)
 })
 netMesh.count=nets.length;netMesh.instanceMatrix.needsUpdate=true
 if(netMesh.instanceColor)netMesh.instanceColor.needsUpdate=true
 netMesh.frustumCulled=false;scene.add(netMesh)

 const boatMesh=new T.InstancedMesh(boatGeo,new T.MeshLambertMaterial({flatShading:true}),Math.max(1,boats.length))
 const boatTones=[0x8a5a3a,0x74472c,0x9c6a44,0x6e432d]
 boats.forEach((q,i)=>{
  o.position.set(q.x,q.y,q.z);o.rotation.set(q.tilt,q.rot,q.tilt*.5);o.scale.setScalar(q.sc)
  o.updateMatrix();boatMesh.setMatrixAt(i,o.matrix)
  c.setHex(boatTones[i%boatTones.length]);boatMesh.setColorAt(i,c)
 })
 boatMesh.count=boats.length;boatMesh.instanceMatrix.needsUpdate=true
 if(boatMesh.instanceColor)boatMesh.instanceColor.needsUpdate=true
 boatMesh.castShadow=true;boatMesh.frustumCulled=false;scene.add(boatMesh)

 const basketMesh=new T.InstancedMesh(basketGeo,new T.MeshLambertMaterial({flatShading:true}),Math.max(1,baskets.length))
 const basketTones=[0xc79a5b,0xb98748,0xd3a868]
 baskets.forEach((q,i)=>{
  o.position.set(q.x,q.y,q.z);o.rotation.set(q.tilt,q.rot,q.tilt*.7);o.scale.setScalar(q.sc)
  o.updateMatrix();basketMesh.setMatrixAt(i,o.matrix)
  c.setHex(basketTones[i%basketTones.length]);basketMesh.setColorAt(i,c)
 })
 basketMesh.count=baskets.length;basketMesh.instanceMatrix.needsUpdate=true
 if(basketMesh.instanceColor)basketMesh.instanceColor.needsUpdate=true
 basketMesh.frustumCulled=false;scene.add(basketMesh)

 // Gulls wheel over the lights, Highmoor and the channel; crabs scuttle on the flats.
 const BIRDS=40
 const flock=[...lamps,tower,home,
  {x:190,z:-330},{x:140,z:-430},{x:80,z:-560},{x:-120,z:-260},{x:350,z:120},{x:-420,z:120},
  {x:60,z:-160},{x:-60,z:-90},{x:240,z:-200},{x:-240,z:-420},{x:320,z:-600},{x:-360,z:-680},{x:-150,z:60},{x:120,z:160}]
 const birds=[]
 for(let i=0;i<BIRDS;i++){
  const ctr=flock[i%flock.length],r=22+rand()*30
  const top=Math.max(height(ctr.x,ctr.z),height(ctr.x+r,ctr.z),height(ctr.x-r,ctr.z),height(ctr.x,ctr.z+r),height(ctr.x,ctr.z-r))
  birds.push({cx:ctr.x+(rand()-.5)*50,cz:ctr.z+(rand()-.5)*50,cy:top+14+rand()*20,r,speed:(.13+rand()*.12)*(rand()<.5?-1:1),phase:rand()*6.283,scale:1.25+rand()*1.0})
 }
 const birdMesh=new T.InstancedMesh(birdGeometry(),new T.MeshBasicMaterial({color:0x252b31,side:T.DoubleSide}),BIRDS)
 birdMesh.frustumCulled=false;scene.add(birdMesh)

 const CRABS=26
 const crabs=[]
 const crabCand=[]
 for(let i=0;i<cand.length;i+=3){
  const [x,z]=cand[i]
  if(aboveTide(x,z)&&siteDist(x,z)>14&&routeDist(x,z)>5)crabCand.push([x,z])
 }
 for(let i=0;i<CRABS;i++){
  const p=crabCand[i%Math.max(1,crabCand.length)]||[home.x+30+rand()*20,home.z-30-rand()*20]
  const x=p[0]+(rand()-.5)*4,z=p[1]+(rand()-.5)*4
  crabs.push({x,z,ang:rand()*6.283,phase:rand()*6.283,speed:.6+rand()*.8,scale:.9+rand()*.7})
 }
 const crabMesh=new T.InstancedMesh(mergeParts([
  {geo:new T.BoxGeometry(.64,.2,.46),y:.2},
  {geo:new T.BoxGeometry(.36,.12,.3),y:.33,z:-.06},
  {geo:new T.BoxGeometry(.18,.16,.28),x:-.44,y:.24,z:-.22,ry:.5},
  {geo:new T.BoxGeometry(.18,.16,.28),x:.44,y:.24,z:-.22,ry:-.5},
  {geo:new T.BoxGeometry(.52,.07,.07),x:-.52,y:.22,z:.12,ry:.4},
  {geo:new T.BoxGeometry(.52,.07,.07),x:.52,y:.22,z:.12,ry:-.4},
  {geo:new T.BoxGeometry(.08,.2,.08),x:-.2,y:.3,z:-.18},
  {geo:new T.BoxGeometry(.08,.2,.08),x:.2,y:.3,z:-.18}
 ]),new T.MeshLambertMaterial({color:0xd8512e,flatShading:true}),CRABS)
 crabMesh.frustumCulled=false;scene.add(crabMesh)

 const low=new T.Color(),high=new T.Color(),tint=new T.Color()
 return (s,preset)=>{
  const dusk=duskAt(s)
  skyColors(dusk,low,high);sunColor(dusk,tint)
  poolUniforms.uTime.value=s.t
  poolUniforms.uLevel.value=tideLevel(s.t)
  poolUniforms.uSwell.value=swellAt(s.t)
  poolUniforms.uSkyLow.value.copy(low)
  poolUniforms.uSkyHigh.value.copy(high)
  poolUniforms.uSunColor.value.copy(tint)
  sunDirection(dusk,poolUniforms.uSunDir.value)
  poolUniforms.uFogColor.value.copy(low)
  poolMesh.visible=pools.length>0 && tideLevel(s.t)<pools.reduce((m,p)=>Math.max(m,height(p.x,p.z)+.07),-Infinity)

  const scatter=preset.scatter??1
  const netShow=Math.min(nets.length,Math.round(nets.length*scatter))
  netMesh.count=netShow;poleMesh.count=Math.min(poles.length,netShow*2)
  boatMesh.count=Math.min(boats.length,Math.round(boats.length*scatter))
  basketMesh.count=Math.min(baskets.length,Math.round(baskets.length*scatter))
  const birdShow=Math.min(BIRDS,preset.birds??BIRDS)
  birdMesh.count=birdShow
  for(let i=0;i<birdShow;i++){
   const b=birds[i],ang=b.phase+s.t*b.speed
   o.position.set(b.cx+Math.cos(ang)*b.r,b.cy+Math.sin(s.t*.9+b.phase)*2.2,b.cz+Math.sin(ang)*b.r)
   o.rotation.set(.1*Math.sin(s.t*6+b.phase),-ang,0)
   const flap=.6+.4*Math.abs(Math.sin(s.t*7.5+b.phase))
   o.scale.set(b.scale*flap,b.scale,b.scale)
   o.updateMatrix();birdMesh.setMatrixAt(i,o.matrix)
  }
  birdMesh.instanceMatrix.needsUpdate=true
  const crabShow=Math.min(CRABS,preset.crabs??CRABS)
  crabMesh.count=crabShow
  for(let i=0;i<crabShow;i++){
   const q=crabs[i],off=1.2*Math.sin(s.t*q.speed+q.phase)
   const x=q.x+Math.cos(q.ang)*off,z=q.z+Math.sin(q.ang)*off
   o.position.set(x,height(x,z),z)
   o.rotation.set(0,-q.ang+.2*Math.sin(s.t*4+q.phase),0)
   o.scale.setScalar(q.scale)
   o.updateMatrix();crabMesh.setMatrixAt(i,o.matrix)
  }
  crabMesh.instanceMatrix.needsUpdate=true
 }
}
