export function fresh(){return {x:0,z:780,t:0,look:0,a:0,boat:{x:2,z:777},v:0,jump:0,vy:0,wet:0,lit:[],route:[],trace:[],oil:4,found:[],posts:[],keys:[],gate:0,vane:0,climb:0}}
export function load(){try{return JSON.parse(localStorage.ebb)||fresh()}catch{return fresh()}}
export function save(s){try{localStorage.ebb=JSON.stringify(s)}catch{s.msg='Local save unavailable';s.until=s.t+3}}
