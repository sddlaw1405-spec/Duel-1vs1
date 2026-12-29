const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
const orange=[1,.39,.11],core=[1,.94,.71],dark=[.55,.18,.045];
function tri(out,a,b,c,ca,cb=ca,cc=ca){for(let [p,col] of [[a,ca],[b,cb],[c,cc]])out.push(...p,0,1,0,32+col[0],col[1],col[2])}
export function streak(out,a,b,width,color=core){if(Math.hypot(...sub(b,a))<.001)return;let d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[1])>.8?[1,0,0]:[0,1,0])),v=cross(d,u);for(let side of [u,v]){let w=mul(side,width),head=add(b,mul(d,.015));tri(out,a,add(b,w),head,dark,color,color);tri(out,a,head,sub(b,w),dark,color,color)}}
export function muzzleBurst(out,origin,dir,strength=1,phase=0){let d=unit(dir),u=unit(cross(d,Math.abs(d[1])>.8?[1,0,0]:[0,1,0])),v=cross(d,u),s=Math.max(0,Math.min(1,strength));if(!s)return;
 let length=(.17+.11*s),r=.085*s,tip=add(origin,mul(d,length)),mid=add(origin,mul(d,length*.33));
 for(let k=0;k<6;k++){let a=k*Math.PI/3+phase,axis=add(mul(u,Math.cos(a)),mul(v,Math.sin(a))),wing=add(mid,mul(axis,r*(.62+.38*Math.sin(k*2.7+phase)**2))),center=add(mid,mul(axis,r*.24));tri(out,origin,wing,tip,core,orange,core);tri(out,origin,center,tip,core);}
}
export function impactSparks(out,at,age,hit=false){if(age<0||age>.18)return;for(let k=0;k<(hit?3:6);k++){let a=k*2.399,dir=unit([Math.cos(a),.25+Math.sin(k*3.1)*.7,Math.sin(a)]),p=add(at,mul(dir,age*(hit?1.5:3.3)));streak(out,sub(p,mul(dir,.045*(1-age/.18))),p,.007,hit?[.66,.25,.16]:[1,.74,.46])}}
