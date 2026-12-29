import {PLAN_DATA} from './plan-data.js';
// The approved floorplan is the source of the walkable footprint. Walls trace its
// boundary; negative space is collision-only, never rendered as a field of boxes.
export const MAPS={},MAP_INFO={},DOORS={};
const styles={oldtown:'stucco',office:'officewall',foundry:'industrial',metro:'tile',overwatch:'bunkerwall'};
export const MAP_NAMES={oldtown:'Old Town',office:'Office',foundry:'The Foundry',metro:'Metro',overwatch:'Overwatch'};
for(const [name,plan] of Object.entries(PLAN_DATA)){
 const [width,depth]=plan.size,half=Math.max(width,depth)/2+1.5,b=[],doors=[];MAPS[name]=b;DOORS[name]=doors;
 const style=styles[name],indoor=['office','metro','foundry'].includes(name),H=indoor?6.6:name==='overwatch'?4.8:4.15;
 const X=x=>x-width/2,Z=z=>z-depth/2,box=(x,y,z,w,h,d,k=style,axis)=>{if(w>0&&h>0&&d>0)b.push([X(x),y,Z(z),w,h,d,k,...(axis===undefined?[]:[axis])])};
 const rect=(a,c,d,e,bottom,top,k)=>box((a+d)/2,(bottom+top)/2,(c+e)/2,d-a,top-bottom,e-c,k);
 const center=z=>[z.poly.reduce((s,p)=>s+p[0],0)/z.poly.length,z.poly.reduce((s,p)=>s+p[1],0)/z.poly.length];
 const spawnZones=['CT','T'].map(n=>plan.zones.find(z=>z.name===n));
 const spawns=spawnZones.map(z=>{let [x,y]=center(z);return [-1,0,1].map(n=>[X(x+n*1.35),0,Z(y)])});
 const sites=plan.zones.filter(z=>/^[AB] ·/.test(z.name)).map(z=>[X(z.label[0]),0,Z(z.label[1])]);
 const info=MAP_INFO[name]={half,spawn:depth/2-2,spawns,scale:name==='overwatch'?1:.70,indoor,sites,width,depth,upper:Math.max(...plan.decks.map(x=>x[4])),landmark:MAP_NAMES[name],blueprint:plan,buildings:[],routePlan:{rooms:[]}};
 // Hidden exclusion volumes prevent AI, grenades and players wandering outside the silhouette.
 for(let [a,c,d,e] of plan.voids)rect(a,c,d,e,0,10,'void');
 for(let [a,c,d,e] of [[width/2-half,-half+depth/2,-1.9,half+depth/2],[width+1.9,-half+depth/2,width/2+half,half+depth/2],[-2,depth/2-half,width+2,-1.9],[-2,depth+1.9,width+2,depth/2+half]])rect(a,c,d,e,0,10,'void');
 for(let [axis,c,lo,hi,side] of plan.walls){
  if(hi-lo<.08)continue;let thick=.18;
  if(axis===0)box(c-side*thick/2,H/2,(lo+hi)/2,thick,H,hi-lo+.08,style);
  else box((lo+hi)/2,H/2,c-side*thick/2,hi-lo+.08,H,thick,style);
 }
 if(indoor)box(width/2,H+.12,depth/2,width+.5,.24,depth+.5,'ceiling');
 // Closed building roofs only over designated interior zones, courtyard spaces remain open.
 for(let z of plan.zones.filter(z=>z.kind==='in')){
  let a=Math.min(...z.poly.map(p=>p[0])),d=Math.max(...z.poly.map(p=>p[0])),c=Math.min(...z.poly.map(p=>p[1])),e=Math.max(...z.poly.map(p=>p[1])),[x,y]=center(z),h=name==='oldtown'?3.45:name==='overwatch'?3.6:H;
  let room={name:z.name,x:X(x),z:Z(y),w:d-a,d:e-c,h,style,entries:[]};info.buildings.push(room);info.routePlan.rooms.push(room);
  if(!indoor)rect(a,c,d,e,h,h+.20,'ceiling');
 }
 // Terraces and catwalks are physical, with an independent walkable level.
 for(let [a,c,d,e,y] of plan.decks){rect(a,c,d,e,y-.22,y,'deck');if(y<=1.65)rect(a,c,d,e,0,y-.22,'terrace')}
 for(let [a,c,d,e,y,axis] of plan.ramps)box((a+d)/2,y/2,(c+e)/2,d-a,y,e-c,'ramp',axis);
 for(let [a,c,d,e] of plan.supports){let q=plan.decks.find(([x,z,X,Z])=>(a+d)/2>=x&&(a+d)/2<=X&&(c+e)/2>=z&&(c+e)/2<=Z);if(q)rect(a,c,d,e,0,q[4]-.22,style)}
 if(name==='office'){
  // Upper meeting room within the atrium, accessible from both gallery approaches.
  const a=15.4,c=12.4,d=19.5,e=16.5,y=3;info.upperRoom={x:X((a+d)/2),z:Z((c+e)/2),w:d-a,d:e-c,h:2.7,base:y};
  rect(d-.14,c,d,e,y,y+2.7,'officewall');
  rect(a,c,d,c+.14,y,y+2.7,'officewall');
  rect(a,e-.14,a+.55,e,y,y+2.7,'officewall');rect(a+2.25,e-.14,d,e,y,y+2.7,'officewall');rect(a+.55,e-.14,a+2.25,e,y+2.15,y+2.7,'lintel');
  // two open doorways along the west face
  rect(a,c,a+.14,c+.5,y,y+2.7,'officewall');rect(a,14.25,a+.14,14.65,y,y+2.7,'officewall');rect(a,16,a+.14,e,y,y+2.7,'officewall');
  rect(a,c,a+.14,e,y+2.15,y+2.7,'lintel');
  box(18.85,3.45,14.0,.90,.9,.70,'desk');
 }
 for(let [a,c,d,e,k] of plan.props){
  let x=(a+d)/2,z=(c+e)/2,base=0;for(let [aa,cc,dd,ee,y] of plan.decks)if(x>=aa&&x<=dd&&z>=cc&&z<=ee)base=Math.max(base,y);
  let t=k==='round'?(name==='foundry'?'furnace':name==='oldtown'?'fountain':'pillar'):k==='rock'?'rock':k;
  let h=t==='furnace'?2.3:t==='pillar'?3.4:t==='fountain'?.65:t==='rock'?1.5:t==='desk'?.95:t==='bench'?.85:1.15;
  box(x,base+h/2,z,d-a,h,e-c,t);
 }
 if(name==='overwatch')rect(39.8,30.5,43,33.8,0,1.6,'bunkerwall');
 if(name==='metro'){
  rect(16.0,20.5,17.1,23,0,1.5,'terrace');
  // Passage through the carriage, door gaps on both sides, individual roof, seats.
  let a=33.1,d=36,c=17,e=27.5;
  rect(a,c,d,e,2.7,2.88,'ceiling');
  for(let xx of [a,d-.12]){let cursor=c;for(let zz of [18.1,22.0,26.0]){rect(xx,cursor,xx+.12,zz-.55,0,2.7,'trainwall');rect(xx,zz-.55,xx+.12,zz+.55,2.1,2.7,'trainwall');cursor=zz+.55}rect(xx,cursor,xx+.12,e,0,2.7,'trainwall')}
  for(let z of [19.8,24.2]){box(a+.38,.41,z,.53,.82,1.0,'bench');box(d-.38,.41,z,.53,.82,1.0,'bench')}
 }
 // Doors span real connector mouths; opening restores original walkable footprint.
 for(let [x,z,w,axis] of plan.doors){let d=axis?[X(x),1.25,Z(z),.16,2.5,w,'door']:[X(x),1.25,Z(z),w,2.5,.16,'door'];doors.push(d)}
}
const cache=new Map();
export function collisionMap(name,closed=[]){const key=name+':'+closed.map(Number).join('');if(!cache.has(key))cache.set(key,[...MAPS[name],...DOORS[name].filter((_,i)=>closed[i])]);return cache.get(key)}
