import * as T from './vendor/three.module.min.js'
export {T}
export function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const materials=new Map()
export function piece(g,geo,c,x,y,z){
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}))
 const m=new T.Mesh(geo,materials.get(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m
}
export const box=(g,c,x,y,z,w,h,d)=>piece(g,new T.BoxGeometry(w,h,d),c,x,y,z)
export const cone=(g,c,x,y,z,r,b,h,n=8)=>piece(g,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
export const wood=0x502d30,gold=0xffaa30,red=0xdb3428,blue=0x103549,cream=0xffedbe
