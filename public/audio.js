// Original procedural sound effects. No external audio required for the new effects.
export function makeSounds(ac){
 const profiles=[[.28,92,.42],[.22,135,.33],[.48,58,.65],[.33,105,.57],[.13,185,.21],[.42,64,.78],[.32,76,.53],[.19,165,.32],[.16,280,.07],[.22,310,.08],[.14,110,.12],[.5,42,.85],[.35,480,.12],[.32,190,.18],[.4,80,.34],[.12,540,.10]];
 return profiles.map(([dur,freq,punch],i)=>{
  let n=Math.floor(ac.sampleRate*dur),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0),last=0,seed=1231+i*113;
  for(let k=0;k<n;k++){seed=(Math.imul(seed,1664525)+1013904223)|0;let noise=(seed>>>0)/2147483648-1,t=k/ac.sampleRate;last=last*.72+noise*.28;let decay=Math.exp(-t*(i===2?9:18)),click=Math.exp(-t*100),bass=Math.sin(2*Math.PI*freq*t*Math.exp(-t*2));a[k]=Math.tanh((noise*(.4+punch)*click+last*1.1*decay+bass*punch*decay)*1.5)*.8}
  return b;
 });
}
