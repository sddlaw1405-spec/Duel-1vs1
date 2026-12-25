export const groundColors={foundry:[.32,.36,.34],dust:[.68,.54,.35],frost:[.79,.86,.89],rooftop:[.33,.36,.39],metro:[.35,.39,.39],overwatch:[.43,.46,.45],office:[.46,.45,.42]};
export const extraColors={steelwall:[.31,.37,.38],masonry:[.72,.59,.43],bunkerwall:[.40,.45,.46],cladwall:[.44,.47,.47],trainwall:[.43,.49,.53],lintel:[.45,.49,.46],doorframe:[.23,.27,.25],bench:[.27,.35,.37],snowwall:[.48,.58,.64],bunker:[.43,.49,.51],rock:[.42,.51,.58],tower:[.26,.34,.39],radar:[.39,.45,.48],barrier:[.48,.50,.53],penthouse:[.39,.43,.48],vent:[.28,.34,.38],train:[.42,.50,.55],tile:[.60,.67,.67],deck:[.44,.47,.48],rail:[.24,.32,.35],ladder:[.72,.59,.22],officewall:[.69,.70,.66],desk:[.48,.36,.25],cabinet:[.32,.37,.40],ceiling:[.53,.56,.54]};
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
   if(k==='bunkerwall'&&h>1.6&&len>1.8){band(0,b+.6,len,.09,.03,[.55,.59,.55]);for(let u=-len/2+.4;u<len/2-.15;u+=2.2)band(u,top-.32,.18,.12,.07,[.73,.65,.40]);}
   // Static contact shadow strips, flush to the ground (not real-time shadow maps).
   if(b<.04&&h>1&&len>.7){let c=groundColors[map].map(v=>v*.72);for(let side of [-1,1])add(longX?x:x+side*(t/2+.16),.004,longX?z+side*(t/2+.16):z,longX?len+.25:.32,.008,longX?.32:len+.25,c)}
  }
  if(k==='ladder'){for(let i=0;i<h;i+=.3)add(x,y-h/2+i,z,.85,.055,.10,[.76,.66,.28]);}
  if(k==='bench'){add(x,y+h/2+.03,z,w+.035,.08,d+.035,[.18,.24,.25]);}
  if(k==='desk'){add(x,y+h/2+.03,z,w+.14,.07,d+.14,[.27,.23,.19]);add(x,y+h/2+.25,z,.55,.42,.09,[.11,.16,.19]);add(x,y+h/2+.07,z+.21,.46,.04,.17,[.15,.18,.19]);add(x+w*.33,y+h/2+.12,z,.23,.18,.26,[.68,.74,.72]);}if(k==='cabinet'){for(let i=-1;i<=1;i++){add(x+w/2+.025,y+i*.42,z,.045,.36,d*.91,[.23,.29,.30]);add(x+w/2+.05,y+i*.42,z,.06,.045,.25,[.65,.68,.65]);}}
  if(map==='office'&&k==='officewall'&&w<10&&d<10){add(x,y-h/2+.1,z,w+.035,.18,d+.035,[.29,.34,.35]);}
  if(map==='frost'&&!['tower','stair','lintel'].includes(k))add(x,y+h/2+.065,z,w+.07,.13,d+.07,[.88,.93,.95]);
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
  for(let side of [-1,1]){for(let k=0;k<6;k++){add(side*23,2.4+k*.38,side*-11.4,.15,.07,2.6,[.8,.65,.30]);}for(let k=0;k<9;k++){let x=side*(8+k*2.8),z=side*28;add(x,.015,z,.9,.025,.17,[.58,.65,.69]);}}
 }
 if(map==='rooftop'){for(let i=0;i<32;i++){let a=i*2.399,r=30+i%4*4,h=5+(i*13%25),x=Math.sin(a)*r,z=Math.cos(a)*r;add(x,h/2-9,z,5,h,5,[.23,.29,.34]);for(let j=0;j<h-1;j+=2)for(let k=-1;k<=1;k++)add(x+k*1.3,j-8,z+2.52,.62,.75,.03,(i+j+k)%3?[.12,.21,.27]:[.74,.61,.34]);}for(let x of [-18,18])for(let z=-19;z<20;z+=4)add(x,.02,z,1.6,.035,.16,[.85,.65,.25]);}
 if(map==='office'){for(let x of [-14,0,14])for(let z=-15;z<=15;z+=5){add(x,6.42,z,2.2,.10,.55,[.9,.87,.72]);if(Math.abs(x)>5)add(x,3.11,z,2.2,.10,.55,[.9,.87,.72]);}}
 if(map==='metro'){add(0,5.4,0,44,.4,44,[.23,.29,.32]);for(let z=-20;z<21;z+=4){add(0,5.1,z,43,.18,.18,[.30,.35,.38]);for(let x of [-5,5])add(x,5,z,.9,.10,2,[.83,.88,.79]);}for(let x of [-11.4,-8.6,8.6,11.4])add(x,.03,0,.1,.06,43,[.19,.24,.25]);for(let z=-21;z<22;z+=.8){for(let x of [-10,10])add(x,.015,z,3.8,.025,.14,[.27,.25,.23]);}}
 if(map==='foundry'||map==='dust'){for(let [x,y,z,w,h,d,k] of boxes)if(k==='crate'){for(let j=-w*.35;j<w*.4;j+=.30)add(x+j,y+h/2+.035,z,.055,.07,d*.85,[.28,.25,.19]);}}
}

