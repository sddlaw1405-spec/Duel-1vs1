// Courtyard quarter. Street footprints in metres. Arch voussoirs share the shot and movement mesh.
export function quarter(box,doors){
 function block(a,b,c,d,h,k='lime'){box((a+c)/2,h/2,(b+d)/2,c-a,h,d-b,k)}
 for(const a of [
 [-25,-25,-17,-10,8],[-17,-25,-6,-19,5.7],[7,-25,25,-20,7.2],
 [-25,-5,-21,14,7],[-25,14,-16,25,5.5],[8,19,25,25,8.6],
 [-16,6,-8,17,6.6],[-8,10,-4,14,5.2],[-12,-15,-4,-7,8.4],
 [-12,-7,-8,1,5.6],[2,-16,9,-9,6.8],[5,-9,9,-3,6.8],
 [15,-16,25,-8,5.8],[20,-8,25,15,7.5],[5,4,10,14,7],
 [-4,16,3,18,3.8],[-2,-18,0,-16,3.8],[1,1,4,5,4.6]
 ])block(...a);
 // Covered market, west arcade and cross-street.
 function gate(a,c,z,x,high,door=false){
  block(a,z-.32,x-1.8,z+.32,high,'plaster');block(x+1.8,z-.32,c,z+.32,high,'plaster');
  for(let i=0;i<16;i++){const u=(i+.5)/8-1,y=2.28+1.36*Math.sqrt(1-u*u);box(x+u*1.8,(high+y)/2,z,.225,high-y,.64,'archstone')}
  if(door)doors.push([x,1.15,z,3.54,2.3,.14,'door'])
 }
 gate(-21,-12,-4,-16,4.3,true);gate(-21,-8,6,-18.5,4.3);
 box(-16.5,4.43,1,9,.26,10.6,'ceiling');
 gate(-8,5,-3,-1,5.1);gate(9,20,-7,12.5,4.6,true);
 box(14.5,4.72,-10,11,.24,6.6,'ceiling');
 // East overlook with two flights and an underpass.
 box(15,3,6,6,.24,4,'deck');
 for(let s of [-1,1])for(let i=0;i<13;i++)box(15,.12*(i+1),6+s*(2+(12.5-i)*.46),2.6,.24*(i+1),.46,'stair');
 for(let x of [12.3,17.7]){box(x,3.54,6,.4,.84,4,'parapet');for(let z of [4.3,7.7])box(x,1.44,z,.6,2.88,.6,'pillar')}
 for(let a of [[-19,-1,-17,1,1.2,'crate'],[-15,2,-13,4,1.1,'bench'],[-6,-11,-4,-9,1.1,'crate'],[2,8,4,10,1.2,'crate'],[-6,1,-5,3,1.15,'crate'],[12,-4,13.4,-2,1.55,'crate'],[-15,-9,-13,-7,1.4,'crate']])block(...a)
}
export function frontage(add,b){
 const [x,y,z,w,h,d]=b,cream=[.88,.76,.55],paint=[.12,.32,.32],wood=[.32,.19,.12];
 add(x,h+.1,z,w+.32,.2,d+.32,cream,1);
 for(let sign of [-1,1])for(let axis of [0,1]){
  let len=axis?d:w;
  if(Math.abs((axis?x:z)+sign*(axis?w:d)/2)>=24.9)continue;
  let piece=(u,v,width,height,depth,col,off=0)=>{let r=sign*((axis?w:d)/2+depth/2+off);add(axis?x+r:x+u,v,axis?z+u:z+r,axis?depth:width,height,axis?width:depth,col,1)};
  piece(0,.35,len,.7,.045,[.51,.39,.27]);piece(0,h-.23,len,.13,.14,cream);
  const n=Math.floor(len/4.3);
  for(let j=0;j<n;j++){
   let u=len*((j+.5)/n-.5),v=h-1.69;
   if(h>4.5){let v0=1.65;piece(u,v0,1.22,1.55,.085,wood);piece(u,v0,.99,1.30,.04,[.11,.16,.17],.09);piece(u,v0,.052,1.3,.04,cream,.135);piece(u,v0+.18,.99,.055,.04,cream,.135);piece(u,v0-.79,1.44,.14,.12,cream);for(let t of [-1,1])piece(u+t*.79,v0,.36,1.46,.06,paint);}
   piece(u,v,1.18,1.65,.045,wood);piece(u,v,.97,1.45,.05,[.07,.13,.15],.045);
   piece(u,v,.05,1.46,.05,cream,.10);piece(u,v+.21,1,.05,.05,cream,.1);
   for(let s of [-1,1])piece(u+s*.84,v,.46,1.53,.1,paint);
   piece(u,v-.86,1.45,.13,.29,cream);
   if(h>5.5&&j===0){piece(u,3.04,2.45,.15,.86,wood);piece(u,3.54,2.3,.07,.07,wood,.76);for(let i=-3;i<=3;i++)piece(u+i*.36,3.3,.035,.43,.035,wood,.77)}
  }
 }
}
