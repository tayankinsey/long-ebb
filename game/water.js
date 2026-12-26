import {T} from './parts.js'
import {height} from './terrain.js'
import {water as tideLevel} from './tide.js'
import {clamp} from './atlas.js'
import {duskAt,skyColors,sunColor,sunDirection} from './sky.js'

// The wave field is shared by the shader and by anything floating on the sea.
export const BORE_HEIGHT=3.4
export function swellAt(t){return clamp((tideLevel(t)+2.2)/7.2,0,1)}
export function ampAt(t){return .22+.95*swellAt(t)}
export function waveAt(x,z,t){
 return Math.sin(x*.12+z*.05+t*1.1)*.55+Math.sin(z*.18-t*1.45)*.42+Math.sin((x-z)*.26+t*1.9)*.28+Math.sin((x*.5+z)*.42-t*2.6)*.14+Math.sin((x*.9-z*.6)*.78+t*3.4)*.07+Math.sin((x*.4+z*.9)*1.1-t*4.7)*.045
}
export function boreAt(z,front){
 const d=z-front,rise=clamp((d+18)/18),smooth=rise*rise*(3-2*rise)
 return smooth*Math.exp(-Math.max(d,0)/16)
}
export function boreFront(s,gap=10){return s.z+gap+4*Math.sin(s.t*.6)}
export function surfaceAt(x,z,t,front,bore){
 return tideLevel(t)+waveAt(x,z,t)*ampAt(t)+boreAt(z,front)*bore*BORE_HEIGHT
}

export const WAVES=`
float swell(vec2 q,float t){
 return sin(q.x*.12+q.y*.05+t*1.1)*.55+sin(q.y*.18-t*1.45)*.42+sin((q.x-q.y)*.26+t*1.9)*.28+sin((q.x*.5+q.y)*.42-t*2.6)*.14+sin((q.x*.9-q.y*.6)*.78+t*3.4)*.07+sin((q.x*.4+q.y*.9)*1.1-t*4.7)*.045;
}
float bore(float z,float front){
 float d=z-front;
 float rise=clamp((d+18.0)/18.0,0.0,1.0);
 return rise*rise*(3.0-2.0*rise)*exp(-max(d,0.0)/16.0);
}`

const VERT=`
attribute float aTerrain;
uniform float uTime,uSwell,uFront,uBore;
varying vec3 vWorld;
varying float vTerrain;
varying float vBore;
varying float vHeight;
${WAVES}
void main(){
 vec3 p=position;
 float amp=0.22+0.95*uSwell;
 float w=swell(p.xz,uTime)*amp;
 float b=bore(p.z,uFront)*uBore;
 p.y=w+b*${BORE_HEIGHT};
 vWorld=(modelMatrix*vec4(p,1.0)).xyz;
 vTerrain=aTerrain;
 vBore=b;
 vHeight=w;
 gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.0);
}`

