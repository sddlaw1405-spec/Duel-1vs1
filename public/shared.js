export const W=[
 {name:'Vandal R7',type:'Штурмовая',mag:30,reserve:90,damage:34,rate:105,reload:1750,spread:.012,kick:.017,velocity:95,auto:true,color:'#bb8452'},
 {name:'Spectre M4',type:'Карабин',mag:25,reserve:75,damage:29,rate:85,reload:1500,spread:.009,kick:.012,velocity:110,auto:true,color:'#80a9a8'},
 {name:'Longshot X',type:'Снайперская',mag:5,reserve:20,damage:88,rate:940,reload:2100,spread:.009,kick:.055,velocity:145,auto:false,color:'#8b9b76'},
 {name:'Iron .50',type:'Пистолет',mag:7,reserve:35,damage:52,rate:335,reload:1250,spread:.015,kick:.038,velocity:85,auto:false,color:'#b3b8c2'}
];
export const MAP=[
 [-22,2,0,1,4,43,'wall'],[22,2,0,1,4,43,'wall'],[0,2,-22,45,4,1,'wall'],[0,2,22,45,4,1,'wall'],
 [-10,1.65,-9,5,3.3,10,'rust'],[10,1.65,9,5,3.3,10,'blue'],
 [10,1.65,-10,6,3.3,5,'blue'],[-10,1.65,10,6,3.3,5,'rust'],
 [0,1.25,0,5,2.5,4,'wall'],[-17,1.2,0,3,2.4,5,'crate'],[17,1.2,0,3,2.4,5,'crate'],
 [-4,.85,-13,4,1.7,2,'crate'],[4,.85,13,4,1.7,2,'crate'],
 [5,1.15,-3,2.5,2.3,4,'rust'],[-5,1.15,3,2.5,2.3,4,'blue'],
 [-17,.7,-16,3,1.4,3,'crate'],[17,.7,16,3,1.4,3,'crate']
];
export const eye=p=>p.y+(p.crouch?1.13:1.67);
export function blocked(x,z,y=0,r=.36){return MAP.some(([a,b,c,w,h,d])=>Math.abs(x-a)<w/2+r&&Math.abs(z-c)<d/2+r&&y<b+h/2&&y+1.1>b-h/2)}
export function move(p,dx,dz){if(!blocked(p.x+dx,p.z,p.y))p.x+=dx;if(!blocked(p.x,p.z+dz,p.y))p.z+=dz}
export function rayBox(o,d,b){let near=0,far=1;for(let i=0;i<3;i++){let lo=b[i]-b[i+3]/2, hi=b[i]+b[i+3]/2;if(Math.abs(d[i])<1e-8){if(o[i]<lo||o[i]>hi)return null;continue}let a=(lo-o[i])/d[i],c=(hi-o[i])/d[i];near=Math.max(near,Math.min(a,c));far=Math.min(far,Math.max(a,c));if(near>far)return null}return near}
export function direction(yaw,pitch){return [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]}
