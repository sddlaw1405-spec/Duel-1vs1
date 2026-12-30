import {MAP_INFO,MAPS} from './competitive.js';
const palettes={oldtown:[[1,.70,.38],[.94,.83,.62]],office:[[.85,.94,1],[1,.85,.66]],foundry:[[1,.69,.36],[.66,.85,1]],metro:[[.65,.85,1],[1,.80,.48]],overwatch:[[.75,.89,1],[1,.72,.44]]};
export const FIXTURES={};
for(let [map,info] of Object.entries(MAP_INFO)){
 const lamps=FIXTURES[map]=[];
 for(let [i,r] of info.buildings.entries()){
  let y=info.indoor?Math.min(r.h-.28,3.7):r.h-.30;
  if(map==='office'&&r.name==='Атриум')y=5.8;
  // Do not embed a lamp in a pillar or solid wall.
  const offsets=[[0,0],[.22,.16],[-.22,-.16],[.27,-.20],[-.27,.20]];
  for(let [a,b] of offsets){let x=r.x+r.w*a,z=r.z+r.d*b;if(MAPS[map].some(v=>v[6]!=='ceiling'&&Math.abs(v[0]-x)<v[3]/2+.20&&Math.abs(v[2]-z)<v[5]/2+.20&&Math.abs(v[1]-y)<v[4]/2+.15))continue;
   lamps.push({p:[x,y-.12,z],color:palettes[map][i%2],ceiling:r.h,bar:info.indoor,power:info.indoor?1.12:.9});break}
 }
 if(map==='aimbox')for(let z of [-7,-2.5,2.5,7])lamps.push({p:[0,3.98,z],color:[.85,.94,1],ceiling:4.2,bar:true,power:1.28});
 if(map==='office'){let r=info.upperRoom;lamps.push({p:[r.x,r.base+r.h-.18,r.z],color:[.92,.96,1],ceiling:r.base+r.h,bar:true,power:.95})}
}
export function localLights(map,cam,blackout=false){if(blackout)return [];return (FIXTURES[map]||[]).map(l=>({...l,d:Math.hypot(l.p[0]-cam.x,l.p[1]-cam.y,l.p[2]-cam.z)})).filter(l=>l.d<15).sort((a,b)=>a.d-b.d).slice(0,4)}
export function dressLights(add,map){for(let l of FIXTURES[map]){let [x,y,z]=l.p,w=l.bar?1.15:.32,d=l.bar?.27:.32;add(x,y+.10,z,w+.14,.12,d+.12,[.24,.27,.27],3);add(x,y+.035,z,w,.055,d,l.color,17);if(l.ceiling-y>.3){let h=l.ceiling-y-.13;add(x,y+.16+h/2,z,.06,h,.06,[.31,.33,.32],3)}}}
