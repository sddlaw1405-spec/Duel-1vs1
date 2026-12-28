// Original weighted operator rig. Joint transforms are composed in local space;
// the GPU blends adjacent bones in a single draw per operator.
import {operatorModel} from './models.js';
const pivots=[[0,.87,0],[0,1.05,0],[0,1.58,0],[-.135,.88,0],[-.135,.48,0],[.135,.88,0],[.135,.48,0],[-.28,1.39,-.055],[-.28,1.11,-.185],[.28,1.39,-.055],[.28,1.11,-.185],[-.135,.14,0],[.135,.14,0]];
export const BONE_COUNT=pivots.length;
const parents=[-1,0,1,0,3,0,5,1,7,1,9,4,6],I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],T=(x,y,z)=>{let a=I();a[12]=x;a[13]=y;a[14]=z;return a},mul=(a,b)=>Array.from({length:16},(_,i)=>{let c=i>>2,r=i%4;return a[r]*b[c*4]+a[r+4]*b[c*4+1]+a[r+8]*b[c*4+2]+a[r+12]*b[c*4+3]}),rx=a=>{let c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},rz=a=>{let c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},clamp=x=>Math.max(0,Math.min(1,x));
export function operatorSkin(style,team,low){let m=operatorModel(style,team,low),body=[],legs=[];
 for(let [key,base,first,second,foot] of [['pelvis',[0,.87,0],0,0],['torso',[0,1.16,-.02],1,0],['head',[0,1.66,.02],2,2],['leftLeg',pivots[3],3,4,11],['rightLeg',pivots[5],5,6,12],['leftArm',pivots[7],7,8],['rightArm',pivots[9],9,10]]){
  let a=m[key];for(let i=0;i<a.length;i+=9){let y=a[i+1],b=first,c=second,w=1;if(key==='torso')w=clamp((y+.32)/.22);else if(key.endsWith('Leg')){w=clamp((y+.50)/.20);if(y<-.64){b=second;c=foot;w=clamp((y+.82)/.18)}}else if(key.endsWith('Arm'))w=clamp((y+.38)/.18);let v=[a[i]+base[0],y+base[1],a[i+2]+base[2],...a.slice(i+3,i+9),b,c,w];body.push(...v);if(foot!==undefined||key==='pelvis')legs.push(...v);}
 }return {body,legs};
}
export function poseBones(phase,amplitude,duck,air,lean,pitch,dead=false,imported=false){let matrices=[],angles=Array.from({length:BONE_COUNT},()=>[0,0]);let s=Math.sin(phase),c=Math.cos(phase);
 angles[1]=[duck*.20,-lean*.19];angles[2]=[pitch*.42,-lean*.10];
 for(let [side,thigh,shin,foot,arm,fore] of [[-1,3,4,11,7,8],[1,5,6,12,9,10]]){let swing=air?-.43:s*amplitude*side;angles[thigh]=[swing-duck*.65,side*.04];angles[shin]=[Math.max(0,-c*side)*amplitude*.85+duck*.90+(air?.48:0),0];angles[foot]=[-angles[shin][0]*.55-duck*.15,0];angles[arm]=[imported?.54+pitch*.45+s*amplitude*.10*side:-.22+pitch*.45+s*amplitude*.12*side,-side*(imported?.30:.12)];angles[fore]=[imported?.82+pitch*.22:-.12+pitch*.24,-side*(imported?.10:0)]}
 for(let i=0;i<BONE_COUNT;i++){let p=pivots[i],local=mul(T(...p),mul(rx(angles[i][0]),mul(rz(angles[i][1]),T(...p.map(v=>-v)))));if(i===0)local=mul(T(lean*.24,-duck*.32+(dead?0:Math.abs(c)*amplitude*.035),duck*.07),local);matrices.push(parents[i]<0?local:mul(matrices[parents[i]],local))}return new Float32Array(matrices.flat());
}

// Two-bone arm solve with the wrist targets defined by the actual weapon mount.
// Bone matrices transform the imported bind-pose mesh, not a separate fake hand.
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>scale(a,1/(Math.hypot(...a)||1));
export const point=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
function fromTo(a,b){a=unit(a);b=unit(b);let q=cross(a,b),w=1+dot(a,b);if(w<1e-5){q=unit(cross(a,Math.abs(a[0])<.7?[1,0,0]:[0,1,0]));w=0}let len=Math.hypot(...q,w)||1,[x,y,z]=q.map(v=>v/len);w/=len;return [1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,0,0,0,1]}
const matrixAt=(a,b,restA,restB)=>mul(T(...a),mul(fromTo(sub(restB,restA),sub(b,a)),T(...restA.map(v=>-v))));
const armRest={recon:[.27,1.36,.06,.32,1.10,.026,.321,.80,-.065],assault:[.275,1.36,.07,.31,1.10,.045,.36,.80,-.025],urban:[.28,1.36,0,.345,1.10,-.055,.405,.80,-.11],winter:[.27,1.36,.06,.318,1.10,-.02,.315,.80,-.10]};
export function gripPose(bones,style,right,left){
 let result=new Float32Array(bones),torso=result.slice(16,32),rest=armRest[style]||armRest.recon;
 for(let [side,target,upper,lower] of [[1,right,9,10],[-1,left,7,8]]){
  if(!target)continue;
  const s0=[side*rest[0],rest[1],rest[2]],e0=[side*rest[3],rest[4],rest[5]],w0=[side*rest[6],rest[7],rest[8]],s=point(torso,s0),a=Math.hypot(...sub(e0,s0)),b=Math.hypot(...sub(w0,e0)),v=sub(target,s),dir=unit(v),distance=Math.max(.10,Math.min(a+b-.005,Math.hypot(...v))),w=add(s,scale(dir,distance));
  let bend=[side*.70,-1,.27],perp=unit(sub(bend,scale(dir,dot(bend,dir)))),along=(a*a-b*b+distance*distance)/(2*distance),height=Math.sqrt(Math.max(0,a*a-along*along)),e=add(add(s,scale(dir,along)),scale(perp,height));
  result.set(matrixAt(s,e,s0,e0),upper*16);result.set(matrixAt(e,w,e0,w0),lower*16);
 }
 return result;
}
export function armTriangles(body){let out=[];for(let i=0;i<body.length;i+=36){let a=body.subarray?body.subarray(i,i+36):body.slice(i,i+36),score=0;for(let j=0;j<36;j+=12){let w=a[j+11],arm=k=>k>=7&&k<=10;score+=Number(arm(a[j+9]))*w+Number(arm(a[j+10]))*(1-w)}if(score>2.05)out.push(...a)}return out}
