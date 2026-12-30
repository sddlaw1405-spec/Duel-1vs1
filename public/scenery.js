export const groundColors={aimbox:[.33,.37,.38],foundry:[.43,.44,.41],dust:[.70,.62,.48],frost:[.81,.86,.89],rooftop:[.42,.44,.46],metro:[.42,.43,.42],overwatch:[.48,.50,.48],office:[.51,.50,.47],factory:[.40,.43,.42],oldtown:[.60,.53,.45],parking:[.42,.43,.44],cargo:[.35,.43,.46]};
export const extraColors={steelwall:[.31,.37,.38],masonry:[.72,.59,.43],bunkerwall:[.40,.45,.46],cladwall:[.44,.47,.47],trainwall:[.43,.49,.53],lintel:[.45,.49,.46],doorframe:[.23,.27,.25],bench:[.27,.35,.37],snowwall:[.48,.58,.64],bunker:[.43,.49,.51],rock:[.42,.51,.58],tower:[.26,.34,.39],radar:[.39,.45,.48],barrier:[.48,.50,.53],penthouse:[.39,.43,.48],vent:[.28,.34,.38],train:[.42,.50,.55],tile:[.60,.67,.67],deck:[.44,.47,.48],rail:[.24,.32,.35],ladder:[.72,.59,.22],officewall:[.69,.70,.66],desk:[.48,.36,.25],cabinet:[.32,.37,.40],ceiling:[.53,.56,.54],machine:[.24,.39,.33],vehicle:[.28,.34,.39],door:[.36,.25,.16]};
export function decorate(add,map,boxes){
 for(let [x,y,z,w,h,d,k] of boxes){
  if(['steelwall','masonry','bunkerwall','cladwall','trainwall','lintel','officewall'].includes(k)){
   const longX=w>=d,len=longX?w:d,t=longX?d:w,b=y-h/2,top=y+h/2;
   const band=(u,v,len,high,depth,col)=>{for(let side of [-1,1]){let a=longX?x+u:x+side*(t/2+depth/2+.006),c=longX?z+side*(t/2+depth/2+.006):z+u;add(a,v,c,longX?len:depth,high,longX?depth:len,col)}};
   let trim=k==='masonry'?[.54,.43,.30]:k==='officewall'?[.36,.40,.39]:[.22,.27,.28];
   if(h>.65){band(0,b+.085,len,.12,.045,trim);band(0,top-.10,len,.13,.035,trim)}
   if(k==='lintel'){band(0,b+.06,len,.10,.045,map==='dust'?[.60,.46,.31]:[.21,.26,.28])}
   if(k==='steelwall'||k==='cladwall'||k==='trainwall'){
    if(h>1.6){band(0,b+h*.32,len,.08,.026,k==='trainwall'?[.74,.51,.21]:[.34,.40,.39]);for(let u=-len/2+.55;u<len/2-.2;u+=1.2)band(u,b+h*.5,.035,h*.8,.02,trim)}
    if(k==='trainwall'&&h>2&&len>1.5)for(let u=-len/2+.65;u<len/2-.35;u+=1.5){band(u,b+1.62,Math.min(1,len*.65),.62,.043,[.11,.20,.25]);band(u,b+1.29,Math.min(1.05,len*.7),.045,.055,[.57,.58,.54])}
   }
   if(h>2.0&&len>2.8){
    if(k==='masonry'){for(let u=-len/2+.4;u<len/2-.2;u+=2.4){band(u,b+h*.69,.42,.18,.018,[.59,.52,.43]);band(u,b+h*.69+.11,.5,.035,.021,[.86,.75,.60])}band(0,b+.36,len,.045,.02,[.53,.47,.40]);}
    if(k==='officewall'){band(0,b+.95,len,.045,.02,[.45,.49,.46]);for(let u=-len/2+.65;u<len/2-.5;u+=3.8){band(u,b+1.55,.18,.24,.028,[.21,.28,.31]);band(u,b+1.59,.10,.08,.032,[.78,.82,.77])}}
    if(k==='steelwall'||k==='cladwall'){for(let u=-len/2+.7;u<len/2-.35;u+=2.7){band(u,top-.44,.43,.22,.025,[.21,.26,.27]);for(let j=-1;j<=1;j++)band(u,top-.44+j*.055,.36,.018,.032,[.52,.56,.54]);}}
   }
   if(k==='officewall'&&h>2.5&&len>3){for(let u=-len/2+.9;u<len/2-.65;u+=2.4){band(u,b+1.57,1.15,.85,.025,[.28,.35,.36]);band(u,b+1.57,1.04,.74,.032,[.48,.57,.58]);band(u,b+1.57,.026,.76,.045,[.23,.29,.30]);band(u,b+1.12,1.22,.09,.08,[.58,.59,.56])}band(0,b+.48,len,.77,.018,[.51,.56,.54]);}
   if(k==='masonry'&&h>3&&len>3){for(let u=-len/2+1;u<len/2-.6;u+=2.7){band(u,top-1.08,.94,1.02,.04,[.49,.38,.27]);band(u,top-1.08,.77,.83,.052,[.22,.30,.31]);band(u,top-1.61,1.06,.12,.16,[.78,.65,.49]);for(let a of [-.25,0,.25])band(u+a,top-1.08,.035,.83,.065,[.39,.31,.24]);}band(0,top-.12,len,.23,.13,[.68,.54,.39]);}
   if(k==='bunkerwall'&&h>1.6&&len>1.8){band(0,b+.6,len,.09,.03,[.55,.59,.55]);for(let u=-len/2+.4;u<len/2-.15;u+=2.2)band(u,top-.32,.18,.12,.07,[.73,.65,.40]);}
   // Static contact shadow strips, flush to the ground (not real-time shadow maps).
   if(b<.04&&h>1&&len>.7){let c=groundColors[map].map(v=>v*.72);for(let side of [-1,1])add(longX?x:x+side*(t/2+.16),.004,longX?z+side*(t/2+.16):z,longX?len+.25:.32,.008,longX?.32:len+.25,c)}
  }
  if(k==='ladder'){for(let i=0;i<h;i+=.3)add(x,y-h/2+i,z,.85,.055,.10,[.76,.66,.28]);}
  if(k==='bench'){add(x,y+h/2+.03,z,w+.035,.08,d+.035,[.18,.24,.25]);}
  if(k==='machine'){add(x,y+h/2+.065,z,w*.82,.13,d*.84,[.16,.22,.21]);for(let side of [-1,1]){add(x+side*w*.38,y,z-d/2-.045,.10,h*.83,.09,[.25,.30,.27]);for(let j=0;j<4;j++)add(x+side*w*.24,y-h*.28+j*h*.12,z-d/2-.04,.32,.045,.08,[.11,.15,.16]);}add(x,y+h*.24,z-d/2-.04,w*.28,.36,.08,[.08,.15,.14]);for(let j=0;j<3;j++)add(x-w*.22+j*.13,y+h*.24,z-d/2-.10,.07,.07,.04,j===0?[.8,.18,.1]:[.25,.65,.44]);}
  if(k==='vehicle'){for(let side of [-1,1])for(let along of [-1,1])add(x+side*w*.43,y-h*.25,z+along*d*.32,w*.2,h*.33,d*.20,[.09,.11,.12]);for(let sign of [-1,1]){add(x,y+h*.22,z+sign*d*.30,w*.72,h*.33,.07,[.10,.18,.21]);add(x,y-h*.17,z+sign*d*.5,w*.81,.18,.05,[.11,.14,.15]);for(let side of [-1,1])add(x+side*w*.31,y,z+sign*d*.51,w*.24,.14,.05,sign>0?[.65,.17,.12]:[.89,.88,.72]);}}
  if(k==='desk'){add(x,y+h/2+.03,z,w+.14,.07,d+.14,[.27,.23,.19]);add(x,y+h/2+.25,z,.55,.42,.09,[.11,.16,.19]);add(x,y+h/2+.07,z+.21,.46,.04,.17,[.15,.18,.19]);add(x+w*.33,y+h/2+.12,z,.23,.18,.26,[.68,.74,.72]);}if(k==='cabinet'){for(let i=-1;i<=1;i++){add(x+w/2+.025,y+i*.42,z,.045,.36,d*.91,[.23,.29,.30]);add(x+w/2+.05,y+i*.42,z,.06,.045,.25,[.65,.68,.65]);}}
  if(map==='office'&&k==='officewall'&&w<10&&d<10){add(x,y-h/2+.1,z,w+.035,.18,d+.035,[.29,.34,.35]);}
  if(map==='frost'&&!['tower','stair','lintel','ladder','doorframe','ramp'].includes(k))add(x,y+h/2+.003,z,w,.006,d,[.88,.93,.95],6);
  if(['bunker','penthouse','vent','train','tile','barrier','radar'].includes(k)){
   let c=[.22,.28,.31];for(let side of [-1,1]){add(x,y-h*.35,z+side*(d/2+.02),w,.16,.06,c);add(x,y+h*.38,z+side*(d/2+.02),w,.13,.06,c);
    if(k==='vent')for(let j=-w/2+.19;j<w/2;j+=.25)add(x+j,y+.12,z+side*(d/2+.04),.08,h*.56,.07,c);
    if(k==='train')for(let j=-d/2+.75;j<d/2-.4;j+=1.55){add(x+side*(w/2+.025),y+.49,z+j,.06,.65,.95,[.10,.22,.28]);add(x+side*(w/2+.06),y-.1,z+j,.04,.06,1.15,[.78,.52,.19]);}
    if(['bunker','penthouse','radar'].includes(k)){add(x,y-.15,z+side*(d/2+.035),1.1,Math.min(1.9,h*.75),.08,c);add(x,y+.9,z+side*(d/2+.08),.8,.12,.15,[.89,.63,.24]);}
   }if(k==='barrier'&&w<10&&d<10)for(let j=-w/2+.2;j<w/2;j+=.55)add(x+j,y,z+d/2+.045,.22,.3,.04,[.73,.64,.34]);
  }
 }
 if(map==='frost'){
  // Faceted distant mountains, radar dish made of concentric panels and mast.
  add(0,5.5,0,.7,3,.7,[.25,.33,.37]);add(0,9.3,0,.16,3,.16,[.75,.36,.18]);add(0,10.7,0,.38,.35,.38,[.95,.28,.18]);
  for(let side of [-1,1]){for(let k=0;k<9;k++){let x=side*(8+k*2.8),z=side*28;add(x,.015,z,.9,.025,.17,[.58,.65,.69]);}}
 }
 if(map==='rooftop'){for(let i=0;i<32;i++){let a=i*2.399,r=30+i%4*4,h=5+(i*13%25),x=Math.sin(a)*r,z=Math.cos(a)*r;add(x,h/2-9,z,5,h,5,[.23,.29,.34]);for(let j=0;j<h-1;j+=2)for(let k=-1;k<=1;k++)add(x+k*1.3,j-8,z+2.52,.62,.75,.03,(i+j+k)%3?[.12,.21,.27]:[.74,.61,.34]);}for(let x of [-18,18])for(let z=-19;z<20;z+=4)add(x,.02,z,1.6,.035,.16,[.85,.65,.25]);}
 if(['office','metro','factory','parking','cargo'].includes(map)){for(let [x,y,z,w,h,d,k] of boxes){if(k!=='ceiling')continue;for(let i=-1;i<=1;i++)add(x+i*w*.25,y-h/2-.055,z,Math.min(w*.2,1.8),.11,.40,[.87,.88,.79]);}}
 for(let [x,y,z,w,h,d,k] of boxes)if(k==='ceiling'){
  const col=map==='office'?[.59,.63,.61]:map==='metro'?[.34,.40,.43]:[.30,.35,.34],bottom=y-h/2;
  for(let u=-w/2+.35;u<w/2;u+=map==='office'?2.4:3.1)add(x+u,bottom-.09,z,.13,.18,d,col);
  if(map!=='office')for(let v=-d/2+.35;v<d/2;v+=5)add(x,bottom-.17,z+v,w,.22,.21,col);
 }
 if(map==='parking'){for(let x of [-21,-7,0,14])for(let z=-20;z<20;z+=5){add(x,.013,z,2.4,.015,.10,[.76,.70,.47]);add(x-1.2,.013,z+1.6,.10,.015,3.2,[.76,.70,.47])}}
 if(map==='office'){for(let x=-5;x<=5;x+=1.3)for(let z=-20;z<21;z+=1.3)add(x,.006,z,1.27,.010,1.27,((Math.round(x+z)%2)?[.40,.43,.42]:[.43,.46,.44]));}
 if(map==='metro'){for(let [x,y,z,w,h,d,k] of boxes){if(k!=='train')continue;for(let side of [-1,1])add(x+side*w*.4,.031,z,.10,.055,d+1.4,[.19,.24,.25]);for(let a=-d/2;a<d/2;a+=.75)add(x,.018,z+a,w+.3,.035,.16,[.32,.29,.26]);}}
 if(['factory','parking','cargo','oldtown'].includes(map)){for(let [x,y,z,w,h,d,k] of boxes){if(k==='machine'){add(x,y+h*.32,z-d*.51,w*.65,.22,.07,[.67,.68,.59]);add(x,y+h*.12,z-d*.52,w*.55,.39,.07,[.13,.19,.19]);}if(k==='steelwall'||k==='cladwall'){if(Math.max(w,d)>3)add(x,y-h*.33,z,w+.035,.15,d+.035,[.77,.57,.23]);}}}
 if(map==='foundry'||map==='dust'){for(let [x,y,z,w,h,d,k] of boxes)if(k==='crate'){for(let j=-w*.35;j<w*.4;j+=.30)add(x+j,y+h/2+.035,z,.055,.07,d*.85,[.28,.25,.19]);}}
}

