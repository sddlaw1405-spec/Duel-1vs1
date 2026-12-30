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
  add(x,.009,z,w-.35,.012,d-.35,floor[style]||floor.industrial,style==='stucco'?5:style==='officewall'?0:style==='tile'?4:1);
  // Cornice, gutter, fascia and actual roof light fixtures.
  for(let sign of [-1,1]){
   add(x,H+.13,z+sign*d/2,w+.35,.28,.16,c.map(t=>t*.81),1);add(x+sign*w/2,H+.13,z,.16,.28,d+.35,c.map(t=>t*.81),1);
   if(isTown(style)&&map==='oldtown'){add(x,H+.27,z+sign*d/2,w+.48,.12,.19,[.40,.23,.17],2)}
  }
  for(let j of [-1,1]){add(x+j*w*.24,H-.045,z,Math.min(w*.29,2.1),.065,.36,style==='officewall'?[.86,.89,.82]:[.86,.80,.62]);if(style==='industrial')add(x+j*w*.24,H-.14,z,.11,.21,d-.31,[.23,.27,.25]);}
  if(style==='officewall'){for(let j of [-1,1]){add(x+j*w*.25,.021,z,w*.45,.012,d*.82,[.32,.37,.35],0);}}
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

// Scene-specific architectural materials/fixtures: no shared generic arena trim.
// Static props are one batched mesh, with the original imported asset pack for furniture.
export function landmarkDetails(add,name,info){
 const metal=[.24,.29,.30],light=[.86,.89,.82],stone=[.60,.55,.44],h=info.half;
 if(name==='aimbox'){
  for(let side of [-1,1]){const color=side>0?[.22,.56,.72]:[.78,.40,.22];add(0,.018,side*8.05,13.7,.015,.065,color);add(0,3.05,side*9.97,13.6,.12,.045,color,17);for(let x of [-4.3,0,4.3]){add(x,2.065,side*6.7,2.62,.028,.79,color);add(x,1.72,side*6.7-side*.414,.42,.12,.02,color);}}
  for(let z of [-5,0,5]){add(0,4.08,z,13.8,.18,.20,metal);add(0,.014,z,13.6,.012,.035,[.48,.53,.52]);}
  for(let x of [-6.6,6.6])add(x,.014,0,.07,.012,19.5,[.62,.65,.63]);
  return;
 }
 if(name==='oldtown'){
  // Paved alley bands, raised door thresholds, painted shop awnings and chimney stacks.
  for(let z=-12;z<=12;z+=.82){for(let x of [-3.1,-2.3,1.8,2.6])add(x,.023,z,.76,.018,.78,[(.45+(.03*Math.sin(z*1.6+x))),.42,.35],4)}
  for(let r of info.routePlan.rooms){let x=r.x,z=r.z,H=r.h;add(x+r.w*.28,H+1.15,z+r.d*.25,.55,1.32,.56,[.53,.34,.25],2);add(x+r.w*.28,H+1.82,z+r.d*.25,.75,.16,.75,stone,1);
   for(let [side,offset,width] of r.entries){let X=x+(side==='e'?r.w/2:side==='w'?-r.w/2:offset),Z=z+(side==='s'?r.d/2:side==='n'?-r.d/2:offset),v=side==='n'||side==='s';add(X,.035,Z,v?width+.25:.50,.06,v?.50:width+.25,stone,4);}
  }
 }
 if(name==='office'){
  // The upper room is separated from the atrium by a real floor and walls.
  let r=info.upperRoom;if(r){add(r.x,r.base+.016,r.z,r.w-.32,.026,r.d-.32,[.31,.37,.36],0);add(r.x,r.base+r.h-.03,r.z,2.4,.07,.45,light);}
  for(let x=-h+1.5;x<h;x+=2.9)for(let z=-h+1.5;z<h;z+=2.9){add(x,6.89,z,2.68,.045,2.68,[.68,.71,.67],0);if(Math.round((x+h)/2.9)%2===0)add(x,6.81,z,.43,.075,1.7,light);}
  for(let side of [-1,1]){add(side*3.1,.026,0,.10,.018,22,[.32,.39,.39],4);add(side*3.3,.026,0,.045,.018,22,[.65,.65,.56],4);}
 }
 if(name==='foundry'){
  // Overhead crane runways, I-beams and suspended industrial fixtures.
  for(let x of [-12,12]){add(x,5.2,0,.23,.46,28,metal,3);add(x,5.47,0,.40,.09,28,[.40,.33,.23],3);add(x,4.94,0,.4,.09,28,metal,3)}
  for(let z of [-11,-4,4,11]){add(0,5.65,z,26,.38,.27,metal,3);add(0,5.41,z,26,.09,.48,metal,3);add(0,5.04,z,1.7,.09,.47,light);}
  add(0,5.08,0,24,.35,.55,[.76,.50,.17],3);add(-3,4.72,0,1.13,.36,.95,metal,3);
  for(let z=-12;z<12;z+=1){add(2.4,.025,z,.065,.016,.95,[.72,.57,.23]);add(-2.4,.025,z,.065,.016,.95,[.72,.57,.23]);}
 }
 if(name==='metro'){
  // Embedded track bed and sleepers, warning strip, platform ceiling beams.
  for(let z=-1;z<=9;z+=.85){add(15.05,.026,z,2.7,.035,.78,[.25,.27,.25],1);add(15.05,.063,z,2.7,.064,.16,[.28,.27,.23],5);}
  for(let x of [14.10,16.0])add(x,.11,4,.105,.1,10,[.31,.34,.35],3);
  for(let z=-1;z<=9;z+=.72)add(13.45,.035,z,.17,.025,.66,[.77,.63,.24],4);
  for(let z of [-11,-7,-3,1,5,9,13]){add(0,5.95,z,29,.28,.31,[.48,.53,.52],1);add(-2.4,5.75,z,1.9,.09,.40,light);add(4.0,5.75,z,1.9,.09,.40,light);}
 }
 if(name==='overwatch'){
  // Radio mast and dish above the observation bunker, distinct highland silhouette.
  for(let y=4;y<12;y+=1.2)for(let x of [-.6,.6])for(let z of [-.6,.6])add(x,y,z,.075,1.2,.075,metal,3);
  for(let y=4;y<12;y+=1.2){add(0,y,-.6,1.25,.08,.08,metal);add(0,y,.6,1.25,.08,.08,metal);add(-.6,y,0,.08,.08,1.25,metal);add(.6,y,0,.08,.08,1.25,metal)}
  add(0,12.3,0,.18,1.7,.18,metal);add(0,13.2,0,2.8,.14,.16,light);add(0,13.2,0,.16,.14,2.8,light);
 }
}