// Original continuous low-poly terrain and radar dish; baked into the static arena buffer.
export function terrainMesh(map){
 if(map!=='frost')return [];let out=[];
 function tri(a,b,c,col){let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;n=n.map(v=>v/l);if(n[1]<0)n=n.map(v=>-v);for(let p of [a,b,c])out.push(...p,...n,...col)}
 for(let i=0;i<22;i++){let a=i*2.399,r=48+i%3*7,h=12+(i*17%20),x=Math.sin(a)*r,z=Math.cos(a)*r,peak=[x+Math.sin(i)*2,h,z+Math.cos(i)*2];let ring=(rr,y,k)=>[x+Math.cos(k*Math.PI/4)*rr*(1+.12*Math.sin(i+k*8)),y+Math.sin(k*3+i)*1.1,z+Math.sin(k*Math.PI/4)*rr];for(let k=0;k<8;k++){let a=ring(9,0,k),b=ring(9,0,k+1),c=ring(4.5,h*.55,k),d=ring(4.5,h*.55,k+1);tri(a,b,c,[.38,.47,.54]);tri(b,d,c,[.47,.56,.63]);tri(c,d,peak,[.77,.84,.89]);}}
 const pt=(r,k)=>[Math.cos(k*Math.PI/12)*r,7.1+r*r*.14,Math.sin(k*Math.PI/12)*r];
 for(let k=0;k<24;k++)for(let j=0;j<7;j++){let r=j*.48,s=r+.48,col=k%3===0?[.51,.60,.65]:[.67,.75,.80];let a=pt(r,k),b=pt(s,k),c=pt(s,k+1),d=pt(r,k+1);tri(a,b,c,col);tri(a,c,d,col)}
 return out;
}

// Pipe runs are small round meshes baked into the environment, not individual draw calls.
export function architectureMesh(map,boxes){
 if(!['foundry','frost','metro','rooftop'].includes(map))return [];
 const data=[],color=map==='foundry'?[.36,.40,.38]:[.30,.36,.38];
 function pipe(a,b,r){let axis=b.map((v,i)=>v-a[i]),l=Math.hypot(...axis);if(l<.01)return;axis=axis.map(v=>v/l);let u=[-axis[2],0,axis[0]],v=[0,1,0];for(let j=0;j<8;j++){let vtx=(p,k)=>{let t=k*Math.PI/4,n=u.map((x,i)=>x*Math.cos(t)+v[i]*Math.sin(t));return [...p.map((x,i)=>x+r*n[i]),...n,...color]};let p0=vtx(a,j),p1=vtx(a,j+1),p2=vtx(b,j+1),p3=vtx(b,j);data.push(...p0,...p1,...p2,...p0,...p2,...p3)}}
 for(const [x,y,z,w,h,d,k] of boxes){
  if(!['steelwall','bunkerwall','trainwall','cladwall'].includes(k)||h<2.1||Math.max(w,d)<2.5)continue;
  const longX=w>=d,offset=(longX?d:w)/2+.07,Y=y+h/2-.27,len=(longX?w:d)*.86;
  for(let side of [-1,1]){let a=longX?[x-len/2,Y,z+side*offset]:[x+side*offset,Y,z-len/2],b=longX?[x+len/2,Y,z+side*offset]:[x+side*offset,Y,z+len/2];pipe(a,b,.055)}
 }
 return data;
}
