// Original blockouts. Each plan is authored independently; all solids are shared by client and server.
const plans={
 foundry:{h:24,k:'steelwall',rooms:[[-13,-11,11,12], [12,-8,12,15],[-12,10,13,11],[11,13,12,9]],walls:[['x',-3,-22,5,-11],['z',0,-8,22,8],['z',-16,-5,5,0],['x',5,4,10,7]],deck:[-12,10,9,7,'x'],props:[[1,-12,4,2,'machine'],[4,10,3,2,'crate']]},
 dust:{h:25,k:'masonry',rooms:[[-14,-13,10,12],[10,-12,14,9],[-11,10,15,12],[15,11,10,13]],walls:[['z',-3,-24,-4,-14],['z',1,0,24,13],['x',4,-9,0,-5]],deck:[15,11,7,9,'z'],props:[[-1,-10,2,2,'fountain'],[4,14,3,2,'crate']]},
 frost:{h:30,k:'bunkerwall',rooms:[[-17,-16,15,12],[15,-14,16,13],[-17,14,13,15],[17,17,14,12]],walls:[['x',-5,-28,8,-12],['x',6,-8,28,12],['z',-6,-10,5,-2]],deck:[-17,14,9,9,'z'],props:[[0,0,5,4,'radar'],[15,0,3,3,'rock'],[-15,0,3,3,'rock']]},
 rooftop:{h:24,k:'cladwall',rooms:[[-13,-11,12,10],[13,-13,11,12],[-12,12,10,13],[12,10,13,10]],walls:[['z',-1,-23,5,-7],['z',6,1,23,11],['x',-3,-7,7,0]],deck:[12,10,9,7,'x'],props:[[-2,-8,3,2,'vent'],[3,12,3,2,'vent']]},
 metro:{h:25,k:'tile',rooms:[[-14,-13,11,11],[14,12,11,13],[-14,12,10,12],[14,-12,10,14]],walls:[['x',-4,-23,9,-14],['x',5,-9,23,13],['z',0,-12,-6,-9]],deck:[-14,12,7,8,'z'],props:[[-.5,-11,3,12,'train'],[.5,12,3,11,'train']]},
 overwatch:{h:36,k:'bunkerwall',rooms:[[-24,-22,13,12],[23,-21,14,12],[-23,21,14,12],[24,22,13,12]],walls:[['x',-12,-34,8,-10],['x',12,-8,34,10],['z',-27,-9,9,0],['z',27,-9,9,0]],deck:[-23,21,9,8,'z'],props:[[0,-19,4,2,'barrier'],[0,19,4,2,'barrier'],[-24,0,4,3,'rock'],[24,0,4,3,'rock']]},
 office:{h:23,k:'officewall',rooms:[[-12,-11,12,12],[12,-10,12,13],[-12,11,12,12],[12,11,12,12]],walls:[['z',-2,-22,3,-8],['z',3,-3,22,8],['x',0,-18,-4,-11],['x',3,6,17,11]],deck:[-12,11,9,8,'z'],props:[[0,-9,3,1.3,'desk'],[0,10,3,1.3,'desk']]},
 factory:{h:26,k:'steelwall',rooms:[[-15,-13,13,13],[14,-10,13,16],[-13,14,14,10],[15,15,11,12]],walls:[['z',0,-25,2,-11],['x',4,4,25,15],['z',-8,-7,5,-1]],deck:[14,-10,10,9,'z'],props:[[0,-13,4,3,'machine'],[-7,1,3,3,'machine'],[7,10,3,3,'machine']]},
 oldtown:{h:25,k:'masonry',rooms:[[-14,-12,11,13],[12,-14,13,11],[-13,12,14,11],[14,12,11,14]],walls:[['x',-3,-24,5,-12],['z',6,2,24,14],['z',-5,-8,3,-2]],deck:[-13,12,9,8,'x'],props:[[1,-12,3,2,'crate'],[4,1,3,3,'fountain']]},
 parking:{h:25,k:'cladwall',rooms:[[-15,-11,11,15],[13,-14,13,10],[-13,12,14,12],[14,12,12,13]],walls:[['z',0,-24,4,-10],['z',2,-2,24,12],['x',-4,-15,-4,-9]],deck:[14,12,9,9,'z'],props:[[0,-12,3,5,'vehicle'],[-3,12,3,5,'vehicle'],[9,1,2,4,'vehicle']]},
 cargo:{h:27,k:'steelwall',rooms:[[-16,-12,12,16],[15,-14,13,11],[-14,14,15,12],[16,13,12,15]],walls:[['x',-4,-25,3,-14],['x',6,-3,25,12],['z',-3,-16,-7,-11]],deck:[-14,14,10,8,'z'],props:[[1,-15,3,6,'blue'],[2,13,3,6,'rust'],[-9,0,3,2,'crate']]}
};
export const MAPS={},MAP_INFO={},DOORS={};
for(const [name,p] of Object.entries(plans)){
 const {h,k}=p,b=[],doors=[];MAPS[name]=b;DOORS[name]=doors;MAP_INFO[name]={half:h,spawn:h-3,upper:3.12};
 const box=(x,y,z,w,a,d,t=k)=>{if(w>0&&a>0&&d>0)b.push([x,y,z,w,a,d,t])};
 const line=(axis,c,min,max,gap=null,height=3.12,base=0,door=false,high=false)=>{
  const segment=(lo,hi)=>axis==='x'?box(c,base+height/2,(lo+hi)/2,.4,height,hi-lo):box((lo+hi)/2,base+height/2,c,hi-lo,height,.4);
  if(gap==null){segment(min,max);return}
  let l=Math.max(min,gap-1.6),r=Math.min(max,gap+1.6);segment(min,l);segment(r,max);if(r-l>2.6&&!high){if(axis==='x')box(c,base+2.78,(l+r)/2,.4,.68,r-l,'lintel');else box((l+r)/2,base+2.78,c,r-l,.68,.4,'lintel');if(door)doors.push(axis==='x'?[c,base+1.18,(l+r)/2,.18,2.36,r-l-.1,'door']: [(l+r)/2,base+1.18,c,r-l-.1,2.36,.18,'door'])}
 };
 line('x',-h,-h,h,null,5);line('x',h,-h,h,null,5);line('z',-h,-h,h,null,5);line('z',h,-h,h,null,5);
 for(let [i,[x,z,w,d]] of p.rooms.entries()){
  const vertical=x===p.deck[0]&&z===p.deck[1],vx=vertical&&p.deck[4]==='x',vz=vertical&&p.deck[4]==='z';
  line('x',x-w/2,z-d/2,z+d/2,vx?z:z+(i%2?.8:-.8),3.12,0,i===0,vx);
  line('x',x+w/2,z-d/2,z+d/2,vx?z:z-(i%2?.8:-.8),3.12,0,i===1,vx);
  line('z',z-d/2,x-w/2,x+w/2,vz?x:x+(i%2?1:-1),3.12,0,false,vz);
  line('z',z+d/2,x-w/2,x+w/2,vz?x:x-(i%2?1:-1),3.12,0,false,vz);
  // Ceiling is solid except in the selected vertical atrium.
  if((x!==p.deck[0]||z!==p.deck[1])&&name!=='dust'&&name!=='overwatch')box(x,3.27,z,w,.3,d,'ceiling');
  if(!vertical){
   let theme=name==='office'?'desk':name==='factory'||name==='foundry'?'machine':name==='parking'?'vehicle':name==='cargo'?'blue':name==='frost'?'barrier':name==='rooftop'?'vent':name==='metro'?'bench':'crate';
   let ph=theme==='machine'?1.8:theme==='vehicle'?1.35:theme==='bench'?.7:1.3;
   box(x+(i%2?1.8:-1.8),ph/2,z+(i%2?-1.8:1.8),theme==='vehicle'?2.0:1.6,ph,theme==='vehicle'?3.5:1.2,theme);
   if(name==='office')box(x-w/2+.72,1.05,z+d/2-1.6,1.1,2.1,2.2,'cabinet');
   if(['factory','cargo','foundry'].includes(name))box(x+w/2-.85,.95,z-d/2+1.2,1.2,1.9,1.5,'crate');
 }
 }
 for(let a of p.walls)line(...a);
 const [x,z,W,D,axis]=p.deck,top=3.12,w=axis==='x'?3.4:W,d=axis==='z'?3.4:D;
 // A raised deck with two independent staircases, within the room footprint.
 box(x,top-.12,z,w,.24,d,'deck');
 if(name==='office'){box(x,6.52,z,W,.24,D,'ceiling');box(x-W/2,4.68,z,.28,3.12,D,'officewall');box(x+W/2,4.68,z,.28,3.12,D,'officewall');}
 const stair=(sign)=>{for(let i=0;i<13;i++){let rise=.24*(i+1),off=(axis==='x'?w:d)/2+(13-i-.5)*.49;
  if(axis==='x')box(x+sign*off,rise/2,z,.49,rise,2.5,'stair');else box(x,rise/2,z+sign*off,2.5,rise,.49,'stair')
 }};stair(-1);stair(1);
 if(axis==='x'){box(x,top+.48,z-d/2,w,.96,.16,'rail');box(x,top+.48,z+d/2,w,.96,.16,'rail')}
 else{box(x-w/2,top+.48,z,.16,.96,d,'rail');box(x+w/2,top+.48,z,.16,.96,d,'rail')}
 for(let [x,z,w,d,t] of p.props){let ht=t==='train'?3.1:t==='radar'?3.6:t==='vehicle'?1.5:t==='machine'?2.4:1.45;box(x,ht/2,z,w,ht,d,t)}
}
export const MAP_NAMES={foundry:'The Foundry',dust:'Dust District',frost:'Frost',rooftop:'Rooftop',metro:'Metro',overwatch:'Overwatch',office:'Office',factory:'Factory',oldtown:'Old Town',parking:'Parking',cargo:'Cargo'};
const cache=new Map();
export function collisionMap(name,closed=[]){const key=name+':'+closed.map(Number).join('');if(!cache.has(key))cache.set(key,[...MAPS[name],...DOORS[name].filter((_,i)=>closed[i])]);return cache.get(key)}
