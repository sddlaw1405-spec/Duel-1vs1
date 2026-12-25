// Original stylized game assets; dimensions are normalized viewmodel units, not real equipment specifications.
const steel=[.20,.24,.25],dark=[.065,.085,.09],edge=[.36,.40,.39],rubber=[.10,.12,.12],tan=[.52,.39,.25],glove=[.16,.19,.16],cloth=[.27,.31,.25],seam=[.37,.40,.30];
function tri(out,a,b,c,col){
 let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;n=n.map(v=>v/l);for(let p of [a,b,c])out.push(...p,...n,...col);
}
function face(out,a,b,c,d,col){tri(out,a,b,c,col);tri(out,a,c,d,col)}
const ring=(w,h,cut=.18)=>[[-w/2+cut*w,-h/2],[w/2-cut*w,-h/2],[w/2,-h/2+cut*h],[w/2,h/2-cut*h],[w/2-cut*w,h/2],[-w/2+cut*w,h/2],[-w/2,h/2-cut*h],[-w/2,-h/2+cut*h]];
function prism(out,x,y,z,w,h,d,col,{round=false,tip=1,roll=0}={}){
 let poly=round?Array.from({length:14},(_,i)=>[Math.cos(i*Math.PI/7)*w/2,Math.sin(i*Math.PI/7)*h/2]):ring(w,h),c=Math.cos(roll),s=Math.sin(roll);
 let ends=[-.5,.5].map((k,j)=>poly.map(([a,b])=>{let t=j?1:tip;return [x+(a*c-b*s)*t,y+(a*s+b*c)*t,z+k*d]}));
 for(let k=0;k<poly.length;k++){let j=(k+1)%poly.length;face(out,ends[0][k],ends[0][j],ends[1][j],ends[1][k],col)}
 for(let i=1;i<poly.length-1;i++){tri(out,ends[0][0],ends[0][i+1],ends[0][i],col);tri(out,ends[1][0],ends[1][i],ends[1][i+1],col)}
}
function segment(out,a,b,r1,r2,col,sides=8){let d=b.map((n,i)=>n-a[i]),l=Math.hypot(...d)||1;d=d.map(n=>n/l);let v=Math.abs(d[1])<.9?[0,1,0]:[1,0,0],u=[d[1]*v[2]-d[2]*v[1],d[2]*v[0]-d[0]*v[2],d[0]*v[1]-d[1]*v[0]],n=Math.hypot(...u);u=u.map(x=>x/n);v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
 let r=[a,b].map((p,j)=>Array.from({length:sides},(_,i)=>p.map((x,k)=>x+(u[k]*Math.cos(i*2*Math.PI/sides)+v[k]*Math.sin(i*2*Math.PI/sides))*(j?r2:r1))));
 for(let i=0;i<sides;i++){let j=(i+1)%sides;face(out,r[0][i],r[0][j],r[1][j],r[1][i],col);tri(out,a,r[0][j],r[0][i],col);tri(out,b,r[1][i],r[1][j],col)}
}
const colors=[[.42,.25,.13],[.23,.32,.32],[.36,.40,.26],[.44,.45,.43],[.17,.23,.27],[.47,.31,.15],[.29,.34,.27],[.22,.25,.28],[.61,.68,.68]];
export function buildModel(i){
 let body=[],mag=[],action=[],right=[],left=[],accent=colors[i],P=(...args)=>prism(body,...args),M=(...args)=>prism(mag,...args),A=(...args)=>prism(action,...args);
 const rifle=[0,1,2,4,5,6].includes(i),pistol=i===3||i===7,front=[-.53,-.48,-.64,-.25,-.35,-.65,-.60,-.23,-.27][i],rear=[.32,.30,.34,.12,.28,.34,.32,.11,.14][i];
 const receiver=[.44,.43,.49,.30,.34,.48,.56,.27,.25][i];
 if(i===8){P(0,-.015,.035,.083,.10,.24,rubber);for(let k=0;k<5;k++)P(0,-.015,-.03+k*.041,.091,.105,.017,edge);P(0,.01,-.12,.17,.042,.065,steel);P(0,.012,-.30,.117,.034,.35,accent,{tip:.08});P(0,.026,-.28,.071,.013,.29,edge,{tip:.12});P(.046,.012,-.24,.026,.016,.17,steel,{tip:.3});P(0,-.015,.17,.103,.105,.041,steel)}
 else{
  // Extruded receiver, tapered housing, recessed panels, distinct moving upper components.
  P(0,0,0,.146,.119,receiver,accent);P(0,.054,.01,.139,.058,receiver*.88,steel);
  P(-.076,.007,.065,.012,.056,receiver*.53,dark);P(.076,.007,.065,.012,.056,receiver*.53,dark);
  for(let side of [-1,1]){P(side*.078,.025,.02,.014,.025,receiver*.67,edge);for(let k=0;k<3;k++)P(side*.086,.036,-receiver*.26+k*receiver*.22,.013,.017,.024,steel,{round:true});P(side*.077,-.027,.06,.012,.019,receiver*.40,accent)}
  if(rifle){
   P(0,.01,front+.18,i===6?.19:.14,i===6?.15:.12,.26,i===0||i===5?tan:accent,{tip:.88});
   P(0,.022,front,.055,.055,.29,steel,{round:true});
   P(0,.022,front-.12,i===4?.095:.074,i===4?.095:.074,i===4?.24:.12,dark,{round:true});
   P(0,-.016,rear,.126,.115,.25,i===0||i===5?tan:accent,{tip:.85});
   P(0,-.016,rear+.12,.13,.14,.045,rubber);
   segment(body,[0,-.025,.10],[0,-.16,.14],.053,.048,rubber);
   if(i!==5){P(0,-.11,.02,.105,.032,.18,dark);P(0,-.102,.087,.09,.08,.03,dark)}
  }else if(pistol){P(0,.006,-.17,.13,.12,.20,accent);segment(body,[0,-.02,.08],[0,-.19,.12],.063,.054,rubber);P(0,-.11,-.006,.095,.028,.13,dark);P(0,-.071,-.056,.09,.09,.024,dark);P(0,.015,front,.049,.049,.07,dark,{round:true})}
  if(i===0){M(0,-.14,.045,.086,.20,.13,steel,{tip:.82});M(0,-.242,.077,.088,.09,.135,steel);for(let j=0;j<3;j++)M(0,-.11-j*.045,.049,.092,.01,.138,edge);P(0,.015,-.24,.15,.14,.18,tan)}
  if(i===1){M(0,-.17,.015,.087,.23,.14,dark,{tip:.92});M(0,-.277,.015,.095,.026,.148,rubber);for(let j=0;j<5;j++)P(0,.078,-.12-j*.055,.135,.022,.027,edge)}
  if(i===2){M(0,-.108,.06,.10,.10,.14,dark);P(0,-.045,.22,.16,.12,.16,accent);P(0,.125,-.025,.15,.11,.09,steel);P(0,.18,-.045,.11,.11,.30,dark,{round:true});P(0,.18,-.20,.19,.19,.13,steel,{round:true});P(0,.18,.12,.15,.15,.10,steel,{round:true});P(0,.18,.174,.112,.112,.012,[.12,.29,.33],{round:true});P(0,.18,-.27,.15,.15,.018,[.18,.34,.37],{round:true});P(0,.25,-.025,.044,.036,.068,edge,{round:true})}
  if(i===3||i===7){A(0,.064,-.035,i===3?.16:.13,.091,i===3?.36:.29,edge,{tip:.9});for(let j=0;j<5;j++)A(0,.069,.085-j*.022,.165,.072,.009,dark);M(0,-.185,.12,.092,.055,.094,steel);M(0,-.225,.13,.102,.018,.099,edge)}
  if(i===4){M(0,-.155,-.035,.069,.24,.085,dark);M(0,-.261,-.035,.077,.021,.095,edge);P(0,.031,-.44,.092,.092,.24,dark,{round:true});P(0,.036,.27,.11,.07,.29,steel)}
  if(i===5){A(0,-.031,-.37,.143,.12,.27,tan);for(let j=0;j<6;j++)A(0,-.031,-.26-j*.037,.151,.127,.013,dark);P(0,-.035,-.56,.055,.055,.28,steel,{round:true});P(0,.054,.09,.143,.065,.22,edge);M(0,-.105,.035,.06,.06,.11,[.66,.25,.12],{round:true})}
  if(i===6){M(.035,-.17,.005,.23,.205,.28,accent);M(.034,-.26,.005,.24,.02,.29,edge);for(let j=0;j<4;j++)M(.035,-.095-j*.045,.005,.236,.014,.285,dark);A(0,.085,.02,.15,.045,.32,steel);for(let j=0;j<5;j++)P(.11,.015,-.07+j*.037,.07,.055,.024,tan)}
  if(rifle&&i!==5&&i!==6){A(.076,.044,.085,.03,.025,.13,edge);A(.102,.043,.115,.056,.034,.035,dark)}
  if(i===6)A(.105,.041,.14,.05,.024,.1,edge);
  if(i!==2&&i!==1&&i!==4){P(0,.067,front+.13,.071,.052,.065,dark);P(0,.108,front+.13,.023,.078,.045,dark);P(0,.091,rear-.16,.12,.038,.065,dark);P(-.041,.124,rear-.16,.024,.052,.045,steel);P(.041,.124,rear-.16,.024,.052,.045,steel);P(0,.151,front+.13,.013,.012,.018,[.92,.85,.58])}
  if(i===1||i===4){P(-.065,.147,.025,.028,.116,.103,dark);P(.065,.147,.025,.028,.116,.103,dark);P(0,.209,.025,.15,.032,.103,steel);P(0,.096,.025,.149,.032,.103,steel);P(0,.153,-.035,.008,.008,.012,[1,.15,.06]);}
 }
 // Arms and finger groups are separate articulated meshes with a cuff and knuckle panels.
 function hand(out,side){
  segment(out,[side*.10,-.23,.35],[side*.025,-.065,.055],.094,.067,cloth,12);
  segment(out,[side*.022,-.075,.075],[0,-.022,.02],.073,.067,glove,12);
  prism(out,side*.075,-.18,.24,.18,.16,.045,seam,{round:true});
  prism(out,0,.008,0,.132,.105,.145,glove,{tip:.85});
  prism(out,0,.053,.015,.112,.027,.085,seam);
  for(let f=0;f<4;f++){let x=-.044+f*.029;segment(out,[x,.015,-.052],[x,-.035,-.075],.018,.016,glove,6);prism(out,x,.034,-.047,.024,.018,.04,seam)}
  segment(out,[side*.052,-.014,.016],[side*.076,.035,-.043],.027,.023,glove,7);
  prism(out,side*.07,-.17,.25,.175,.157,.072,glove);
 }
 hand(right,1);hand(left,-1);
 return {body,mag,action,right,left,front,rear};
}
export function grenadeMesh(type=0){let out=[],c=[[.38,.46,.25],[.72,.76,.80],[.33,.51,.58],[.82,.33,.15]][type];prism(out,0,0,0,.20,.22,.24,c,{round:true,tip:.9});prism(out,0,.055,.11,.13,.09,.05,dark,{round:true});prism(out,0,0,-.045,.207,.227,.043,edge,{round:true});prism(out,.07,.09,.04,.05,.045,.14,edge);return out}
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const ramp=(t,a,b)=>ease((t-a)/(b-a));
export function weaponPose(i,p,shot,ads,bob,inspect,drop,throwP){
 p=typeof p==='number'?(p<0?-1:clamp(p)):p?.valueOf()? .5:-1;let re=p>=0,rr=re?ramp(p,0,.16)*(1-ramp(p,.8,1)):0,th=throwP>=0?Math.sin(Math.PI*clamp(throwP)):0;
 let isP=i===3||i===7,grip=[0,-.12,isP?.10:.13],front=[-.25,-.23,-.35,0,-.18,-.32,-.31,0,0][i];
 let magOut=re?ramp(p,.12,.32)*(1-ramp(p,.48,.68)):0,action=re?ramp(p,.68,.79)*(1-ramp(p,.82,.95)):0;
 if(i===5){magOut=0;action=re?ramp(p,.64,.76)*(1-ramp(p,.85,1)):shot}
 if(i===6)action=re?ramp(p,.02,.18)*(1-ramp(p,.75,.93)):shot*.2;
 let root={x:.25*(1-ads)+bob+inspect*.13,y:-.235*(1-ads)-.15*ads+bob*.45-drop*.24+rr*.13-th*.26,z:-.65+shot*.065-rr*.27,rx:shot*.07-rr*.09-th*.45,ry:-.10*(1-ads)+rr*.40+inspect*.58,rz:rr*-.38+inspect*.25};
 let leftBase=isP?[-.035,-.075,.033]:[-.035,-.065,front];let leftReload=i===5?[.025,-.12,.03]:[.02,-.17,.035];let reach=re?ramp(p,.03,.21)*(1-ramp(p,.81,.98)):0;
 let left=leftBase.map((v,k)=>v*(1-reach)+leftReload[k]*reach);left[0]-=magOut*.12;left[1]-=magOut*.10;left[2]+=magOut*.08;
 return {root,mag:[-.11*magOut,-.13*magOut,.06*magOut,0,0,-.45*magOut],action:[0,i===6?.08*action:0,(i===5?.15:.09)*Math.max(action,shot*(isP?1:.2)),i===6?-.62*action:0,0,0],right:[...grip,0,0,-.1],left:[...left,0,.1,.15],showMag:i!==8,throwP:th};
}

