// Authored architectural plans in metres. Walkable rooms are actual hollow buildings,
// not a Boolean carve-out from a solid grid. A room's doors and walls are shared by
// rendering, bullets, bots and player movement.
const R=(name,x,z,w,d,style,entries,props=[],h=3.45)=>({name,x,z,w,d,style,entries,props,h});
const P=(x,z,w,d,h,k)=>[x,z,w,d,h,k];
const O=(side,offset=0,width=2.4,door=false)=>[side,offset,width,door];
export const DISTRICTS={
 oldtown:{theme:'Mediterranean port',sites:[[-7,-1.7],[6,1.2]],rooms:[
 R('Taverna',-8,6,9,7,'stucco',[O('n',1),O('e',-.7,2.1)], [P(-2,-1,1.8,.65,.95,'counter'),P(2,1.8,.9,.9,.78,'table')]),
 R('Bakery',6,-8,8,7,'brickface',[O('s',-1),O('w',1)], [P(2,-1.7,1.75,.65,.94,'counter')]),
 R('Arcade',-9,-9,6.8,5.6,'stucco',[O('s',.2,2.8),O('e',.4,2.5),O('n',-.5)],[],3.7),
 R('Market hall',9,7,6,7,'stucco',[O('w',-1,2.5),O('n',0,2.6)], [P(1.3,1.3,1.4,.8,.85,'counter')])],
 props:[P(-10,-2,2.1,2.1,.68,'fountain'),P(7.5,2.1,1.5,.9,1.1,'crate'),P(-1,0,2.6,1.2,1.45,'garden'),P(2,8,1.3,2,1.1,'marketstall'),P(-2,-7,1.6,2,1.1,'marketstall')],walls:[['z',-1,-3,3,1.4,2.5,'stucco'],['x',3,1,7,3.8,2.3,'stucco']],landmark:'fountain courtyard'},
 dust:{theme:'Dry mountain settlement',sites:[[-8,-4],[8,4]],rooms:[
 R('Guesthouse',-7,7,10,7,'sandface',[O('n',-1,2.6),O('e',1.2,2.5)],[P(-2,1.7,2,.75,.9,'counter')]),
 R('Caravan store',7,-7,9,8,'sandface',[O('s',0,3.1),O('w',-1,2.8),O('e',1,2.4)],[P(2.5,1.6,1.5,1.4,1.15,'crate')]),
 R('Guard post',-12,-9,5,6,'sandface',[O('s'),O('e',0)],[P(-1.3,-1,1.25,1.1,.9,'crate')]),
 R('Workshop',12,7,5,6,'sandface',[O('w',0),O('n',0)],[])],
 props:[P(-8,-5.7,2.1,1.2,1.2,'crate'),P(8,2.2,2.1,1.5,1.35,'crate'),P(0,-2,2.3,2.1,1.7,'sandbarrier'),P(1,8,1,.9,1.3,'barrel')],walls:[['z',-1,-5,2,-1.7,2.7,'sandface'],['x',3,0,6,3,2.6,'sandface']],landmark:'caravan courtyard'},
 foundry:{theme:'Iron works',sites:[[-7,-1],[7,3]],rooms:[
 R('Furnace hall',-6,-3,9,11,'industrial',[O('s',-1,3.2),O('n',1.2,3.2),O('e',2,2.8)],[P(-2,-1,2.1,2,2.1,'furnace'),P(2,-3.2,1.3,1.2,1.2,'machine')],4.7),
 R('Casting shop',7,4,8.5,9,'brickface',[O('n',-.8,3),O('w',1.4,2.6),O('s',1,2.6)],[P(2,1.8,1.6,1.5,1.5,'machine')],4.3),
 R('Control cabin',3,-10,5.5,4,'industrial',[O('s',0),O('e',0)],[P(-1,-.8,1.6,.65,.95,'desk')])],
 props:[P(-9,8,2,1.8,1.3,'crate'),P(8,-5,2.5,1.3,1.2,'machine'),P(0,0,1.2,2.4,1.3,'barrier'),P(-1,9,1.4,2,1,'barrel')],walls:[['x',1,-7,-2,-4.5,2.6,'industrial']],landmark:'furnace and casting hall'},
 factory:{theme:'Machine assembly',sites:[[-8,2],[8,-3]],rooms:[
 R('Assembly floor',-7,2,10,11,'industrial',[O('s',1.5,3.4),O('e',-1,3),O('n',-1,3)],[P(-2.8,-1.9,2,2,1.6,'machine'),P(2,2.9,1.5,1.4,1.2,'machine')],4.8),
 R('Loading shop',7,-5,9,9,'industrial',[O('s',-1,3),O('w',1.7,3),O('n',1.3,3)],[P(2,-2.5,2,1,1.1,'crate')],4.3),
 R('Maintenance',8,8,6,4.5,'brickface',[O('w',0),O('n',0)],[P(1.4,.7,1.4,.7,.95,'desk')])],
 props:[P(0,3,1.4,2.7,1.3,'barrier'),P(-1,-8,2,1.4,1.2,'crate'),P(6,1,1.4,1.1,.9,'barrel')],walls:[['z',-1,-3,2,-.4,2.6,'industrial']],landmark:'assembly line'},
 cargo:{theme:'Container terminal',sites:[[-8,-2],[8,4]],rooms:[
 R('Freight office',-8,7,8,6,'industrial',[O('n',0),O('e',0)],[P(-2,.8,1.6,.8,.9,'desk')]),
 R('Inspection depot',8,-7,10,7,'industrial',[O('s',-1,3.4),O('w',0,3),O('n',1,3)],[P(2,-1.4,1.7,1.3,1.2,'crate')],4.1)],
 props:[P(-9,-7,2.5,5.8,2.65,'blue'),P(-5,-1,2.5,5.5,2.65,'rust'),P(6,7,5,2.5,2.65,'blue'),P(11,1,2.5,5,2.65,'rust'),P(1,-5,2.5,2.4,1.4,'crate'),P(-1,5,2.4,1.4,1.3,'barrier')],walls:[],landmark:'loading lanes and inspection shed'},
 parking:{theme:'Underground car park',sites:[[-8,1],[8,-2]],rooms:[
 R('Security office',-8,8,7.5,5.5,'officewall',[O('n',0),O('e',0)],[P(-2,.6,1.7,.7,.9,'desk')],3.1),
 R('Service garage',8,-8,8,6,'industrial',[O('s',0,3.2),O('w',0,2.4)],[P(1.8,-1.2,1.5,.65,1.2,'cabinet')],3.3)],
 props:[P(-10,-5,1.9,4.1,1.4,'vehicle'),P(-5,1,1.9,4.1,1.4,'vehicle'),P(8,3,1.9,4.1,1.4,'vehicle'),P(12,-2,1.9,4.1,1.4,'vehicle'),P(0,0,2.2,1.1,1.1,'barrier'),P(-1,-8,1.1,1.1,3.2,'pillar'),P(2,7,1.1,1.1,3.2,'pillar')],walls:[['z',-3,-4,4,1.6,2.8,'industrial']],landmark:'parking bays and car ramps'},
 office:{theme:'Administrative suites',sites:[[-7,-2],[7,3]],rooms:[
 R('Conference',-7,-3,9,8,'officewall',[O('s',-1),O('e',1),O('n',0)],[P(-.8,-1,2.8,1.3,.77,'meetingtable'),P(2.7,-2.4,1.2,.65,1.5,'cabinet')],3.05),
 R('Open plan',7,3,10,8,'officewall',[O('n',-1),O('w',1.3),O('s',1.4)],[P(-2,-1.9,1.6,.8,.9,'desk'),P(2.6,1.7,1.7,.8,.9,'desk')],3.15),
 R('Records',6,-9,7.4,4.9,'officewall',[O('s',0),O('w',0)],[P(2,-.8,1.2,.7,1.75,'cabinet')],3.05),
 R('Reception',-6,9,7,4.6,'officewall',[O('n',0),O('e',0)],[P(-1.4,.3,1.8,.65,1.05,'counter')],3.05)],
 props:[P(.1,0,1.7,.8,1.1,'counter'),P(0,6,1.4,.8,.7,'sofa'),P(1.3,-5,1.2,.85,.7,'sofa')],walls:[['z',-1,-2,3,1,2.3,'officewall']],landmark:'conference and reception'},
 metro:{theme:'Underground transit',sites:[[-7,1],[7,-2]],rooms:[
 R('Ticket concourse',-7,6,9,7,'tile',[O('s',0,3),O('e',-1,3),O('n',1,2.6)],[P(-2,1,1.6,.65,1.15,'counter')],3.6),
 R('Staff rooms',8,-8,7.5,6,'tile',[O('s',0),O('w',0)],[P(1.2,-1,1.4,.7,1.45,'cabinet')],3.2),
 R('Kiosk',-8,-7,5,4,'tile',[O('s',0),O('e',0)],[P(-1.2,-.6,1.3,.7,.95,'counter')],3.2)],
 props:[P(10,4,2.8,9.5,3.1,'train'),P(-9,-1,1.7,.8,.95,'bench'),P(5,-2,1.6,.7,.95,'bench'),P(0,-2,1.1,1.1,3.4,'pillar'),P(0,4,1.1,1.1,3.4,'pillar'),P(4,6,.72,.6,1.75,'ticket'),P(5,1,.65,.38,2.4,'display')],walls:[['z',0,-4,4,1.5,3.2,'tile']],landmark:'train and ticket hall'},
 rooftop:{theme:'City rooftop utilities',sites:[[-7,-3],[7,4]],rooms:[
 R('Lift machine room',-7,-5,9,7,'industrial',[O('s',.5,2.8),O('e',1,2.5)],[P(-2,-1.7,1.8,1.5,1.4,'machine')],3.5),
 R('HVAC plant',7,5,8,8,'industrial',[O('n',0,2.8),O('w',-1,2.8),O('s',1,2.4)],[P(2,1.7,2.1,1.6,1.5,'vent')],3.6),
 R('Stair core',-8,8,5,4.5,'brickface',[O('n',0),O('e',0)],[])],
 props:[P(-1,0,2.5,1.8,1.6,'vent'),P(8,-6,2.4,2,1.6,'vent'),P(1,8,2,1.5,1.3,'vent'),P(-10,1,1.7,1.3,1.1,'vent')],walls:[['z',-1,-4,3,-.6,2.6,'industrial']],landmark:'HVAC plant and city skyline'},
 frost:{theme:'Alpine radar outpost',sites:[[-9,-1],[8,5]],rooms:[
 R('Radar operations',-8,-2,10,9,'bunkerwall',[O('s',0,2.8),O('e',1,2.6),O('n',-1,2.6)],[P(-2,-1.8,2.2,.8,1.1,'desk'),P(2,2,1.4,1,1.45,'cabinet')],3.7),
 R('Generator shelter',8,6,9,8,'industrial',[O('w',-1,2.8),O('n',0,2.6),O('s',1,2.6)],[P(2,1.5,2,1.6,1.5,'machine')],4),
 R('Watch cabin',9,-10,6,5,'bunkerwall',[O('w',0),O('s',0)],[])],
 props:[P(-10,7,2.3,2.1,1.2,'rock'),P(-2,2,2,2,1.8,'rock'),P(8,-3,2.3,1.7,1.3,'barrier'),P(0,-10,2.6,2,1.4,'rock')],walls:[['z',1,-3,4,.8,2.7,'bunkerwall']],landmark:'operations bunker and snowy courtyard'},
 overwatch:{theme:'Coastal observation base',sites:[[-20,0],[20,1]],rooms:[
 R('West observation post',-19,-12,10,9,'bunkerwall',[O('s',0,3.2),O('e',0,3.2),O('n',-1,3)],[P(-2,-2,2,.8,1,'desk')],3.9),
 R('East relay post',19,12,10,9,'bunkerwall',[O('n',0,3.2),O('w',0,3.2),O('s',1,3)],[P(2,1.8,2,.8,1,'desk')],3.9),
 R('West checkpoint',-19,12,7,6,'bunkerwall',[O('s',0),O('e',0)],[]),
 R('East checkpoint',19,-12,7,6,'bunkerwall',[O('n',0),O('w',0)],[])],
 props:[P(-20,-2,3,2,1.35,'barrier'),P(20,3.5,3,2,1.35,'barrier'),P(0,0,4,3.5,2.3,'bunker'),P(-8,9,3,2,1.5,'barrier'),P(9,-9,3,2,1.5,'barrier'),P(-9,-10,2.5,2.5,1.3,'rock'),P(9,10,2.5,2.5,1.3,'rock')],walls:[],landmark:'long ridge crossing'}
};