// Original continuous low-poly terrain and radar dish; baked into the static arena buffer.
export function terrainMesh(map){
 if(!['frost','overwatch'].includes(map))return [];let out=[];
 function tri(a,b,c,col){let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;n=n.map(v=>v/l);if(n[1]<0)n=n.map(v=>-v);for(let p of [a,b,c])out.push(...p,...n,...col)}
 for(let i=0;i<22;i++){let a=i*2.399,r=map==='overwatch'?65+i%3*8:48+i%3*7,h=12+(i*17%20),x=Math.sin(a)*r,z=Math.cos(a)*r,peak=[x+Math.sin(i)*2,h,z+Math.cos(i)*2];let ring=(rr,y,k)=>[x+Math.cos(k*Math.PI/4)*rr*(1+.12*Math.sin(i+k*8)),y+Math.sin(k*3+i)*1.1,z+Math.sin(k*Math.PI/4)*rr];for(let k=0;k<8;k++){let a=ring(9,0,k),b=ring(9,0,k+1),c=ring(4.5,h*.55,k),d=ring(4.5,h*.55,k+1);tri(a,b,c,[.38,.47,.54]);tri(b,d,c,[.47,.56,.63]);tri(c,d,peak,[.77,.84,.89]);}}
 if(map==='overwatch')return out;
 const pt=(r,k)=>[Math.cos(k*Math.PI/12)*r,7.1+r*r*.14,Math.sin(k*Math.PI/12)*r];
 for(let k=0;k<24;k++)for(let j=0;j<7;j++){let r=j*.48,s=r+.48,col=k%3===0?[.51,.60,.65]:[.67,.75,.80];let a=pt(r,k),b=pt(s,k),c=pt(s,k+1),d=pt(r,k+1);tri(a,b,c,col);tri(a,c,d,col)}
 return out;
}

