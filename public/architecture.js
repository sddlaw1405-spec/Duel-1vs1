// Low-cost artistic dressing: all static details are merged into the map buffers.
// Doorways, walls, roofs and cover colliders come from districts.js.
const palettes={stucco:[.76,.66,.49],sandface:[.75,.61,.41],brickface:[.59,.38,.28],industrial:[.45,.49,.48],officewall:[.69,.71,.65],tile:[.60,.66,.67],bunkerwall:[.46,.50,.50]};
const floor={stucco:[.54,.41,.29],sandface:[.63,.52,.33],brickface:[.52,.47,.40],industrial:[.39,.42,.41],officewall:[.43,.47,.44],tile:[.48,.53,.52],bunkerwall:[.42,.45,.44]};
const isTown=style=>['stucco','sandface','brickface'].includes(style);
export function dressDistrict(add,map,info,boxes){
 const inset=(b,axis,side,v,u,width,height,depth,col,offset=0,mat=0)=>{
  let [x,y,z,w,h,d]=b;let X=axis==='x'?x+side*(w/2+depth/2+offset):x+u,Z=axis==='x'?z+u:z+side*(d/2+depth/2+offset);
  add(X,v,Z,axis==='x'?depth:width,height,axis==='x'?width:depth,col,mat);
 };
 for(let r of info.buildings||[]){
  const [x,z,w,d,H]=[r.x,r.z,r.w,r.d,r.h],style=r.style,c=palettes[style]||palettes.industrial;
  add(x,.009,z,w-.35,.012,d-.35,floor[style]||floor.industrial,style==='stucco'?5:style==='officewall'||style==='tile'?4:1);
  // Cornice, gutter, fascia and actual roof light fixtures.
  for(let sign of [-1,1]){
   add(x,H+.13,z+sign*d/2,w+.35,.28,.16,c.map(t=>t*.81),1);add(x+sign*w/2,H+.13,z,.16,.28,d+.35,c.map(t=>t*.81),1);
   if(isTown(style)&&map==='oldtown'){add(x,H+.27,z+sign*d/2,w+.48,.12,.19,[.40,.23,.17],2)}
  }
  for(let j of [-1,1]){add(x+j*w*.24,H-.045,z,Math.min(w*.29,2.1),.065,.36,style==='officewall'?[.86,.89,.82]:[.86,.80,.62]);if(style==='industrial')add(x+j*w*.24,H-.14,z,.11,.21,d-.31,[.23,.27,.25]);}
  if(style==='officewall'){for(let j of [-1,1]){add(x+j*w*.25,.021,z,w*.45,.012,d*.82,[.32,.37,.35],4);}}
  if(style==='stucco'&&map==='oldtown'){add(x,H+.38,z,w+.20,.30,d+.18,[.55,.29,.19],2)}
 }
 for(let b of boxes){
  const [x,y,z,w,h,d,k]=b,base=y-h/2,top=y+h/2;
  if(['stucco','sandface','brickface','industrial'].includes(k)&&base<.1&&h>2.9){
   let axis=w<d?'x':'z',len=axis==='x'?d:w;if(len<1.6)continue;let c=palettes[k];
   for(let sign of [-1,1]){
    inset(b,axis,sign,.24,0,len,.44,.038,c.map(t=>t*.75),0,1);
    inset(b,axis,sign,top-.12,0,len+.02,.13,.06,c.map(t=>t*.9),0,1);
    if(k==='industrial'){inset(b,axis,sign,.90,0,len,.09,.04,[.77,.57,.23]);}
    if(len>2.2){
     const n=Math.max(1,Math.floor(len/2.5));for(let j=0;j<n;j++){
      let u=len*((j+.5)/n-.5),wy=k==='industrial'?2.50:1.75,ww=k==='industrial'?1.39:1.03,wh=k==='industrial'?.62:1.17;
      inset(b,axis,sign,wy,u,ww+.2,wh+.20,.045,k==='stucco'?[.37,.25,.16]:[.28,.32,.31],0,0);
      inset(b,axis,sign,wy,u,ww,wh,.034,[.10,.17,.19],.047,0);
      inset(b,axis,sign,wy,u,.035,wh,.027,[.62,.65,.59],.080);
      inset(b,axis,sign,wy,u,ww,.038,.027,[.62,.65,.59],.080);
      inset(b,axis,sign,wy-wh/2-.12,u,ww+.28,.12,.13,c.map(t=>Math.min(1,t*1.14)),0,1);
      if(k==='stucco'&&map==='oldtown')for(let t of [-1,1])inset(b,axis,sign,wy,u+t*(ww*.5+.17),.28,wh+.09,.07,[.19,.35,.32],0,5);
     }
    }
   }
  }
  // Individually modelled silhouettes for environmental cover. These decorative
  // surfaces sit on the shared conservative collider, never create new collision holes.
  if(k==='meetingtable'||k==='table'||k==='counter'){
   add(x,y+h/2+.015,z,w+.09,.065,d+.09,[.44,.32,.22],5);
   if(k==='meetingtable')for(let sign of [-1,1])for(let n of [-1,0,1]){let xx=x+n*w*.28,zz=z+sign*(d/2+.18);add(xx,.44,zz,.42,.12,.39,[.24,.29,.27],0,true);add(xx,.72,zz+sign*.15,.42,.48,.12,[.24,.29,.27],0,true);}
  }
  if(k==='sofa'){add(x,y+h*.38,z-d*.33,w,h*.58,d*.32,[.24,.35,.34],0,true);for(let sign of [-1,1])add(x+sign*w*.43,y+h*.1,z,w*.13,h*.81,d,[.25,.36,.35],0,true);}
  if(k==='garden'){add(x,y+h/2+.04,z,w+.05,.09,d+.05,[.33,.30,.23],1);for(let j=-1;j<=1;j++)add(x+j*w*.28,y+h/2+.20,z,.63,.36,d*.72,[.24,.40,.22],0,true)}
  if(k==='marketstall'){for(let i of [-1,1])for(let j of [-1,1])add(x+i*w*.43,1.65,z+j*d*.43,.08,1.55,.08,[.29,.21,.14],5);for(let i=0;i<5;i++)add(x-w/2+(i+.5)*w/5,2.35,z,w/5+.015,.10,d+.38,i%2?[.75,.65,.43]:[.38,.26,.17]);}
  if(k==='fountain'){add(x,y+h/2+.02,z,w*.76,.07,d*.76,[.18,.39,.43],4);add(x,.98,z,.35,.70,.35,[.69,.65,.54],1,true);add(x,1.32,z,.7,.11,.7,[.69,.65,.54],1,true);}
  if(k==='furnace'){add(x,y+h/2+.12,z,w*.62,.25,d*.64,[.20,.23,.23],0,true);add(x,y+.13,z-d/2-.025,w*.77,h*.48,.05,[.12,.10,.09],0);for(let j=-1;j<=1;j++)add(x+j*w*.25,y+.11,z-d/2-.08,.09,h*.46,.08,[.58,.30,.13],0);}
  if(k==='barrel')for(let s of [-1,1])add(x,y+s*h*.24,z,w+.03,.07,d+.03,[.31,.32,.30],0,true);
  if(k==='sandbarrier'){for(let j=-1;j<=1;j++)add(x+j*w*.3,y+h/2-.08,z,w*.32,.24,d+.04,[.67,.56,.37],5,true);}
 }
 // Site outlines are ground paint, never tall poles.
 for(let [i,[x,y,z]] of info.sites.entries()){
  let col=i?[.83,.64,.20]:[.78,.27,.17],s=1.46;
  for(let t of [-1,1]){add(x,y+.025,z+t*s,2*s,.015,.075,col);add(x+t*s,y+.025,z,.075,.015,2*s,col);}
  const stroke=(cx,cz,w,d)=>add(x+cx,y+.028,z+cz,w,.017,d,col);
  if(i===0){stroke(-.26,0,.065,.75);stroke(.26,0,.065,.75);stroke(0,-.34,.53,.07);stroke(0,0,.53,.07);}
  else{stroke(-.24,0,.07,.75);stroke(.24,-.19,.07,.35);stroke(.24,.20,.07,.35);for(let j of [-.35,0,.35])stroke(0,j,.53,.07);}
 }
}
export function roofMesh(info,map){
 const data=[];if(map!=='oldtown')return data;
 const tri=(a,b,c,col)=>{let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;if(n[1]<0)n=n.map(q=>-q);for(let p of [a,b,c])data.push(...p,...n.map(q=>q/l),col[0]+4,col[1],col[2])};
 for(let {x,z,w,d,h} of info.buildings||[]){const e=h+.48,r=e+Math.min(w,d)*.24,A=[x-w/2-.28,e,z-d/2-.28],B=[x+w/2+.28,e,z-d/2-.28],C=[x+w/2+.28,e,z+d/2+.28],D=[x-w/2-.28,e,z+d/2+.28],E=[x,r,A[2]],F=[x,r,D[2]],col=[.46,.23,.15];for(let q of [[A,D,F],[A,F,E],[B,E,F],[B,F,C],[A,E,B],[D,C,F]])tri(...q,col)}
 return data;
}
