import {compileDistrict} from './districts.js';
// Six retired arenas remain in Git history, never selected or instantiated.
const layouts={
 oldtown:{half:15,wall:'masonry',spawnX:[-4,4],border:4.6},
 office:{half:14,wall:'officewall',spawnX:[-5.8,5.8],indoor:true,border:7.1},
 foundry:{half:16,wall:'steelwall',spawnX:[-4.5,4.5],border:6.5},
 metro:{half:15,wall:'tile',spawnX:[-3.5,3.5],indoor:true,border:6.5},
 overwatch:{half:34,wall:'bunkerwall',spawnX:[-8,8],border:3.3}
};
export const MAPS={},MAP_INFO={},DOORS={};
for(const [name,p] of Object.entries(layouts)){
 let h=p.half,b=[],doors=[];MAPS[name]=b;DOORS[name]=doors;
 let sp=h-2.2,spawns=p.spawnX.map((x,team)=>[-1,0,1].map(n=>[x+n*1.35,0,(team?-1:1)*sp]));
 const info=MAP_INFO[name]={half:h,spawn:sp,spawns,scale:name==='overwatch'?1:.66,indoor:!!p.indoor};
 const box=(x,y,z,w,a,d,t=p.wall,extra)=>{if(w>0&&a>0&&d>0)b.push([x,y,z,w,a,d,t,...(extra===undefined?[]:[extra])])};
 for(let s of [-1,1]){box(s*h,p.border/2,0,.4,p.border,h*2,p.wall);box(0,p.border/2,s*h,h*2,p.border,.4,p.wall)}
 if(p.indoor||name==='foundry')box(0,p.border-.13,0,2*h+.4,.26,2*h+.4,'ceiling');
 compileDistrict(name,p,box,null,info,doors);
}
export const MAP_NAMES={oldtown:'Old Town',office:'Office',foundry:'The Foundry',metro:'Metro',overwatch:'Overwatch'};
const cache=new Map();
export function collisionMap(name,closed=[]){const key=name+':'+closed.map(Number).join('');if(!cache.has(key))cache.set(key,[...MAPS[name],...DOORS[name].filter((_,i)=>closed[i])]);return cache.get(key)}
