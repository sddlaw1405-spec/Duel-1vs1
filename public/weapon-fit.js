// Display calibration of existing licensed models. Game units are metres.
// Apply once to both LODs, not an arbitrary first-person-only enlargement.
export const FIT=[
 [1.32,1,1],[1.52,1.02,1],[.84,1,1],[1.33,1.03,1],[1,1,1],
 [1.25,1.15,1],[.83,.92,1],[1.2,1.03,1],[1.28,1,1],[1,.99,1],[2.30,1.57,1],[.94,1,1]
];
export function fitWeapon(mesh,id){
 const s=FIT[id]||[1,1,1],out=new Float32Array(mesh);
 for(let i=0;i<out.length;i+=9){for(let j=0;j<3;j++){out[i+j]*=s[j];out[i+3+j]/=s[j]}let k=Math.hypot(out[i+3],out[i+4],out[i+5])||1;for(let j=3;j<6;j++)out[i+j]/=k;}
 return out;
}
export function fitMount(m,id){let s=FIT[id]||[1,1,1];return {...m,sight:m.sight*s[1],front:m.front*s[2],rear:m.rear*s[2]}}
export function gripOffsets(id,m){let pistol=[3,7,11].includes(id),knife=id===8;
 return {right:[0,knife?-.018:-.085,.024],left:knife?null:pistol?[-.035,-.086,.027]:[-.04,-.050,Math.max(-.22,m.front*.33)]};
}
