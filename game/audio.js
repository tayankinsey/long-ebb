import {region,height} from './terrain.js'
import {water} from './tide.js'
let ac,master,air,surf,hiss,step=0,lights=0
function noise(freq){
 const src=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
 const data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const filter=ac.createBiquadFilter(),gain=ac.createGain();filter.frequency.value=freq;gain.gain.value=0
 src.buffer=buf;src.loop=true;src.connect(filter).connect(gain).connect(master);src.start();return {gain:gain.gain,hz:filter.frequency}
}
export function listen(){if(ac)return ac.resume();ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);air=noise(360);surf=noise(720);hiss=noise(1300)}
function strike(hz,life){
 const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;g.gain.value=.12;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+life);o.connect(g).connect(master);o.start();o.stop(ac.currentTime+life)
}
export function sound(s,active){
 if(!ac)return
 let t=ac.currentTime,v=Math.abs(s.v)
 master.gain.setTargetAtTime(active?+volume.value/100:0,t,.06)
 air.gain.value=.16+.08*Math.sin(s.t)+v*.01;surf.gain.value=.32/Math.max(1,height(s.x,s.z)-water(s.t))
 hiss.hz.value=[2400,700,390,1200,160][region(s.x,s.z)]
 if(s.ship)hiss.gain.value=v*.013
 else if(v&&!s.jump&&t>step){step=t+1.8/v;hiss.gain.value=.38;hiss.gain.setTargetAtTime(0,t,.032)}else if(!v)hiss.gain.value=0
 if(s.lit.length>lights||s.done&&lights===5){strike(523,2);strike(1287,1.1);strike(1824,.52)}
 lights=s.done?6:s.lit.length
}
