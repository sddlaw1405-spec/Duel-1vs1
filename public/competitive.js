// Original competitive layouts. Each site has distinct building footprints, bends and route widths.
// Blocks: x,z,width,depth,height,material. Partitions: axis,constant,lo,hi,open-center,width.
const layouts={
 oldtown:{half:19,wall:'masonry',r:1,spawnX:[-3,3],buildings:[[-8,-7,7,9,7,'lime'],[6,-9,6,6,8,'lime'],[-5,7,6,7,6,'lime'],[7,4,5,8,7,'lime'],[0,-1,3,3,2.1,'fountain']],partitions:[['z',-5,-3,8,1,3.8],['x',-3,1,10,5,3],['z',9,-2,7,3,3.2]],cover:[[-11,3,2,2,1.3,'crate'],[4,-1,2.8,1.5,1.25,'barrier']]},
 dust:{half:19,wall:'masonry',r:-1,spawnX:[3,-3],buildings:[[8,-8,7,8,6,'lime'],[-5,-8,5,7,5.5,'lime'],[5,7,6,8,7,'lime'],[-4,3,5,6,6,'lime'],[0,-1,2.5,2.5,1.9,'crate']],partitions:[['z',-3,-1,9,3,3.4],['x',3,2,11,7,3.6],['z',10,-9,3,-4,3.4]],cover:[[11,1,2.2,3,1.4,'crate'],[-9,-1,2.6,1.7,1.25,'barrier']]},
 foundry:{half:17,wall:'steelwall',r:-1,spawnX:[-2,2],buildings:[[5,-7,6,8,5.3,'steelwall'],[-4,-7,5,5,4.7,'cladwall'],[6,5,5,7,5.5,'steelwall'],[-4,5,5,7,4.5,'machine']],partitions:[['z',-2,-1,10,2.8,3.4],['x',1,3,12,8,3.2],['z',9,-5,9,3.5,3.2]],cover:[[10,0,2,3,1.2,'blue'],[-7,1,2,2,1.25,'crate']]},
 factory:{half:18,wall:'steelwall',r:1,spawnX:[-3,2],buildings:[[-7,-8,7,7,5.4,'steelwall'],[4,-6,5,8,4.5,'cladwall'],[-6,5,7,8,5,'steelwall'],[4,6,5,5,4,'machine']],partitions:[['x',-1,-12,1,-5,3.2],['z',1,-11,7,-5,3.8],['z',10,-6,6,1,3.4]],cover:[[-10,1,2.4,1.6,1.2,'machine'],[8,1,2,1.5,1.4,'crate']]},
 cargo:{half:19,wall:'steelwall',r:1,spawnX:[3,-3],buildings:[[-8,-8,3.5,9,2.9,'blue'],[2,-8,8,3,2.9,'rust'],[-6,4,8,3.5,2.9,'rust'],[5,6,3.5,9,2.9,'blue'],[-9,9,3,3,2.5,'crate']],partitions:[['z',-3,-10,5,-4,3.2],['x',2,1,11,5,3.3],['z',10,-5,8,0,3.6]],cover:[[-10,-1,1.8,2,1.3,'crate'],[6,-1,1.8,2,1.4,'crate']]},
 parking:{half:18,wall:'cladwall',r:1,indoor:true,spawnX:[-3,2],buildings:[[-7,-8,5,6,3.3,'cladwall'],[5,-8,4,7,3.2,'cladwall'],[-5,6,5,7,3.3,'cladwall'],[4,5,3,5,3.4,'cladwall']],partitions:[['x',-1,-11,0,-6,3.3],['z',1,-11,5,-4,3.8],['z',10,-6,6,1,3.6]],cover:[[-10,0,2.2,4,1.4,'vehicle'],[0,-3,2.2,3.8,1.4,'vehicle'],[8,1,2,3.5,1.4,'vehicle']]},
 office:{half:17,wall:'officewall',r:-1,indoor:true,spawnX:[2,-2],buildings:[[6,-8,6,6,3.4,'officewall'],[-4,-7,5,6,3.4,'officewall'],[6,5,5,7,3.4,'officewall'],[-3,5,5,5,3.4,'officewall']],partitions:[['z',-2,-7,10,0,3.2],['x',1,2,11,7,3.2],['z',10,-5,10,4,3.4]],cover:[[9,0,2.1,1.3,1,'desk'],[-6,1,1.5,1.5,1.2,'cabinet']]},
 metro:{half:18,wall:'tile',r:-1,indoor:true,spawnX:[3,-3],buildings:[[6,-7,3.5,10,3.1,'train'],[-4,-7,4,7,4,'tile'],[4,6,3.5,10,3.1,'train'],[-4,4,5,6,4,'tile']],partitions:[['z',-1,-7,11,0,3.8],['x',1,2,11,7,3.4],['z',10,-7,10,1,3.4]],cover:[[10,0,1.3,2,1.15,'bench'],[-7,0,1.5,1.8,1.2,'cabinet']]},
 rooftop:{half:17,wall:'cladwall',r:1,spawnX:[-2,2],buildings:[[-7,-6,5,8,4.2,'penthouse'],[4,-7,5,6,4.2,'penthouse'],[-6,5,7,6,4.3,'penthouse'],[4,6,5,7,4.0,'penthouse']],partitions:[['x',-1,-10,2,-5,3.2],['z',2,-10,6,-5,3.2],['z',10,-5,7,1,3.3]],cover:[[-10,1,2.5,2,1.35,'vent'],[7,0,2,2.6,1.2,'vent']]},
 frost:{half:21,wall:'bunkerwall',r:-1,spawnX:[2,-3],buildings:[[8,-9,7,8,4.3,'bunker'],[-5,-8,6,7,4.7,'bunker'],[7,7,7,8,4.2,'bunker'],[-4,5,5,7,4.3,'bunker'],[0,-1,2,2,2.5,'radar']],partitions:[['z',-3,-2,13,4,3.8],['x',2,2,13,8,3.5],['z',11,-8,10,5,4]],cover:[[12,0,2.8,3,1.4,'rock'],[-10,0,2.4,2,1.5,'rock']]},
 overwatch:{half:36,wall:'bunkerwall',r:1,spawnX:[-5,5],buildings:[[-13,-16,10,11,5,'bunker'],[8,-17,9,9,5.3,'bunker'],[-13,14,9,11,5,'bunker'],[9,15,9,11,5.4,'bunker'],[-3,-3,3,5,2.1,'barrier'],[5,5,3,5,2.2,'barrier']],partitions:[['x',-4,-23,-5,-12,6],['z',3,-17,0,-9,5],['z',22,-11,16,6,6]],cover:[[-20,0,3,4,1.6,'barrier'],[17,0,3,4,1.6,'barrier']]}
};
export const MAPS={},MAP_INFO={},DOORS={};
for(const [name,p] of Object.entries(layouts)){
 let h=p.half,b=[],doors=[];MAPS[name]=b;DOORS[name]=doors;
 let sp=h-3,spawns=p.spawnX.map((x,team)=>[-1,0,1].map(n=>[x+n*1.6,0,(team?-1:1)*sp]));MAP_INFO[name]={half:h,spawn:sp,spawns,upper:1.8,scale:name==='overwatch'?1:.75,sites:[[-h*.65,0,0],[h*.65,0,0]],indoor:!!p.indoor};
 const box=(x,y,z,w,a,d,t=p.wall,extra)=>{if(w>0&&a>0&&d>0)b.push([x,y,z,w,a,d,t,...(extra===undefined?[]:[extra])])};
 const solid=(x,z,w,d,a,t)=>box(x,a/2,z,w,a,d,t);
 const wall=(axis,c,min,max,opening,width,door=false,height=p.indoor?4.5:3.6)=>{
  const segment=(lo,hi,y=height/2,k=height,type=p.wall)=>axis==='x'?box(c,y,(lo+hi)/2,.4,k,hi-lo,type):box((lo+hi)/2,y,c,hi-lo,k,.4,type);
  if(opening===undefined){segment(min,max);return}
  let l=opening-width/2,r=opening+width/2;segment(min,l);segment(r,max);if(['oldtown','dust'].includes(name)){for(let i=0;i<12;i++){let lo=l+i*width/12,hi=l+(i+1)*width/12,u=(i+.5)/6-1,y=2.15+.88*Math.sqrt(1-u*u);segment(lo,hi,(height+y)/2,height-y,'archstone')}}else segment(l,r,(height+2.65)/2,height-2.65,'lintel');
  if(door)doors.push(axis==='x'?[c,1.26,opening,.16,2.52,width-.06,'door']:[opening,1.26,c,width-.06,2.52,.16,'door']);
 };
 const borderH=p.indoor?7.4:5.5;for(let s of [-1,1]){wall('x',s*h,-h,h,undefined,0,false,borderH);wall('z',s*h,-h,h,undefined,0,false,borderH)}
 // Both teams begin behind cover with two side exits. No direct mid sightline.
 for(let team=0;team<2;team++){let s=team?-1:1,x=p.spawnX[team];solid(x,s*(h-5.7),name==='overwatch'?10:6.4,.48,3.3,p.wall);}
 for(let a of p.buildings){let [x,z,w,d,height,type]=a;if(['officewall','tile','penthouse'].includes(type)||(['foundry','factory'].includes(name)&&type==='steelwall')){let sw=Math.min(2.5,w-.7),sd=Math.min(2.7,d-.7);wall('z',z-d/2,x-w/2,x+w/2,x,sw,false,height);wall('z',z+d/2,x-w/2,x+w/2,x,sw,false,height);wall('x',x-w/2,z-d/2,z+d/2,undefined,0,false,height);wall('x',x+w/2,z-d/2,z+d/2,z,sd,false,height);box(x,height+.13,z,w,.26,d,'ceiling')}else solid(...a)}for(let a of p.cover)solid(...a);
 if(name==='oldtown'){
  // Covered market alley connects the courtyard to the western lane; solid columns and roof.
  box(-10.8,3.83,1.3,4.0,.3,5.0,'ceiling');
  for(let z of [-1,3.6])box(-12.6,1.86,z,.46,3.72,.46,'pillar');
  // Stone room with three exits at the south-west corner.
  wall('z',-13.2,-16,-11.2,-13.6,2.4,false,3.8);
  wall('z',-9.2,-16,-11.2,-13.6,2.4,false,3.8);
  wall('x',-16,-13.2,-9.2,-11.2,2.3,false,3.8);
  box(-13.6,3.95,-11.2,4.8,.3,4,'ceiling');
 }

 for(let [i,a] of p.partitions.entries())wall(...a,i<2);
 // A raised lane with continuous inclined approaches, never staircase steps.
 let x=p.r*(h-2.7),w=3.2,top=1.8,deckLength=name==='overwatch'?12:5,run=6;
 box(x,top/2,0,w,top,deckLength,'deck');
 for(let s of [-1,1])box(x,top/2,s*(deckLength/2+run/2),w,top,run,'ramp',-s*2);
 // architecture: clear sky or complete enclosed shell, and protected alcoves rather than free-floating roofs.
 if(p.indoor)box(0,7.23,0,2*h+.4,.26,2*h+.4,'ceiling');
}
export const MAP_NAMES={foundry:'The Foundry',dust:'Dust District',frost:'Frost',rooftop:'Rooftop',metro:'Metro',overwatch:'Overwatch',office:'Office',factory:'Factory',oldtown:'Old Town',parking:'Parking',cargo:'Cargo'};
const cache=new Map();
export function collisionMap(name,closed=[]){const key=name+':'+closed.map(Number).join('');if(!cache.has(key))cache.set(key,[...MAPS[name],...DOORS[name].filter((_,i)=>closed[i])]);return cache.get(key)}
