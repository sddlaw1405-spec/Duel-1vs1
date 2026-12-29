import {isRamp,topAt,rampRay} from './ramps.js';
export const W=[
 {name:'Vandal R7',type:'Штурмовая',mag:30,reserve:90,damage:34,rate:105,reload:1750,spread:.012,kick:.017,velocity:95,auto:true,price:2700,optic:'iron',color:'#bb8452'},
 {name:'Spectre M4',type:'Карабин',mag:25,reserve:75,damage:29,rate:85,reload:1500,spread:.009,kick:.012,velocity:110,auto:true,price:2900,optic:'dot',color:'#80a9a8'},
 {name:'Longshot X',type:'Снайперская',mag:5,reserve:20,damage:88,rate:940,reload:2100,spread:.009,kick:.055,velocity:145,auto:false,price:4750,optic:'scope',color:'#8b9b76'},
 {name:'Iron .50',type:'Пистолет',mag:7,reserve:35,damage:52,rate:335,reload:1250,spread:.015,kick:.038,velocity:85,auto:false,price:700,optic:'iron',color:'#b3b8c2'},
 {name:'Phantom S',type:'ПП',mag:32,reserve:96,damage:23,rate:72,reload:1400,spread:.019,kick:.009,velocity:85,auto:true,price:1250,optic:'dot',color:'#526d78'},
 {name:'Hammer 12',type:'Дробовик',mag:6,reserve:24,damage:17,rate:720,reload:1950,spread:.085,kick:.045,velocity:75,auto:false,pellets:7,price:1550,optic:'iron',color:'#a47b49'},
 {name:'Titan MG',type:'Пулемёт',mag:60,reserve:120,damage:30,rate:94,reload:2950,spread:.023,kick:.019,velocity:100,auto:true,price:3800,optic:'iron',color:'#6e7567'},
 {name:'Sidekick 9',type:'Пистолет',mag:15,reserve:45,damage:24,rate:190,reload:1150,spread:.016,kick:.014,velocity:80,auto:false,price:0,optic:'iron',color:'#525965'},
 {name:'Edge',type:'Нож',mag:0,reserve:0,damage:45,rate:550,reload:0,spread:0,kick:0,velocity:0,auto:false,price:0,optic:'none',color:'#a7bac1'},
 {name:'Vector C9',type:'ПП',mag:24,reserve:96,damage:24,rate:65,reload:1510,spread:.017,kick:.011,velocity:87,auto:true,price:1600,optic:'dot',color:'#637d82'},
 {name:'Raven DMR',type:'Винтовка',mag:12,reserve:48,damage:46,rate:285,reload:2020,spread:.008,kick:.032,velocity:126,auto:false,price:3100,optic:'dot',color:'#8c8b74'},
 {name:'Falcon 45',type:'Пистолет',mag:10,reserve:40,damage:35,rate:245,reload:1380,spread:.013,kick:.024,velocity:90,auto:false,price:500,optic:'iron',color:'#73848c'}
];
export const OPERATORS={recon:'Recon',assault:'Assault',urban:'Urban',winter:'Winter'};
export const PRIMARY=W.map((_,i)=>i).filter(i=>i!==8&&W[i].type!=='Пистолет');
export const SECONDARY=W.map((_,i)=>i).filter(i=>W[i].type==='Пистолет');
export const FIREARMS=W.map((_,i)=>i).filter(i=>i!==8);
export const weaponSlot=i=>i===8?0:SECONDARY.includes(i)?2:1;
export function inventoryOrder(owned){return [...owned].filter(i=>W[i]).sort((a,b)=>(weaponSlot(a)||3)-(weaponSlot(b)||3)||a-b)}
export function selectSlot(owned,current,slot){let list=inventoryOrder(owned).filter(i=>weaponSlot(i)===slot);return list.length?list[(list.indexOf(current)+1)%list.length]:current}
export function cycleWeapon(owned,current,dir){let list=inventoryOrder(owned);return list.length?list[(Math.max(0,list.indexOf(current))+Math.sign(dir)+list.length)%list.length]:current}
// A distinct grenade item is kept client-side; actual throwing remains server-authoritative.
export function inventoryItems(owned,grenades){return [...inventoryOrder(owned).map(i=>'w'+i),...grenades.map((n,i)=>n>0?'g'+i:null).filter(Boolean)]}
export function cycleItem(owned,grenades,current,dir){let list=inventoryItems(owned,grenades);return list.length?list[(Math.max(0,list.indexOf(current))+Math.sign(dir)+list.length)%list.length]:current}
export {MAPS,MAP_INFO,MAP_NAMES,DOORS,collisionMap} from './competitive.js';
import {MAPS,MAP_INFO} from './competitive.js';
export const {foundry:MAP,dust:DUST,frost:FROST,rooftop:ROOFTOP,metro:METRO}=MAPS;
export const SKINS={standard:[1,1,1],blackout:[.48,.53,.58],desert:[1.35,1.12,.72],arctic:[1.65,1.75,1.85],crimson:[1.65,.53,.55],fragment:[1,1,1],dragon:[1,1,1],woodland:[1,1,1],neon:[1,1,1],imperial:[1,1,1],hazard:[1,1,1]};
export const SKIN_DESIGNS={fragment:1,dragon:2,woodland:3,neon:4,imperial:5,hazard:6};
export const MODES={classic:'Classic',aim:'Aim Duel',gun:'Gun Game',awp:'AWP Only',dm:'Deathmatch',random:'Random',bomb:'Bomb Defusal',hill:'King of the Hill',flag:'Capture the Flag',pistol:'Pistol Only',blackout:'Blackout',roulette:'Roulette',wingman:'Wingman',retake:'Retake',elimination:'Elimination',laststand:'Last Stand',hardcore:'Hardcore',tournament:'Duel Tournament'};
export const ECON=['classic','bomb','blackout','wingman','hardcore','tournament'];
export const CONTINUOUS=['dm','hill','flag'];
export const DIFFICULTIES=['recruit','regular','veteran','elite'];
export const ROLES=['rusher','defender','sniper','flanker','support'];;
export const GUN_ORDER=[7,11,3,4,9,5,0,1,10,6,2,8];
export const GRENADES=[{name:'Осколочная',price:300,color:[.40,.48,.30]},{name:'Световая',price:200,color:[.72,.76,.80]},{name:'Дымовая',price:300,color:[.34,.53,.60]},{name:'Зажигательная',price:400,color:[.82,.33,.15]}];
export const eye=p=>p.y+1.43-.45*(p.crouchBlend??Number(!!p.crouch))+.22*(p.aimBlend??Number(!!p.scope));
const STEP=.26, EPS=.00001, WALKABLE=new Set(['stair','ramp','terrace','fountain','deck','desk','crate','barrier','bench']);
const reaches=(x,z,b,r)=>Math.abs(x-b[0])<b[3]/2+r-EPS&&Math.abs(z-b[2])<b[5]/2+r-EPS;
export function floorHeight(x,z,map=MAP,max=Infinity,r=.25){let y=0;for(let b of map){let top=topAt(b,x,z);if(WALKABLE.has(b[6])&&top<=max+EPS&&reaches(x,z,b,r))y=Math.max(y,top)}return y}
// Landing uses every solid surface, not just stairs and platforms. Only walkable props can auto-step.
export function supportHeight(x,z,map=MAP,max=Infinity,r=.25){let y=0;for(let b of map){let top=topAt(b,x,z);if(b[6]!=='ladder'&&top<=max+EPS&&reaches(x,z,b,r))y=Math.max(y,top)}return y}
export function solidOverlap(x,z,y,r=.36,map=MAP,height=1.65){return map.some(b=>b[6]!=='ladder'&&reaches(x,z,b,r)&&y<topAt(b,x,z)-EPS&&y+height>b[1]-b[4]/2+EPS)}
export function blocked(x,z,y=0,r=.36,map=MAP){let top=floorHeight(x,z,map,y+STEP,r);return solidOverlap(x,z,Math.max(y,top),r,map)}
const bounds=new Map(Object.entries(MAPS).map(([name,map])=>[map,MAP_INFO[name].half-.9]));
const mapBound=map=>bounds.get(map)??(map.length&&map[0][3]<=.4&&map[0][0]<-10?Math.abs(map[0][0])-.9:undefined);
export function recoverPlayer(p,map=MAP){let h=mapBound(map);if(h){p.x=Math.max(-h,Math.min(h,p.x));p.z=Math.max(-h,Math.min(h,p.z))}if(!solidOverlap(p.x,p.z,p.y,.36,map))return true;
 // Never teleport through a wall intentionally: prefer the previous collision-free position.
 let a=p.safe;if(a&&Math.hypot(a[0]-p.x,a[2]-p.z)<3&&Math.abs(a[1]-p.y)<2&&!solidOverlap(a[0],a[2],a[1],.36,map)){[p.x,p.y,p.z]=a;p.vx=p.vz=p.vy=0;return true}
 for(let r=.08;r<=1.5;r+=.08)for(let k=0;k<12;k++){let ang=k*Math.PI/6,x=p.x+Math.cos(ang)*r,z=p.z+Math.sin(ang)*r;if(h&&(Math.abs(x)>h||Math.abs(z)>h))continue;if(!solidOverlap(x,z,p.y,.36,map)){p.x=x;p.z=z;p.vx=p.vz=0;return true}}
 // Deep overlaps (e.g. reconciliation after a vault) are resolved to the closest free face.
 let candidates=[];for(let b of map){if(b[6]==='ladder'||!reaches(p.x,p.z,b,.36)||p.y>=b[1]+b[4]/2-EPS||p.y+1.65<=b[1]-b[4]/2+EPS)continue;
 for(let side of [-1,1]){candidates.push([b[0]+side*(b[3]/2+.36+.01),p.y,p.z],[p.x,p.y,b[2]+side*(b[5]/2+.36+.01)])}}
 candidates.sort((a,b)=>Math.hypot(a[0]-p.x,a[2]-p.z)-Math.hypot(b[0]-p.x,b[2]-p.z));for(let a of candidates){if(h&&(Math.abs(a[0])>h||Math.abs(a[2])>h))continue;if(!solidOverlap(a[0],a[2],a[1],.36,map)){[p.x,p.y,p.z]=a;p.vx=p.vz=p.vy=0;return true}}
 return false;
}
export function move(p,dx,dz,map=MAP){let h=mapBound(map),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));n=Math.min(n,256);let sx=dx/n,sz=dz/n;for(let i=0;i<n;i++)for(let axis of [0,1]){let x=p.x+(axis?0:sx),z=p.z+(axis?sz:0);if(h&&(Math.abs(x)>h||Math.abs(z)>h))continue;let top=floorHeight(x,z,map,p.y+STEP,.36),y=Math.max(p.y,top);if(p.grounded&&p.vy<=0&&top<p.y&&p.y-top<=(map.some(b=>isRamp(b)&&reaches(x,z,b,.36))?.44:STEP))y=top;if(!solidOverlap(x,z,y,.36,map)){p.x=x;p.z=z;p.y=y}}}
export function surfaceAt(x,z,y,map='foundry'){if(map==='frost')return y>.25?'metal':'snow';if(map==='metro')return Math.abs(x)>7?'metal':'stone';if(map==='rooftop')return 'metal';if(map==='dust')return y>.2||Math.abs(x)<4&&Math.abs(z)<12?'stone':'sand';return Math.abs(x)>14||Math.abs(z)>14?'metal':'stone'}
export function rayBox(o,d,b){if(b[6]==='ladder')return null;if(isRamp(b))return rampRay(o,d,b)?.t??null;let near=0,far=1;for(let i=0;i<3;i++){let lo=b[i]-b[i+3]/2, hi=b[i]+b[i+3]/2;if(Math.abs(d[i])<1e-8){if(o[i]<lo||o[i]>hi)return null;continue}let a=(lo-o[i])/d[i],c=(hi-o[i])/d[i];near=Math.max(near,Math.min(a,c));far=Math.min(far,Math.max(a,c));if(near>far)return null}return near}
// Shared authoritative lean: feet remain fixed; head and shoulders move laterally.
export function leanOffset(p,factor=1){let l=(p.lean||0)*.52*factor,y=p.yaw||0;return [Math.cos(y)*l,0,Math.sin(y)*l]}
export const leanInput=(left,right)=>Number(!!right)-Number(!!left);
export const leanRoll=p=>.15*(p.lean||0);
export function eyePosition(p){let [x,,z]=leanOffset(p);return [p.x+x,eye(p),p.z+z]}
export function leanLimit(p,sign,map=MAP){if(!sign)return 0;let limit=1;for(let [height,factor,pad] of [[eye(p),1,.19],[p.y+.99-.30*(p.crouchBlend||0),.55,.25]]){let d=[Math.cos(p.yaw||0)*sign*.52*factor,0,Math.sin(p.yaw||0)*sign*.52*factor];for(let b of map){if(b[6]==='ladder'||Math.abs(height-b[1])>b[4]/2+pad)continue;let k=rayBox([p.x,height,p.z],d,[b[0],b[1],b[2],b[3]+pad*2,b[4]+pad*2,b[5]+pad*2,b[6],b[7]]);if(k!==null)limit=Math.min(limit,Math.max(0,k-.035))}}return limit}
export function clampLean(p,map=MAP){let l=p.lean||0;p.lean=Math.sign(l)*Math.min(Math.abs(l),leanLimit(p,Math.sign(l),map));return p.lean}
export function hitVolumes(p){let h=1.85-.57*(p.crouchBlend||0);return [['head',h-.15,.32,.48,1],['body',h*.58,h*.50,.72,.55],['legs',h*.19,h*.38,.64,0]].map(([zone,y,sz,width,f])=>{let [x,,z]=leanOffset(p,f);return [zone,[p.x+x,p.y+y,p.z+z,width,sz,width]]})}
export function direction(yaw,pitch){return [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]}

