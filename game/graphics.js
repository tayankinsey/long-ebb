// Detail presets, graphics-card detection and the saved detail choice.
export const presets={
 High:{name:'High',resolution:1,shadows:true,antialias:true,particles:1,reefRange:620,reefDensity:1,terrainStride:1,scatter:1,birds:40,crabs:26},
 Low:{name:'Low',resolution:.5,shadows:false,antialias:false,particles:.25,reefRange:220,reefDensity:.5,terrainStride:2,scatter:.4,birds:12,crabs:8}
}
for(const p of Object.values(presets)){
 p.rocks=Math.round(5400*p.particles)
 p.sand=Math.round(180*p.particles)
 p.tracks=Math.max(24,Math.round(210*p.particles))
 p.clouds=Math.round(130*p.particles)
}
export const settings={quality:'High',preset:presets.High,gpu:'',software:false,detectedLow:true,auto:true}
const STORAGE_KEY='ebb.quality'
const SOFTWARE=/swiftshader|llvmpipe|softpipe|software|basic render|swrast|mesa offscreen/i
const DEDICATED=/nvidia|geforce|quadro|tesla|rtx|gtx|radeon rx|radeon pro|firepro|radeon vii|intel arc|apple m\d|apple gpu/i
export function gpuInfo(gl){
 let name='',software=true,dedicated=false
 try{
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  name=String(gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'')
  software=SOFTWARE.test(name)
  dedicated=!software&&DEDICATED.test(name)
 }catch{name='Unavailable'}
 return {name,software,dedicated,low:!dedicated}
}
export function probeGpu(){
 try{
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2')||canvas.getContext('webgl')
  if(!gl)return {name:'No WebGL',software:true,dedicated:false,low:true}
  const info=gpuInfo(gl),lose=gl.getExtension('WEBGL_lose_context')
  if(lose)lose.loseContext()
  return info
 }catch{return {name:'Unavailable',software:true,dedicated:false,low:true}}
}
function readStored(){
 try{const v=localStorage.getItem(STORAGE_KEY);return presets[v]?v:null}catch{return null}
}
function writeStored(v){
 try{localStorage.setItem(STORAGE_KEY,v)}catch{}
}
export function note(){
 const p=settings.preset,how=settings.auto
  ?(settings.software?'Software renderer detected':settings.detectedLow?'No dedicated graphics card detected':'Graphics card detected')
  :'Saved choice'
 return `${how} · ${p.name} detail: ${Math.round(p.resolution*100)}% resolution, ${p.shadows?'shadows on':'no shadows'}, ${p.name==='Low'?'fewer particles':'full particles'}`
}
export function setQuality(name){
 const key=presets[name]?name:'High'
 settings.quality=key
 settings.preset=presets[key]
 const select=document.querySelector('#quality')
 if(select)select.value=key
 const text=document.querySelector('#quality-note')
 if(text)text.textContent=note()
 return settings
}
export function initQuality(info){
 settings.gpu=info.name
 settings.software=info.software
 settings.detectedLow=info.low
 const stored=readStored()
 settings.auto=!stored
 setQuality(stored||(info.low?'Low':'High'))
 const select=document.querySelector('#quality')
 if(select)select.onchange=()=>{
  settings.auto=false
  setQuality(select.value)
  writeStored(settings.quality)
 }
 return settings
}
