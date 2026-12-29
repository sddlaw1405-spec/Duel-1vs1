export const DOOR_SECONDS=.68,DOOR_STEPS=24;
const clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
export function doorPose(b,amount,sign=1){let [x,y,z,w,h,d]=b,wide=w>=d,length=wide?w:d,thickness=wide?d:w,base=wide?0:Math.PI/2,angle=base+Math.PI/2*clamp(amount)*sign,hx=x-Math.cos(base)*length/2,hz=z-Math.sin(base)*length/2;return {x:hx+Math.cos(angle)*length/2,y,z:hz+Math.sin(angle)*length/2,hx,hz,length,h,thickness,angle,yaw:-angle}}
export function doorSegments(b,amount,sign=1){let t=clamp(amount);if(t===0)return [b];let p=doorPose(b,t,sign),c=Math.cos(p.angle),s=Math.sin(p.angle),n=10,l=p.length/n,out=[];for(let i=0;i<n;i++){let k=(i+.5)*l;out.push([p.hx+c*k,p.y,p.hz+s*k,Math.abs(c)*l+Math.abs(s)*p.thickness,p.h,Math.abs(s)*l+Math.abs(c)*p.thickness,'door'])}return out}
export const quantizeDoor=v=>Math.round(clamp(v)*DOOR_STEPS)/DOOR_STEPS;
export function doorBlocked(b,amount,sign,players){return doorSegments(b,quantizeDoor(amount),sign).some(v=>players.some(p=>p.hp>0&&p.y<v[1]+v[4]/2&&p.y+1.65>v[1]-v[4]/2&&Math.abs(p.x-v[0])<v[3]/2+.37&&Math.abs(p.z-v[2])<v[5]/2+.37))}
export function advanceDoor(b,amount,target,dt,players,sign=1){let next=clamp(amount+Math.sign(target-amount)*Math.min(Math.abs(target-amount),dt/DOOR_SECONDS));if(next!==amount&&doorBlocked(b,next,sign,players))return {amount,target:target===0?1:target};return {amount:next,target}}