export const speed=(i,w=7)=>(i.crouch?1.7:i.walk?2.25:i.scope?3.1:4.7)*([.92,.94,.79,.97,1,.87,.76,1,1.08,1.03,.86,.98][w]??1);
export function advancePlayer(p,i,dt,map=MAP){
 let f=i.f||0,s=i.s||0,n=Math.max(1,Math.hypot(f,s)),v=speed(i,p.weapon),yaw=p.yaw||0;
 p.stamina=100;p.sprinting=false;
 p.crouch=!!i.crouch;p.walk=!!i.walk;p.scope=!!i.scope&&p.weapon!==8;
 p.crouchBlend=(p.crouchBlend||0)+(Number(p.crouch)-(p.crouchBlend||0))*Math.min(1,dt*10);
 p.aimBlend=(p.aimBlend||0)+(Number(p.scope)-(p.aimBlend||0))*Math.min(1,dt*12);
 recoverPlayer(p,map);let floor=supportHeight(p.x,p.z,map,p.y+.03,.36),ground=p.y<=floor+.03&&(p.vy||0)<=0;
 let weight=([1.13,1.08,1.24,.96,.96,1.15,1.32,.93,.87,.95,1.18,.97][p.weapon]??1),accel=ground?(f||s?5.4/weight:8.5):0,k=1-Math.exp(-dt*accel);
 p.vx=(p.vx||0)+((Math.sin(yaw)*f+Math.cos(yaw)*s)*v/n-(p.vx||0))*k;
 p.vz=(p.vz||0)+((-Math.cos(yaw)*f+Math.sin(yaw)*s)*v/n-(p.vz||0))*k;
 if(!ground){p.vx*=Math.exp(-dt*.10);p.vz*=Math.exp(-dt*.10)}
 let x=p.x,z=p.z;let ladder=map.find(b=>b[6]==='ladder'&&Math.hypot(p.x-b[0],p.z-b[2])<1.1&&p.y<b[1]+b[4]/2+.2);
 if(i.climb&&ladder){let next=Math.min(ladder[1]+ladder[4]/2,p.y+dt*2.7);if(!solidOverlap(p.x,p.z,next,.36,map))p.y=next;else{let probe={x:p.x,y:next,z:p.z};if(recoverPlayer(probe,map)&&Math.hypot(probe.x-p.x,probe.z-p.z)<.60&&Math.hypot(probe.x-ladder[0],probe.z-ladder[2])<1.10&&!solidOverlap(probe.x,probe.z,p.y,.36,map)){p.x=probe.x;p.z=probe.z;p.y=next}}p.vy=0;p.grounded=false;p.lean=0;return}
 // A jump is a single press, with no aerial acceleration or automatic vault boost.
 let pressed=!!i.jump&&!p.jumpHeld;p.jumpHeld=!!i.jump;
 if(pressed&&ground&&!p.crouch&&(p.jumpCooldown||0)<=0){p.vy=4.4/Math.sqrt(weight);p.grounded=false;ground=false}
 p.jumpCooldown=Math.max(0,(p.jumpCooldown||0)-dt);
 move(p,p.vx*dt,p.vz*dt,map);p.vx=(p.x-x)/Math.max(dt,.001);p.vz=(p.z-z)/Math.max(dt,.001);
 floor=supportHeight(p.x,p.z,map,p.y+.03,.36);
 let oldVy=p.vy||0;p.vy=oldVy-16.5*dt;let nextY=p.y+(oldVy+p.vy)*.5*dt;if(p.vy>0){for(let b of map){let underside=b[1]-b[4]/2;if(!isRamp(b)&&b[6]!=='ladder'&&reaches(p.x,p.z,b,.36)&&p.y+1.65<=underside+EPS&&nextY+1.65>underside){nextY=Math.min(nextY,underside-1.65-EPS);p.vy=0}}}p.y=Math.max(floor,nextY);p.fallDamage=p.y<=floor+.001&&p.vy<-9?Math.round((-p.vy-9)*7):0;p.land=p.y<=floor+.001&&p.vy<-2.5?Math.min(1,-p.vy/7):0;
 if(p.land>0){p.jumpCooldown=.38;p.vx*=.55;p.vz*=.55}if(p.y<=floor+.001&&p.vy<0)p.vy=0;p.grounded=p.y<=floor+.001;p.moving=Math.hypot(p.vx,p.vz)>.2;p.gait=((p.gait||0)+(p.grounded?Math.hypot(p.vx,p.vz)*dt*4.8:0))%(Math.PI*2);let target=p.grounded?Math.sign(Number(i.lean)||0):0;p.lean=(p.lean||0)+(target-(p.lean||0))*(1-Math.exp(-dt*12));if(Math.abs(p.lean)<.001||!p.grounded)p.lean=0;clampLean(p,map);if(!solidOverlap(p.x,p.z,p.y,.36,map))p.safe=[p.x,p.y,p.z];
}
export function knifeHit(p,q,heavy=false){let dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz),a=Math.atan2(dx,-dz);if(q.hp<=0||dist>(heavy?1.65:1.95)||Math.abs(q.y-p.y)>.9||Math.cos(p.yaw-a)<(heavy?.77:.58))return 0;let rear=Math.cos(q.yaw-a)>.68;return heavy?(rear?125:67):(rear?70:38)}

