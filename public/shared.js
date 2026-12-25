export const W=[
 {name:'Vandal R7',type:'Штурмовая',mag:30,reserve:90,damage:34,rate:105,reload:1750,spread:.012,kick:.017,velocity:95,auto:true,price:2700,optic:'iron',color:'#bb8452'},
 {name:'Spectre M4',type:'Карабин',mag:25,reserve:75,damage:29,rate:85,reload:1500,spread:.009,kick:.012,velocity:110,auto:true,price:2900,optic:'dot',color:'#80a9a8'},
 {name:'Longshot X',type:'Снайперская',mag:5,reserve:20,damage:88,rate:940,reload:2100,spread:.009,kick:.055,velocity:145,auto:false,price:4750,optic:'scope',color:'#8b9b76'},
 {name:'Iron .50',type:'Пистолет',mag:7,reserve:35,damage:52,rate:335,reload:1250,spread:.015,kick:.038,velocity:85,auto:false,price:700,optic:'iron',color:'#b3b8c2'},
 {name:'Phantom S',type:'ПП',mag:32,reserve:96,damage:23,rate:72,reload:1400,spread:.019,kick:.009,velocity:85,auto:true,price:1250,optic:'dot',color:'#526d78'},
 {name:'Hammer 12',type:'Дробовик',mag:6,reserve:24,damage:17,rate:720,reload:1950,spread:.085,kick:.045,velocity:75,auto:false,pellets:7,price:1550,optic:'iron',color:'#a47b49'},
 {name:'Titan MG',type:'Пулемёт',mag:60,reserve:120,damage:30,rate:94,reload:2950,spread:.023,kick:.019,velocity:100,auto:true,price:3800,optic:'iron',color:'#6e7567'},
 {name:'Sidekick 9',type:'Пистолет',mag:15,reserve:45,damage:24,rate:190,reload:1150,spread:.016,kick:.014,velocity:80,auto:false,price:0,optic:'iron',color:'#525965'},
 {name:'Edge',type:'Нож',mag:0,reserve:0,damage:45,rate:550,reload:0,spread:0,kick:0,velocity:0,auto:false,price:0,optic:'none',color:'#a7bac1'}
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
export const DUST=[
 [-22,2.4,0,1,4.8,43,'sand'],[22,2.4,0,1,4.8,43,'sand'],[0,2.4,-22,45,4.8,1,'sand'],[0,2.4,22,45,4.8,1,'sand'],
 [-12,2,-9,7,4,8,'house'],[12,2,9,7,4,8,'house'],[12,2.4,-12,6,4.8,5,'house'],[-12,2.4,12,6,4.8,5,'house'],
 [-3,1.55,-4,4,3.1,7,'sand'],[3,1.55,4,4,3.1,7,'sand'],[-17,1.25,2,3,2.5,4,'house'],[17,1.25,-2,3,2.5,4,'house'],
 [4,.7,-15,3,1.4,3,'crate'],[-4,.7,15,3,1.4,3,'crate'],[-7,.6,-15,2,1.2,2,'crate'],[7,.6,15,2,1.2,2,'crate']
];
export const MAPS={foundry:MAP,dust:DUST};
export const MAP_NAMES={foundry:'The Foundry',dust:'Dust District'};
export const MODES={classic:'Classic',aim:'Aim Duel',gun:'Gun Game'};
export const GUN_ORDER=[7,3,4,5,0,1,6,2,8];
export const GRENADES=[{name:'Осколочная',price:300,color:[.40,.48,.30]},{name:'Световая',price:200,color:[.72,.76,.80]},{name:'Дымовая',price:300,color:[.34,.53,.60]},{name:'Зажигательная',price:400,color:[.82,.33,.15]}];
export const eye=p=>p.y+(p.crouch?1.13:1.67);
export function blocked(x,z,y=0,r=.36,map=MAP){return map.some(([a,b,c,w,h,d])=>Math.abs(x-a)<w/2+r&&Math.abs(z-c)<d/2+r&&y<b+h/2&&y+1.1>b-h/2)}
export function move(p,dx,dz,map=MAP){if(!blocked(p.x+dx,p.z,p.y,.36,map))p.x+=dx;if(!blocked(p.x,p.z+dz,p.y,.36,map))p.z+=dz}
export function rayBox(o,d,b){let near=0,far=1;for(let i=0;i<3;i++){let lo=b[i]-b[i+3]/2, hi=b[i]+b[i+3]/2;if(Math.abs(d[i])<1e-8){if(o[i]<lo||o[i]>hi)return null;continue}let a=(lo-o[i])/d[i],c=(hi-o[i])/d[i];near=Math.max(near,Math.min(a,c));far=Math.min(far,Math.max(a,c));if(near>far)return null}return near}
export function direction(yaw,pitch){return [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]}

export const speed=i=>i.crouch?2.5:i.walk?3.2:6.5;
