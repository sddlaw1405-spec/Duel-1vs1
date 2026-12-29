// Local snapshot replay: never changes match time or server state.
const mix=(a,b,k)=>a+(b-a)*k,angle=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
export function makeReplay(history,events,killer,end,enabled=true,duration=1850){
 if(!killer||!history.length)return null;
 return {end,from:Math.max(history[0].at,end-1650),start:end+480,duration,frames:[...history],events:events.filter(e=>e.atTime>=end-2200&&e.atTime<=end),killer,skipped:!enabled};
}
export function skipReplay(replay){if(replay)replay.skipped=true}
export function sampleReplay(replay,t,allowed){
 if(!allowed||!replay||replay.skipped||t<replay.start||t>=replay.start+replay.duration)return null;
 const at=replay.from+(replay.end-replay.from)*Math.min(1,(t-replay.start)/Math.max(1,replay.duration-150)),frames=replay.frames,idx0=frames.findIndex(q=>q.at>=at),idx=idx0<0?frames.length-1:idx0,A=frames[Math.max(0,idx-1)],B=frames[idx],k=Math.max(0,Math.min(1,(at-A.at)/Math.max(1,B.at-A.at)));
 const players=B.players.map(q=>{let a=A.players.find(v=>v.id===q.id)||q;return {...q,x:mix(a.x,q.x,k),y:mix(a.y,q.y,k),z:mix(a.z,q.z,k),yaw:angle(a.yaw,q.yaw,k),pitch:mix(a.pitch,q.pitch,k)}});
 const killer=players.find(q=>q.id===replay.killer);if(!killer)return null;
 const shot=replay.events.filter(e=>e.kind==='shot'&&e.id===killer.id&&at>=e.atTime&&at-e.atTime<180).at(-1);
 return {players,killer,doors:B.doors,doorAngles:B.doorAngles?.map((q,i)=>mix(A.doorAngles?.[i]??q,q,k)),progress:Math.min(1,(t-replay.start)/replay.duration),shot:shot?1-(at-shot.atTime)/180:0};
}
