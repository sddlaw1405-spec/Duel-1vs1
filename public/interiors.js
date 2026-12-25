// Original architecture: open room shells, real doorway collision and roof slabs.
// Dimensions are in game units. All pieces use the same simple server/client AABBs.
const pair=(a)=>[...a,...a.map(([x,y,z,w,h,d,k])=>[-x,y,-z,w,h,d,k])];
const box=(x,z,w,d,b,h,k)=>[x,b+h/2,z,w,h,d,k];
function wallSegments(out,x,z,length,axis,base,height,type,openings=[],thick=.3){
 let cursor=-length/2;
 const segment=(lo,hi,b,h,k=type)=>{if(hi-lo<.035||h<.035)return;let c=(lo+hi)/2;out.push(box(x+(axis==='x'?c:0),z+(axis==='z'?c:0),axis==='x'?hi-lo:thick,axis==='z'?hi-lo:thick,b,h,k))};
 for(const o of openings.sort((a,b)=>a.at-b.at)){
  let lo=Math.max(cursor,o.at-o.width/2),hi=Math.min(length/2,o.at+o.width/2);
  if(hi<=lo)continue;segment(cursor,lo,base,height);
  if(o.sill)segment(lo,hi,base,o.sill);
  segment(lo,hi,base+o.top,height-o.top,'lintel');
  const baseFrame=base+(o.sill||0);const frameH=o.top-(o.sill||0);for(let edge of [lo,hi]){let c=edge+(edge===lo?-.025:.025);out.push(box(x+(axis==='x'?c:0),z+(axis==='z'?c:0),axis==='x'?.09:thick+.08,axis==='z'?.09:thick+.08,baseFrame,frameH,'doorframe'));}if(o.sill)segment(lo,hi,base+o.sill-.055,.055,'doorframe');
  cursor=hi;
 }
 segment(cursor,length/2,base,height);
}
export function roomShell(a,map){
 let [x,y,z,w,h,d,k]=a,b=y-h/2,thick=map==='metro'?.22:.36,roof=.22,wallHeight=h-roof;
 let material={foundry:'steelwall',dust:'masonry',frost:'bunkerwall',rooftop:'cladwall',metro:'trainwall',overwatch:'bunkerwall'}[map]||'officewall';
 let out=[],door={at:0,width:Math.min(2.45,(w<d?w:d)*.60),top:Math.min(2.35,wallHeight-.16),sill:0};
 for(let side of [-1,1]){
  let alongZ=d>=w,window={at:0,width:Math.min(2.1,(alongZ?d:w)*.4),top:Math.min(2.2,wallHeight-.12),sill:1.04};
  let sideDoor={...door,width:Math.min(2.3,(alongZ?d:w)*.45)};
  let longOpen=map==='metro'||map==='dust'||map==='foundry'?[sideDoor]:[window];
  wallSegments(out,x,z+side*(d-thick)/2,w,'x',b,wallHeight,material,alongZ?[door]:longOpen,thick);
  wallSegments(out,x+side*(w-thick)/2,z,d-thick*2,'z',b,wallHeight,material,alongZ?longOpen:[door],thick);
 }
 // The roof is real, rather than a decoration; elevated routes keep collision.
 out.push(box(x,z,w,d,b+h-roof,roof,'deck'));
 if(map==='metro')for(let s of [-1,1])for(let end of [-1,1])out.push(box(x+s*(w/2-.55),z+end*d*.28,.43,Math.min(2.8,d*.22),b,.48,'bench'));
 return out;
}
export function rebuildInteriors(maps){
 const eligible=(name,a)=>{let [x,y,z,w,h,d,k]=a;
  if(y-h/2>.05||Math.min(w,d)<3.8||h<3||h>7)return false;
  return ({foundry:['rust','blue'],dust:['house'],frost:['bunker'],rooftop:['penthouse'],metro:['train'],overwatch:['wall']}[name]||[]).includes(k);
 };
 for(let [name,map] of Object.entries(maps)){
  let next=[];
  for(const a of map)next.push(...(eligible(name,a)?roomShell(a,name):[a]));
  // The office wings get additional room divisions with real door gaps.
  if(name==='office'){
   const room=[];for(let floor of [0,3.36]){
    wallSegments(room,-14,-9,10,'x',floor,3,'officewall',[{at:-3,width:1.55,top:2.2,sill:1.02},{at:0,width:2.5,top:2.3,sill:0},{at:3,width:1.55,top:2.2,sill:1.02}],.28);
    wallSegments(room,14,9,10,'x',floor,3,'officewall',[{at:-3,width:1.55,top:2.2,sill:1.02},{at:0,width:2.5,top:2.3,sill:0},{at:3,width:1.55,top:2.2,sill:1.02}],.28);
    room.push(box(-18,-12,1.0,2.4,floor,.82,'bench'),box(18,12,1.0,2.4,floor,.82,'bench'));
   }
   next.push(...room);
  }
  map.splice(0,map.length,...next);
 }
}
