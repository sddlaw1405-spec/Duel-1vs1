const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function sample(frames,t){for(let i=1;i<frames.length;i++)if(t<=frames[i][0]){let [a,...v]=frames[i-1],[b,...w]=frames[i],k=ease((t-a)/(b-a));return v.map((x,j)=>x+(w[j]-x)*k)}return frames.at(-1).slice(1)}
// Positions are in first-person camera coordinates. Independent wrists, smooth anticipation,
// palms separate during release and return to weapon after follow-through.
const right=[[0,.22,-.31,-.48],[.14,.20,-.23,-.47],[.35,.30,-.20,-.39],[.49,.33,-.14,-.27],[.58,.08,-.10,-.60],[.72,-.06,-.22,-.66],[.90,.13,-.39,-.45],[1,.22,-.51,-.36]];
const left=[[0,-.16,-.28,-.45],[.14,.01,-.16,-.49],[.29,.10,-.14,-.46],[.45,-.22,-.22,-.43],[.58,-.26,-.33,-.39],[.75,-.19,-.38,-.40],[1,-.22,-.53,-.35]];
export function grenadePose(progress){let t=clamp(progress),r=sample(right,t),l=sample(left,t);return {right:r,left:l,object:[r[0],r[1]+.075,r[2]-.06],rotation:[-.2-.75*Math.sin(t*Math.PI),.40-.9*t,-.22+.35*t],visible:t<.58}}
export function devicePose(progress,defuse=false){let t=clamp(progress),reach=ease(Math.min(1,t*5)),lower=defuse?.0:ease((t-.8)/.2),wave=Math.sin(t*Math.PI*8)*reach;let device=[-.035,-.37+.11*reach-.27*lower,-.51-.025*reach];return {device,right:[device[0]+.15-.035*reach,device[1]+.075+.018*wave,device[2]+.025-.025*wave],left:[device[0]-.17,device[1]-.025,device[2]+.08],rotation:[-.25-.30*lower,0,.03],progress:t}}
