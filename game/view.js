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
const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.1,3000)
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#sea'),antialias:true})
scene.fog=new T.FogExp2(0xfbe3bf,.00061)
const sun=new T.DirectionalLight(0xffdda1,2.25),ambient=new T.HemisphereLight(0xfffaff,0xf8c5bc,1.53)
scene.add(sun,sun.target,ambient);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-62,right:62,bottom:-62,top:62,far:200});sun.shadow.normalBias=.04;sun.shadow.bias=-.00024
const ocean=basin(scene),boat=group(scene),hero=group(scene)
const light=buildLandmarks(scene),pose=keeper(hero),trim=rig(boat),dome=sky(scene,sun),drift=effects(scene)
export function render(s){
 const low=quality.value==='Low'
 if(cam.aspect!==innerWidth/innerHeight||renderer.domElement.width!==Math.round(innerWidth*(low?.65:1))){renderer.setSize(Math.round(innerWidth*(low?.65:1)),Math.round(innerHeight*(low?.65:1)),false);cam.aspect=innerWidth/innerHeight}
 renderer.shadowMap.enabled=!low
 light(s);ocean.position.y=water(s.t);ocean.userData.update(s.t);trim(s);pose(s);drift(s)
 const {x,z,a}=s,h=height(x,z),lift=s.ship?Math.abs(s.v)*.012:0
 boat.position.set(s.boat.x,height(s.boat.x,s.boat.z)+lift,s.boat.z)
 if(s.ship)boat.rotation.set(0,-a,-s.lean||0,'YXZ')
 hero.position.set(x,h+(s.ship?.86+lift:s.jump+s.climb*1.6),z);hero.rotation.y=-a
 follow(cam,s,h+s.climb*1.6);dome(s,cam);ambient.intensity=s.king?.92:1.53;renderer.render(scene,cam)
}
