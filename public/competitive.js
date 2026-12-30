import {AIM_ARENA} from './aim-arena.js';
import {doorSegments,quantizeDoor} from './door-motion.js';
import {PLAN_DATA} from './plan-data.js';
// The approved floorplan is the source of the walkable footprint. Walls trace its
// boundary; negative space is collision-only, never rendered as a field of boxes.
export const MAPS={},MAP_INFO={},DOORS={};
const styles={oldtown:'stucco',office:'officewall',foundry:'industrial',metro:'tile',overwatch:'bunkerwall'};
export const MAP_NAMES={oldtown:'Old Town',office:'Office',foundry:'The Foundry',metro:'Metro',overwatch:'Overwatch',aimbox:'Aim Box'};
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
 // The portal is fitted to the actual cross-section, not the approximate plan symbol.
 // Solid side jambs fill the entire gap; the leaf slides into its pocket when open.
 info.portals=[];
 for(let [px,pz,nominal,axis] of plan.doors){
  let x=X(px),z=Z(pz),along=axis?2:0,across=axis?0:2,c=axis?z:x,q=axis?x:z,lo=-Infinity,hi=Infinity;
  for(let v of b){if(v[6]!=='void'||Math.abs(v[across]-q)>v[across+3]/2+.10)continue;let a=v[along]-v[along+3]/2,e=v[along]+v[along+3]/2;if(e<=c)lo=Math.max(lo,e);if(a>=c)hi=Math.min(hi,a)}
  if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi-lo<1.6)throw Error('Invalid door portal '+name);
  let clear=Math.min(1.82,hi-lo-.36),mid=Math.max(lo+clear/2+.18,Math.min(hi-clear/2-.18,c)),left=mid-clear/2,right=mid+clear/2,h=2.28;
  const piece=(a,e,base,top,type,thick=.30)=>{let center=(a+e)/2; b.push(axis?[q,(base+top)/2,center,thick,top-base,e-a,type]:[center,(base+top)/2,q,e-a,top-base,thick,type])};
  piece(lo-.11,left,0,H,style);piece(right,hi+.11,0,H,style);piece(left,right,h,H,'lintel');
  piece(left-.075,left,0,h,'doorframe',.37);piece(right,right+.075,0,h,'doorframe',.37);piece(left-.075,right+.075,h,h+.09,'doorframe',.37);
  let d=axis?[q,h/2,mid,.20,h,clear,'door']:[mid,h/2,q,clear,h,.20,'door'];doors.push(d);info.portals.push({lo,hi,left,right,axis,center:mid,plane:q,height:h,sign:1});
 }
 // Small solid pieces of interior cover, positioned at edges of planting rooms.
 // Both plant centers and routes remain clear; all cover uses common collision geometry.
 info.addedCover=[];
 const types={oldtown:['crate','barrel'],office:['cabinet','desk'],foundry:['crate','machine'],metro:['bench','cabinet'],overwatch:['barrier','crate']}[name];
 const free=(x,z,w,d)=>!b.some(v=>v[1]-v[4]/2<1.65&&v[1]+v[4]/2>.05&&Math.abs(v[0]-x)<(v[3]+w)/2+.72&&Math.abs(v[2]-z)<(v[5]+d)/2+.72)&&!doors.some(v=>Math.hypot(v[0]-x,v[2]-z)<2.8)&&!spawns.flat().some(p=>Math.hypot(p[0]-x,p[2]-z)<3)&&!sites.some(p=>Math.hypot(p[0]-x,p[2]-z)<1.9);
 const addCover=(x,z,k)=>{let w=k==='barrel'?.72:k==='desk'||k==='bench'?1.45:1.05,d=k==='barrier'?.50:k==='bench'?.55:.82,h=k==='cabinet'?1.45:k==='bench'?.85:k==='barrel'?1.05:k==='barrier'?1.05:1.12;if(!free(x,z,w,d))return false;let v=[x,h/2,z,w,h,d,k];b.push(v);info.addedCover.push(v);return true};
 for(let [i,[x,,z]] of sites.entries()){let count=0;for(let r of [2.4,3.2,4.0,4.8]){for(let j=0;j<12;j++){let a=j*Math.PI/6+i*.35;if(addCover(x+Math.cos(a)*r,z+Math.sin(a)*r,types[count%2]))count++;if(count>=2)break}if(count>=2)break}}
 for(let r of info.buildings.filter(r=>!/^([AB] ·|T$|CT$)/.test(r.name))){if(info.addedCover.length>=8)break;for(let [sx,sz] of [[.28,.25],[-.28,-.25],[.28,-.25],[-.28,.25]])if(addCover(r.x+r.w*sx,r.z+r.d*sz,types[info.addedCover.length%2]))break}

}
MAPS.aimbox=AIM_ARENA.boxes;MAP_INFO.aimbox=AIM_ARENA.info;DOORS.aimbox=[];
export function mapForMode(map,mode){return mode==='aim'&&(!Object.hasOwn(MAPS,map)||map==='aimbox')?'aimbox':Object.hasOwn(MAPS,map)&&map!=='aimbox'?map:'foundry'}
const cache=new Map();
export function collisionMap(name,closed=[],angles=null){const fractions=angles?.length?angles.map(quantizeDoor):null,key=name+':'+(fractions?fractions.join(','):closed.map(Number).join(''));if(!cache.has(key)){if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(key,[...MAPS[name],...(fractions?DOORS[name].flatMap((b,i)=>doorSegments(b,fractions[i]??0,MAP_INFO[name].portals[i].sign)):DOORS[name].filter((_,i)=>closed[i]))])}return cache.get(key)}