// Pipe runs are small round meshes baked into the environment, not individual draw calls.
export function architectureMesh(map,boxes){
 if(!['foundry','frost','metro','rooftop','dust','office','overwatch','factory','oldtown','parking','cargo'].includes(map))return [];
 const data=[],color=map==='foundry'?[.36,.40,.38]:[.30,.36,.38];
 function pipe(a,b,r){let axis=b.map((v,i)=>v-a[i]),l=Math.hypot(...axis);if(l<.01)return;axis=axis.map(v=>v/l);let u=Math.abs(axis[1])>.8?[1,0,0]:[-axis[2],0,axis[0]],v=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]];for(let j=0;j<8;j++){let vtx=(p,k)=>{let t=k*Math.PI/4,n=u.map((x,i)=>x*Math.cos(t)+v[i]*Math.sin(t));return [...p.map((x,i)=>x+r*n[i]),...n,...color]};let p0=vtx(a,j),p1=vtx(a,j+1),p2=vtx(b,j+1),p3=vtx(b,j);data.push(...p0,...p1,...p2,...p0,...p2,...p3)}}
 function roofTri(a,b,c,col){let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;if(n[1]<0)n=n.map(x=>-x);for(let p of [a,b,c])data.push(...p,...n.map(x=>x/l),col[0]+10,col[1],col[2])}
 if(map==='oldtown')for(let [x,y,z,w,h,d,k] of boxes){if(k!=='lime'||w<3||d<3)continue;let e=y+h/2+.24,r=e+Math.min(w,d)*.34,A=[x-w/2-.2,e,z-d/2-.2],B=[x+w/2+.2,e,z-d/2-.2],C=[x+w/2+.2,e,z+d/2+.2],D=[x-w/2-.2,e,z+d/2+.2],E=[x,r,A[2]],F=[x,r,D[2]],col=[.46,.22,.15];for(let q of [[A,D,F],[A,F,E],[B,E,F],[B,F,C],[A,E,B],[D,C,F]])roofTri(...q,col)}
 for(const [x,y,z,w,h,d,k] of boxes){
  if(!['steelwall','bunkerwall','trainwall','cladwall','masonry','officewall'].includes(k)||h<2.1||Math.max(w,d)<2.5)continue;
  const longX=w>=d,offset=(longX?d:w)/2+.07,Y=y+h/2-.27,len=(longX?w:d)*.86;
  for(let side of [-1,1]){let a=longX?[x-len/2,Y,z+side*offset]:[x+side*offset,Y,z-len/2],b=longX?[x+len/2,Y,z+side*offset]:[x+side*offset,Y,z+len/2];pipe(a,b,.045);if(k!=='officewall'){let top=longX?[x+len/2,Y,z+side*offset]:[x+side*offset,Y,z+len/2];pipe(top,[top[0],y-h/2+.10,top[2]],.036)}}
 }
 return data;
}


