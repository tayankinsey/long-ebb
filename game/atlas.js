export const point=(x,z,name)=>({x,z,name})
export const home=point(0,780,'Highmoor'), tower=point(80,-790,'Hollow Light')
export const lamps=[point(-165,355,'Old Singer')]
export const sites=[home,tower,...lamps]
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const clamp=(x,m=0,M=1)=>Math.min(M,Math.max(m,x))
export const trail=[point(0,770)]
