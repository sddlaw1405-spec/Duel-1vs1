// Original sound design, no external recordings or music. Separate envelopes and filter bands.
export const SFX={knife:8,magOut:9,step:10,frag:11,flash:12,smoke:13,fire:14,impact:15,magIn:16,bolt:17,throw:18,bounce:19,stepStone:20,stepSand:24,stepMetal:28,shotgunLoad:32,stepSnow:33,wind:37,kill:38,headshot:39,heavyKnife:40,land:41};
const guns=[
 [.27,112,.70,.90], [.19,156,.46,.78], [.49,68,.93,1], [.31,91,.83,.88],
 [.14,219,.28,.66],[.39,75,.88,.92],[.32,88,.78,.85],[.17,183,.43,.70]
];
const env=(t,a,d)=>t<0?0:Math.min(1,t/a)*Math.exp(-t/d);
function sample(ac,duration,seed,render){
 let b=ac.createBuffer(1,Math.floor(ac.sampleRate*duration),ac.sampleRate),a=b.getChannelData(0),low=0,mid=0,slow=0;
 for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;let n=(seed>>>0)/2147483648-1,t=i/ac.sampleRate;
  low+=(n-low)*Math.min(1,2*Math.PI*180/ac.sampleRate);mid+=(n-mid)*Math.min(1,2*Math.PI*2100/ac.sampleRate);slow+=(n-slow)*Math.min(1,2*Math.PI*650/ac.sampleRate);
  a[i]=Math.max(-.96,Math.min(.96,render(t,n,low,mid,slow)))*Math.min(1,(duration-t)*130);
 }return b;
}
export function makeSounds(ac){
 let sounds=guns.map(([dur,f,body,volume],i)=>sample(ac,dur,9181+i*739,(t,n,l,m,s)=>{
  let blast=(n*.67+m*.32)*env(t,.0009,.023+i*.001),thud=Math.sin(2*Math.PI*f*t*(1-.65*t))*env(t,.002,.065)*body;
  let tail=(s*.55+l*.4)*env(t-.019,.009,.075)*(i===2?1.4:.75);let click=(n-m)*env(t-.066,.001,.012)*.13;
  return Math.tanh((blast+thud+tail+click)*1.8)*volume;
 }));
 const put=(i,dur,fn)=>sounds[i]=sample(ac,dur,13243+i*991,fn);
 put(8,.20,(t,n,l,m)=>m*env(t,.035,.055)*.37);
 put(9,.19,(t,n,l,m)=>((n-m)*env(t-.013,.003,.012)+m*env(t-.09,.009,.025))*.32);
 put(10,.25,(t,n,l,m,s)=>(l*env(t,.02,.06)*.45+s*env(t-.065,.026,.045)*.15));
 put(11,.65,(t,n,l,m,s)=>Math.tanh((s*.8+l*1.1+Math.sin(245*t)*.25)*env(t,.002,.12)*2)*.75);
 put(12,.27,(t,n,l,m)=>(n*.35+Math.sin(2*Math.PI*980*t)*.12)*env(t,.002,.045));
 put(13,.55,(t,n,l,m)=>m*env(t,.04,.16)*.35);
 put(14,.57,(t,n,l,m)=>m*(.4+.3*Math.sin(t*90))*env(t,.016,.18)*.55);
 put(15,.13,(t,n,l,m)=>(m*.5+Math.sin(2*Math.PI*620*t)*.16)*env(t,.002,.025));
 put(16,.19,(t,n,l,m)=>(m*env(t-.025,.004,.023)+Math.sin(2*Math.PI*530*t)*env(t-.048,.003,.019))*.27);
 put(17,.18,(t,n,l,m)=>(n-m)*(.25*env(t,.002,.014)+.22*env(t-.072,.003,.012)));
 put(18,.23,(t,n,l,m)=>m*.36*env(t,.035,.055));
 put(19,.18,(t,n,l,m)=>(m*.22+Math.sin(2*Math.PI*320*t)*.13)*env(t,.002,.03));
 for(let type=0;type<3;type++)for(let k=0;k<4;k++){
  const i=20+type*4+k,delay=.045+k*.008,dur=.25+k*.018;
  put(i,dur,(t,n,l,m,s)=>{
   // Soft sole contact, weight transfer and surface-specific scuff; no explosion transient.
   let heel=Math.sin(2*Math.PI*(62+k*9)*t)*env(t,.019,.037)*.09+l*env(t,.017,.056)*.47;
   let toe=env(t-delay,.025,.048),scuff=type===1?(m*.46+s*.6)*toe:type===2?(s*.45+Math.sin(2*Math.PI*(220+k*19)*t)*.045)*toe:(s*.40+l*.20)*toe;
   return (heel+scuff)*.8;
  });
 }
 put(32,.17,(t,n,l,m)=>(m*.3+Math.sin(2*Math.PI*400*t)*.085)*env(t,.008,.035));
 for(let k=0;k<4;k++)put(33+k,.38,(t,n,l,m,s)=>(s*.6+m*.24)*env(t,.025,.095)*(.55+.35*Math.sin(t*(85+k*11))**2)+l*.20*env(t-.06,.04,.09));
 put(37,6,(t,n,l,m,s)=>l*.34*(.62+.3*Math.sin(t*1.7))+s*.06);
 put(38,.23,(t,n,l,m)=>Math.sin(t*2*Math.PI*440)*env(t,.006,.07)*.18+Math.sin(t*2*Math.PI*660)*env(t-.06,.006,.06)*.14);
 put(39,.24,(t,n,l,m)=>Math.sin(t*2*Math.PI*810)*env(t,.004,.07)*.18+Math.sin(t*2*Math.PI*1050)*env(t-.05,.005,.06)*.12);
 put(40,.34,(t,n,l,m)=>m*.52*env(t,.065,.09));
 put(41,.32,(t,n,l,m)=>l*.55*env(t,.025,.075));
 for(let [i,dur,f,vol] of [[42,.16,202,.72],[43,.36,97,.88],[44,.24,134,.80]])put(i,dur,(t,n,l,m,s)=>Math.tanh((n*env(t,.001,.025)+Math.sin(2*Math.PI*f*t)*env(t,.002,.07)*.65+s*env(t-.025,.01,.065)*.45)*1.6)*vol);
 return sounds;
}
export function stepSound(surface,variation){return (surface==='snow'?SFX.stepSnow:surface==='sand'?SFX.stepSand:surface==='metal'?SFX.stepMetal:SFX.stepStone)+(variation%4+4)%4}
export function reloadCues(weapon){return weapon===5?[[.18,SFX.shotgunLoad],[.37,SFX.shotgunLoad],[.56,SFX.shotgunLoad],[.8,SFX.bolt]]:weapon===6?[[.12,SFX.bolt],[.31,SFX.magOut],[.64,SFX.magIn],[.86,SFX.bolt]]:[[.18,SFX.magOut],[.58,SFX.magIn],[.82,SFX.bolt]]}

export const weaponSound=i=>i>=9?42+i-9:i;
