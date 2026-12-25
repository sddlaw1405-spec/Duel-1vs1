import {MAPS,MAP_INFO,MODES,PVE,CONTINUOUS,DIFFICULTIES,ROLES,blocked,move,floorHeight,eye,rayBox} from './public/shared.js';
export const isPve=r=>PVE.includes(r.mode);
export const alive=p=>p.hp>0;
export const combatant=p=>!p.zombie;
export const teamPlayers=r=>r.players.filter(combatant);
export const opponents=(r,p)=>r.players.filter(q=>q!==p&&q.hp>0&&q.team!==p.team);
export const allies=(r,p)=>r.players.filter(q=>q!==p&&q.team===p.team&&!q.zombie);
export const continuous=r=>CONTINUOUS.includes(r.mode);
export const roundHill=r=>r.objective?.rule==='hill'&&!continuous(r);
export const sameTeam=(r,a,b)=>a&&b&&a.team===b.team;
export const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z,(p.y||0)-(q.y||0));
export const nearby=(p,pos,rad=2)=>!!pos&&distance(p,{x:pos[0],y:pos[1],z:pos[2]})<rad;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function config(m){let fmt=/^[1-3]v[1-3]$/.test(m.format)?m.format:'1v1',sizes=fmt.split('v').map(Number),mode=Object.hasOwn(MODES,m.rules)?m.rules:'classic';
 if(PVE.includes(mode))sizes=[clamp(Math.trunc(Number(m.coop)||sizes[0]),1,3),0];
 return {mode,sizes,format:fmt,fill:!!m.fill||m.mode==='bot'||!!m.coopVsBots,custom:!!m.custom,difficulty:DIFFICULTIES.includes(m.difficulty)?m.difficulty:'regular',limit:[5,7,13,16].includes(Number(m.limit))?Number(m.limit):null,waves:[10,15,20].includes(Number(m.waves))?Number(m.waves):10,friendly:!!m.friendly,warmup:!!m.warmup,randomConditions:!!m.randomConditions,coopVsBots:!!m.coopVsBots};
}
export function slot(r,requested){let count=[0,0];for(let p of teamPlayers(r))count[p.team]++;if(isPve(r))return count[0]<r.sizes[0]?0:-1;if(r.coopVsBots)return count[0]<r.sizes[0]?0:-1;let order=requested===0||requested===1?[requested,1-requested]:count[0]/r.sizes[0]<=count[1]/r.sizes[1]?[0,1]:[1,0];return order.find(i=>count[i]<r.sizes[i])??-1}
export function openSpot(map,x,z,r=.55){const h=MAP_INFO[map].half;let boxes=MAPS[map];for(let k=0;k<120;k++){let a=k===0?0:Math.ceil(k/8)*1.1,t=k*2.399,X=clamp(x+Math.cos(t)*a,-h+1.5,h-1.5),Z=clamp(z+Math.sin(t)*a,-h+1.5,h-1.5);if(!blocked(X,Z,0,r,boxes))return [X,0,Z]}return [0,0,MAP_INFO[map].spawn]}
export function spawnPoint(r,p,random=false){let pos=teamPlayers(r).filter(q=>q.team===p.team).indexOf(p),side=(p.team+(r.round>12?1:0))%2,sign=side?-1:1,sp=MAP_INFO[r.map].spawn;let x=pos===0?0:(pos%2? -1:1)*Math.ceil(pos/2)*2.4,z=sign*sp;if(random){for(let k=0;k<12;k++){let q=openSpot(r.map,(Math.random()-.5)*sp*1.6,(Math.random()-.5)*sp*1.6);if(opponents(r,p).every(e=>!nearby(e,q,7)))return q}}return openSpot(r.map,x,z)}
export function setupObjective(r){let sp=MAP_INFO[r.map].spawn,sites=[openSpot(r.map,-6,0),openSpot(r.map,6,0)],center=openSpot(r.map,0,0),base=[openSpot(r.map,0,sp),openSpot(r.map,0,-sp)];
 r.objective={kind:r.mode,sites,center,base,progress:[0,0],holder:null,stage:0,charge:0,flags:base.map(at=>({at,home:at,carrier:null})),armed:false,interact:null};
 if(r.mode==='roulette'||r.randomConditions&&['classic','aim','random','pistol','blackout'].includes(r.mode)){r.objective.rule=['elimination','hill','pistol'][Math.floor(Math.random()*3)];r.objective.equipment={armor:[0,50,100][Math.floor(Math.random()*3)],grenade:Math.floor(Math.random()*4)}}
 if(r.mode==='infection'){let pool=teamPlayers(r);let patient=pool[Math.floor(Math.random()*pool.length)];for(let p of pool){p.team=p===patient?1:0;p.infected=p===patient;if(p.infected){p.weapon=8;p.owned=[8];p.hp=145}}}
 if(isPve(r)){r.objective.kind=r.mode;r.objective.stage=r.extractionStage||0;r.objective.remaining=0;r.objective.spawned=0;r.objective.total=r.mode==='extraction'?999:(r.testWaveSize||Math.min(50,5+r.round*3));r.objective.nextSpawn=0;r.objective.revive={};r.objective.tasks=[sites[0],sites[1],base[0]];}
}
const canUse=(p)=>p.hp>0&&(p.input?.interact||p.bot);
function use(o,key,p,dt,seconds){if(o.interact?.key!==key||o.interact?.id!==p.id)o.interact={key,id:p.id,value:0};o.interact.value+=dt/seconds;return o.interact.value>=1}
const award=(r,team,n=1)=>{r.teamScore[team]+=n;for(let p of teamPlayers(r).filter(p=>p.team===team))p.score=r.teamScore[team]};
export function objectives(r,dt,t,api){
 let o=r.objective;if(!o)return false;let live=teamPlayers(r).filter(alive),mode=o.rule==='hill'?'hill':r.mode;
 if(isPve(r)){
  let living=r.players.filter(p=>p.zombie&&p.hp>0);if(t>=o.nextSpawn&&o.spawned<o.total&&living.length<12){let variant=(r.round%5===0&&o.spawned===0)?'brute':r.round>=3&&o.spawned%5===0?'armored':o.spawned%3===0?'runner':'walker';api.zombie(variant);o.spawned++;o.nextSpawn=t+(r.testSpawnMs||Math.max(260,1050-r.round*45))}
  o.remaining=r.mode==='extraction'?living.length:living.length+Math.max(0,o.total-o.spawned);
  for(let down of teamPlayers(r).filter(p=>p.hp<=0&&p.downed)){let rev=live.find(p=>canUse(p)&&nearby(p,[down.x,down.y,down.z],2.1));if(rev){o.revive[down.id]=(o.revive[down.id]||0)+dt;if(o.revive[down.id]>=2.5){down.hp=45;down.downed=false;down.death=null;down.protectUntil=t+1800;down.seq++;delete o.revive[down.id];api.event({kind:'revive',id:down.id,owner:rev.id})}}else o.revive[down.id]=0}
  if(!live.length){api.finish(null,false,true);return true}
  if(r.mode==='extraction'){
   if(o.stage>=3)return true;let at=o.tasks[o.stage];let p=live.find(p=>canUse(p)&&nearby(p,at,2.7));if(p&&use(o,'extract'+o.stage,p,dt,o.stage===2?5:3)){o.stage++;o.interact=null;r.extractionStage=o.stage;api.event({kind:'objective',text:o.stage===3?'ЭВАКУАЦИЯ ЗАВЕРШЕНА':'ЗАДАЧА ВЫПОЛНЕНА'});if(o.stage===3){api.finish(p,true,true);return true}}else if(!p)o.interact=null;
  }else if(o.spawned>=o.total&&!living.length){for(let p of teamPlayers(r))p.money=Math.min(16000,p.money+650+r.round*100);api.finish(live[0],true,r.mode==='survival'&&r.round>=r.waves);return true}
  return false
 }
 if(mode==='bomb'){
  let attacker=(r.round-1)%2,defender=1-attacker;let sites=r.sizes[0]+r.sizes[1]>2?o.sites:o.sites.slice(0,1);
  if(!o.armed){let p=live.find(p=>p.team===attacker&&canUse(p)&&sites.some(s=>nearby(p,s,2.5)));if(p&&use(o,'arm',p,dt,2.5)){o.armed=true;o.at=sites.find(s=>nearby(p,s,2.5));o.expires=t+30000;o.interact=null;r.until=o.expires;api.event({kind:'objective',text:'ЗАРЯД АКТИВИРОВАН'})}else if(!p)o.interact=null;
  }else{let p=live.find(p=>p.team===defender&&canUse(p)&&nearby(p,o.at,2.5));if(p&&use(o,'disarm',p,dt,4)){api.finish(p);return true}if(!p)o.interact=null;if(t>=o.expires){api.finish(teamPlayers(r).find(p=>p.team===attacker));return true}}
 }
 if(mode==='hill'){
  let within=live.filter(p=>nearby(p,o.center,3.8)),teams=new Set(within.map(p=>p.team));if(teams.size===1){let team=within[0].team;o.holder=team;o.progress[team]+=dt;if(roundHill(r)){if(o.progress[team]>=8){api.finish(within[0]);return true}}else if(o.progress[team]>=1){o.progress[team]-=1;award(r,team);if(r.teamScore[team]>=r.targetScore){api.finish(within[0],true,true);return true}}}else o.holder=null;
  if(!o.shift)o.shift=t+25000;if(t>=o.shift){o.center=openSpot(r.map,(Math.random()-.5)*12,(Math.random()-.5)*12);o.shift=t+25000}
 }
 if(mode==='flag'){
  for(let i=0;i<2;i++){let f=o.flags[i],carrier=live.find(p=>p.id===f.carrier);if(f.carrier&&!carrier){let dead=r.players.find(p=>p.id===f.carrier);if(dead)f.at=[dead.x,dead.y,dead.z];f.carrier=null;f.returnAt=t+15000}if(carrier){f.at=[carrier.x,carrier.y,carrier.z];let own=o.flags[carrier.team];if(nearby(carrier,o.base[carrier.team],2.5)&&!own.carrier&&nearby({x:own.at[0],y:own.at[1],z:own.at[2]},own.home,.5)){award(r,carrier.team);f.carrier=null;f.at=f.home;if(r.teamScore[carrier.team]>=r.targetScore){api.finish(carrier,true,true);return true}}}
   else{let p=live.find(p=>nearby(p,f.at,1.7));if(p&&p.team!==i)f.carrier=p.id;else if(p&&p.team===i||f.returnAt&&t>f.returnAt){f.at=f.home;f.returnAt=0}}}
 }
 if(r.mode==='infection'&&!live.some(p=>!p.infected)){api.finish(teamPlayers(r).find(p=>p.infected),true,true);return true}
 return false
}
export function botGoal(r,p){let o=r.objective;if(!o)return null;if(p.command==='hold'&&p.commandAt)return p.commandAt;if(p.command==='follow'){let lead=allies(r,p).find(a=>!a.bot&&a.hp>0);if(lead)return [lead.x,lead.y,lead.z]}if(p.command==='attack'&&p.commandAt)return p.commandAt;
 if(isPve(r)&&r.mode==='extraction')return o.tasks[o.stage];if(r.mode==='hill'||o.rule==='hill')return o.center;if(r.mode==='bomb')return o.armed?o.at:o.sites[p.team%o.sites.length];if(r.mode==='flag'){let f=o.flags[1-p.team];return f.carrier===p.id?o.base[p.team]:f.at}return null}
