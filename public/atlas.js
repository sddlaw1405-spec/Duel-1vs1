import {topAt} from "./ramps.js";
import {MAPS,MAP_INFO,W} from './shared.js';
import {groundColors,extraColors} from './scenery.js';
const palette={...extraColors,rust:[.57,.25,.13],blue:[.19,.38,.43],wall:[.48,.5,.46],crate:[.48,.36,.19],sand:[.76,.59,.40],house:[.83,.68,.48],pillar:[.76,.62,.44],arch:[.70,.52,.33],terrace:[.68,.54,.38],stair:[.73,.60,.44],parapet:[.72,.56,.35],fountain:[.50,.65,.62]};
const rgb=(c,k=1)=>'rgb('+c.map(v=>Math.max(0,Math.min(255,Math.round(v*k*255)))).join(',')+')';
export const MAP_DETAIL={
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
 const w=canvas.width,h=canvas.height,half=MAP_INFO[name].half,s=Math.min(w/(half*4.32),h/(half*1.95+10));
 const project=(x,y,z)=>[w/2+(x-z)*s,h*.53+(x+z)*s*.39-y*s*.95];
 ctx.fillStyle='#111c21';ctx.fillRect(0,0,w,h);
 const ground=groundColors[name]||[.4,.4,.4],floor=[[-half,0,-half],[half,0,-half],[half,0,half],[-half,0,half]];
 poly(ctx,floor.map(p=>project(...p)),rgb(ground,.77));
 const boxes=MAPS[name].filter(([x,y,z,w,h,d,k])=>k!=='ceiling'&&k!=='ladder'&&!(k==='deck'&&h<.25&&w>=3.8&&d>=3.8)&&Math.abs(x)<half-1&&Math.abs(z)<half-1).sort((a,b)=>(a[0]+a[2]+a[1]*.8)-(b[0]+b[2]+b[1]*.8));
 for(const b of boxes){const [x,y,z,w,h,d,k]=b;
  const c=palette[k]||ground, x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y0=y-h/2,y1=y+h/2;
  const p=(a,y,c)=>project(a,k==="ramp"&&y===y1?topAt(b,a,c):y,c);
  poly(ctx,[p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1)],rgb(c,.69));
  poly(ctx,[p(x1,y0,z0),p(x1,y0,z1),p(x1,y1,z1),p(x1,y1,z0)],rgb(c,.53));
  poly(ctx,[p(x0,y1,z0),p(x1,y1,z0),p(x1,y1,z1),p(x0,y1,z1)],rgb(c,name==='frost'&&k!=='stair'?1.25:1.04));
 }
}
// Last audible firearm discharge only; never current enemy coordinates.
export class ShotRadar{
 constructor(){this.clear()}
 clear(){this.key='';this.shots=new Map()}
 sync(state,me){const key=[state.room,state.map,state.round,state.phase,me?.team].join(':');if(key!==this.key){this.shots.clear();this.key=key}}
 record(e,players,me,now){
  if(e.kind!=='shot'||!Number.isInteger(e.weapon)||e.weapon<0||e.weapon===8||!W[e.weapon]||!Array.isArray(e.o)||e.o.length!==3||!e.o.every(Number.isFinite)||e.id===me?.id)return;
  const shooter=players.find(p=>p.id===e.id);
  if(!shooter||!me||shooter.team===me.team)return;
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
   for(const [x,y,z,w,h,d,k] of MAPS[name]){if(k==='ceiling'||k==='ladder')continue;let top=y+h/2,bottom=y-h/2;if(top<level+.05||bottom>level+2.6)continue;const [px,pz]=pt(x-w/2,z-d/2);g.fillStyle=['stair','deck','terrace'].includes(k)?'#6d7f7d':top<level+1.6?'#50605e':'#8c9791';g.fillRect(px,pz,Math.max(1,w*scale),Math.max(1,d*scale));}
  }
  const g=this.ctx;g.clearRect(0,0,size,size);g.drawImage(this.background,0,0);
  const dot=(x,z,color,r)=>{const [a,b]=pt(x,z);g.fillStyle=color;g.beginPath();g.arc(a,b,r,0,Math.PI*2);g.fill()};
  if(objective){let at=objective.kind==='hill'? [objective.center] : objective.kind==='bomb'?objective.sites:objective.kind==='flag'?objective.base:[];for(const p of at||[])if(p)dot(p[0],p[2],'#e8c878',3);}
  for(const p of players)if(p.id!==me.id&&p.team===me.team&&p.hp>0)dot(p.x,p.z,'#79d7c6',3);
  for(const p of shots){const [x,z]=pt(p.x,p.z);g.globalAlpha=Math.min(1,(p.until-now)/500);g.strokeStyle='#ff765d';g.lineWidth=1.5;g.beginPath();g.arc(x,z,5,0,Math.PI*2);g.stroke();dot(p.x,p.z,'#ff765d',2.2);g.globalAlpha=1;}
  if(me.hp>0){const [x,z]=pt(me.x,me.z);const a=me.yaw||0;let points=[[x+Math.sin(a)*8,z-Math.cos(a)*8],[x+Math.sin(a+2.5)*5,z-Math.cos(a+2.5)*5],[x+Math.sin(a-2.5)*5,z-Math.cos(a-2.5)*5]];poly(g,points,'#f4f4e8');}
 }
}
