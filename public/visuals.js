// Material IDs for the photo atlas and low-poly supporting geometry.
export const materialFor=(type,map)=>{
 if(type==='ground')return ({foundry:1,dust:13,frost:6,rooftop:12,metro:4,overwatch:12,office:0,factory:1,oldtown:10,parking:12,cargo:12}[map]||1);
 if(['industrial','cladwall','steelwall','rust','blue','trainwall','vent','train','tower','rail','ladder'].includes(type))return 3;
 if(['brickface','masonry','sand','house','parapet','pillar','arch'].includes(type))return 2;
 if(['counter','meetingtable','table','desk','crate'].includes(type))return 5;
 if(type==='stucco')return 7;
 if(type==='sandface')return 14;
 if(type==='officewall'||type==='ceiling'&&map==='office')return 0;
 if(type==='tile')return 4;
 if(['snowwall','rock'].includes(type))return 6;
 return 1;
};
export const visualColors={steelwall:[.40,.43,.42],masonry:[.75,.66,.54],bunkerwall:[.49,.52,.52],cladwall:[.48,.50,.49],trainwall:[.49,.54,.56],lintel:[.45,.49,.46],doorframe:[.23,.27,.25],bench:[.27,.35,.37]};
// Tapered, smooth-normal volume used for rounded limbs, helmet and padded equipment.
// 5 cross-sections, 8 or 12 sides. No skinning or additional per-frame mesh allocation.
export function roundedVolume(sides=10,bevel=.23){
 let data=[],rings=[[-.5,.57],[-.42,.87],[-.5+bevel,1],[.5-bevel,1],[.42,.87],[.5,.57]];
 function point(j,i){let [y,r]=rings[j],a=i*Math.PI*2/sides,c=Math.cos(a),s=Math.sin(a),x=Math.sign(c)*Math.pow(Math.abs(c),.68),z=Math.sign(s)*Math.pow(Math.abs(s),.68);let ny=j===0?-.8:j===1?-.38:j===4?.38:j===5?.8:0,k=Math.hypot(x,ny,z);return [x*r*.5,y,z*r*.5,x/k,ny/k,z/k]}
 function emit(a,b,c){data.push(...a,...b,...c)}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){let k=(i+1)%sides,a=point(j,i),b=point(j,k),c=point(j+1,k),d=point(j+1,i);emit(a,b,c);emit(a,c,d)}
 for(let i=0;i<sides;i++){let k=(i+1)%sides;emit([0,-.5,0,0,-1,0],point(0,k),point(0,i));emit([0,.5,0,0,1,0],point(rings.length-1,i),point(rings.length-1,k))}
 return data;
}
// Optional rounded hard-surface props: unit chamfered rectangular prism, world transformed once.
export function beveledBox(){
 const out=[],r=.13,sections=[[-.5,1-r*2],[-.5+r,1],[.5-r,1],[.5,1-r*2]],poly=[[-.5+r,-.5],[.5-r,-.5],[.5,-.5+r],[.5,.5-r],[.5-r,.5],[-.5+r,.5],[-.5,.5-r],[-.5,-.5+r]];
 const p=(j,i)=>[poly[i][0]*sections[j][1],sections[j][0],poly[i][1]*sections[j][1]];
 function tri(a,b,c){let u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1,mid=a.map((v,i)=>(v+b[i]+c[i])/3);if(n.reduce((a,v,i)=>a+v*mid[i],0)<0)n=n.map(v=>-v);for(let q of [a,b,c])out.push(...q,...n.map(v=>v/l))}
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){let k=(i+1)%8;tri(p(j,i),p(j,k),p(j+1,k));tri(p(j,i),p(j+1,k),p(j+1,i))}
 for(let i=1;i<7;i++){tri(p(0,0),p(0,i),p(0,i+1));tri(p(3,0),p(3,i+1),p(3,i))}
 return out;
}
