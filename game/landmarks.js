import {T,group,box,cone,wood,blue,cream,red,gold,piece} from './parts.js'
import {home,tower,lamps,finds,stones,gates,caches} from './atlas.js'
import {height} from './terrain.js'
function lighthouse(g){
 for(let i=0;i<6;i++){
  const ring=cone(g,i%2?red:cream,i>3?5:0,13+i*26,0,32-i*3,35-i*3,26,15)
  if(i>3)ring.rotation.z=-.09
  cone(g,blue,i>3?5:0,25+i*26,0,33-i*3,33-i*3,2,15)
 }
 for(let i=0;i<10;i++)box(g,blue,5+16*Math.sin(i*.628),170,16*Math.cos(i*.628),2,28,2)
 cone(g,blue,5,194,0,1,30,25);cone(g,gold,5,169,0,12,12,22);cone(g,blue,5,211,0,.2,1,18)
 for(let i=0;i<7;i++)box(g,blue,6+3*(i%2),26+i*15,31-i*1.65,3,18,4).rotation.z=i%2?.22:-.22
}
function singer(g){
 for(let i=0;i<12;i++){
  const r=14+10*Math.sin(i*.29),z=i*8-45
  const bone=piece(g,new T.TorusGeometry(r,1.5,6,18,Math.PI*1.1),cream,0,1,z);bone.rotation.z=-.15
  cone(g,cream,0,r+3,z,1,3,8)
 }
 for(let side of [-1,1])cone(g,cream,side*11,7,56,1,8,42).rotation.x=1.4
}
function wreck(g){
 const hull=group(g,-36,41,-20);hull.rotation.z=.32
 box(hull,blue,0,0,0,42,128,37);box(hull,red,-18,0,0,12,130,38)
 box(hull,cream,27,-15,0,17,31,31);box(hull,wood,51,-15,0,31,3,3)
 for(let j=0;j<8;j++)box(hull,gold,8,j*12-37,19,5,5,1)
 for(let j=0;j<3;j++)box(g,[blue,red,wood][j],-5,j*1.6+.8,0,9-j*2,1.6,10-j*2)
}
export function coral(g,h){
 cone(g,0xc83139,0,h*.32,0,h*.052,h*.1,h*.74,6)
 for(let i=0;i<5;i++){
  const limb=group(g,0,h*(.25+i*.09));limb.rotation.y=i*2.1
  cone(limb,red,h*.135,h*.11,0,h*.045,h*.065,h*.39,6).rotation.z=-.9
  cone(limb,0xff5a44,h*.27,h*.32,0,h*.02,h*.048,h*.46,6).rotation.z=-.12
 }
}
function arch(g){
 piece(g,new T.TorusGeometry(53,13,6,16,Math.PI),0x793e35,0,0,0)
 cone(g,wood,0,40,0,.9,.9,24);cone(g,gold,0,28,0,6,13,22);cone(g,wood,0,16,0,14,14,2);cone(g,gold,0,13,0,3,3,5)
}
function village(g){
 for(let i=0;i<12;i++){
  const h=group(g,(i%2?1:-1)*(20+(i%3)*14),0,15-i*7)
  for(const x of [-4,4])for(const z of [-4,4])cone(h,wood,x,1,z,.4,.6,12)
  box(h,wood,0,7,0,13,1,12);box(h,i%2?cream:blue,0,11,0,10,8,9);cone(h,red,0,18,0,0,11,7,4).rotation.y=.785
  box(h,gold,0,11,4.6,3,4,.3);box(h,gold,i%2?-5:5,11,0,.3,3,3)
 }
}
function glowMap(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d'),falloff=ctx.createRadialGradient(64,64,0,64,64,64)
 falloff.addColorStop(0,'#ffe9a6');falloff.addColorStop(.18,'#ffd070');falloff.addColorStop(.42,'#ffb93a88');falloff.addColorStop(1,'#ff9d1200')
 ctx.fillStyle=falloff;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(canvas)
}
// Lighthouse shafts: golden, soft at the sides and fading out with height instead of a hard white pillar.
const BEAM_VERT=`
uniform float uFade;
varying float vFade;
varying float vEdge;
void main(){
 vFade=pow(clamp(1.0-uv.y,0.0,1.0),uFade);
 vec4 mv=modelViewMatrix*vec4(position,1.0);
 vec3 n=normalize(normalMatrix*normal);
 vec3 v=normalize(-mv.xyz);
 vEdge=smoothstep(0.0,0.8,abs(dot(n,v)));
 gl_Position=projectionMatrix*mv;
}`
const BEAM_FRAG=`
uniform vec3 uColor;
uniform float uOpacity;
varying float vFade;
varying float vEdge;
void main(){
 gl_FragColor=vec4(uColor,vFade*vEdge*uOpacity);
}`
function beamMaterial(color,fade,additive=false){
 return new T.ShaderMaterial({
  uniforms:{uColor:{value:new T.Color(color)},uOpacity:{value:1},uFade:{value:fade}},
  vertexShader:BEAM_VERT,fragmentShader:BEAM_FRAG,
  transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending,side:T.FrontSide,fog:false
 })
}
export function buildLandmarks(scene){
 const at=p=>group(scene,p.x,height(p.x,p.z),p.z)
 village(at(home));lighthouse(group(at(tower),0,0,-36));singer(at(lamps[0]));wreck(at(lamps[1]));arch(at(lamps[3]))
 for(let i=0;i<8;i++)coral(group(at(lamps[2]),Math.cos(i)*50,0,Math.sin(i)*50),55+i*6)
 for(let i=0;i<6;i++)cone(at(lamps[4]),0x71404a,-36-i*7,24,-15,1,11,61+i*9).rotation.z=.21
 for(const p of gates)for(const side of [-1,1]){let g=at(p);cone(g,red,13*side,6,0,.4,.6,15);box(g,cream,15*side,12,0,5,3,.3)}
 const small=[...finds,...caches,...stones].map(p=>{
  const g=at(p);cone(g,stones.includes(p)?blue:gold,0,1,0,.42,.78,2);box(g,cream,0,3,0,1,1,1).rotation.z=.78;return g
 })
 const lens=group(at(tower),5,169,-36)
 const guide=cone(lens,cream,0,0,0,19,1,220,24)
 guide.rotation.z=Math.PI/2;guide.position.x=-110
 guide.material=new T.MeshBasicMaterial({color:0xffd36a,transparent:true,opacity:.22,depthWrite:false})
 const halo=glowMap()
 const lights=lamps.map(p=>{
  let g=group(at(p),6,0,-7);cone(g,blue,0,5,0,1,2,12);cone(g,gold,0,10,0,2,2,1);cone(g,red,0,15,0,0,3,4)
  if(p===lamps[0]){
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    const plank=box(g,j%2?0x276279:0x1b485d,Math.sin(a)*1.37,5,Math.cos(a)*1.37,1.04,10,.16)
    plank.rotation.y=a
   }
   for(const y of [1,3,7,9])cone(g,y===3||y===7?cream:gold,0,y,0,1.69,1.69,.46)
   cone(g,red,0,5,0,1.66,1.66,1.6)
   for(const x of [-1.18,1.18])box(g,wood,x,12,1,.17,3,.17)
   box(g,gold,0,12,1.45,1.25,1.85,.24)
  }
  // A lit beacon carries a tall golden shaft that fades with height, a hot core and a halo
  // so it reads in daylight and from across the basin.
  let fire=cone(g,cream,0,12,0,1.45,1.45,3)
  const fireLit=new T.MeshBasicMaterial({color:0xffe180,fog:false})
  const beamMat=beamMaterial(0xffc02e,3.6)
  const beam=new T.Mesh(new T.CylinderGeometry(17,2.6,520,24,1,true),beamMat)
  beam.position.set(0,270,0);beam.renderOrder=3;g.add(beam)
  const coreMat=beamMaterial(0xffdc6a,2.4,true)
  const core=new T.Mesh(new T.CylinderGeometry(5.6,1.4,120,20,1,true),coreMat)
  core.position.set(0,70,0);core.renderOrder=3;g.add(core)
  const glow=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,opacity:.8}))
  glow.position.set(0,12.6,0);glow.scale.set(60,60,1);g.add(glow)
  return {fire,fireLit,beam,beamMat,core,coreMat,glow}
 })
 return s=>{
  lens.visible=!!s.king;lens.rotation.y=.55*Math.sin(s.t*.64)
  lights.forEach(({fire,fireLit,beam,beamMat,core,coreMat,glow},i)=>{
   const lit=s.lit.includes(lamps[i].name)
   beam.visible=core.visible=glow.visible=lit
   fire.material=lit?fireLit:small[0].children[0].material
   if(lit){
    const pulse=.74+.26*Math.sin(s.t*2.2+i*1.3)
    beamMat.uniforms.uOpacity.value=.34+.16*pulse;coreMat.uniforms.uOpacity.value=.45+.25*pulse;glow.material.opacity=.50+.25*pulse
   }
  })
  small.forEach((g,i)=>{g.visible=i<12?!s.found.includes(finds[i].name):i<14?!s.keys.includes(caches[i-12].name):true;g.children[1].rotation.y=s.t*2})
 }
}
