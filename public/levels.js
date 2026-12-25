// Original low-poly arenas. All collision and visual geometry shares these boxes.
export const stairRun=(x,z,dx,dz,count=14,base=0)=>Array.from({length:count},(_,i)=>[x+dx*i*.62,base+(i+1)*.12,z+dz*i*.62,dx? .62:2.4,(i+1)*.24,dz?.62:2.4,'stair']);
const deck=(x,z,w,d,y)=>[x,y-.14,z,w,.28,d,'deck'];
const wall=(x,z,w,d,y=0,h=3)=>[x,y+h/2,z,w,h,d,'officewall'];
const rail=(x,z,w,d,y)=>[x,y+.42,z,w,.84,d,'rail'];
const border=(h)=>[wall(-h,0,.7,h*2,0,9),wall(h,0,.7,h*2,0,9),wall(0,-h,h*2,.7,0,9),wall(0,h,h*2,.7,0,9)];
const platform=(x,z,dx,dz,count=14)=>{let h=count*.24,ex=x+dx*(count-1)*.62,ez=z+dz*(count-1)*.62;return [...stairRun(x,z,dx,dz,count),deck(ex+dx*2.35,ez+dz*2.35,dx?4.7:5,dz?4.7:5,h),[ex+dx*3.8,h/2,ez+dz*3.8,.22,h,.22,'ladder'],rail(ex+dx*2.35+(dz?2.45:0),ez+dz*2.35+(dx?2.45:0),dx?4.7:.12,dz?4.7:.12,h)]};
export const OVERWATCH=[...border(38),...platform(-22,25,0,-1,18),...platform(22,-25,0,1,18),...platform(15,27,0,-1,10),...platform(-15,-27,0,1,10),...[-1,1].flatMap(s=>[[s*9,1.3,s*26,7,2.6,3,'barrier'],[s*17,.85,s*5,4,1.7,3,'barrier'],[s*6,1.8,s*13,4,3.6,4,'wall'],[s*29,1.3,s*12,4,2.6,5,'wall'],[s*9,.7,-s*5,2,1.4,3,'crate']]),[0,1.2,0,5,2.4,4,'barrier']];
const officeRooms=(y)=>[
 ...[-1,1].flatMap(s=>[
  wall(s*8,-11,.28,10,y),wall(s*8,11,.28,10,y),
  wall(s*14,-6,9,.28,y),wall(s*14,6,9,.28,y),
  wall(s*13,0,8,.28,y),wall(s*8,0,.28,5,y),
  [s*12,y+.47,-11,3.3,.94,1.1,'desk'],[s*15,y+.55,11,2.8,1.1,1.2,'desk'],
  [s*12,y+.75,3,1.2,1.5,2.5,'cabinet'],[s*17,y+.52,-3,1.1,1.04,2.5,'desk']
 ])];
export const OFFICE=[...border(22),...officeRooms(0),...officeRooms(3.36),
 // Side wings and a rear bridge leave a genuinely open central atrium.
 deck(-13.5,0,16,43,3.36),deck(13.5,0,16,43,3.36),deck(0,19,11,5,3.36),deck(0,-19,11,5,3.36),
 ...stairRun(-3,-8,0,-1,14),...stairRun(3,8,0,1,14),
 ...[-1,1].flatMap(s=>[rail(s*5.45,0,.12,29,3.36),wall(s*20,0,.25,42,3.36,3),[s*4,.55,s*12,2.6,1.1,1.3,'desk']]),
 [0,6.65,0,43,.3,43,'ceiling'],[0,.62,0,4,1.24,2,'desk']];
export const additions={
 foundry:[...platform(-18,10,0,-1,14),...platform(18,-10,0,1,14),deck(0,0,12,2.5,3.36),...stairRun(-7,0,1,0,14)],
 dust:[deck(-12,-10,8,8,5.55),[-7.75,2.77,-10,.25,5.55,1,'ladder'],deck(12,10,8,8,5.55),[7.75,2.77,10,.25,5.55,1,'ladder']],
 frost:[...platform(-27,20,0,-1,18),...platform(27,-20,0,1,18),deck(0,0,6,5,4),[3.25,2,0,.25,4,1,'ladder']],
 rooftop:[...platform(-18,11,0,-1,14),...platform(18,-11,0,1,14),deck(0,0,7,3,3.36),[3.7,1.68,0,.25,3.36,1,'ladder']],
 metro:[...platform(-5,17,0,-1,12),...platform(5,-17,0,1,12),deck(0,0,12,2.5,2.88),[6.1,1.44,0,.2,2.88,1,'ladder']]
};
