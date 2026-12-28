// Original stylized game assets; dimensions are normalized viewmodel units, not real equipment specifications.
const steel=[.20,.24,.25],dark=[.065,.085,.09],edge=[.36,.40,.39],rubber=[.10,.12,.12],tan=[.52,.39,.25],glove=[.16,.19,.16],cloth=[.27,.31,.25],seam=[.37,.40,.30];
function tri(out,a,b,c,col){
 let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;n=n.map(v=>v/l);for(let p of [a,b,c])out.push(...p,...n,...col);
}
function face(out,a,b,c,d,col){tri(out,a,b,c,col);tri(out,a,c,d,col)}
const ring=(w,h,cut=.18)=>Array.from({length:4},(_,q)=>Array.from({length:3},(_,j)=>{let a=-Math.PI/2+q*Math.PI/2+j*Math.PI/4,sx=q<2?1:-1,sy=q===0||q===3?-1:1;return [sx*w*(.5-cut)+Math.cos(a)*w*cut,sy*h*(.5-cut)+Math.sin(a)*h*cut]})).flat();
function prism(out,x,y,z,w,h,d,col,{round=false,tip=1,roll=0}={}){
 let poly=round?Array.from({length:20},(_,i)=>[Math.cos(i*Math.PI/10)*w/2,Math.sin(i*Math.PI/10)*h/2]):ring(w,h),c=Math.cos(roll),s=Math.sin(roll);
 let ends=[-.5,.5].map((k,j)=>poly.map(([a,b])=>{let t=j?1:tip;return [x+(a*c-b*s)*t,y+(a*s+b*c)*t,z+k*d]}));
 for(let k=0;k<poly.length;k++){let j=(k+1)%poly.length;face(out,ends[0][k],ends[0][j],ends[1][j],ends[1][k],col)}
 for(let i=1;i<poly.length-1;i++){tri(out,ends[0][0],ends[0][i+1],ends[0][i],col);tri(out,ends[1][0],ends[1][i],ends[1][i+1],col)}
}
function segment(out,a,b,r1,r2,col,sides=8){let d=b.map((n,i)=>n-a[i]),l=Math.hypot(...d)||1;d=d.map(n=>n/l);let v=Math.abs(d[1])<.9?[0,1,0]:[1,0,0],u=[d[1]*v[2]-d[2]*v[1],d[2]*v[0]-d[0]*v[2],d[0]*v[1]-d[1]*v[0]],n=Math.hypot(...u);u=u.map(x=>x/n);v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
 let r=[a,b].map((p,j)=>Array.from({length:sides},(_,i)=>p.map((x,k)=>x+(u[k]*Math.cos(i*2*Math.PI/sides)+v[k]*Math.sin(i*2*Math.PI/sides))*(j?r2:r1))));
 for(let i=0;i<sides;i++){let j=(i+1)%sides;face(out,r[0][i],r[0][j],r[1][j],r[1][i],col);tri(out,a,r[0][j],r[0][i],col);tri(out,b,r[1][i],r[1][j],col)}
}
// Each fictional weapon uses its own silhouette and surface palette. No additional draw calls.
const palette=[[.42,.25,.13],[.19,.28,.29],[.37,.42,.29],[.45,.46,.43],[.16,.22,.27],[.49,.32,.17],[.31,.35,.27],[.23,.27,.31],[.61,.68,.68],[.20,.31,.34],[.42,.43,.34],[.39,.45,.48]];
const sightHeight=[.137,.158,.18,.112,.148,.115,.145,.105,.15,.152,.162,.116];
function loft(out,sections,col){let rings=sections.map(([z,y,w,h])=>ring(w,h,.22).map(([x,v])=>[x,y+v,z]));for(let k=0;k<rings.length-1;k++)for(let j=0;j<rings[k].length;j++){let n=(j+1)%rings[k].length;face(out,rings[k][j],rings[k][n],rings[k+1][n],rings[k+1][j],j===3||j===4?col.map(v=>Math.min(1,v*1.14)):col)}for(let j=1;j<rings[0].length-1;j++){tri(out,rings[0][0],rings[0][j+1],rings[0][j],col);let a=rings.at(-1);tri(out,a[0],a[j],a[j+1],col)}}
function hollow(out,y,z,ro,ri,len,col){let rings=[-1,1].map(side=>[ro,ri].map(r=>Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8)*r,y+Math.sin(i*Math.PI/8)*r,z+side*len/2])));for(let i=0;i<16;i++){let j=(i+1)%16;face(out,rings[0][0][i],rings[0][0][j],rings[1][0][j],rings[1][0][i],col);face(out,rings[0][1][j],rings[0][1][i],rings[1][1][i],rings[1][1][j],dark);for(let e=0;e<2;e++)face(out,rings[e][0][i],rings[e][1][i],rings[e][1][j],rings[e][0][j],edge)}}
export function buildModel(i){
 let body=[],mag=[],action=[],right=[],left=[],accent=palette[i],P=(...a)=>prism(body,...a),M=(...a)=>prism(mag,...a),A=(...a)=>prism(action,...a),L=(a,c)=>loft(body,a,c),B=(a,b,r,t,c)=>segment(body,a,b,r,t,c);
 let front=[-.72,-.67,-.90,-.31,-.52,-.87,-.79,-.28,-.48,-.47,-.82,-.34][i],rear=[.43,.43,.48,.16,.29,.48,.43,.15,.18,.26,.46,.17][i],pistol=i===3||i===7||i===11;
 const muzzle=(z,y=.028,r=.033)=>{hollow(body,y,z+.035,r,r*.49,.07,steel)};
 const grip=(z=.12)=>{B([0,-.045,z],[0,-.21,z+.035],.065,.052,rubber);for(let j=0;j<5;j++)P(0,-.085-j*.022,z+.016+j*.004,.125-j*.004,.012,.073,edge)};
 const irons=(y,zr,zf)=>{P(0,y-.045,zr,.104,.032,.066,dark);for(let side of [-1,1])P(side*.038,y-.012,zr,.024,.044,.036,steel);P(0,y-.049,zf,.063,.040,.048,dark);P(0,y-.016,zf,.017,.056,.024,steel);P(0,y+.012,zf,.016,.009,.014,[.82,.91,.65])};
 const dot=(y,z,r)=>{P(0,y-r-.024,z,.13,.042,.11,steel);hollow(body,y,z,r,r*.72,.105,dark);P(0,y,z-.052,.009,.009,.009,[1,.27,.12])};
 const ribs=(z,n,inc,w,h,y)=>{for(let k=0;k<n;k++)P(0,y,z-k*inc,w,h,.014,steel)};
 if(i===0){ // warm furniture, asymmetrical long receiver and curved game magazine
  L([[-.30,-.005,.13,.11],[-.19,0,.151,.137],[.19,0,.16,.14],[.24,-.01,.116,.10]],steel);
  L([[-.51,.012,.105,.085],[-.43,.012,.15,.113],[-.23,.01,.16,.14]],accent);ribs(-.28,5,.037,.153,.025,.060);
  L([[.19,-.02,.105,.08],[.26,-.04,.135,.11],[.43,-.055,.15,.16]],accent);P(0,-.055,.43,.15,.16,.035,rubber);
  B([0,.028,-.48],[0,.028,front+.04],.029,.026,steel);muzzle(front);grip();irons(sightHeight[i],.14,-.59);
  for(let k=0;k<5;k++)M(0,-.09-k*.037,.011+k*k*.004,.098,.065,.132,steel,{roll:-.045*k});M(0,-.26,.085,.107,.026,.148,rubber);A(.087,.025,.105,.048,.045,.080,edge);
 }else if(i===1){ // angular carbine, open-frame stock and high dot housing
  L([[-.29,.005,.14,.12],[-.13,.01,.17,.14],[.18,0,.15,.13],[.24,.015,.11,.09]],accent);
  L([[-.49,.011,.106,.106],[-.42,.013,.142,.13],[-.22,.013,.151,.13]],dark);
  ribs(-.20,7,.041,.14,.025,.088);for(let j=0;j<4;j++)for(let side of [-1,1])P(side*.073,.012,-.25-j*.048,.013,.035,.026,steel);
  B([0,.015,.20],[0,.015,.42],.031,.028,steel);B([0,-.018,.23],[0,-.095,.42],.026,.028,accent);P(0,-.025,.43,.105,.155,.037,rubber);
  B([0,.028,-.49],[0,.028,front+.035],.026,.025,steel);muzzle(front);grip();dot(sightHeight[i],.005,.066);
  M(0,-.166,.015,.087,.22,.14,accent,{tip:.86});for(let j=0;j<3;j++)M(0,-.10-j*.055,.015,.095,.013,.145,edge);M(0,-.27,.015,.098,.027,.15,rubber);A(.089,.043,.115,.037,.029,.094,steel);
 }else if(i===2){ // long, tapered precision silhouette, large optic
  L([[-.48,-.01,.105,.09],[-.32,-.025,.15,.13],[-.12,-.025,.17,.14],[.19,-.019,.15,.12],[.48,-.055,.155,.15]],accent);
  P(0,-.056,.48,.16,.16,.035,rubber);P(0,.068,.34,.125,.043,.18,rubber);B([0,.028,-.30],[0,.028,front+.04],.032,.023,steel,12);muzzle(front,.028,.044);
  P(0,.035,.015,.143,.10,.34,steel);P(0,.103,-.105,.13,.06,.10,dark);P(0,.103,.10,.13,.06,.10,dark);
  P(0,.18,-.045,.099,.099,.30,steel,{round:true});hollow(body,.18,-.23,.092,.073,.12,dark);hollow(body,.18,.13,.067,.053,.10,dark);P(0,.18,.071,.087,.087,.013,[.12,.31,.34],{round:true});P(0,.245,-.04,.055,.05,.058,edge,{round:true});P(.069,.18,-.04,.047,.048,.051,edge,{round:true});grip();M(0,-.112,.045,.11,.12,.17,dark);A(.098,.047,.13,.085,.035,.059,edge);
 }else if(i===3||i===7||i===11){ // two clearly different handguns: heavy steel and compact polymer
  let heavy=i===3,w=heavy?.151:i===11?.137:.119,z=heavy?-.055:-.035;
  L([[front+.035,-.015,w*.78,.075],[-.14,-.01,w,.09],[.11,-.012,w,.093],[.145,-.038,w*.88,.06]],heavy?steel:accent);
  B([0,-.035,.059],[0,-.205,.108],heavy?.071:.059,heavy?.058:.047,rubber);for(let k=0;k<5;k++)P(0,-.072-k*.027,.082+k*.005,w*.79,.013,.084,heavy?edge:dark);
  A(0,.052,z,w,.095,heavy?.41:i===11?.38:.33,heavy?edge:steel,{tip:heavy?.89:.78});A(0,.085,z+.01,w*.77,.028,heavy?.37:i===11?.34:.29,heavy?steel:accent);for(let k=0;k<(heavy?6:4);k++)for(let side of [-1,1])A(side*w*.49,.05,.096-k*.022,.014,.077,.009,dark);
  P(0,-.104,-.018,w*.71,.022,.14,dark);P(0,-.077,-.077,w*.72,.065,.023,dark);muzzle(front,.045,heavy?.035:.028);irons(sightHeight[i],.117,front+.075);M(0,-.194,.106,w*.65,.06,.094,steel);M(0,-.227,.113,w*.77,.019,.106,rubber);
 }else if(i===4){ // compact rounded SMG and short straight magazine
  L([[-.25,.007,.13,.12],[-.16,.005,.17,.15],[.095,.005,.174,.15],[.16,-.02,.12,.10]],accent);
  P(0,.021,-.305,.146,.139,.17,dark,{tip:.84});hollow(body,.028,front+.10,.049,.029,.20,steel);
  for(let side of [-1,1]){B([side*.055,.032,.12],[side*.055,.032,.29],.018,.018,steel);P(side*.076,.01,-.14,.017,.065,.17,edge)}
  P(0,-.013,.29,.115,.12,.035,rubber);grip(.095);dot(sightHeight[i],.02,.060);M(0,-.16,-.072,.075,.22,.09,dark);M(0,-.27,-.072,.09,.024,.10,edge);A(.096,.049,.042,.041,.028,.091,edge);
 }else if(i===5){ // long wooden shotgun with separate moving fore-end
  L([[-.27,.001,.12,.10],[-.15,.003,.151,.143],[.20,0,.145,.14],[.25,-.025,.10,.09]],steel);L([[.19,-.04,.10,.08],[.31,-.05,.14,.13],[.48,-.07,.15,.18]],accent);P(0,-.07,.48,.15,.18,.034,rubber);
  B([0,.028,-.21],[0,.028,front+.038],.038,.033,steel);muzzle(front,.028,.042);B([0,-.052,-.19],[0,-.052,-.70],.033,.033,dark);A(0,-.048,-.37,.142,.135,.28,accent,{tip:.86});for(let j=0;j<7;j++)A(0,-.048,-.25-j*.037,.15,.14,.013,dark);grip();irons(sightHeight[i],.13,-.76);M(0,-.12,.03,.065,.06,.10,[.62,.26,.12],{round:true});
 }else if(i===6){ // massive support weapon with side box and segmented shroud
  L([[-.31,0,.15,.14],[-.21,0,.21,.17],[.22,0,.20,.17],[.30,-.012,.12,.10]],accent);L([[.22,-.015,.11,.11],[.33,-.057,.15,.14],[.43,-.055,.18,.18]],accent);P(0,-.055,.43,.18,.18,.035,rubber);
  P(0,.018,-.36,.19,.16,.25,steel,{tip:.85});ribs(-.22,6,.043,.194,.035,.09);B([0,.028,-.44],[0,.028,front+.036],.041,.033,steel);muzzle(front,.028,.047);grip();irons(sightHeight[i],.16,-.57);
  M(.042,-.16,-.005,.235,.21,.28,accent);M(.042,-.27,-.005,.244,.025,.29,steel);for(let j=0;j<4;j++)M(.042,-.09-j*.048,-.005,.242,.013,.288,dark);A(0,.086,.02,.19,.048,.35,edge);for(let j=0;j<5;j++)P(.12,.006,-.08+j*.037,.07,.045,.023,tan);B([-.07,.115,-.09],[-.07,.19,-.09],.016,.016,steel);B([-.07,.19,-.09],[.07,.19,-.09],.018,.018,rubber);
 }else if(i===9){ // compact offset receiver, integrated foregrip and distinctive folded skeleton
 L([[-.31,-.015,.104,.11],[-.18,.012,.16,.17],[.15,.016,.185,.16],[.23,-.025,.095,.10]],accent);
 P(0,.01,-.32,.128,.145,.16,dark,{tip:.7});hollow(body,.035,front+.075,.037,.021,.15,steel);
 for(let j=0;j<5;j++)for(let side of [-1,1])P(side*.08,.025,-.13-j*.034,.014,.028,.022,dark);
 B([0,-.045,.16],[0,-.13,.26],.021,.021,steel);B([0,.045,.18],[0,.045,.26],.022,.022,steel);P(0,-.025,.27,.12,.19,.038,rubber);
 grip(.08);B([0,-.025,-.25],[0,-.135,-.25],.044,.037,rubber);dot(sightHeight[i],-.04,.058);M(0,-.17,-.014,.077,.245,.097,steel,{tip:.72,roll:-.12});M(0,-.29,-.014,.09,.028,.11,rubber);A(.094,.042,.08,.041,.028,.075,edge);
 }else if(i===10){ // marksman rifle with long vented oval shroud and swept cheek rest
 L([[-.50,-.022,.10,.10],[-.27,-.015,.145,.12],[.19,-.015,.155,.145],[.31,-.048,.13,.09],[.46,-.073,.155,.15]],accent);
 P(0,-.06,.46,.158,.17,.04,rubber);P(0,.047,.35,.118,.043,.15,dark);B([0,.025,-.45],[0,.025,front+.045],.025,.019,steel);muzzle(front,.025,.033);
 P(0,.021,-.33,.142,.133,.28,dark,{round:true});for(let j=0;j<7;j++)for(let side of [-1,1])P(side*.071,.02,-.20-j*.035,.015,.022,.021,edge);
 P(0,.085,.025,.13,.035,.28,steel);dot(sightHeight[i],.02,.054);grip();M(0,-.115,.008,.105,.14,.14,steel,{tip:.83});M(0,-.19,.008,.12,.021,.153,rubber);A(.084,.038,.12,.047,.027,.087,edge);
 }else{ // distinct bevelled field blade, textured grip and curved edge
  P(0,-.014,.055,.09,.105,.235,rubber);for(let k=0;k<6;k++)P(0,-.014,-.027+k*.031,.103,.112,.013,k%2?edge:steel);P(0,.0,-.085,.17,.039,.045,steel);
  let edgeLine=[[-.055,-.10],[-.07,-.24],[-.05,-.38],[.025,-.48]],spine=[[.055,-.10],[.068,-.24],[.055,-.38],[.025,-.48]];
  for(let k=0;k<3;k++){let a=edgeLine[k],b=edgeLine[k+1],c=spine[k],d=spine[k+1];let aa=[a[0],0,a[1]],bb=[b[0],0,b[1]],cc=[c[0],0,c[1]],dd=[d[0],0,d[1]],m=[(a[0]+c[0])*.5,.022,a[1]],n=[(b[0]+d[0])*.5,k===2?0:.022,b[1]];face(body,aa,bb,n,m,edge);face(body,m,n,dd,cc,accent);let u=[m[0],-.022,m[2]],v=[n[0],-n[1],n[2]];face(body,u,v,bb,aa,steel);face(body,cc,dd,v,u,accent)}
  P(0,-.014,.18,.104,.114,.037,steel);
 }
 for(let side of [-1,1])if(i!==8&&!pistol)for(let k=0;k<3;k++)P(side*.079,.026,.07-k*.042,.015,.017,.018,edge,{round:true});
 // Individual recessed/raised decorative receiver plates, wear edges and fasteners.
 if(i!==8){let rw=[.080,.085,.075,.075,.087,.075,.105,.059,0,.088,.079,.069][i],len=[.21,.23,.27,.15,.19,.20,.27,.12,0,.17,.25,.16][i];for(let side of [-1,1]){
  let x=side*rw;P(x,.014,0,.009,.046,len,i===3||i===7?edge:accent,{tip:.80});for(let j=0;j<3;j++)P(x+side*.006,.014,-len*.33+j*len*.33,.008,.013,.013,steel,{round:true});
  if(i===2)P(x,.055,.12,.012,.021,.12,edge);if(i===0||i===5)for(let k=0;k<4;k++)P(side*.06,-.035,.25+k*.031,.008,.017,.024,tan);
  if(i===1||i===4||i===6)for(let j=0;j<5;j++)P(x,-.027,-.13+j*.026,.009,.014,.016,dark);
 }}
 if(i===8){for(let side of [-1,1]){prism(body,side*.018,.008,-.15,.016,.009,.085,steel,{tip:.5});prism(body,side*.026,-.014,.09,.019,.018,.021,edge,{round:true})}}
 // Arms and finger groups are separate articulated meshes with a cuff and knuckle panels.
 function hand(out,side){
  segment(out,[side*.10,-.23,.35],[side*.025,-.065,.055],.094,.067,cloth,12);
  segment(out,[side*.022,-.075,.075],[0,-.022,.02],.073,.067,glove,12);
  prism(out,side*.075,-.18,.24,.18,.16,.045,seam,{round:true});
  prism(out,0,.008,0,.132,.105,.145,glove,{tip:.85});
  prism(out,0,.053,.015,.112,.027,.085,seam);for(let n=0;n<3;n++)prism(out,0,.054,.04+n*.021,.108,.012,.009,[.12,.15,.12]);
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
 let isP=i===3||i===7||i===11,grip=[0,-.12,isP?.10:.13],front=[-.25,-.23,-.35,0,-.18,-.32,-.31,0,0,-.23,-.34,0][i];
 let magOut=re?ramp(p,.12,.32)*(1-ramp(p,.48,.68)):0,action=re?ramp(p,.68,.79)*(1-ramp(p,.82,.95)):0;
 if(i===5){magOut=0;action=re?ramp(p,.64,.76)*(1-ramp(p,.85,1)):shot}
 if(i===6)action=re?ramp(p,.02,.18)*(1-ramp(p,.75,.93)):shot*.2;
 let root={x:.24*(1-ads)+bob+inspect*.13,y:-.175*(1-ads)-sightHeight[i]*ads+bob*.45-drop*.24+rr*.13-th*.26,z:-.65+shot*.065-rr*.27,rx:shot*.07-rr*.09-th*.45,ry:-.16*(1-ads)+rr*.40+inspect*.58,rz:rr*-.38+inspect*.25};
 let leftBase=isP?[-.035,-.075,.033]:[-.035,-.065,front];let leftReload=i===5?[.025,-.12,.03]:[.02,-.17,.035];let reach=re?ramp(p,.03,.21)*(1-ramp(p,.81,.98)):0;
 let left=leftBase.map((v,k)=>v*(1-reach)+leftReload[k]*reach);left[0]-=magOut*.12;left[1]-=magOut*.10;left[2]+=magOut*.08;
 return {root,mag:[-.11*magOut,-.13*magOut,.06*magOut,0,0,-.45*magOut],action:[0,i===6?.08*action:0,(i===5?.15:.09)*Math.max(action,shot*(isP?1:.2)),i===6?-.62*action:0,0,0],right:[...grip,0,0,-.1],left:[...left,0,.1,.15],showMag:i!==8,throwP:th};
}

export function cloudMesh(){let out=[],rings=[];for(let i=0;i<=7;i++){let p=Math.PI*i/7;rings.push(Array.from({length:12},(_,k)=>[Math.cos(k*Math.PI/6)*Math.sin(p),Math.cos(p),Math.sin(k*Math.PI/6)*Math.sin(p)]))}for(let i=0;i<7;i++)for(let k=0;k<12;k++){let j=(k+1)%12,c=[.59+.02*Math.sin(k+i),.61,.62];face(out,rings[i][k],rings[i][j],rings[i+1][j],rings[i+1][k],c)}return out}
export function flameMesh(){
 let out=[];for(let layer=0;layer<2;layer++){let base=layer?.33:.57,mid=layer?.21:.35,top=layer?.68:1;let ring=(r,y)=>Array.from({length:6},(_,k)=>[Math.cos(k*Math.PI/3)*r,y,Math.sin(k*Math.PI/3)*r]);let a=ring(base,0),b=ring(mid,top*.53),tip=[layer?-.08:.13,top,0],c=layer?[1,.82,.22]:[.97,.30,.055];for(let k=0;k<6;k++){let j=(k+1)%6;face(out,a[k],a[j],b[j],b[k],c);tri(out,b[k],b[j],tip,layer?[1,.94,.46]:[1,.49,.08])}}
 return out;
}

// Smooth-normal anatomical volumes, separate rig groups with fixed collision silhouette.
function oval(out,x,y,z,w,h,d,col,sides=16,rings=9){
 function v(j,i){let a=2*Math.PI*i/sides,t=Math.PI*j/rings,n=[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)],N=[n[0]/w,n[1]/h,n[2]/d],l=Math.hypot(...N)||1;return [x+n[0]*w/2,y+n[1]*h/2,z+n[2]*d/2,...N.map(v=>v/l),...col]}
 for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){let a=v(j,i),b=v(j,i+1),c=v(j+1,i+1),d=v(j+1,i);out.push(...a,...b,...c,...a,...c,...d)}
}
// Smooth continuous garment silhouette, with curved joints and tapered sleeves.
function garment(out,sections,col,sides){let rows=sections.map(([y,z,rx,rz])=>Array.from({length:sides},(_,i)=>{let a=i*2*Math.PI/sides,c=Math.cos(a),s=Math.sin(a),l=Math.hypot(c/rx,s/rz)||1;return [rx*c,y,z+rz*s,c/rx/l,0,s/rz/l,...col]}));for(let k=0;k<rows.length-1;k++)for(let i=0;i<sides;i++){let j=(i+1)%sides,a=rows[k][i],b=rows[k][j],c=rows[k+1][j],d=rows[k+1][i];out.push(...a,...b,...c,...a,...c,...d)}}
export function operatorModel(style='recon',team=0,low=false){
 let tone={recon:[.27,.34,.31],assault:[.38,.35,.28],urban:[.24,.29,.34],winter:[.59,.63,.63]}[style]||[.27,.34,.31],vest=style==='winter'?[.36,.42,.46]:style==='assault'?[.26,.24,.20]:[.16,.22,.24],skin=[.48,.37,.30],badge=team?[.82,.38,.16]:[.23,.57,.79],black=[.10,.13,.15], seams=tone.map(v=>v*.68),S=low?8:16,R=low?5:9;
 let torso=[],head=[],pelvis=[],legs=[],arms=[];
 const E=(o,x,y,z,w,h,d,c)=>oval(o,x,y,z,w,h,d,c,S,R),P=(o,...args)=>prism(o,...args);
 // Meshes use local pivot coordinates for limbs, torso and head.
 E(pelvis,0,0,0,.44,.30,.34,tone);P(pelvis,0,.09,0,.45,.105,.36,black);P(pelvis,0,.09,-.188,.093,.083,.05,[.48,.49,.43]);
 E(torso,0,0,0,.53,.60,.34,tone);E(torso,0,.15,0,.59,.26,.37,tone);E(torso,0,-.16,-.05,.44,.29,.30,vest);
 P(torso,0,.018,-.165,.43,.38,.145,vest,{tip:.9});P(torso,0,.018,.165,.40,.39,.135,vest,{tip:.88});for(let s of [-1,1]){
 P(torso,s*.14,.16,-.152,.105,.21,.105,black);P(torso,s*.12,-.115,-.24,.115,.20,.11,seams);P(torso,s*.12,-.04,-.30,.12,.06,.02,vest);P(torso,s*.25,.055,-.005,.09,.30,.12,badge);
 }P(torso,0,.12,-.25,.12,.045,.018,badge);E(torso,0,.28,.015,.20,.19,.20,style==='winter'?tone:black);
 if(style==='assault')P(torso,0,.01,.25,.34,.35,.20,black,{tip:.86});
 if(style==='recon')P(torso,.18,.17,.18,.09,.25,.10,black);
 if(style==='winter')E(torso,0,.22,.11,.44,.27,.22,tone);
 E(head,0,0,-.015,.29,.33,.29,skin);
 if(style==='urban'){E(head,0,.025,.006,.325,.335,.325,seams);P(head,0,.0,-.14,.28,.085,.06,black);P(head,0,.02,-.175,.23,.045,.014,[.25,.39,.43]);}
 else if(style==='recon'){E(head,0,.09,.008,.34,.23,.34,tone);P(head,0,.055,-.16,.34,.048,.125,vest);E(head,0,-.063,-.1,.29,.15,.16,black);}
 else {E(head,0,.072,.012,.36,.25,.35,style==='winter'?tone:vest);P(head,0,.04,-.15,.32,.115,.10,black);P(head,0,.02,-.205,.27,.07,.018,[.20,.34,.38]);E(head,0,-.075,-.09,.29,.15,.18,black);}
 for(let side of [-1,1]){
 let l=[],a=[];garment(l,[[.05,0,.10,.10],[-.06,0,.117,.123],[-.20,0,.108,.116],[-.34,-.012,.094,.099],[-.43,-.01,.092,.096],[-.53,.014,.101,.105],[-.65,.012,.086,.091],[-.76,-.01,.077,.081]],tone,S);
 E(l,0,-.40,-.085,.182,.145,.12,vest);E(l,0,-.77,-.064,.205,.17,.34,black);P(l,0,-.82,-.073,.216,.047,.36,black,{tip:.93});P(l,side*.06,-.17,.09,.07,.20,.08,vest);
 garment(a,[[.035,0,.085,.084],[-.07,-.016,.103,.105],[-.18,-.045,.09,.094],[-.27,-.11,.082,.107],[-.32,-.21,.079,.13],[-.35,-.30,.073,.12],[-.35,-.40,.061,.084]],tone,S);E(a,0,-.34,-.43,.14,.13,.16,black);P(a,side*.085,-.073,-.03,.024,.105,.12,badge);legs.push(l);arms.push(a)
 }
 return {torso,head,pelvis,leftLeg:legs[0],rightLeg:legs[1],leftArm:arms[0],rightArm:arms[1]};
}