// Large original atmospheric dome: baked with the world as one draw call.
export function atmosphereMesh(map){
 if(['office','metro','aimbox'].includes(map))return [];
 const out=[],col=[16.18,.40,.65],R=96,segments=32,rings=12;
 const point=(j,k)=>{let lat=-.08+j*(Math.PI/2+.08)/rings,a=k*Math.PI*2/segments;return [R*Math.cos(lat)*Math.cos(a),R*Math.sin(lat),R*Math.cos(lat)*Math.sin(a),0,1,0,...col]};
 for(let j=0;j<rings;j++)for(let k=0;k<segments;k++){let a=point(j,k),b=point(j,k+1),c=point(j+1,k+1),d=point(j+1,k);out.push(...a,...b,...c,...a,...c,...d)}return out;
}
// Rounded hard-surface profiles inside the corresponding collision bounds.
export function propProfile(type){if(!['rock','vent','pillar'].includes(type))return null;const out=[],n=type==='rock'?10:12,rows=type==='rock'?[[-.5,.84],[-.32,1],[.22,.96],[.5,.64]]:[[-.5,.92],[-.43,1],[.43,1],[.5,.92]];
 let ring=(j,i)=>{let [y,r]=rows[j],t=i*Math.PI*2/n,c=Math.cos(t),s=Math.sin(t),exp=type==='pillar'?.6:type==='vent'?.22:.78;let wob=type==='rock'?1-.07*(.5+.5*Math.sin(i*2.7+j*3.1)):1;return [Math.sign(c)*Math.pow(Math.abs(c),exp)*r*.5*wob,y,Math.sign(s)*Math.pow(Math.abs(s),exp)*r*.5*wob]};
 let tri=(a,b,c)=>{let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...q)||1;let mid=a.map((v,i)=>(v+b[i]+c[i])/3);if(q.reduce((a,v,i)=>a+v*mid[i],0)<0)q=q.map(v=>-v);for(let p of [a,b,c])out.push(...p,...q.map(v=>v/l));};
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){let k=(i+1)%n;tri(ring(j,i),ring(j,k),ring(j+1,k));tri(ring(j,i),ring(j+1,k),ring(j+1,i));}
 for(let i=0;i<n;i++){tri([0,-.5,0],ring(0,i+1),ring(0,i));tri([0,.5,0],ring(rows.length-1,i),ring(rows.length-1,i+1));}return out;
}


