import {sites,dist,clamp} from './atlas.js'
const {sin,cos,abs}=Math
function bendX(x,z){return x+49*sin(z/129)+21*sin(z/53+x/160)}
function bendZ(x,z){return z+38*sin(x/98)+18*cos(x/41-z/150)}
function edge(d){const t=clamp(.5+d/90);return t*t*(3-2*t)}
function mix(a,b,t){
 if(t===0)return a
 if(t===1)return b
 const k=1-t
 return Math.round((a>>16)*k+(b>>16)*t)<<16 | Math.round((a>>8&255)*k+(b>>8&255)*t)<<8 | Math.round((a&255)*k+(b&255)*t)
}
export function terrainTint(x,z){
 const u=bendX(x,z),v=bendZ(x,z)
 let c=mix(rgb[0],rgb[1],edge(50-v))
 c=mix(c,rgb[4],edge(-500-u));c=mix(c,rgb[2],edge(u-400))
 return mix(c,rgb[3],edge(74-abs(u-260*sin(v/180)))*edge(300-v))
}
export function region(x,z){
 const u=bendX(x,z);z=bendZ(x,z);x=u
 if(abs(x-260*sin(z/180))<74 && z<300)return 3
 if(x>400)return 2
 if(x< -500)return 4
 if(z<50)return 1
 return 0
}
export const palette=['#f5d49b','#df975d','#e78769','#495361','#ab8876']
const rgb=palette.map(c=>parseInt(c.slice(1),16))
// Wind-pressed sand ridges, out of phase with each other so the seabed never looks combed.
export function ripples(x,z){return sin((x+z*.38)*.24+1.3*sin(z*.05)+1.7*sin(x*.021))}
function relief(x,z){
 const rim=clamp((Math.max(abs(x),abs(z))-900)/110)
 const trench=clamp(1-abs(x-260*sin(z/180))/110)*clamp((340-z)/90)
 let h=5+1.5*sin(x/58+z/35)+cos(z/23)+1.5*cos(x/45)
 h+=clamp((180-z)/220)*4*sin(z/35+x/68)+clamp((-x-420)/180)*(14+7*cos(z/36))
 h+=rim*rim*(65+32*sin(x/41+z/62))-trench*12
 h+=.14*ripples(x,z)
 const bell=Math.hypot(x-350,z+495)
 if(bell<115)h+=(.2-h)*clamp((115-bell)/24)
 for(const p of sites)h+=(8-h)*clamp((85-dist(p,{x,z}))/55)
 return h
}
const ground=new Float32Array(401*401)
for(let i=0;i<ground.length;i++)ground[i]=relief(i%401*5-1000,Math.floor(i/401)*5-1000)
export function height(x,z){
 const u=clamp(200+x/5,0,399.99999),v=clamp(200+z/5,0,399.99999)
 const i=Math.floor(u)+401*Math.floor(v),a=u%1,b=v%1
 const A=ground[i],B=ground[i+1],C=ground[i+401],D=ground[i+402]
 return a+b<=1?A+a*(B-A)+b*(C-A):D+(1-a)*(C-D)+(1-b)*(B-D)
}