export function cloudMesh(){let out=[],rings=[];for(let i=0;i<=7;i++){let p=Math.PI*i/7;rings.push(Array.from({length:12},(_,k)=>[Math.cos(k*Math.PI/6)*Math.sin(p),Math.cos(p),Math.sin(k*Math.PI/6)*Math.sin(p)]))}for(let i=0;i<7;i++)for(let k=0;k<12;k++){let j=(k+1)%12,c=[.59+.02*Math.sin(k+i),.61,.62];face(out,rings[i][k],rings[i][j],rings[i+1][j],rings[i+1][k],c)}return out}
export function flameMesh(){
 let out=[];for(let layer=0;layer<2;layer++){let base=layer?.33:.57,mid=layer?.21:.35,top=layer?.68:1;let ring=(r,y)=>Array.from({length:6},(_,k)=>[Math.cos(k*Math.PI/3)*r,y,Math.sin(k*Math.PI/3)*r]);let a=ring(base,0),b=ring(mid,top*.53),tip=[layer?-.08:.13,top,0],c=layer?[1,.82,.22]:[.97,.30,.055];for(let k=0;k<6;k++){let j=(k+1)%6;face(out,a[k],a[j],b[j],b[k],c);tri(out,b[k],b[j],tip,layer?[1,.94,.46]:[1,.49,.08])}}
 return out;
}