const FRAG=`
uniform float uTime,uLevel,uSwell,uFront,uBore,uWake,uDetail;
uniform vec2 uBoat,uDir;
uniform vec3 uSkyLow,uSkyHigh,uSunDir,uSunColor,uFogColor;
uniform float uFogDensity;
varying vec3 vWorld;
varying float vTerrain;
varying float vBore;
varying float vHeight;
${WAVES}
void main(){
float depth=vWorld.y-vTerrain;
float amp=0.22+0.95*uSwell;
 float fdist=length(cameraPosition-vWorld);
 float fine=clamp(1.0-fdist/130.0,0.0,1.0);
 float e=0.7;
 float h0=swell(vWorld.xz,uTime)*amp+bore(vWorld.z,uFront)*uBore*${BORE_HEIGHT};
 float hx=swell(vWorld.xz+vec2(e,0.0),uTime)*amp+bore(vWorld.z,uFront)*uBore*${BORE_HEIGHT};
 float hz=swell(vWorld.xz+vec2(0.0,e),uTime)*amp+bore(vWorld.z+e,uFront)*uBore*${BORE_HEIGHT};
 vec3 n=normalize(vec3(-(hx-h0)/e,1.0,-(hz-h0)/e));
 n.x+=uDetail*(0.16*sin(vWorld.x*1.6+vWorld.z*.7+uTime*4.1)+fine*(0.09*sin(vWorld.x*4.1-vWorld.z*1.1-uTime*6.3)+0.10*sin(vWorld.x*8.3+vWorld.z*6.1+uTime*11.0)));
 n.z+=uDetail*(0.16*sin(vWorld.z*1.9-vWorld.x*.5-uTime*3.7)+fine*(0.09*sin(vWorld.z*3.4+vWorld.x*.9+uTime*5.1)+0.10*sin(vWorld.z*7.7-vWorld.x*5.3-uTime*12.0)));
 n=normalize(n);
 vec3 V=normalize(cameraPosition-vWorld);
 float fres=pow(1.0-max(dot(n,V),0.0),3.0);
 vec3 R=reflect(-V,n);
 vec3 refl=mix(uSkyLow,uSkyHigh,pow(clamp(R.y,0.0,1.0),0.55));
 float sd=max(dot(R,normalize(uSunDir)),0.0);
 refl=mix(refl,vec3(dot(refl,vec3(.3,.55,.15))),.29);
 vec3 gleam=mix(uSunColor,vec3(1.,.88,.68),.53);
 refl+=gleam*(pow(sd,5.0)*0.18+pow(sd,180.0)*1.6);
 vec3 base=mix(vec3(0.30,0.72,0.66),vec3(0.02,0.22,0.30),clamp(depth/7.0,0.0,1.0));
 base*=0.86+0.14*sin(vWorld.x*.22+vWorld.z*.18+uTime*1.4);
 vec3 col=mix(base,refl,clamp(0.06+fres*0.62,0.0,1.0));
 col+=gleam*(pow(sd,600.0)*1.5+pow(sd,120.0)*.58*fine);
 float lf=0.5+0.5*sin(vWorld.x*2.3+vWorld.z*1.9+uTime*4.5);
 vec2 q=vWorld.xz+vec2(.22,-.65)*uTime;
 float curl=sin(q.x*2.7+sin(q.y*3.7))+sin(q.y*4.1-q.x*.95);
 float ridge=sin(q.y*8.1+curl*2.4+sin(q.x*5.6));
 float bands=sin(q.x*4.3-q.y*3.2+curl*1.7);
 float hf=smoothstep(.40,1.14,ridge*.54+curl*.36+bands*.22);
 float lace=mix(lf,hf,fine);
 float shore=(1.0-smoothstep(0.0,0.55,depth))*(0.45+0.55*(0.5+0.5*sin(vWorld.x*3.6+vWorld.z*3.1+uTime*3.0)));
 float whitecap=smoothstep(0.80*amp,1.10*amp,vHeight)*smoothstep(0.5,0.95,uSwell)*(0.35+0.65*lace);
 float boreFoam=smoothstep(0.70,1.00,bore(vWorld.z,uFront)*uBore)*(0.35+0.65*lace);
 vec2 rel=vWorld.xz-uBoat;
 float along=-dot(rel,uDir),across=abs(dot(rel,vec2(-uDir.y,uDir.x)));
 float churn=sin(vWorld.x*3.4+uTime*3.0+sin(vWorld.z*4.0))+sin(vWorld.z*3.1-uTime*3.5);
 float spread=0.84+max(0.,along)*0.13+.12*churn;
 float trail=(1.0-smoothstep(0.025,0.36+0.12*churn,abs(across-spread)))*smoothstep(0.0,1.0,along)*exp(-max(0.,along)/18.0);
 trail*=(0.55+0.45*(0.5+0.5*sin(vWorld.x*3.1+vWorld.z*2.7+uTime*6.0)));
 float core=(1.0-smoothstep(0.0,spread*0.45,across))*smoothstep(0.0,1.0,along)*exp(-max(0.,along)/4.5)*0.55;
 float wake=(trail+core)*uWake;
 float foam=clamp(max(max(shore,whitecap),max(boreFoam,wake)),0.0,1.0);
 col=mix(col,vec3(0.92,0.96,0.94),foam*0.58);
 float alpha=mix(0.5,1.0,smoothstep(0.0,2.2,depth));
 alpha=max(alpha,foam);
 float fog=1.0-exp(-uFogDensity*uFogDensity*fdist*fdist);
 col=mix(col,uFogColor,fog);
 gl_FragColor=vec4(col,alpha);
}`

export function sea(scene){
 const geo=new T.PlaneGeometry(2200,2200,280,280).rotateX(-Math.PI/2)
 const pos=geo.attributes.position,terrain=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++)terrain[i]=height(pos.getX(i),pos.getZ(i))
 geo.setAttribute('aTerrain',new T.BufferAttribute(terrain,1))
 const uniforms={
  uTime:{value:0},uLevel:{value:0},uSwell:{value:0},uFront:{value:1e5},uBore:{value:0},
  uWake:{value:0},uDetail:{value:1},uBoat:{value:new T.Vector2()},uDir:{value:new T.Vector2(0,-1)},
  uSkyLow:{value:new T.Color()},uSkyHigh:{value:new T.Color()},uSunDir:{value:new T.Vector3()},
  uSunColor:{value:new T.Color()},uFogColor:{value:new T.Color()},uFogDensity:{value:.00061}
 }
 const mat=new T.ShaderMaterial({uniforms,vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:true})
 const mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false
 mesh.renderOrder=1
 scene.add(mesh)
 const low=new T.Color(),high=new T.Color(),tint=new T.Color()
 mesh.userData.update=(s,preset)=>{
  const dusk=duskAt(s)
  skyColors(dusk,low,high);sunColor(dusk,tint)
  uniforms.uTime.value=s.t
  uniforms.uLevel.value=tideLevel(s.t)
  uniforms.uSwell.value=swellAt(s.t)
  uniforms.uBore.value=s.king?1:0
  uniforms.uFront.value=boreFront(s)
  uniforms.uBoat.value.set(s.x,s.z)
  uniforms.uDir.value.set(Math.sin(s.a),-Math.cos(s.a))
  uniforms.uWake.value=s.ship?clamp(Math.abs(s.v)/14,0,1):0
  uniforms.uSkyLow.value.copy(low)
  uniforms.uSkyHigh.value.copy(high)
  uniforms.uSunColor.value.copy(tint)
  sunDirection(dusk,uniforms.uSunDir.value)
  uniforms.uFogColor.value.copy(low)
  uniforms.uDetail.value=preset.name==='Low'?0:1
 }
 mesh.userData.setDetail=lowDetail=>{uniforms.uDetail.value=lowDetail?0:1}
 return mesh
}
