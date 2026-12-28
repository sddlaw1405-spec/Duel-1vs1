import {quarter} from './quarter.js';
import {LEVELS,buildLevel} from './layouts.js';
const plans={...LEVELS,dust:{h:25,mat:'sand'}};
export const MAPS={},MAP_INFO={},DOORS={};
for(const [name,p] of Object.entries(plans)){
 const {h,mat:k}=p,b=[],doors=[];MAPS[name]=b;DOORS[name]=doors;MAP_INFO[name]={half:h,spawn:h-3,upper:3.12};
 const box=(x,y,z,w,a,d,t=k)=>{if(w>0&&a>0&&d>0)b.push([x,y,z,w,a,d,t])};
 const line=(axis,c,min,max,gap=null,height=3.12,base=0,door=false,high=false)=>{
  const segment=(lo,hi)=>axis==='x'?box(c,base+height/2,(lo+hi)/2,.4,height,hi-lo):box((lo+hi)/2,base+height/2,c,hi-lo,height,.4);
  if(gap==null){segment(min,max);return}
  let l=Math.max(min,gap-1.6),r=Math.min(max,gap+1.6);segment(min,l);segment(r,max);if(r-l>2.6&&!high){if(axis==='x')box(c,base+2.78,(l+r)/2,.4,.68,r-l,'lintel');else box((l+r)/2,base+2.78,c,r-l,.68,.4,'lintel');if(door)doors.push(axis==='x'?[c,base+1.18,(l+r)/2,.18,2.36,r-l-.1,'door']: [(l+r)/2,base+1.18,c,r-l-.1,2.36,.18,'door'])}
 };
 line('x',-h,-h,h,null,5);line('x',h,-h,h,null,5);line('z',-h,-h,h,null,5);line('z',h,-h,h,null,5);
 if(name==="dust"){quarter(box,doors);continue}
 buildLevel(name,box,doors);
}
export const MAP_NAMES={foundry:'The Foundry',dust:'Dust District',frost:'Frost',rooftop:'Rooftop',metro:'Metro',overwatch:'Overwatch',office:'Office',factory:'Factory',oldtown:'Old Town',parking:'Parking',cargo:'Cargo'};
const cache=new Map();
export function collisionMap(name,closed=[]){const key=name+':'+closed.map(Number).join('');if(!cache.has(key))cache.set(key,[...MAPS[name],...DOORS[name].filter((_,i)=>closed[i])]);return cache.get(key)}
