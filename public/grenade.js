import {isRamp,rampRay} from './ramps.js';
// Abstract game-unit physics, independent of real-world grenades. Swept sphere vs expanded boxes.
const R=.125, EPS=.001;
function sweep(o,d,b){if(isRamp(b)){let h=rampRay(o,d,b,R);return h?{t:h.t,normal:h.normal,axis:1,sign:1}:null;}
 let near=0,far=1,axis=-1,sign=0;
 for(let i=0;i<3;i++){let lo=b[i]-b[i+3]/2-R,hi=b[i]+b[i+3]/2+R;if(Math.abs(d[i])<1e-9){if(o[i]<lo||o[i]>hi)return null;continue}
 let t1=(lo-o[i])/d[i],t2=(hi-o[i])/d[i],enter=Math.min(t1,t2),exit=Math.max(t1,t2);
 if(enter>=near){near=enter;axis=i;sign=d[i]>0?-1:1}far=Math.min(far,exit);if(near>far)return null;}
 if(axis<0||near<0||near>1)return null;return {t:near,axis,sign};
}
export function launchGrenade(o,dir,strength=1){
 const s=Math.max(.25,Math.min(1,Number(strength)||1));
 return {o:[...o],v:[dir[0]*(5+10*s),dir[1]*(5+10*s)+2.6+1.8*s,dir[2]*(5+10*s)],spin:[0,0,0],omega:[4+4*s,5,7],rest:false};
}
export function stepGrenade(g,dt,map){
 if(g.rest)return 0;let impact=0;const sub=Math.max(1,Math.ceil(dt/.012));dt/=sub;
 for(let n=0;n<sub;n++){
  g.v[1]-=13*dt;let remaining=dt,ground=false;
  for(let iter=0;iter<4&&remaining>1e-6;iter++){
   const d=g.v.map(v=>v*remaining);let h=null;if(d[1]<0&&g.o[1]+d[1]<R){h={t:Math.max(0,(R-g.o[1])/d[1]),axis:1,sign:1}}
   for(let b of map){let box=(Math.max(b[3],b[5])>=42&&Math.min(b[3],b[5])<=1)?[b[0],15,b[2],b[3],30,b[5]]:b;const q=sweep(g.o,d,box);if(q&&(!h||q.t<h.t))h=q}
   if(!h){g.o=g.o.map((v,i)=>v+d[i]);break}
   g.o=g.o.map((v,i)=>v+d[i]*h.t);if(h.normal){let n=h.normal,vn=g.v.reduce((a,v,i)=>a+v*n[i],0);g.o=g.o.map((v,i)=>v+n[i]*EPS);if(vn<0)g.v=g.v.map((v,i)=>(v-vn*n[i])*.82-vn*n[i]*.32);impact=Math.max(impact,Math.abs(vn));ground=true;remaining*=Math.max(.05,1-h.t);continue}g.o[h.axis]+=h.sign*EPS;impact=Math.max(impact,Math.abs(g.v[h.axis]));ground=h.axis===1&&h.sign===1;
   g.v[h.axis]*=ground?-.32:-.55;for(let j=0;j<3;j++)if(j!==h.axis)g.v[j]*=ground?.77:.89;
   if(ground&&Math.abs(g.v[1])<.52)g.v[1]=0;g.omega=[g.v[2]*5,g.omega[1]*.72,-g.v[0]*5];remaining*=1-h.t;
  }
  g.o[1]=Math.max(R,g.o[1]);g.spin=g.spin.map((v,i)=>(v+g.omega[i]*dt)%(Math.PI*2));
  if(ground&&Math.hypot(...g.v)<.38){g.v=[0,0,0];g.rest=true;break}
 }
 return impact;
}
