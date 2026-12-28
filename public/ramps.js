// Axis-aligned continuous wedge; b[7] = signed axis (1 = X, 2 = Z).
export const isRamp=b=>b[6]==='ramp';
export function topAt(b,x,z){if(!isRamp(b))return b[1]+b[4]/2;let axis=Math.abs(b[7])===1?0:2,c=axis===0?x:z;return b[1]-b[4]/2+b[4]*Math.max(0,Math.min(1,.5+Math.sign(b[7])*(c-b[axis])/b[axis+3]));}
export function rampPlane(b){let axis=Math.abs(b[7])===1?0:2,s=Math.sign(b[7])*b[4]/b[axis+3];return {axis,s,intercept:b[1]-s*b[axis]};}
// Clip a segment to the convex wedge (including its sloped top).
export function rampRay(o,d,b,pad=0){let a=rampPlane(b),min=0,max=1,normal=null;
 const clip=(v,k,n)=>{if(Math.abs(k)<1e-10)return v<=0;if(k<0){let t=-v/k;if(t>min){min=t;normal=n}}else max=Math.min(max,-v/k);return min<=max};
 for(let i=0;i<3;i++){let lo=b[i]-b[i+3]/2-pad,hi=b[i]+b[i+3]/2+pad,n=[0,0,0];n[i]=-1;if(!clip(lo-o[i],-d[i],n))return null;n=[0,0,0];n[i]=1;if(!clip(o[i]-hi,d[i],n))return null}
 let n=[0,1,0];n[a.axis]=-a.s;let len=Math.hypot(...n);n=n.map(v=>v/len);
 if(!clip(o[1]-a.s*o[a.axis]-a.intercept-pad*len,d[1]-a.s*d[a.axis],n))return null;
 return {t:min,normal:normal||n};
}
export function rampMesh(b,color,material=1){let [x,y,z,w,h,d]=b,low=y-h/2,pts=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],bottom=pts.map(([x,z])=>[x,low,z]),top=pts.map(([x,z])=>[x,topAt(b,x,z),z]),out=[];
 function tri(a,b,c){let u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(l<1e-8)return;for(let p of [a,b,c])out.push(...p,...n.map(x=>x/l),color[0]+material*2,color[1],color[2])}
 tri(top[0],top[2],top[1]);tri(top[0],top[3],top[2]);for(let i=0;i<4;i++){let j=(i+1)%4;tri(bottom[i],bottom[j],top[j]);tri(bottom[i],top[j],top[i])}return out;
}
