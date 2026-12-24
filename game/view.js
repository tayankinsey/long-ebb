import {T,group,cone,box,blue,cream,red,wood,gold} from './parts.js'
import {height} from './terrain.js'
import {basin} from './basin.js'
import {lamps,tower} from './atlas.js'
import {water} from './tide.js'
const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.1,3000)
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#sea'),antialias:true})
scene.background=new T.Color(0x78cdda);scene.fog=new T.FogExp2(0xfbe3bf,.00085)
const sun=new T.DirectionalLight(0xffdda1,2.25);sun.position.set(-40,65,25);scene.add(sun,new T.HemisphereLight(0xfffaff,0xf8c5bc,1.8))
const ocean=basin(scene),boat=group(scene),hero=group(scene)
box(boat,wood,0,.5,0,2,.6,5);cone(boat,wood,0,3,-1,.05,.09,6);box(boat,red,1,3,-1,2,3,.05)
cone(hero,blue,0,.9,0,.23,.45,1.5);cone(hero,gold,0,1.8,0,.32,.3,.5)
import {buildLandmarks} from './landmarks.js'
const light=buildLandmarks(scene)
export function render(s){
 const low=quality.value==='Low'
 if(cam.aspect!==innerWidth/innerHeight||renderer.domElement.width!==Math.round(innerWidth*(low?.65:1))){renderer.setSize(Math.round(innerWidth*(low?.65:1)),Math.round(innerHeight*(low?.65:1)),false);cam.aspect=innerWidth/innerHeight}
 light(s);ocean.position.y=water(s.t)
 const {x,z,a,look}=s,h=height(x,z)
 boat.position.set(s.boat.x,height(s.boat.x,s.boat.z),s.boat.z);if(s.ship)boat.rotation.y=-a
 hero.position.set(x,h+(s.ship?.85:s.jump),z);hero.rotation.y=-a
 const d=s.ship?12:7,dx=Math.sin(look),dz=-Math.cos(look)
 cam.position.set(x-dx*d,Math.max(h+d*.46,height(x-dx*d,z-dz*d)+1),z-dz*d)
 cam.lookAt(x+dx*12,h+1.55,z+dz*12);cam.fov=53+Math.abs(s.v)*.45;cam.updateProjectionMatrix();renderer.render(scene,cam)
}
