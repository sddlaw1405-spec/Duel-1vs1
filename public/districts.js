// Original authored floorplans. Dimensions are in game metres. The room network,
// solid slabs and ramps are identical on client/server; dressing is separate.
const R=(name,x,z,w,d,style,entries,props=[],h=3.45)=>({name,x,z,w,d,style,entries,props,h});
const P=(x,z,w,d,h,k)=>[x,z,w,d,h,k];
const O=(side,offset=0,width=2.1,door=false)=>[side,offset,width,door];
export const ARCHIVED_MAPS=['dust','frost','rooftop','factory','parking','cargo'];
export const DISTRICTS={
 oldtown:{theme:'Hillside port quarter',landmark:'Market square and vaulted passage',sites:[[-8,-.4],[7,1.8]],rooms:[
  R('Harbour inn',-8,6,9,7,'stucco',[O('n',1.8,2.1,true),O('e',-.6,2.1)],[P(-2,-.8,1.9,.65,.95,'counter'),P(1.7,1.8,.85,.85,.76,'table')],3.7),
  R('Chapel passage',-5,-8,6,7,'stucco',[O('s',-1,2.2),O('n',.7,2.1),O('w',.5,2.1)],[],4.5),
  R('Merchant house',6,-8,8,7,'brickface',[O('s',-1.6,2.2,true),O('w',1,2.1)],[P(2,-1.7,1.6,.7,.95,'counter')],3.8),
  R('Market arcade',8,7,6,6,'stucco',[O('n',-.5,2.8),O('w',-.7,2.4)],[P(1.5,1.5,1.2,.7,.95,'counter')],3.4)],
  props:[P(-9,-2,1.6,1.6,.68,'fountain'),P(9.8,2.0,1.3,.9,1.1,'crate'),P(-.6,.5,1.3,2.7,1.6,'garden'),P(1,8,1.4,1.6,1.0,'marketstall')],
  walls:[['z',-3,-11.8,-8,-10,2.4,'stucco'],['z',3,2,14,5,2.6,'stucco'],['x',-1,-11,-4,-7,2.5,'stucco'],['x',2,3,11,7,2.4,'brickface']],
  elevation:{x:-13.65,z:0,w:1.9,run:4.8,deck:3.8,h:1.55},spawnCover:['stucco',6.3]},
 office:{theme:'Municipal headquarters',landmark:'Two-storey atrium and meeting suites',sites:[[-7,-1.2],[7,1.3]],rooms:[
  R('Meeting suite',-8,-4,8,8,'officewall',[O('s',.8,2.1),O('e',1.5,2,true),O('n',-1.2,2.1)],[P(-.8,-1,2.6,1.2,.77,'meetingtable'),P(-2.2,2.4,1.2,.6,1.55,'cabinet')],3.1),
  R('Staff office',8,4,8,8,'officewall',[O('n',-1,2.1),O('w',-1.4,2.1,true),O('s',1,2.1)],[P(-1.6,1.8,1.6,.8,.93,'desk'),P(1.7,-2,1.6,.75,.93,'desk')],3.1),
  R('Archives',7,-8,7,5,'officewall',[O('s',-1.5,2.1),O('w',0,2.1)],[P(1.8,-.7,1.25,.7,1.7,'cabinet')],3.1),
  R('Reception',-7,8,7,5,'officewall',[O('n',0,2.1),O('e',0,2.1)],[P(-1.5,.4,1.9,.65,1.05,'counter')],3.1)],
  props:[P(2.7,1.2,1.2,.8,1.15,'counter'),P(2.7,-3,1.2,.8,.72,'sofa')],
  walls:[['z',3,-13,-4,-8,2.2,'officewall'],['z',-3,4,13,9,2.2,'officewall']],
  elevation:{x:-1,z:0,w:3.0,run:7.5,deck:4.0,h:2.8},spawnCover:['officewall',4.8]},
 foundry:{theme:'Steel casting plant',landmark:'Furnace bay and raised loading gallery',sites:[[-7,1],[8,-1]],rooms:[
  R('Furnace bay',-8,-3,9,10,'industrial',[O('s',-1,3.0,true),O('e',1.6,2.8),O('n',.7,2.8)],[P(-2,-1.5,2.1,2.0,2.2,'furnace'),P(2,-3.1,1.4,1.1,1.25,'machine')],4.6),
  R('Casting hall',8,3,9,10,'brickface',[O('n',1,3,true),O('w',-1.3,2.7),O('s',-.8,2.7)],[P(2,1.9,1.6,1.5,1.5,'machine')],4.6),
  R('Control cabin',8,-10.5,5,4.0,'industrial',[O('s',-.6,2.1),O('e',0,2.1)],[P(1.2,-.8,1.6,.65,.95,'desk')],3.2),
  R('Tool storage',-8,10,7,4.5,'industrial',[O('e',0,2.1),O('n',0,2.4)],[P(-1,.5,1.3,.7,1.5,'cabinet')],3.4)],
  props:[P(-7,3.5,1.5,1.3,1.1,'crate'),P(8,-4,2,1.3,1.2,'machine'),P(0,0,1.3,1.8,1.3,'barrier'),P(2,9,1.3,1.3,1,'barrel')],
  walls:[['z',-6,-3,8,1.4,2.8,'industrial'],['z',6,-8,3,-1.5,2.7,'industrial']],
  elevation:{x:13.9,z:0,w:2.8,run:6.2,deck:4.4,h:2.2},spawnCover:['industrial',7.0]},
 metro:{theme:'Underground commuter station',landmark:'Island platform, service passage and ticket hall',sites:[[-8,1],[4,1]],rooms:[
  R('Ticket hall',-7,8,9,6.6,'tile',[O('n',-.5,2.8,true),O('e',-.5,2.5),O('s',1,2.5)],[P(-2,1,1.8,.65,1.15,'counter')],3.7),
  R('Staff corridor',-8,-8,8,6,'tile',[O('s',.5,2.2,true),O('e',-1,2.1)],[P(-2,-1,1.3,.7,1.5,'cabinet')],3.2),
  R('Service depot',8,-9,8,6.5,'tile',[O('s',-2.7,2.1),O('w',.8,2.3)],[P(2,-1.9,1.2,.7,1.5,'cabinet')],3.4),
  R('Transit kiosk',8,9,5.5,5,'tile',[O('n',0,2.2),O('w',0,2.1)],[P(1.2,1,1.3,.65,1,'counter')],3.1)],
  props:[P(8,0,2.8,10.8,3.05,'train'),P(-6,-.6,1.6,.75,.95,'bench'),P(2.7,-5,.8,.8,3.5,'pillar'),P(2.7,5,.8,.8,3.5,'pillar'),P(-2,6,.72,.6,1.75,'ticket'),P(-3,-4,.65,.38,2.4,'display')],
  walls:[['z',3,-11.8,-4,-9,2.6,'tile'],['z',-3,4,14,11,2.5,'tile']],
  elevation:{x:-13.15,z:0,w:2.0,run:5,deck:4,h:1.7},spawnCover:['tile',6.4]},
 overwatch:{theme:'Mountain observation station',landmark:'Relay ridge, two bunkers and screened valleys',sites:[[-18,1],[18,-1]],rooms:[
  R('West bunker',-21,10,13,9,'bunkerwall',[O('n',1,3,true),O('e',0,2.8),O('s',1,3)],[P(-2,-1.7,2,.8,1,'desk')],3.7),
  R('East bunker',21,-10,13,9,'bunkerwall',[O('s',-1,3,true),O('w',0,2.8),O('n',-1,3)],[P(2,1.7,2,.8,1,'desk')],3.7),
  R('Relay cabin',-14,-12,8,7,'bunkerwall',[O('e',0,2.5),O('s',0,2.5)],[],3.3),
  R('Weather station',14,12,8,7,'bunkerwall',[O('w',0,2.5),O('n',0,2.5)],[],3.3)],
  props:[P(-20,-2,3,2,1.35,'barrier'),P(20,2,3,2,1.35,'barrier'),P(0,0,5,3.5,2.6,'bunker'),P(-8,8,3,2,1.5,'barrier'),P(9,-8,3,2,1.5,'barrier'),P(-11,-22,3.5,3.2,1.6,'rock'),P(11,22,3.5,3.2,1.6,'rock'),P(2,19,3,5,2.8,'rock'),P(-2,-19,3,5,2.8,'rock')],
  walls:[['z',-18,-27,-7,-16,4,'bunkerwall'],['z',18,7,27,16,4,'bunkerwall']],
  elevation:{x:28.6,z:0,w:4.3,run:12,deck:12,h:3.3},spawnCover:['bunkerwall',12]}
};
export function compileDistrict(name,p,box,wall,info,doors){
 const plan=DISTRICTS[name],h=p.half;
 const prop=(x,z,w,d,a,k)=>box(x,a/2,z,w,a,d,k);
 function span(axis,c,lo,hi,openings,H,style,base=0){
  let thickness=.30;
  const seg=(a,b,y,hh,k=style)=>{if(b-a>.025&&hh>.025)axis==='x'?box(c,y+base,(a+b)/2,thickness,hh,b-a,k):box((a+b)/2,y+base,c,b-a,hh,thickness,k)};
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
 // Spawn alcoves are cover with framed side exits; protected from cross-spawn sight.
 for(let team=0;team<2;team++){let sign=team?-1:1,[x,,z]=info.spawns[team][1],cx=x,cz=sign*(h-(name==='office'?3.5:5.0)),[style,width]=plan.spawnCover;
  span('z',cz,cx-width/2,cx+width/2,[],3.05,style);

 }
 const e=plan.elevation,top=e.h;
 box(e.x,top/2,e.z,e.w,top,e.deck,'deck');
 for(let sign of [-1,1])box(e.x,top/2,e.z+sign*(e.deck/2+e.run/2),e.w,top,e.run,'ramp',-sign*2);
 if(name==='office'){
  // Actual second-floor meeting room above the east lobby, with two entrances
  // from the raised central gallery and a walkable ground floor underneath.
  let x=2.65,z=0,w=4.3,d=4.0,H=2.8,base=top;
  box(x,base-.12,z,w,.24,d,'deck');
  span('x',x-w/2,-d/2,d/2,[[-.95,1.65,false],[.95,1.65,false]],H,'officewall',base);
  span('x',x+w/2,-d/2,d/2,[],H,'officewall',base);
  for(let sign of [-1,1])span('z',sign*d/2,x-w/2,x+w/2,[],H,'officewall',base);
  box(x,base+H+.1,z,w+.2,.20,d+.2,'ceiling');
  box(x+1.05,base+.46,z,1.2,.92,.72,'desk');
  info.upperRoom={x,z,w,d,h:H,base};
 }
 info.sites=plan.sites.map(([x,z])=>[x,0,z]);info.buildings=roofs;info.landmark=plan.landmark;info.routePlan=plan;info.upper=top;
}
