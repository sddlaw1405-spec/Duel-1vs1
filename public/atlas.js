import {enemies} from './deathmatch.js';
import {topAt} from "./ramps.js";
import {MAPS,MAP_INFO,W} from './shared.js';
import {groundColors,extraColors} from './scenery.js';
const palette={...extraColors,rust:[.57,.25,.13],blue:[.19,.38,.43],wall:[.48,.5,.46],crate:[.48,.36,.19],sand:[.76,.59,.40],house:[.83,.68,.48],pillar:[.76,.62,.44],arch:[.70,.52,.33],terrace:[.68,.54,.38],stair:[.73,.60,.44],parapet:[.72,.56,.35],fountain:[.50,.65,.62]};
const rgb=(c,k=1)=>'rgb('+c.map(v=>Math.max(0,Math.min(255,Math.round(v*k*255)))).join(',')+')';
export const MAP_DETAIL={
 aimbox:'14 × 20 м · две симметричные линии укрытий, открытый центр',
 foundry:'Цеха, складские коридоры, мост',
 dust:'Дворы, переулки, террасы',
 frost:'Бункеры, снежные проходы, вышки',
 rooftop:'Технические блоки, мостики, крыши',
 metro:'Платформа, поезд, кассы и служебные помещения',
 overwatch:'Длинные линии, укрытые фланги',
 office:'Два этажа, кабинеты и центральный атриум',factory:'Станки, цеха, переходы',oldtown:'Рыночный двор, арки и узкие улицы',parking:'Гараж, автомобили, верхняя площадка',cargo:'Контейнеры, склад, погрузочная галерея'
};
function poly(ctx,points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
// Isometric geometry illustration, not an external image; drawn only when the picker is opened.
export function drawPreview(canvas,name){
 const ctx=canvas?.getContext('2d');if(!ctx||!MAPS[name])return;
 const w=canvas.width,h=canvas.height,info=MAP_INFO[name],p=info.blueprint,s=Math.min((w-18)/p.size[0],(h-14)/p.size[1]),pt=(x,z)=>[w/2+(x-p.size[0]/2)*s,h/2+(z-p.size[1]/2)*s];ctx.fillStyle='#111c21';ctx.fillRect(0,0,w,h);
 for(let [a,width,kind] of p.routes){ctx.strokeStyle=kind==='in'?'#73817b':'#4b717c';ctx.lineWidth=width*s;ctx.beginPath();a.forEach(([x,z],i)=>{let [X,Z]=pt(x,z);i?ctx.lineTo(X,Z):ctx.moveTo(X,Z)});ctx.stroke()}
 for(let z of p.zones){let c=z.name==='T'?'#ad7659':z.name==='CT'?'#5187a1':z.kind==='upper'?'#8185a2':z.kind==='ramp'?'#658ba3':z.kind==='in'?'#73817b':'#4b717c';poly(ctx,z.poly.map(q=>pt(...q)),c);if(z.name.startsWith('A ·')||z.name.startsWith('B ·')){let [x,y]=pt(...z.label);ctx.fillStyle='#ffd38a';ctx.font='bold 11px sans-serif';ctx.fillText(z.name[0],x-3,y+3)}}
 if(name==='aimbox')for(let [a,b,c,d] of p.props){let [x,y]=pt(a,b);ctx.fillStyle='#c1cbd0';ctx.fillRect(x,y,(c-a)*s,(d-b)*s)}
 for(let [axis,c,lo,hi] of p.walls){let a=axis===0?pt(c,lo):pt(lo,c),b=axis===0?pt(c,hi):pt(hi,c);ctx.strokeStyle='#c9d2cd';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}

}
// Last audible firearm discharge only; never current enemy coordinates.
export class ShotRadar{
 constructor(){this.clear()}
 clear(){this.key='';this.shots=new Map()}
 sync(state,me){this.mode=state.mode;const key=[state.room,state.map,state.round,state.phase,state.mode,me?.team].join(':');if(key!==this.key){this.shots.clear();this.key=key}}
 record(e,players,me,now){
  if(e.kind!=='shot'||!Number.isInteger(e.weapon)||e.weapon<0||e.weapon===8||!W[e.weapon]||!Array.isArray(e.o)||e.o.length!==3||!e.o.every(Number.isFinite)||e.id===me?.id)return;
  const shooter=players.find(p=>p.id===e.id);
  if(!enemies(this.mode,me,shooter))return;
  this.shots.set(e.id,{x:e.o[0],y:e.o[1],z:e.o[2],until:now+2000});
 }
 visible(now){for(const [id,p] of this.shots)if(now>=p.until)this.shots.delete(id);return [...this.shots.values()]}
}
export class Minimap{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas?.getContext('2d');this.background=document.createElement('canvas');this.background.width=this.background.height=180;this.bg=this.background.getContext('2d');this.key='';}
 draw(name,me,players,shots,now,objective){
  if(!this.ctx||!this.bg||!MAPS[name]||!me)return;
  const size=180,half=MAP_INFO[name].half,scale=(size-14)/(half*2),pt=(x,z)=>[size/2+x*scale,size/2+z*scale],level=me.y>=1.5?MAP_INFO[name].upper:0,key=name+':'+level;
  if(this.key!==key){this.key=key;const g=this.bg;g.fillStyle='#101a1e';g.fillRect(0,0,size,size);g.fillStyle=level?'#172124':'#293538';g.fillRect(7,7,size-14,size-14);
   if(level)for(const [x,y,z,w,h,d,k] of MAPS[name]){if(!['deck','stair','terrace'].includes(k)||Math.abs(y+h/2-level)>.27)continue;const [px,pz]=pt(x-w/2,z-d/2);g.fillStyle='#293538';g.fillRect(px,pz,w*scale,d*scale);}
   for(const [x,y,z,w,h,d,k] of MAPS[name]){if(k==='ceiling'||k==='ladder')continue;let top=y+h/2,bottom=y-h/2;if(top<level+.05||bottom>level+2.6)continue;const [px,pz]=pt(x-w/2,z-d/2);g.fillStyle=k==='void'?'#101a1e':['stair','deck','terrace'].includes(k)?'#6d7f7d':top<level+1.6?'#50605e':'#8c9791';g.fillRect(px,pz,Math.max(1,w*scale),Math.max(1,d*scale));}
  }
  const g=this.ctx;g.clearRect(0,0,size,size);g.drawImage(this.background,0,0);
  const dot=(x,z,color,r)=>{const [a,b]=pt(x,z);g.fillStyle=color;g.beginPath();g.arc(a,b,r,0,Math.PI*2);g.fill()};
  for(let [i,p] of MAP_INFO[name].sites.entries()){const [x,z]=pt(p[0],p[2]);g.fillStyle='#ffcf42';g.beginPath();g.arc(x,z,7,0,Math.PI*2);g.fill();g.fillStyle='#252010';g.font='bold 11px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i===0?'A':'B',x,z+.5)}
  if(objective){let at=objective.kind==='hill'? [objective.center] : objective.kind==='flag'?objective.base:[];for(const p of at||[])if(p)dot(p[0],p[2],'#e8c878',3);}
  for(const p of players)if(objective?.kind!=='dm'&&p.id!==me.id&&p.team===me.team&&p.hp>0)dot(p.x,p.z,'#79d7c6',3);
  for(const p of shots){const [x,z]=pt(p.x,p.z);g.globalAlpha=Math.min(1,(p.until-now)/500);g.strokeStyle='#ff765d';g.lineWidth=1.5;g.beginPath();g.arc(x,z,5,0,Math.PI*2);g.stroke();dot(p.x,p.z,'#ff765d',2.2);g.globalAlpha=1;}
  if(me.hp>0){const [x,z]=pt(me.x,me.z);const a=me.yaw||0;let points=[[x+Math.sin(a)*8,z-Math.cos(a)*8],[x+Math.sin(a+2.5)*5,z-Math.cos(a+2.5)*5],[x+Math.sin(a-2.5)*5,z-Math.cos(a-2.5)*5]];poly(g,points,'#f4f4e8');}
 }
}
