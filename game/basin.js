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
 const land=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}));scene.add(land);land.receiveShadow=true
 const sea=new T.Mesh(new T.PlaneGeometry(2400,2400).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x1eb5ad}));scene.add(sea)
 const level={value:0}
 land.material.onBeforeCompile=shader=>{
  shader.uniforms.level=level
  shader.vertexShader='varying float altitude;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n altitude=position.y;')
  shader.fragmentShader='varying float altitude; uniform float level;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(vec3(.9,1.,.94),diffuseColor.rgb,smoothstep(.0,.31,altitude-level));')
 }
 sea.userData.update=t=>level.value=sea.position.y+.06*Math.sin(t*3)
 return sea
}
