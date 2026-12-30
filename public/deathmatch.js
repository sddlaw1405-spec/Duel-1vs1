// Free-for-all rules; team slots are retained only for lobby capacity and spawn bookkeeping.
export const DM_DEFAULT_LIMIT=20;
export function dmLimit(value,fallback=DM_DEFAULT_LIMIT){
 const n=Number(value);return Number.isInteger(n)&&n>=1&&n<=100?n:fallback;
}
export function dmSizes(value,fallback){
 const n=Number(value);return Number.isInteger(n)&&n>=2&&n<=6?[Math.ceil(n/2),Math.floor(n/2)]:fallback;
}
export function enemies(mode,a,b){return !!a&&!!b&&a.id!==b.id&&(mode==='dm'||a.team!==b.team)}
export function standings(players){return [...players].sort((a,b)=>(b.score||0)-(a.score||0)||(a.deaths||0)-(b.deaths||0)||String(a.id).localeCompare(String(b.id)))}
export function awardDeathmatchKill(killer,victim,target){
 if(!enemies('dm',killer,victim))return false;
 killer.score=(killer.score||0)+1;
 return killer.score>=target;
}
