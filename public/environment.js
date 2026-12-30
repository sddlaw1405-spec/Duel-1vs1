// Fixed environment palettes: horizon, zenith, ambient tint, direct tint, cloud cover, sunset, fog density.
const p=(h,z,a,s,c,ss,d)=>({h,z,a,s,c,ss,d});
export const WEATHER={
 aimbox:p([.49,.56,.59],[.25,.34,.39],[1.08,1.12,1.15],[.76,.85,.92],0,0,.005),
 foundry:p([.63,.65,.66],[.39,.45,.50],[.82,.88,.92],[.55,.61,.66],.88,0,.014),
 dust:p([.88,.75,.54],[.28,.53,.80],[.95,.90,.80],[1,.85,.58],.09,0,.007),
 frost:p([.83,.87,.91],[.59,.67,.77],[.76,.86,1],[.55,.65,.78],.94,0,.019),
 rooftop:p([.99,.53,.28],[.23,.29,.49],[.85,.78,.85],[1,.49,.25],.40,1,.009),
 metro:p([.28,.32,.36],[.16,.22,.29],[1.02,1.08,1.14],[.64,.77,.89],.8,0,.009),
 overwatch:p([.73,.79,.78],[.34,.53,.70],[.85,.91,.94],[.92,.94,.87],.51,0,.008),
 office:p([.65,.71,.75],[.40,.53,.66],[1.17,1.14,1.04],[.83,.88,.92],.65,0,.008),
 factory:p([.59,.61,.62],[.41,.44,.47],[.85,.88,.89],[.49,.55,.59],.96,0,.014),
 oldtown:p([.94,.66,.42],[.37,.42,.60],[.96,.79,.67],[1,.61,.32],.36,1,.009),
 parking:p([.72,.76,.80],[.48,.61,.73],[1.03,1.09,1.12],[.75,.80,.88],.76,0,.009),
 cargo:p([.68,.78,.80],[.31,.53,.71],[.79,.92,.94],[.85,.94,.95],.58,0,.012)
};
export const ATLAS_SIZE=[512,512];
// Original periodic 16-tile material atlas; RGBA grayscale detail layer. No runtime downloads.
export function makeAtlas(){
 let [W,H]=ATLAS_SIZE,out=new Uint8Array(W*H*4);
 const fract=x=>x-Math.floor(x),rand=(x,y,n)=>fract(Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let id=Math.floor(x/128)+4*Math.floor(y/128),u=(x%128)/128,v=(y%128)/128,grain=rand(x%128,y%128,id)-.5;
  let waves=Math.sin(6.283*(u*3+Math.sin(v*6.283)*.3))*Math.cos(6.283*v*2),fine=Math.sin(6.283*u*17)*Math.sin(6.283*v*13),q=.5+grain*.14+waves*.12+fine*.035;
  if(id===2)q+=.04*Math.sin(6.283*v*8);
  if(id===3)q+=.06*Math.sin(6.283*u*16);
  if(id===5)q+=.09*Math.sin(6.283*(u*24+Math.sin(v*6.283)*.3));
  if(id===6)q+=grain*.15;
  if(id===7)q+=.07*Math.sin(6.283*u)*Math.cos(6.283*v);
  let i=(y*W+x)*4;out[i]=out[i+1]=out[i+2]=Math.max(0,Math.min(255,Math.round(q*255)));out[i+3]=255;
 }return out;
}
