import {T} from './parts.js'
import {height,palette,region} from './terrain.js'
export function basin(scene){
 const geo=new T.PlaneGeometry(2000,2000,400,400).rotateX(-Math.PI/2)
 const p=geo.attributes.position,colors=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),h=height(x,z);p.setY(i,h)
  const c=new T.Color(palette[region(x,z)]).multiplyScalar(.9+.08*Math.sin(x/24+z/6)+.05*Math.cos(i*67))
  colors.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const land=new T.MeshStandardMaterial({vertexColors:true,flatShading:true})
 // Index small patches so the GPU can skip terrain behind the player.
 // Each patch also carries a coarse index for the Low detail setting.
 const tiles=[]
 for(let row=0;row<400;row+=50)for(let col=0;col<400;col+=50){
  const tile=new T.BufferGeometry()
  for(const [key,value] of Object.entries(geo.attributes))tile.setAttribute(key,value)
  const fine=new Uint32Array(50*50*6),coarse=new Uint32Array(25*25*6)
  let f=0,c=0
  for(let j=row;j<row+50;j++)for(let i=col;i<col+50;i++){
   const a=j*401+i;fine[f++]=a;fine[f++]=a+401;fine[f++]=a+1;fine[f++]=a+401;fine[f++]=a+402;fine[f++]=a+1
  }
  for(let j=row;j<row+50;j+=2)for(let i=col;i<col+50;i+=2){
   const a=j*401+i;coarse[c++]=a;coarse[c++]=a+802;coarse[c++]=a+2;coarse[c++]=a+802;coarse[c++]=a+804;coarse[c++]=a+2
  }
  tile.userData={fine,coarse}
  tile.setIndex(new T.BufferAttribute(fine,1))
  tile.boundingSphere=new T.Sphere(new T.Vector3(col*5-875,40,row*5-875),195)
  const patch=new T.Mesh(tile,land);patch.receiveShadow=true;scene.add(patch);tiles.push(patch)
 }
 const sea=new T.Mesh(new T.PlaneGeometry(2400,2400).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x1eb5ad}));scene.add(sea)
 const level={value:0}
 land.onBeforeCompile=shader=>{
  shader.uniforms.level=level
  shader.vertexShader='varying float altitude;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n altitude=position.y;')
  shader.fragmentShader='varying float altitude; uniform float level;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(vec3(.9,1.,.94),diffuseColor.rgb,smoothstep(.0,.31,altitude-level));')
 }
 let coarseOn=false
 sea.userData.update=t=>level.value=sea.position.y+.06*Math.sin(t*3)
 sea.userData.setDetail=low=>{
  if(coarseOn===low)return
  coarseOn=low
  for(const patch of tiles){
   const {fine,coarse}=patch.geometry.userData
   patch.geometry.setIndex(new T.BufferAttribute(low?coarse:fine,1))
  }
 }
 return sea
}
