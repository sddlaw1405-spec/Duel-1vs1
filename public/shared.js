import {rebuildInteriors} from './interiors.js';
import {routeWalls} from './routes.js';
import {OVERWATCH,OFFICE,additions} from './levels.js';
export const W=[
 {name:'Vandal R7',type:'Штурмовая',mag:30,reserve:90,damage:34,rate:105,reload:1750,spread:.012,kick:.017,velocity:95,auto:true,price:2700,optic:'iron',color:'#bb8452'},
 {name:'Spectre M4',type:'Карабин',mag:25,reserve:75,damage:29,rate:85,reload:1500,spread:.009,kick:.012,velocity:110,auto:true,price:2900,optic:'dot',color:'#80a9a8'},
 {name:'Longshot X',type:'Снайперская',mag:5,reserve:20,damage:88,rate:940,reload:2100,spread:.009,kick:.055,velocity:145,auto:false,price:4750,optic:'scope',color:'#8b9b76'},
 {name:'Iron .50',type:'Пистолет',mag:7,reserve:35,damage:52,rate:335,reload:1250,spread:.015,kick:.038,velocity:85,auto:false,price:700,optic:'iron',color:'#b3b8c2'},
 {name:'Phantom S',type:'ПП',mag:32,reserve:96,damage:23,rate:72,reload:1400,spread:.019,kick:.009,velocity:85,auto:true,price:1250,optic:'dot',color:'#526d78'},
 {name:'Hammer 12',type:'Дробовик',mag:6,reserve:24,damage:17,rate:720,reload:1950,spread:.085,kick:.045,velocity:75,auto:false,pellets:7,price:1550,optic:'iron',color:'#a47b49'},
 {name:'Titan MG',type:'Пулемёт',mag:60,reserve:120,damage:30,rate:94,reload:2950,spread:.023,kick:.019,velocity:100,auto:true,price:3800,optic:'iron',color:'#6e7567'},
 {name:'Sidekick 9',type:'Пистолет',mag:15,reserve:45,damage:24,rate:190,reload:1150,spread:.016,kick:.014,velocity:80,auto:false,price:0,optic:'iron',color:'#525965'},
 {name:'Edge',type:'Нож',mag:0,reserve:0,damage:45,rate:550,reload:0,spread:0,kick:0,velocity:0,auto:false,price:0,optic:'none',color:'#a7bac1'}
];
export const MAP=[
 [-22,2,0,1,4,43,'wall'],[22,2,0,1,4,43,'wall'],[0,2,-22,45,4,1,'wall'],[0,2,22,45,4,1,'wall'],
 [-10,1.65,-9,5,3.3,10,'rust'],[10,1.65,9,5,3.3,10,'blue'],
 [10,1.65,-10,6,3.3,5,'blue'],[-10,1.65,10,6,3.3,5,'rust'],
 [0,1.25,0,5,2.5,4,'wall'],[-17,1.2,0,3,2.4,5,'crate'],[17,1.2,0,3,2.4,5,'crate'],
 [-4,.85,-13,4,1.7,2,'crate'],[4,.85,13,4,1.7,2,'crate'],
 [5,1.15,-3,2.5,2.3,4,'rust'],[-5,1.15,3,2.5,2.3,4,'blue'],
 [-17,.7,-16,3,1.4,3,'crate'],[17,.7,16,3,1.4,3,'crate']
];
// Mirrored blocks, a plaza, two side lanes and two raised terraces.
const districtHalf=[
 [-12,2.7,-10,8,5.4,8,'house'],[-16,2.35,1,7,4.7,7,'house'],
 [11,3.15,-13,7,6.3,7,'house'],[-6,2.25,-15,4,4.5,4,'house'],
 [-3,1.55,-4,4,3.1,5,'sand'],[8,1.38,-5,2.5,2.76,3.2,'sand'],
 [-9,.82,13,3,1.64,2.5,'crate'],[4,.67,-16,2,1.34,2,'crate'],
 [-5,1.05,9,.75,2.1,.85,'pillar'],[1,1.05,9,.75,2.1,.85,'pillar'],
 [-2,3.05,9,6.9,.65,.85,'arch'],
 [17.5,.72,4.15,4,1.44,2.7,'terrace'],
 ...Array.from({length:6},(_,i)=>[11.76+i*.68,(i+1)*.12,4.15,.68,(i+1)*.24,2.05,'stair']),
 [19.6,1.71,4.15,.22,.54,2.7,'parapet'],[17.5,1.71,5.58,4,.54,.22,'parapet'],
 [-19,1.4,-5,.5,2.8,2.8,'sand']
];
export const DUST=[
 [-22,2.8,0,1,5.6,43,'sand'],[22,2.8,0,1,5.6,43,'sand'],[0,2.8,-22,45,5.6,1,'sand'],[0,2.8,22,45,5.6,1,'sand'],
 ...districtHalf,...districtHalf.map(([x,y,z,w,h,d,k])=>[-x,y,-z,w,h,d,k]),
 [0,.38,0,2.8,.76,2.8,'fountain'],[0,.85,0,.65,.94,.65,'fountain']
];
const border=(h,k='wall')=>[[-h,2,0,1,4,2*h,k],[h,2,0,1,4,2*h,k],[0,2,-h,2*h+1,4,1,k],[0,2,h,2*h+1,4,1,k]];
const mirror=a=>[...a,...a.map(([x,y,z,w,h,d,k])=>[-x,y,-z,w,h,d,k])];
const stairs=(x,z,dir,count=10)=>Array.from({length:count},(_,i)=>[x+dir*i*.65,(i+1)*.12,z,.65,(i+1)*.24,2.4,'stair']);
export const FROST=[...border(34,'snowwall'),...mirror([
 [-15,1.8,-19,8,3.6,6,'bunker'],[14,1.6,-19,6,3.2,5,'bunker'],
 [-18,1.2,-4,5,2.4,4,'rock'],[19,1.25,8,5,2.5,4,'rock'],
 [7,.9,-25,3,1.8,2,'barrier'],[-7,.8,-9,3,1.6,2,'barrier'],
 [23,1.2,-9,5,2.4,5,'terrace'],...stairs(14.55,-9,1,10),
 [25.6,1.7,-9,.25,1,5,'barrier'],[23,1.7,-11.6,5,1,.25,'barrier'],
 [23,3.5,-11.4,.22,2.2,.22,'tower'],[25.4,3.5,-11.4,.22,2.2,.22,'tower'],
 [23,4.7,-10,5,.3,3,'tower'],[-28,1.2,-15,3,2.4,5,'rock']
 ]),[0,2,0,6,4,5,'radar'],[-9,.8,2,3,1.6,2,'barrier'],[9,.8,-2,3,1.6,2,'barrier']];
