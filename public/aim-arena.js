// Original indoor two-ended practice arena. Metres, centered at (0,0).
// Only the two spawn-side strips contain internal cover. The middle is empty.
const width=14,depth=20,height=4.2,half=11.5;
const boxes=[
 [-7.15,height/2,0,.3,height,20.6,'steelwall'],[7.15,height/2,0,.3,height,20.6,'steelwall'],
 [0,height/2,-10.15,14.6,height,.3,'steelwall'],[0,height/2,10.15,14.6,height,.3,'steelwall'],
 [0,height+.12,0,14.6,.24,20.6,'ceiling'],
 // Exclude the area beyond the physical shell from the navigation grid.
 [-9.4,5,0,4.2,10,23,'void'],[9.4,5,0,4.2,10,23,'void'],
 [0,5,-11,14.6,10,1.4,'void'],[0,5,11,14.6,10,1.4,'void']
];
const covers=[];
for(let side of [-1,1])for(let x of [-4.3,0,4.3]){
 const h=2.05,w=2.65,d=.8,z=side*6.7;
 covers.push([x,h/2,z,w,h,d,'bunkerwall']);
}
boxes.push(...covers);
const spawns=[1,-1].map(side=>[-4.3,0,4.3].map(x=>[x,0,side*8.6]));
const poly=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const blueprint={size:[width,depth],zones:[
 {name:'Центр',kind:'in',poly:poly(0,0,14,20)}, {name:'T',kind:'out',poly:poly(0,17,14,20)}, {name:'CT',kind:'out',poly:poly(0,0,14,3)}
],routes:[],walls:[[0,0,0,20],[0,14,0,20],[1,0,0,14],[1,20,0,14]],props:covers.map(([x,y,z,w,h,d])=>[x+7-w/2,z+10-d/2,x+7+w/2,z+10+d/2,'bunkerwall']),decks:[]};
export const AIM_ARENA={boxes,info:{half,spawn:8.6,spawns,scale:1,indoor:true,sites:[],width,depth,upper:0,landmark:'Aim Box',blueprint,buildings:[],routePlan:{rooms:[]},portals:[],addedCover:covers,aimOnly:true}};