export function compileDistrict(name,p,box,wall,info,doors){
 const plan=DISTRICTS[name],h=p.half;
 const prop=(x,z,w,d,a,k)=>box(x,a/2,z,w,a,d,k);
 function span(axis,c,lo,hi,openings,H,style){
  let thickness=.30;
  const seg=(a,b,y,hh,k=style)=>{if(b-a>.025&&hh>.025)axis==='x'?box(c,y,(a+b)/2,thickness,hh,b-a,k):box((a+b)/2,y,c,b-a,hh,thickness,k)};
  let cursor=lo;
  for(let o of openings.sort((a,b)=>a[0]-b[0])){
   let [center,width,door]=o,l=Math.max(lo,center-width/2),r=Math.min(hi,center+width/2);if(l<cursor+.02||r-l<1.6)continue;
   seg(cursor,l,H/2,H);let clear=2.55;
   if(['stucco','sandface'].includes(style)){for(let i=0;i<8;i++){let a=l+(r-l)*i/8,b=l+(r-l)*(i+1)/8,hh=2.18+.63*Math.sqrt(Math.max(0,1-((i+.5)/4-1)**2));seg(a,b,(H+hh)/2,H-hh,'archstone')}}
   else seg(l,r,(H+clear)/2,H-clear,'lintel');
   if(door)doors.push(axis==='x'?[c,1.25,(l+r)/2,.16,2.5,r-l-.05,'door']: [(l+r)/2,1.25,c,r-l-.05,2.5,.16,'door']);
   cursor=r;
  }seg(cursor,hi,H/2,H);
 }
 const roofs=[];
 for(let room of plan.rooms){
  let {x,z,w,d,h:H,style,entries,props}=room;
  for(let [side,axis,c,lo,hi,base] of [['n','z',z-d/2,x-w/2,x+w/2,x],['s','z',z+d/2,x-w/2,x+w/2,x],['w','x',x-w/2,z-d/2,z+d/2,z],['e','x',x+w/2,z-d/2,z+d/2,z]]){
   let e=entries.filter(a=>a[0]===side).map(a=>[base+a[1],a[2],a[3]]);span(axis,c,lo,hi,e,H,style);
  }
  box(x,H+.10,z,w+.28,.20,d+.28,'ceiling');
  roofs.push({x,z,w,d,h:H,style,name:room.name});
  for(let [a,b,c,e,f,k] of props)prop(x+a,z+b,c,e,f,k);
 }
 for(let w of plan.walls||[]){const [axis,c,lo,hi,at,width,k]=w;span(axis,c,lo,hi,[[at,width,false]],3.1,k)}
 for(let a of plan.props)prop(...a);
 // Two operable doors at the spawn-side exits. Freestanding jambs anchor the
 // gate frames to actual gameplay geometry, rather than floating doors.
 for(let team=0;team<2;team++){let sign=team?-1:1,[x,,z]=info.spawns[team][1],cx=x+(team?-1:1)*(name==='overwatch'?6.8:4.5),cz=sign*(h-5.7);span('z',cz,cx-1.6,cx+1.6,[[cx,2.35,true]],3.0,p.wall)}
 // Continuous side ramp is preserved; all interiors have real entrances.
 let rx=p.r*(h-2.7),run=name==='overwatch'?9:6,deckLength=name==='overwatch'?12:5;
 box(rx,.9,0,3.2,1.8,deckLength,'deck');for(let sign of [-1,1])box(rx,.9,sign*(deckLength/2+run/2),3.2,1.8,run,'ramp',-sign*2);
 info.sites=plan.sites.map(([x,z])=>[x,0,z]);info.buildings=roofs;info.landmark=plan.landmark;info.routePlan=plan;info.upper=1.8;info.indoor=!!p.indoor;
}