// A cached multi-height grid, with stair/ladder waypoints and reverse route fields.
const grids=new Map();
function makeGrid(name){let map=MAPS[name],h=MAP_INFO[name].half,step=1.5,nodes=[],cells=new Map();function add(x,z,y){let key=Math.round(x/step)+','+Math.round(z/step),a=cells.get(key)||[];if(a.some(n=>Math.abs(n.y-y)<.15))return;let n={x,y,z,id:nodes.length,links:[]};nodes.push(n);a.push(n);cells.set(key,a)}
 for(let x=-h+1.5;x<h-1;x+=step)for(let z=-h+1.5;z<h-1;z+=step){if(!blocked(x,z,0,.4,map))add(x,z,0);for(let b of map){let top=b[1]+b[4]/2;if(['deck','stair','terrace'].includes(b[6])&&Math.abs(x-b[0])<b[3]/2+.2&&Math.abs(z-b[2])<b[5]/2+.2&&!blocked(x,z,top,.4,map))add(x,z,top)}}
 for(let b of map)if(b[6]==='stair')add(b[0],b[2],b[1]+b[4]/2);
 for(let a of nodes){let X=Math.round(a.x/step),Z=Math.round(a.z/step);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(let b of cells.get((X+dx)+','+(Z+dz))||[]){if(a===b||Math.hypot(a.x-b.x,a.z-b.z)>2.2||b.y-a.y>.78||a.y-b.y>1.3)continue;let ok=true;for(let k=1;k<=4;k++){let x=a.x+(b.x-a.x)*k/4,z=a.z+(b.z-a.z)*k/4,y=a.y+(b.y-a.y)*k/4;if(blocked(x,z,y+.24,.32,map)){ok=false;break}}if(ok)a.links.push(b.id)}}
 for(let a of nodes)a.in=[];for(let a of nodes)for(let b of a.links)nodes[b].in.push(a.id);return {nodes,cells,step,cache:new Map()}}
export function route(name,p,target,t){let g=grids.get(name);if(!g){g=makeGrid(name);grids.set(name,g)}let nearest=(x,y,z)=>{let b=null,d=Infinity;let X=Math.round(x/g.step),Z=Math.round(z/g.step),near=[];for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)near.push(...(g.cells.get((X+i)+','+(Z+j))||[]));for(let n of near.length?near:g.nodes){let v=(n.x-x)**2+(n.z-z)**2+(n.y-y)**2*4;if(v<d){d=v;b=n}}return b};let start=nearest(p.x,p.y,p.z),end=nearest(target[0],target[1],target[2]);if(!start||!end)return target;let c=g.cache.get(end.id);if(!c||t-c.t>1800){let next=new Map([[end.id,end.id]]),q=[end.id];for(let k=0;k<q.length;k++)for(let id of g.nodes[q[k]].in)if(!next.has(id)){next.set(id,q[k]);q.push(id)}c={next,t};if(g.cache.size>=24)g.cache.delete(g.cache.keys().next().value);g.cache.set(end.id,c)}let n=g.nodes[c.next.get(start.id)];return n&&n!==start?[n.x,n.y,n.z]:target}

export function prepareNav(name){if(!grids.has(name))grids.set(name,makeGrid(name))}
