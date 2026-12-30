import {enemies,dmLimit,dmSizes} from './public/deathmatch.js';
import {topAt} from './public/ramps.js';
import {MAPS,MAP_INFO,DOORS,MODES,CONTINUOUS,DIFFICULTIES,ROLES,blocked,solidOverlap,move,floorHeight,eye,eyePosition,rayBox,collisionMap} from './public/shared.js';
export const alive=p=>p.hp>0;
export const teamPlayers=r=>r.players;
export const opponents=(r,p)=>r.players.filter(q=>q!==p&&q.hp>0&&enemies(r.mode,p,q));
export const allies=(r,p)=>r.players.filter(q=>q!==p&&r.mode!=='dm'&&q.team===p.team);
export const continuous=r=>CONTINUOUS.includes(r.mode);
export const roundHill=r=>r.objective?.rule==='hill'&&!continuous(r);
export const sameTeam=(r,a,b)=>r.mode!=='dm'&&a&&b&&a.team===b.team;
export const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z,(p.y||0)-(q.y||0));
export const nearby=(p,pos,rad=2)=>!!pos&&distance(p,{x:pos[0],y:pos[1],z:pos[2]})<rad;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function config(m){let fmt=/^[1-3]v[1-3]$/.test(m.format)?m.format:'1v1',sizes=fmt.split('v').map(Number),mode=Object.hasOwn(MODES,m.rules)?m.rules:'classic';
 if(mode==='dm')sizes=dmSizes(m.dmPlayers,sizes);if(mode==='wingman')sizes=[2,2];if(mode==='laststand')sizes=[1,3];if(mode==='tournament')sizes=[3,3];fmt=sizes.join('v');
 return {mode,sizes,format:fmt,dmLimit:dmLimit(m.dmLimit,dmLimit(process.env.DUEL_TEST_WIN_SCORE)),fill:!!m.fill||m.mode==='bot',custom:!!m.custom,difficulty:DIFFICULTIES.includes(m.difficulty)?m.difficulty:'regular',limit:[5,7,13,16].includes(Number(m.limit))?Number(m.limit):null,friendly:!!m.friendly,warmup:!!m.warmup,randomConditions:!!m.randomConditions};
}
export function slot(r,requested){let count=[0,0];for(let p of teamPlayers(r))count[p.team]++;let order=requested===0||requested===1?[requested,1-requested]:count[0]/r.sizes[0]<=count[1]/r.sizes[1]?[0,1]:[1,0];return order.find(i=>count[i]<r.sizes[i])??-1}
export function openSpot(map,x,z,r=.55){const h=MAP_INFO[map].half;let boxes=MAPS[map];for(let k=0;k<120;k++){let a=k===0?0:Math.ceil(k/8)*1.1,t=k*2.399,X=clamp(x+Math.cos(t)*a,-h+1.5,h-1.5),Z=clamp(z+Math.sin(t)*a,-h+1.5,h-1.5);if(!blocked(X,Z,0,r,boxes))return [X,floorHeight(X,Z,boxes,.26,.36),Z]}return [...MAP_INFO[map].spawns[0][1]]}
export function spawnPoint(r,p,random=false){let pos=teamPlayers(r).filter(q=>q.team===p.team).indexOf(p),side=(p.team+(r.round>12?1:0))%2,sp=MAP_INFO[r.map].spawn;let [x,,z]=MAP_INFO[r.map].spawns[side][[1,0,2][Math.max(0,pos)%3]];if(random){let best=null,bestDist=-1;for(let k=0;k<24;k++){let q=openSpot(r.map,(Math.random()-.5)*sp*1.6,(Math.random()-.5)*sp*1.6);let nearest=Math.min(Infinity,...opponents(r,p).map(e=>distance(e,{x:q[0],y:q[1],z:q[2]})));if(nearest>bestDist){bestDist=nearest;best=q}if(opponents(r,p).every(e=>!nearby(e,q,7)&&MAPS[r.map].some(b=>rayBox([e.x,e.y+1.43,e.z],[q[0]-e.x,q[1]-e.y,q[2]-e.z],b)!==null))&&allies(r,p).every(e=>!nearby(e,q,1.3)))return q}if(r.mode==='dm'&&best&&bestDist>1.3)return best}return openSpot(r.map,x,z)}
// Deathmatch candidates are sampled once from the connected bot navigation graph.
// Select only points which have room for the player and are screened from ALL live rivals.
const dmPools=new Map();
export function dmSpawnPool(name){
 if(dmPools.has(name))return dmPools.get(name);
 prepareNav(name);let g=grids.get(name),m=MAPS[name],points=[],keys=new Set();
 for(let n of g.nodes){if(n.links.length<2||n.y>3.5||solidOverlap(n.x,n.z,n.y,.52,m))continue;
  let key=Math.round(n.x/1.65)+','+Math.round(n.y/.9)+','+Math.round(n.z/1.65);
  if(keys.has(key))continue;keys.add(key);points.push([n.x,n.y,n.z]);}
 dmPools.set(name,points);return points;
}
export function dmSpawnHidden(at,enemy,boxes){
 const o=eyePosition(enemy);
 return [.92,1.43,1.70].every(h=>{let d=[at[0]-o[0],at[1]+h-o[1],at[2]-o[2]];
  return boxes.some(b=>{let k=rayBox(o,d,b);return k!==null&&k>.005&&k<.995})});
}
export function chooseDMSpawn(name,enemies,boxes,recent=[],last=null,rng=Math.random){
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 const ranked=dmSpawnPool(name).map(at=>{let nearest=enemies.length?Math.min(...enemies.map(p=>dist(at,[p.x,p.y,p.z]))):18;
  let previous=last?Math.min(10,dist(at,last)):10,used=recent.length?Math.min(8,...recent.map(v=>dist(at,v))):8;
  return {at,nearest,score:Math.min(18,nearest)*2+previous*.8+used*.65+rng()*2.2}
 }).filter(q=>q.nearest>=4.5&&!solidOverlap(q.at[0],q.at[2],q.at[1],.52,boxes)).sort((a,b)=>b.score-a.score);
 let safe=[];for(let q of ranked){if(enemies.every(e=>dmSpawnHidden(q.at,e,boxes))){safe.push(q);if(safe.length>=5)break}}
 if(!safe.length)return null;
 // Prefer 7m or more, and avoid returning to the site of the previous death.
 let better=safe.filter(q=>q.nearest>=7&&(!last||dist(q.at,last)>=4));let options=better.length?better:safe;
 return [...options[Math.min(options.length-1,Math.floor(rng()*options.length))].at];
}
export function dmInitialSpawns(r){
 const boxes=collisionMap(r.map,DOORS[r.map].map(()=>true)),pool=dmSpawnPool(r.map);
 for(let attempt=0;attempt<14;attempt++){
  let selected=[],threats=[];
  for(let p of r.players){let q=chooseDMSpawn(r.map,threats,boxes,selected,null);if(!q)break;selected.push(q);threats.push({x:q[0],y:q[1],z:q[2],yaw:0,hp:100});}
  if(selected.length===r.players.length)return new Map(r.players.map((p,i)=>[p.id,selected[i]]));
 }
 // Pathological geometry only: maximize separation even if complete screening is impossible.
 let selected=[];for(let p of r.players){let rank=pool.filter(q=>!solidOverlap(q[0],q[2],q[1],.52,boxes)).map(q=>({q,d:selected.length?Math.min(...selected.map(v=>Math.hypot(q[0]-v[0],q[1]-v[1],q[2]-v[2]))):Math.random()})).sort((a,b)=>b.d-a.d);selected.push(rank[0].q)}
 return new Map(r.players.map((p,i)=>[p.id,selected[i]]));
}
export function setupObjective(r){let sp=MAP_INFO[r.map].spawn,sites=MAP_INFO[r.map].sites.map(([x,,z])=>openSpot(r.map,x,z)),center=openSpot(r.map,0,0),base=MAP_INFO[r.map].spawns.map(s=>s[1]);
 r.objective={kind:r.mode,sites,center,base,progress:[0,0],holder:null,stage:0,charge:0,flags:base.map(at=>({at,home:at,carrier:null})),armed:false,interact:null,bombDuration:30000,result:null};
 if(r.mode==='roulette'||r.randomConditions&&['classic','aim','random','pistol','blackout'].includes(r.mode)){r.objective.rule=['elimination','hill','pistol'][Math.floor(Math.random()*3)];r.objective.equipment={armor:[0,50,100][Math.floor(Math.random()*3)],grenade:Math.floor(Math.random()*4)}}
 if(r.mode==='retake'){r.objective.kind='bomb';r.objective.armed=true;r.objective.at=sites[r.round%2];r.objective.expires=Date.now()+33000;r.objective.bombDuration=30000}

}
export const PLANT_SECONDS=2.5,DEFUSE_SECONDS=4,BOMB_MILLISECONDS=30000;
const canUse=(p,t)=>p.hp>0&&(p.bot||p.input?.interact&&(p.lastInput===undefined||t-p.lastInput<=650)&&!p.input.f&&!p.input.s&&!p.input.jump&&!p.input.fire&&!p.input.shot&&!p.input.heavy)&&p.grounded!==false;
function use(o,key,p,dt,seconds){if(o.interact?.key!==key||o.interact?.id!==p.id)o.interact={key,id:p.id,value:0,seconds,at:[p.x,p.y,p.z]};o.interact.value=Math.min(1,o.interact.value+dt/seconds);return o.interact.value>=1}

