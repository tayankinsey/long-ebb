import {T,group} from './parts.js'
import {height} from './terrain.js'
import {basin} from './basin.js'
import {water} from './tide.js'
import {buildLandmarks} from './landmarks.js'
import {keeper} from './keeper.js'
import {rig} from './sandpiper.js'
import {sky} from './sky.js'
import {effects} from './effects.js'
import {follow} from './camera.js'
import {reef} from './reef.js'
import {settings,initQuality,probeGpu} from './graphics.js'
initQuality(probeGpu())
const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.1,3000)
let renderer=null,builtFor=null
function makeRenderer(){
 let canvas=document.querySelector('#sea')
 if(renderer){
  const next=canvas.cloneNode(false)
  canvas.replaceWith(next);renderer.dispose();renderer.forceContextLoss();canvas=next
 }
 renderer=new T.WebGLRenderer({canvas,antialias:settings.preset.antialias})
 builtFor=settings.quality
 return renderer
}
makeRenderer()
scene.fog=new T.FogExp2(0xfbe3bf,.00061)
const sun=new T.DirectionalLight(0xffdda1,2.25),ambient=new T.HemisphereLight(0xfffaff,0xf8c5bc,1.53)
scene.add(sun,sun.target,ambient);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-62,right:62,bottom:-62,top:62,far:200});sun.shadow.normalBias=.04;sun.shadow.bias=-.00024
const ocean=basin(scene),boat=group(scene),hero=group(scene)
const light=buildLandmarks(scene),pose=keeper(hero),trim=rig(boat),dome=sky(scene,sun),drift=effects(scene)
const detail=reef(scene)
export function render(s){
 if(builtFor!==settings.quality)makeRenderer()
 const preset=settings.preset
 const w=Math.round(innerWidth*preset.resolution),h=Math.round(innerHeight*preset.resolution)
 if(renderer.domElement.width!==w||renderer.domElement.height!==h||cam.aspect!==innerWidth/innerHeight){renderer.setSize(w,h,false);cam.aspect=innerWidth/innerHeight}
 renderer.shadowMap.enabled=preset.shadows;detail(s,preset)
 light(s);ocean.position.y=water(s.t);ocean.userData.update(s.t);ocean.userData.setDetail(preset.terrainStride>1);trim(s);pose(s);drift(s,preset)
 const {x,z,a}=s,hy=Math.max(height(x,z),ocean.position.y-(s.ship?.15:1)),lift=s.ship?Math.abs(s.v)*.012:0
 boat.position.set(s.boat.x,Math.max(height(s.boat.x,s.boat.z),ocean.position.y-.15)+lift,s.boat.z)
 if(s.ship)boat.rotation.set(0,-a,-s.lean||0,'YXZ')
 const rise=1.6*(s.climb-Math.min(1,Math.max(0,((s.lock||0)-s.t)/.6)))
 hero.position.set(x,hy+(s.ship?.86+lift:s.jump+Math.max(0,rise)),z);hero.rotation.y=-a
 follow(cam,s,hy+s.climb*1.6);dome(s,cam,preset);ambient.intensity=s.king?.92:1.53;renderer.render(scene,cam)
}
