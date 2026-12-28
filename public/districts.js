// Original authored competitive route plans. Coordinates are normalized to a 36m square.
// Each map has independent approach shapes, two objective courts and a connecting route.
// No existing game layout or source asset is used.
export const DISTRICTS={
 oldtown:{left:[[-7,12],[-12,12],[-12,5],[-8,5],[-8,-2],[-12,-2],[-12,-10],[-6,-10]],right:[[7,12],[7,7],[12,7],[12,-3],[7,-3],[7,-10]],sites:[[-8,1],[10,-3]],cross:[[ -8,1],[-3,1],[-3,-5],[3,-5],[3,-3],[10,-3]],width:3.3,rooms:[[-12,7,5,5],[0,-5,5,4],[12,4,5,6]],roof:[[-3,-2,3.8,6]]},
 dust:{left:[[-7,12],[-7,8],[-12,8],[-12,-1],[-8,-1],[-8,-12]],right:[[8,12],[12,12],[12,3],[7,3],[7,-6],[12,-6],[12,-12]],sites:[[-12,-1],[7,3]],cross:[[-12,-1],[-3,-1],[-3,4],[3,4],[3,3],[7,3]],width:3.4,rooms:[[-7,8,5,4],[2,4,5,5],[12,-6,5,5]],roof:[[3,3,5,4]]},
 foundry:{left:[[-8,12],[-8,7],[-13,7],[-13,-3],[-7,-3],[-7,-12]],right:[[8,12],[13,12],[13,1],[7,1],[7,-7],[12,-7],[12,-12]],sites:[[-10,-3],[7,1]],cross:[[-10,-3],[-2,-3],[-2,1],[7,1]],width:3.7,rooms:[[-13,2,5,7],[-1,-3,6,5],[7,-7,5,5]],roof:[[-10,-3,6,6],[1,-1,6,4]]},
 factory:{left:[[-8,12],[-13,12],[-13,1],[-7,1],[-7,-6],[-12,-6],[-12,-12]],right:[[7,12],[7,6],[12,6],[12,-4],[7,-4],[7,-12]],sites:[[-7,1],[12,-4]],cross:[[-7,1],[-1,1],[-1,-4],[12,-4]],width:3.5,rooms:[[-13,6,5,6],[0,-4,6,5],[7,6,5,5]],roof:[[-7,1,6,6],[7,-4,6,4]]},
 cargo:{left:[[-7,12],[-7,7],[-12,7],[-12,0],[-7,0],[-7,-7],[-12,-7],[-12,-12]],right:[[7,12],[12,12],[12,6],[7,6],[7,-1],[12,-1],[12,-12]],sites:[[-7,0],[12,-1]],cross:[[-7,0],[-2,0],[-2,-5],[4,-5],[4,-1],[12,-1]],width:3.4,rooms:[[-12,3,5,5],[4,-5,5,5],[7,6,5,5]],roof:[[4,-5,4,5]]},
 parking:{left:[[-8,12],[-12,12],[-12,4],[-6,4],[-6,-7],[-12,-7],[-12,-12]],right:[[8,12],[8,7],[13,7],[13,-3],[7,-3],[7,-12]],sites:[[-6,0],[13,-3]],cross:[[-6,0],[1,0],[1,-3],[13,-3]],width:3.8,rooms:[[-12,4,6,5],[1,0,6,6],[8,7,5,5]]},
 office:{left:[[-7,12],[-12,12],[-12,6],[-7,6],[-7,-1],[-12,-1],[-12,-8],[-7,-8],[-7,-12]],right:[[7,12],[7,7],[12,7],[12,0],[7,0],[7,-7],[12,-7],[12,-12]],sites:[[-7,2],[7,-3]],cross:[[-7,2],[-2,2],[-2,-3],[7,-3]],width:3.1,rooms:[[-12,8,5,4],[-7,-5,5,4],[12,3,5,5],[2,-3,5,5]],roof:[]},
 metro:{left:[[-7,12],[-12,12],[-12,5],[-7,5],[-7,-6],[-12,-6],[-12,-12]],right:[[7,12],[12,12],[12,4],[7,4],[7,-7],[12,-7],[12,-12]],sites:[[-7,0],[7,-5]],cross:[[-7,0],[-1,0],[-1,-5],[7,-5]],width:3.7,rooms:[[-12,8,5,7],[12,8,5,7],[-1,-2,5,6]]},
 rooftop:{left:[[-7,12],[-7,7],[-12,7],[-12,-4],[-7,-4],[-7,-12]],right:[[7,12],[12,12],[12,3],[7,3],[7,-5],[12,-5],[12,-12]],sites:[[-12,-1],[7,3]],cross:[[-12,-1],[-3,-1],[-3,-4],[3,-4],[3,3],[7,3]],width:3.3,rooms:[[-7,7,5,5],[12,-5,5,5],[3,-4,5,5]],roof:[[-3,-1,5,4]]},
 frost:{left:[[-8,12],[-13,12],[-13,4],[-8,4],[-8,-4],[-13,-4],[-13,-12]],right:[[8,12],[8,6],[13,6],[13,-5],[8,-5],[8,-12]],sites:[[-8,0],[13,-5]],cross:[[-8,0],[-2,0],[-2,-5],[13,-5]],width:3.8,rooms:[[-13,6,5,6],[0,-5,6,5],[8,6,5,6]],roof:[[-8,0,6,5],[0,-5,5,4]]},
 overwatch:{left:[[-8,12],[-12,12],[-12,3],[-8,3],[-8,-7],[-12,-7],[-12,-12]],right:[[8,12],[8,6],[12,6],[12,-5],[8,-5],[8,-12]],sites:[[-8,-3],[12,1]],cross:[[-8,-3],[-2,-3],[-2,1],[12,1]],width:3.0,rooms:[[-8,9,5,6],[12,1,5,6],[1,-3,5,4]],roof:[[-8,-3,5,4]]}
};
const themes={oldtown:'lime',dust:'lime',foundry:'steelwall',factory:'cladwall',cargo:'rust',parking:'cladwall',office:'officewall',metro:'tile',rooftop:'penthouse',frost:'bunkerwall',overwatch:'bunkerwall'};
export function compileDistrict(name,p,box,wall,info,doors){
 const plan=DISTRICTS[name],h=p.half,s=h/18,span=h*2,cells=Array.from({length:span},()=>Array(span).fill(0));
 const pt=([x,z])=>[x*s,z*s],toRect=(x,z,w,d)=>{for(let iz=0;iz<span;iz++)for(let ix=0;ix<span;ix++){let X=ix-h+.5,Z=iz-h+.5;if(Math.abs(X-x)<w/2&&Math.abs(Z-z)<d/2)cells[iz][ix]=1}};
 const route=(path,w)=>{for(let i=1;i<path.length;i++){let [a,b]=path[i-1],[c,d]=path[i];toRect((a+c)/2,b,Math.abs(a-c)+w,w);toRect(c,(b+d)/2,w,Math.abs(b-d)+w)}};
 let w=Math.max(name==='overwatch'?4.5:3.1,plan.width*s),left=plan.left.map(pt),right=plan.right.map(pt),sites=plan.sites.map(pt);
 route(left,w);route(right,w);route(plan.cross.map(pt),w);
 for(let [x,z,rw,d] of plan.rooms||[])toRect(x*s,z*s,Math.max(4,rw*s),Math.max(4,d*s));
 for(let [x,z] of sites)toRect(x,z,Math.max(6,6*s),Math.max(6,6*s));
 info.sites=sites.map(([x,z])=>[x,0,z]);
 // Each spawn court has two lateral protected exits into independent lanes.
 for(let team=0;team<2;team++){let sign=team?-1:1,[x,,z]=info.spawns[team][1],q=team?left.at(-1):left[0],r=team?right.at(-1):right[0];toRect(x,z,11,5.4);route([[x-4.8,z],[x-4.8,sign*(h-8)],q],w);route([[x+4.8,z],[x+4.8,sign*(h-8)],r],w);let dx=x+4.8,dz=sign*(h-7.5);doors.push([dx,1.26,dz,w-.30,2.52,.16,'door']);}
 // Elevated side route, with actual continuous ramps; no staircase/collision shortcuts.
 let rx=p.r*(h-2.7),run=name==='overwatch'?9:6,deckLength=name==='overwatch'?12:5,rz=deckLength/2+run+.8;
 toRect(rx,0,4.0,2*rz+3);let lane=p.r<0?left:right;
 for(let sign of [-1,1]){let z=sign*(rz+1),q=lane.reduce((a,b)=>Math.hypot(b[0]-rx,b[1]-z)<Math.hypot(a[0]-rx,a[1]-z)?b:a);route([[rx,z],q],w)}
 // A parallel ground-level branch makes both flanks accessible without traversing the ramp.
 const gx=rx-p.r*3.6;route([[gx,-rz-1],[gx,rz+1]],3.2);
 for(let sign of [-1,1])route([[gx,sign*(rz+1)],[rx,sign*(rz+1)]],3.2);
 // Merge closed raster cells into collision and architectural prisms. Walkable floor is strictly the authored route network.
 const used=cells.map(r=>r.map(()=>false)),theme=themes[name];let id=0;
 for(let z=0;z<span;z++)for(let x=0;x<span;x++){if(cells[z][x]||used[z][x])continue;let X=x+1,Z=z+1;while(X<span&&!cells[z][X]&&!used[z][X])X++;outer:while(Z<span){for(let i=x;i<X;i++)if(cells[Z][i]||used[Z][i])break outer;Z++}for(let j=z;j<Z;j++)for(let i=x;i<X;i++)used[j][i]=true;let ww=X-x,dd=Z-z,H=p.indoor?7.2:4.2+((id*17+name.length*3)%11)*.27,k=name==='cargo'?(id%2?'blue':'rust'):theme;if((ww<2||dd<2)&&k==='lime')k='masonry';box((x+X)/2-h,H/2,(z+Z)/2-h,ww,H,dd,k);id++}
 for(let [x,z,w,d] of plan.roof||[])box(x*s,3.6,z*s,w*s,.24,d*s,'ceiling');
 // Objective cover is offset from the planting point and keeps both entrances unobstructed.
 for(let [i,[x,z]] of sites.entries()){let k=name==='parking'?'vehicle':name==='office'?'desk':name==='frost'?'rock':name==='metro'?'bench':'crate';let xx=x+(i?1.5:-1.5),zz=z+1.6;box(xx,.55,zz,1.2,1.1,1.3,k)}
 box(rx,.9,0,3.2,1.8,deckLength,'deck');for(let sign of [-1,1])box(rx,.9,sign*(deckLength/2+run/2),3.2,1.8,run,'ramp',-sign*2);
 info.routePlan=plan;info.upper=1.8;info.indoor=!!p.indoor;
}