const award=(r,team,n=1)=>{r.teamScore[team]+=n;for(let p of teamPlayers(r).filter(p=>p.team===team))p.score=r.teamScore[team]};
export function objectives(r,dt,t,api){
 let o=r.objective;if(!o)return false;let live=teamPlayers(r).filter(alive),mode=o.rule==='hill'?'hill':r.mode==='retake'?'bomb':r.mode;
 if(mode==='bomb'){
  let attacker=(r.round-1)%2,defender=1-attacker,sites=o.sites;
  if(!o.armed){let eligible=p=>p.team===attacker&&canUse(p,t)&&sites.some(s=>nearby(p,s,2.5)),p=live.find(q=>q.id===o.interact?.id&&eligible(q))||live.find(eligible);
   if(p&&use(o,'arm',p,dt,PLANT_SECONDS)){o.armed=true;o.at=[p.x,p.y,p.z];o.site=sites.findIndex(s=>nearby(p,s,2.5));o.expires=t+BOMB_MILLISECONDS;o.bombDuration=BOMB_MILLISECONDS;o.interact=null;r.until=o.expires;api.event({kind:'objective',text:'ЗАРЯД АКТИВИРОВАН',action:'plant',at:o.at})}else if(!p)o.interact=null;
  }else{
   if(t>=o.expires){o.result='detonated';o.armed=false;o.interact=null;api.event({kind:'objective',text:'ЗАРЯД ВЗОРВАН',action:'detonate',at:o.at});api.finish(teamPlayers(r).find(p=>p.team===attacker));return true}
   let eligible=p=>p.team===defender&&canUse(p,t)&&nearby(p,o.at,2.5),p=live.find(q=>q.id===o.interact?.id&&eligible(q))||live.find(eligible);
   if(p&&use(o,'disarm',p,dt,DEFUSE_SECONDS)){o.result='defused';o.armed=false;o.interact=null;api.event({kind:'objective',text:'ЗАРЯД ОБЕЗВРЕЖЕН',action:'defuse',at:o.at});api.finish(p);return true}if(!p)o.interact=null;
  }
 }
 if(mode==='hill'){
  let within=live.filter(p=>nearby(p,o.center,3.8)),teams=new Set(within.map(p=>p.team));if(teams.size===1){let team=within[0].team;o.holder=team;o.progress[team]+=dt;if(roundHill(r)){if(o.progress[team]>=8){api.finish(within[0]);return true}}else if(o.progress[team]>=1){o.progress[team]-=1;award(r,team);if(r.teamScore[team]>=r.targetScore){api.finish(within[0],true,true);return true}}}else o.holder=null;
  if(!o.shift)o.shift=t+25000;if(t>=o.shift){o.center=openSpot(r.map,(Math.random()-.5)*12,(Math.random()-.5)*12);o.shift=t+25000}
 }
 if(mode==='flag'){
  for(let i=0;i<2;i++){let f=o.flags[i],carrier=live.find(p=>p.id===f.carrier);if(f.carrier&&!carrier){let dead=r.players.find(p=>p.id===f.carrier);if(dead)f.at=[dead.x,dead.y,dead.z];f.carrier=null;f.returnAt=t+15000}if(carrier){f.at=[carrier.x,carrier.y,carrier.z];let own=o.flags[carrier.team];if(nearby(carrier,o.base[carrier.team],2.5)&&!own.carrier&&nearby({x:own.at[0],y:own.at[1],z:own.at[2]},own.home,.5)){award(r,carrier.team);f.carrier=null;f.at=f.home;if(r.teamScore[carrier.team]>=r.targetScore){api.finish(carrier,true,true);return true}}}
   else{let p=live.find(p=>nearby(p,f.at,1.7));if(p&&p.team!==i)f.carrier=p.id;else if(p&&p.team===i||f.returnAt&&t>f.returnAt){f.at=f.home;f.returnAt=0}}}
 }

 return false
}
export function botGoal(r,p){if(r.mode==='dm')return null;let o=r.objective;if(!o)return null;if(p.command==='hold'&&p.commandAt)return p.commandAt;if(p.command==='follow'){let lead=allies(r,p).find(a=>!a.bot&&a.hp>0);if(lead)return [lead.x,lead.y,lead.z]}if(p.command==='attack'&&p.commandAt)return p.commandAt;
 if(r.mode==='hill'||o.rule==='hill')return o.center;if(['bomb','retake'].includes(r.mode))return o.armed?o.at:o.sites.reduce((best,s)=>nearby(p,s,Math.hypot(p.x-best[0],p.z-best[2],p.y-best[1]))?s:best,o.sites[0]);if(r.mode==='flag'){let f=o.flags[1-p.team];return f.carrier===p.id?o.base[p.team]:f.at}return null}