// Cheap baked directional floor lighting. Grid vertices receive a static ambient/occlusion
// estimate during map construction; no shadow maps, extra per-frame draw calls or textures.
export function groundLightMesh(map,boxes,half,material){
 const out=[],grid=Math.ceil((half*2+1)/1.6),size=(half*2+1)/grid,base=groundColors[map],points=[];
 const indoor=map==='office'||map==='metro',ray=[-8,13,6.7];
 const cast=(x,z,b)=>{if(b[6]==='ladder'||b[1]+b[4]/2<.15)return false;let near=.002,far=1,o=[x,.012,z];for(let j=0;j<3;j++){let lo=(b[j]-b[j+3]*.5-o[j])/ray[j],hi=(b[j]+b[j+3]*.5-o[j])/ray[j];near=Math.max(near,Math.min(lo,hi));far=Math.min(far,Math.max(lo,hi));if(near>far)return false}return true};
 for(let j=0;j<=grid;j++)for(let i=0;i<=grid;i++){let x=-half-.5+i*size,z=-half-.5+j*size,occ=false,near=2;for(let b of boxes){if(b[6]==='ladder'||b[1]-b[4]/2>.12||b[1]+b[4]/2<.25)continue;let dx=Math.max(0,Math.abs(x-b[0])-b[3]/2),dz=Math.max(0,Math.abs(z-b[2])-b[5]/2);near=Math.min(near,dx*dx+dz*dz);}
 if(!indoor)occ=boxes.some(b=>cast(x,z,b));let k=(occ?.76:1)*(.77+.23*Math.min(1,Math.sqrt(near)/.85));let color=base.map(v=>v*k);points.push([x,-.007,z,0,1,0,color[0]+material*2,color[1],color[2]])}
 for(let j=0;j<grid;j++)for(let i=0;i<grid;i++){let k=j*(grid+1)+i,a=points[k],b=points[k+1],c=points[k+grid+2],d=points[k+grid+1];out.push(...a,...b,...c,...a,...c,...d)}return out;
}