export const ROOFTOP=[...border(22,'barrier'),...mirror([
 [-11,2.3,-10,7,4.6,6,'penthouse'],[10,1.1,-11,5,2.2,3,'vent'],
 [-15,.85,0,4,1.7,3,'vent'],[6,1.2,-3,3,2.4,4,'vent'],
 [5,.7,-16,3,1.4,2,'barrier'],[-5,.75,12,2,1.5,4,'barrier'],
 [16,.72,5,4,1.44,3,'terrace'],...stairs(10.3,5,1,6)
 ]),[0,1.6,0,5,3.2,4,'penthouse']];
export const METRO=[...border(22,'tile'),...mirror([
 [-10,1.6,-10,4,3.2,13,'train'],[10,1.6,6,4,3.2,13,'train'],
 [-3,2.2,-10,1,4.4,1,'tile'],[3,2.2,-3,1,4.4,1,'tile'],
 [16,1.4,-12,3,2.8,5,'vent'],[-3,.7,-16,3,1.4,1.2,'barrier'],
 [8,.75,17,3,1.5,2,'barrier']
 ]),[0,1.4,0,3,2.8,3,'tile']];
export const MAPS={foundry:MAP,dust:DUST,frost:FROST,rooftop:ROOFTOP,metro:METRO,overwatch:OVERWATCH,office:OFFICE};
rebuildInteriors(MAPS);
// The decorative Dust arches are now actual segmented collision geometry.
for(let n=DUST.length-1;n>=0;n--){let b=DUST[n];if(b[6]!=='arch')continue;let [x,y,z,w,h,d]=b,parts=[];for(let i=0;i<13;i++){let t=(i+.5)/13*2-1,span=w/13,lo=2.06+.69*Math.sqrt(Math.max(0,1-t*t)),hi=y+h/2;parts.push([x+t*w/2,(lo+hi)/2,z,span,hi-lo,d,'masonry'])}DUST.splice(n,1,...parts)}