// A cached multi-height grid, with stair/ladder waypoints and reverse route fields.
const grids=new Map();
function makeGrid(name){let map=MAPS[name],h=MAP_INFO[name].half,step=name==='overwatch'?1.5:1.10,nodes=[],cells=new Map();function add(x,z,y){let key=Math.round(x/step)+','+Math.round(z/step),a=cells.get(key)||[];if(a.some(n=>Math.abs(n.y-y)<.15&&Math.hypot(n.x-x,n.z-z)<.28))return;let n={x,y,z,id:nodes.length,links:[]};nodes.push(n);a.push(n);cells.set(key,a)}
 const surfaces=(x,z)=>{let candidates=[0];for(let b of map)if(['deck','ramp','stair','terrace'].includes(b[6])&&Math.abs(x-b[0])<=b[3]/2+.36&&Math.abs(z-b[2])<=b[5]/2+.36)candidates.push(topAt(b,x,z));return [...new Set(candidates)].filter(y=>!solidOverlap(x,z,y,.36,map))};
 const sample=(x,z)=>{for(let y of surfaces(x,z))add(x,z,y)};
 for(let x=-h+1.5;x<h-1;x+=step)for(let z=-h+1.5;z<h-1;z+=step)sample(x,z);
 for(let b of map)if(b[6]==='ramp'||b[6]==='deck'){let axis=b[6]==='ramp'&&Math.abs(b[7])===1?0:2;for(let t=-b[axis+3]/2-.4;t<b[axis+3]/2+.5;t+=.35)sample(b[0]+(axis===0?t:0),b[2]+(axis===2?t:0))}
 for(let d of DOORS[name]){let axis=d[3]>d[5]?2:0;for(let t of [-1.0,-.55,0,.55,1.0])sample(d[0]+(axis===0?t:0),d[2]+(axis===2?t:0))}
 for(let a of nodes){let X=Math.round(a.x/step),Z=Math.round(a.z/step);for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let b of cells.get((X+dx)+','+(Z+dz))||[]){if(a===b||Math.hypot(a.x-b.x,a.z-b.z)>2.2||Math.abs(b.y-a.y)>.78)continue;let ok=true;for(let k=1;k<=5;k++){let x=a.x+(b.x-a.x)*k/5,z=a.z+(b.z-a.z)*k/5,target=a.y+(b.y-a.y)*k/5;if(!surfaces(x,z).some(y=>Math.abs(y-target)<.40)){ok=false;break}}if(ok)a.links.push(b.id)}}
 for(let a of nodes)a.in=[];for(let a of nodes)for(let b of a.links)nodes[b].in.push(a.id);return {nodes,cells,step,cache:new Map()}}
