export const point=(x,z,name)=>({x,z,name})
export const home=point(0,780,'Highmoor'), tower=point(80,-790,'Hollow Light')
export const lamps=[point(-165,355,'Old Singer'),point(-705,-150,'Marigold'),point(620,350,'Coral Spires'),point(350,-495,'Bell Arch'),point(-300,-570,'Needle Bank')]
export const gates=[point(-415,-310,'Gate I'),point(-355,-405,'Gate II'),point(-315,-495,'Gate III')]
export const caches=[point(572,310,'Amber lens'),point(654,307,'Glass lens')]
export const stones=[point(-424,180,'West cairn'),point(380,90,'East cairn'),point(-80,-380,'North cairn')]
export const finds=[[30,683],[-240,305],[-530,90],[-752,-190],[400,150],[675,405],[292,-540],[-465,-645],[140,-650],[-790,550],[830,-75],[270,570]].map(([x,z],i)=>point(x,z,['Reef knot','Whaler’s log','Iron stove','Lost manifest','Dawn pennant','Pearl vial','Bell rope','Blue bottle','Keeper’s letter','Wreck of June','Sunken garden','Old compass'][i]))
export const sites=[home,tower,...lamps]
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const clamp=(x,m=0,M=1)=>Math.min(M,Math.max(m,x))
export const trail=[point(0,770)]