for(let [name,boxes] of Object.entries(additions))MAPS[name].push(...boxes);
for(let [name,boxes] of Object.entries(routeWalls))MAPS[name].push(...boxes);
export const MAP_INFO={foundry:{half:22,spawn:18},dust:{half:22,spawn:18},frost:{half:34,spawn:30},rooftop:{half:22,spawn:18},metro:{half:22,spawn:18},overwatch:{half:38,spawn:34},office:{half:22,spawn:18}};
export const SKINS={standard:[1,1,1],blackout:[.48,.53,.58],desert:[1.35,1.12,.72],arctic:[1.65,1.75,1.85],crimson:[1.65,.53,.55]};
export const MAP_NAMES={foundry:'The Foundry',dust:'Dust District',frost:'Frost',rooftop:'Rooftop',metro:'Metro',overwatch:'Overwatch',office:'Office'};
export const MODES={classic:'Classic',aim:'Aim Duel',gun:'Gun Game',awp:'AWP Only',dm:'Deathmatch',random:'Random',bomb:'Bomb Defusal',hill:'King of the Hill',flag:'Capture the Flag',pistol:'Pistol Only',blackout:'Blackout',roulette:'Roulette',survival:'Zombie Survival',endless:'Endless',extraction:'Extraction',infection:'Infection'};
export const PVE=['survival','endless','extraction'];
export const ECON=['classic','bomb','blackout',...PVE];
export const CONTINUOUS=['dm','hill','flag'];
export const DIFFICULTIES=['recruit','regular','veteran','elite'];
export const ROLES=['rusher','defender','sniper','flanker','support'];;
export const GUN_ORDER=[7,3,4,5,0,1,6,2,8];
export const GRENADES=[{name:'Осколочная',price:300,color:[.40,.48,.30]},{name:'Световая',price:200,color:[.72,.76,.80]},{name:'Дымовая',price:300,color:[.34,.53,.60]},{name:'Зажигательная',price:400,color:[.82,.33,.15]}];
export const eye=p=>p.y+1.43-.45*(p.crouchBlend??Number(!!p.crouch))+.22*(p.aimBlend??Number(!!p.scope));
const STEP=.26, EPS=.00001, WALKABLE=new Set(['stair','terrace','fountain','deck','desk','crate','barrier','bench']);
const reaches=(x,z,b,r)=>Math.abs(x-b[0])<b[3]/2+r-EPS&&Math.abs(z-b[2])<b[5]/2+r-EPS;
export function floorHeight(x,z,map=MAP,max=Infinity,r=.25){let y=0;for(let b of map){let top=b[1]+b[4]/2;if(WALKABLE.has(b[6])&&top<=max+EPS&&reaches(x,z,b,r))y=Math.max(y,top)}return y}
// Landing uses every solid surface, not just stairs and platforms. Only walkable props can auto-step.
export function supportHeight(x,z,map=MAP,max=Infinity,r=.25){let y=0;for(let b of map){let top=b[1]+b[4]/2;if(b[6]!=='ladder'&&top<=max+EPS&&reaches(x,z,b,r))y=Math.max(y,top)}return y}
export function solidOverlap(x,z,y,r=.36,map=MAP,height=1.65){return map.some(b=>b[6]!=='ladder'&&reaches(x,z,b,r)&&y<b[1]+b[4]/2-EPS&&y+height>b[1]-b[4]/2+EPS)}
export function blocked(x,z,y=0,r=.36,map=MAP){let top=floorHeight(x,z,map,y+STEP,r);return solidOverlap(x,z,Math.max(y,top),r,map)}
const bounds=new Map(Object.entries(MAPS).map(([name,map])=>[map,MAP_INFO[name].half-.9]));
export function recoverPlayer(p,map=MAP){let h=bounds.get(map);if(h){p.x=Math.max(-h,Math.min(h,p.x));p.z=Math.max(-h,Math.min(h,p.z))}if(!solidOverlap(p.x,p.z,p.y,.36,map))return true;
 // Never teleport through a wall intentionally: prefer the previous collision-free position.
 let a=p.safe;if(a&&Math.hypot(a[0]-p.x,a[2]-p.z)<3&&Math.abs(a[1]-p.y)<2&&!solidOverlap(a[0],a[2],a[1],.36,map)){[p.x,p.y,p.z]=a;p.vx=p.vz=p.vy=0;return true}
 for(let r=.08;r<=1.5;r+=.08)for(let k=0;k<12;k++){let ang=k*Math.PI/6,x=p.x+Math.cos(ang)*r,z=p.z+Math.sin(ang)*r;if(h&&(Math.abs(x)>h||Math.abs(z)>h))continue;if(!solidOverlap(x,z,p.y,.36,map)){p.x=x;p.z=z;p.vx=p.vz=0;return true}}
 // Deep overlaps (e.g. reconciliation after a vault) are resolved to the closest free face.
 let candidates=[];for(let b of map){if(b[6]==='ladder'||!reaches(p.x,p.z,b,.36)||p.y>=b[1]+b[4]/2-EPS||p.y+1.65<=b[1]-b[4]/2+EPS)continue;
 for(let side of [-1,1]){candidates.push([b[0]+side*(b[3]/2+.36+.01),p.y,p.z],[p.x,p.y,b[2]+side*(b[5]/2+.36+.01)])}}
 candidates.sort((a,b)=>Math.hypot(a[0]-p.x,a[2]-p.z)-Math.hypot(b[0]-p.x,b[2]-p.z));for(let a of candidates){if(h&&(Math.abs(a[0])>h||Math.abs(a[2])>h))continue;if(!solidOverlap(a[0],a[2],a[1],.36,map)){[p.x,p.y,p.z]=a;p.vx=p.vz=p.vy=0;return true}}
 return false;
}
export function move(p,dx,dz,map=MAP){let h=bounds.get(map),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));n=Math.min(n,256);let sx=dx/n,sz=dz/n;for(let i=0;i<n;i++)for(let axis of [0,1]){let x=p.x+(axis?0:sx),z=p.z+(axis?sz:0);if(h&&(Math.abs(x)>h||Math.abs(z)>h))continue;let top=floorHeight(x,z,map,p.y+STEP,.36),y=Math.max(p.y,top);if(!solidOverlap(x,z,y,.36,map)){p.x=x;p.z=z;p.y=y}}}
export function surfaceAt(x,z,y,map='foundry'){if(map==='frost')return y>.25?'metal':'snow';if(map==='metro')return Math.abs(x)>7?'metal':'stone';if(map==='rooftop')return 'metal';if(map==='dust')return y>.2||Math.abs(x)<4&&Math.abs(z)<12?'stone':'sand';return Math.abs(x)>14||Math.abs(z)>14?'metal':'stone'}
export function rayBox(o,d,b){if(b[6]==='ladder')return null;let near=0,far=1;for(let i=0;i<3;i++){let lo=b[i]-b[i+3]/2, hi=b[i]+b[i+3]/2;if(Math.abs(d[i])<1e-8){if(o[i]<lo||o[i]>hi)return null;continue}let a=(lo-o[i])/d[i],c=(hi-o[i])/d[i];near=Math.max(near,Math.min(a,c));far=Math.min(far,Math.max(a,c));if(near>far)return null}return near}
// Shared authoritative lean: feet remain fixed; head and shoulders move laterally.
export function leanOffset(p,factor=1){let l=(p.lean||0)*.52*factor,y=p.yaw||0;return [Math.cos(y)*l,0,Math.sin(y)*l]}
export const leanInput=(left,right)=>Number(!!right)-Number(!!left);
export const leanRoll=p=>.15*(p.lean||0);
export function eyePosition(p){let [x,,z]=leanOffset(p);return [p.x+x,eye(p),p.z+z]}
export function leanLimit(p,sign,map=MAP){if(!sign)return 0;let limit=1;for(let [height,factor,pad] of [[eye(p),1,.19],[p.y+.99-.30*(p.crouchBlend||0),.55,.25]]){let d=[Math.cos(p.yaw||0)*sign*.52*factor,0,Math.sin(p.yaw||0)*sign*.52*factor];for(let b of map){if(b[6]==='ladder'||Math.abs(height-b[1])>b[4]/2+pad)continue;let k=rayBox([p.x,height,p.z],d,[b[0],b[1],b[2],b[3]+pad*2,b[4]+pad*2,b[5]+pad*2]);if(k!==null)limit=Math.min(limit,Math.max(0,k-.035))}}return limit}
export function clampLean(p,map=MAP){let l=p.lean||0;p.lean=Math.sign(l)*Math.min(Math.abs(l),leanLimit(p,Math.sign(l),map));return p.lean}
export function hitVolumes(p){let h=1.85-.57*(p.crouchBlend||0);return [['head',h-.15,.32,.48,1],['body',h*.58,h*.50,.72,.55],['legs',h*.19,h*.38,.64,0]].map(([zone,y,sz,width,f])=>{let [x,,z]=leanOffset(p,f);return [zone,[p.x+x,p.y+y,p.z+z,width,sz,width]]})}
export function direction(yaw,pitch){return [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]}