export function route(name,p,target,t){let g=grids.get(name);if(!g){g=makeGrid(name);grids.set(name,g)}let nearest=(x,y,z)=>{let b=null,d=Infinity;let X=Math.round(x/g.step),Z=Math.round(z/g.step),near=[];for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)near.push(...(g.cells.get((X+i)+','+(Z+j))||[]));for(let n of near.length?near:g.nodes){let v=(n.x-x)**2+(n.z-z)**2+(n.y-y)**2*4;if(v<d){d=v;b=n}}return b};let start=nearest(p.x,p.y,p.z),end=nearest(target[0],target[1],target[2]);if(!start||!end)return target;let c=g.cache.get(end.id);if(!c||t-c.t>1800){let next=new Map([[end.id,end.id]]),q=[end.id];for(let k=0;k<q.length;k++)for(let id of g.nodes[q[k]].in)if(!next.has(id)){next.set(id,q[k]);q.push(id)}c={next,t};if(g.cache.size>=24)g.cache.delete(g.cache.keys().next().value);g.cache.set(end.id,c)}let n=g.nodes[c.next.get(start.id)];return n&&n!==start?[n.x,n.y,n.z]:target}

export function prepareNav(name){if(!grids.has(name))grids.set(name,makeGrid(name))}

// Inspect actual bot graph reachability, rather than accepting a finite fallback target.
export function navCoverage(name){prepareNav(name);let g=grids.get(name),nearest=([x,,z])=>g.nodes.reduce((a,b)=>a===null||(b.x-x)**2+(b.z-z)**2+b.y*b.y*4<(a.x-x)**2+(a.z-z)**2+a.y*a.y*4?b:a,null);
 const reach=start=>{let seen=new Set([start.id]),q=[start.id];for(let i=0;i<q.length;i++)for(let id of g.nodes[q[i]].links)if(!seen.has(id)){seen.add(id);q.push(id)}return seen};
 let a=nearest(MAP_INFO[name].spawns[0][1]),b=nearest(MAP_INFO[name].spawns[1][1]),A=reach(a),B=reach(b),upper=g.nodes.filter(n=>n.y>=1.45);
 return {connected:A.has(b.id)&&B.has(a.id),nodes:g.nodes.length,reachable:A.size,upper:upper.length,upperReachable:upper.filter(n=>A.has(n.id)&&B.has(n.id)).length,unreachable:g.nodes.filter(n=>!A.has(n.id)).map(({x,y,z,links})=>[x,y,z,links.length])}
}

// Face an accessible exit at spawn instead of a wall. Geometry and choice are server-authoritative.
export function spawnYaw(name,x,y,z,boxes=MAPS[name]){
 const base=Math.atan2(-x,z),max=9;let best=base,score=-Infinity;
 for(let i=0;i<24;i++){let off=(i===0?0:(i%2?1:-1)*Math.ceil(i/2)*Math.PI/12),a=base+off,d=[Math.sin(a)*max,0,-Math.cos(a)*max],clear=max;
  for(let b of boxes){let k=rayBox([x,y+1.43,z],d,b);if(k!==null)clear=Math.min(clear,k*max)}
  let value=Math.min(clear,6)-Math.abs(off)*.8;if(value>score){score=value;best=a}
 }return best;
}
