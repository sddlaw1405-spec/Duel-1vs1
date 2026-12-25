// Original route partitions, shared by collision, rendering and bot navigation.
// Each arena retains its ascents and spawn areas; walls make transitions deliberate.
const barrier=(x,z,w,d,k,h=3.3,y=0)=>[x,y+h/2,z,w,h,d,k];
const paired=(a)=>[...a,...a.map(([x,y,z,w,h,d,k])=>[-x,y,-z,w,h,d,k])];
export const routeWalls={
 foundry:paired([
  barrier(-7.6,-2.8,.7,6,'rust'),barrier(-1.6,-6.5,4.8,.7,'wall'),
  barrier(-17.7,-5.7,2.1,.8,'blue')
 ]),
 dust:paired([
  barrier(.4,-12,4.5,.65,'sand'),barrier(-7.4,-2.4,.65,5.4,'sand'),
  barrier(16,-9,.7,4.2,'house')
 ]),
 frost:paired([
  barrier(-11,-13.6,.9,8,'bunker',3.3),barrier(-11,-5,6.6,.9,'bunker'),
  barrier(-24,4,8,1,'snowwall',3),barrier(5,-18,6,1,'bunker',3)
 ]),
 rooftop:paired([
  barrier(-7.8,-1,.7,7,'penthouse'),barrier(1,-8.5,7,.8,'penthouse'),
  barrier(15,-5.8,2.4,.65,'vent',2.8)
 ]),
 metro:paired([
  barrier(-4.3,-4,.8,7,'tile'),barrier(1.7,-11,3.2,.65,'tile'),
  barrier(-15,8,3.6,.7,'tile')
 ]),
 overwatch:paired([
  barrier(-13,-12,.85,15,'wall',3.5),barrier(-25,-4,9,.85,'wall',3.4),
  barrier(4,-21,6,.8,'wall',3),barrier(19,-8,.9,9,'wall',3.4)
 ]),
 office:paired([
  barrier(0,-6,2.1,.35,'officewall',3.05),
  barrier(-14,-14,5.2,.35,'officewall',3),
  barrier(-15,4,.35,4,'officewall',3),
  barrier(-14,-14,5.2,.35,'officewall',3,3.36),
  barrier(-15,4,.35,4,'officewall',3,3.36)
 ])
};