export const speed=(i,w=7)=>(i.crouch?2.3:i.walk?3.05:6.3)*([.92,.94,.79,.97,1,.87,.76,1,1.08][w]??1);
export function advancePlayer(p,i,dt,map=MAP){
 let f=i.f||0,s=i.s||0,n=Math.max(1,Math.hypot(f,s)),v=speed(i,p.weapon),yaw=p.yaw||0;
 p.crouch=!!i.crouch;p.walk=!!i.walk;p.scope=!!i.scope&&p.weapon!==8;
 p.crouchBlend=(p.crouchBlend||0)+(Number(p.crouch)-(p.crouchBlend||0))*Math.min(1,dt*10);
 p.aimBlend=(p.aimBlend||0)+(Number(p.scope)-(p.aimBlend||0))*Math.min(1,dt*12);
 recoverPlayer(p,map);let floor=supportHeight(p.x,p.z,map,p.y+.03,.36),ground=p.y<=floor+.03&&(p.vy||0)<=0;
 let accel=ground?(f||s?12:17):3.1,k=1-Math.exp(-dt*accel);
 p.vx=(p.vx||0)+((Math.sin(yaw)*f+Math.cos(yaw)*s)*v/n-(p.vx||0))*k;
 p.vz=(p.vz||0)+((-Math.cos(yaw)*f+Math.sin(yaw)*s)*v/n-(p.vz||0))*k;
 let x=p.x,z=p.z;let ladder=map.find(b=>b[6]==='ladder'&&Math.hypot(p.x-b[0],p.z-b[2])<1.1&&p.y<b[1]+b[4]/2+.2);
 if(i.climb&&ladder){let next=Math.min(ladder[1]+ladder[4]/2,p.y+dt*2.7);if(!solidOverlap(p.x,p.z,next,.36,map))p.y=next;else{let probe={x:p.x,y:next,z:p.z};if(recoverPlayer(probe,map)&&Math.hypot(probe.x-p.x,probe.z-p.z)<.60&&Math.hypot(probe.x-ladder[0],probe.z-ladder[2])<1.10&&!solidOverlap(probe.x,probe.z,p.y,.36,map)){p.x=probe.x;p.z=probe.z;p.y=next}}p.vy=0;p.grounded=false;p.lean=0;return}
 // A short vault is only possible on low, walkable obstacles in front of the player.
 if(i.jump&&ground&&f>0){let a=p.x+Math.sin(yaw)*.85,b=p.z-Math.cos(yaw)*.85,top=floorHeight(a,b,map,p.y+1.15,.22);if(top>p.y+.26&&!solidOverlap(a,b,top,.36,map)&&!map.some(box=>box[6]!=='ladder'&&rayBox([p.x,p.y+1.50,p.z],[a-p.x,top-p.y,b-p.z],box)!==null)){p.y=top;p.x=a;p.z=b;p.vy=0;i={...i,jump:false}}}
 move(p,p.vx*dt,p.vz*dt,map);p.vx=(p.x-x)/Math.max(dt,.001);p.vz=(p.z-z)/Math.max(dt,.001);
 floor=supportHeight(p.x,p.z,map,p.y+.03,.36);if(i.jump&&ground&&!p.crouch)p.vy=4.8;
 p.vy=(p.vy||0)-15*dt;let nextY=p.y+p.vy*dt;if(p.vy>0){for(let b of map){let underside=b[1]-b[4]/2;if(b[6]!=='ladder'&&reaches(p.x,p.z,b,.36)&&p.y+1.65<=underside+EPS&&nextY+1.65>underside){nextY=Math.min(nextY,underside-1.65-EPS);p.vy=0}}}p.y=Math.max(floor,nextY);p.fallDamage=p.y<=floor+.001&&p.vy<-9?Math.round((-p.vy-9)*7):0;p.land=p.y<=floor+.001&&p.vy<-2.5?Math.min(1,-p.vy/7):0;
 if(p.y<=floor+.001&&p.vy<0)p.vy=0;p.grounded=p.y<=floor+.001;p.moving=Math.hypot(p.vx,p.vz)>.2;let target=p.grounded&&!p.zombie&&!p.infected?Math.sign(Number(i.lean)||0):0;p.lean=(p.lean||0)+(target-(p.lean||0))*(1-Math.exp(-dt*12));if(Math.abs(p.lean)<.001||!p.grounded)p.lean=0;clampLean(p,map);if(!solidOverlap(p.x,p.z,p.y,.36,map))p.safe=[p.x,p.y,p.z];
}
export function knifeHit(p,q,heavy=false){let dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz),a=Math.atan2(dx,-dz);if(q.hp<=0||dist>(heavy?1.65:1.95)||Math.abs(q.y-p.y)>.9||Math.cos(p.yaw-a)<(heavy?.77:.58))return 0;let rear=Math.cos(q.yaw-a)>.68;return heavy?(rear?125:67):(rear?70:38)}

