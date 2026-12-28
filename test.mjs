import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {Renderer} from './public/render.js';
import {rayBox,blocked,move,W,direction,MAPS,GUN_ORDER,GRENADES,speed,advancePlayer as advanceLeanPlayer,eyePosition,hitVolumes,clampLean,leanInput,leanRoll,solidOverlap,supportHeight,recoverPlayer} from './public/shared.js';
test('static arena batched into one draw call; adaptive frame size',()=>{let calls=[],g=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:(_,k)=>['a','n','tint'].indexOf(k),getUniformLocation:(_,k)=>k,createBuffer:()=>({}),drawArrays:(...a)=>calls.push(a)}, {get:(t,k)=>k in t?t[k]:(/^([A-Z_]+)$/.test(k)?1:()=>{})});globalThis.devicePixelRatio=1;let r=new Renderer({getContext:()=>g,clientWidth:1280,clientHeight:720,width:0,height:0});r.frame({x:0,y:2,z:18,yaw:0,pitch:0},[],null,[],[],null,0,false,false,false);assert.ok(r.staticCount>100);assert.equal(calls.length,1);assert.equal(calls[0][2],r.worlds.foundry.count);assert.ok(calls[0][2]>=r.staticCount*36&&calls[0][2]<r.staticCount*150);assert.equal(r.drawCalls,1);calls.length=0;r.frame({x:0,y:2,z:18,yaw:0,pitch:0},[],null,[],[],null,0,false,false,false,'dust');assert.equal(calls.length,1);assert.ok(r.worlds.dust.staticCount>30);for(let i=0;i<9;i++)r.frame({x:0,y:2,z:18,yaw:0,pitch:0},[],'me',[],[],i,.8,true,true,false,'dust',[],[],.5);});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=8000){let end=Date.now()+ms;while(Date.now()<end){let v=fn();if(v)return v;await sleep(20)}throw Error('timeout')}
test('map collision and projectile intersection',()=>{assert.equal(blocked(0,0),true);assert.equal(blocked(0,18),false);assert.equal(rayBox([0,1,5],[0,0,-10],[0,1,0,2,2,2]),.4);assert.equal(rayBox([5,1,5],[0,0,-10],[0,1,0,2,2,2]),null);let p={x:0,z:3,y:0};move(p,0,-1.2);assert.ok(p.z>=2.36&&p.z<3);assert.equal(solidOverlap(p.x,p.z,p.y),false);assert.equal(W.length,9);assert.equal(direction(0,0)[2],-1);assert.equal(GRENADES.length,4);assert.equal(new Set(GUN_ORDER).size,9);assert.equal(blocked(0,18,0,.36,MAPS.dust),false);assert.equal(blocked(-3,-4,0,.36,MAPS.dust),true);assert.ok(speed({walk:true})<speed({}));assert.ok(speed({crouch:true})<speed({walk:true}))});
test('tactical lean is smooth, collision limited, and changes only upper hit volumes',()=>{let p={x:0,y:0,z:0,yaw:0,weapon:7};for(let k=0;k<40;k++)advanceLeanPlayer(p,{lean:1},.025,[]);assert.ok(p.lean>.99);assert.ok(eyePosition(p)[0]>.51);let v=hitVolumes(p);assert.ok(v[0][1][0]>.51);assert.ok(v[1][1][0]>.27);assert.equal(v[2][1][0],0);clampLean(p,[[.8,1,0,.7,2,4,'wall']]);assert.ok(p.lean<.51);for(let k=0;k<40;k++)advanceLeanPlayer(p,{lean:-1},.025,[]);assert.ok(p.lean<-.99);advanceLeanPlayer(p,{jump:true,lean:1},.025,[]);assert.equal(p.lean,0);for(let k=0;k<40;k++)advanceLeanPlayer(p,{},.025,[]);assert.equal(p.lean,0)});
test('Q/E translate AND roll to the correct camera side at every heading',()=>{for(let yaw of [0,Math.PI/2,Math.PI,-Math.PI/2])for(let sign of [-1,1]){let p={x:2,y:0,z:3,yaw,weapon:7};for(let k=0;k<40;k++)advanceLeanPlayer(p,{lean:leanInput(sign<0,sign>0)},.025,[]);let ep=eyePosition(p),side=(ep[0]-p.x)*Math.cos(yaw)+(ep[2]-p.z)*Math.sin(yaw);assert.equal(Math.sign(side),sign);assert.equal(Math.sign(leanRoll(p)),sign)}assert.equal(leanInput(true,true),0)});
test('swept wall collision, solid roof landing, ceiling and recovery',()=>{let wall=[[0,1,0,.15,2,6,'wall']],p={x:-3,y:0,z:0};move(p,6,0,wall);assert.ok(p.x<-.43);assert.equal(solidOverlap(p.x,p.z,p.y,.36,wall),false);let roof=[[0,1,0,4,.4,4,'vent']],q={x:0,y:4,z:0,yaw:0,weapon:7};for(let k=0;k<160;k++)advanceLeanPlayer(q,{},.016,roof);assert.ok(Math.abs(q.y-1.2)<1e-5);assert.equal(supportHeight(0,0,roof),1.2);let r={x:0,y:0,z:0,safe:[-.8,0,0]};assert.ok(recoverPlayer(r,wall));assert.equal(solidOverlap(r.x,r.z,r.y,.36,wall),false)});
test('ground movement cannot leave arena or penetrate solid obstacles during sweeps',()=>{for(let [name,map] of Object.entries(MAPS)){let p={x:0,y:0,z:MAP_INFO[name].spawn,weapon:7};let seed=123456;for(let k=0;k<1000;k++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;p.yaw=(seed%6283)/1000;advanceLeanPlayer(p,{f:1,s:seed%2?1:-1,jump:k%80===0,lean:k%2?1:-1},.05,map);assert.ok(Math.abs(p.x)<MAP_INFO[name].half&&Math.abs(p.z)<MAP_INFO[name].half,name);assert.ok(!solidOverlap(p.x,p.z,p.y,.36,map),name+' collision at '+JSON.stringify([p.x,p.y,p.z]));}}});
test('two actual WebSockets, private rooms, countdown, movement, shooting, damage, reload, and bot', {timeout:30000},async t=>{
 let port=19000+Math.floor(Math.random()*10000),child=spawn(process.execPath,['server.js'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:String(port),DUEL_TEST_WIN_SCORE:"1",DUEL_TEST_BUY_MS:"1800"},stdio:['ignore','pipe','inherit']});t.after(()=>child.kill());await new Promise(r=>child.stdout.once('data',r));let response=await fetch('http://127.0.0.1:'+port);assert.equal(response.status,200);assert.match(await response.text(),/DUEL/);
 async function connect(mode,code,name,rules="aim",map="foundry"){let ws=new WebSocket('ws://127.0.0.1:'+port+'/ws'),c={ws,state:null,id:null,error:null,code:null};t.after(()=>ws.close());ws.addEventListener('message',e=>{let m=JSON.parse(e.data);if(m.type==='joined'){c.id=m.id;c.code=m.code}else if(m.type==='state')c.state=m;else if(m.type==='error')c.error=m.message;else if(m.type==='pong')c.pong=m.t});await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});ws.send(JSON.stringify({type:'join',mode,code,name,rules,map,aim:1}));await until(()=>c.id||c.error);return c}
 let a=await connect('create',null,'Alpha');await until(()=>a.state?.phase==='waiting');a.ws.send(JSON.stringify({type:'ping',t:12345}));await until(()=>a.pong===12345);let b=await connect('join',a.code,'Bravo');let full=await connect('join',a.code,'Third');assert.ok(full.error);await until(()=>a.state?.phase==='play',5000);assert.equal(a.state.players.length,2);
 const own=c=>c.state.players.find(p=>p.id===c.id);const send=(c,input={})=>c.ws.send(JSON.stringify({type:'input',input:{yaw:own(c).yaw,pitch:0,weapon:1,...input}}));
 send(a,{lean:1});await until(()=>own(a).lean>.6);assert.ok(b.state.players.find(p=>p.id===a.id).lean>=0);await until(()=>b.state.players.find(p=>p.id===a.id).lean>.6);send(a,{lean:-1});await until(()=>own(a).lean<-.5);send(a);await until(()=>Math.abs(own(a).lean)<.05);
 // Move both through a clear lane near x=14; server computes the positions.
 for(let k=0;k<140;k++){for(let c of [a,b]){let p=own(c);send(c,{s:Math.max(-1,Math.min(1,(14-p.x)*2))*(c===a?1:-1)})}if(Math.abs(own(a).x-14)<.12&&Math.abs(own(b).x-14)<.12)break;await sleep(25)}
 assert.ok(own(a).x>13&&own(b).x>13,'server movement');send(a);send(b);await sleep(120);
 // Travel toward one another in this lane.
 for(let k=0;k<75;k++){send(a,{f:own(a).z>7?1:0});send(b,{f:own(b).z< -7?1:0});await sleep(25)}
 send(a);send(b);await sleep(150);
 let before=own(a).ammo[1], hp=own(b).hp;
 send(a,{yaw:Math.PI,shot:true});await until(()=>own(a).ammo[1]===before-1);send(a,{reload:true});await until(()=>own(a).reload>0);send(a);await until(()=>own(a).ammo[1]===before,3000);assert.equal(own(a).reserve[1],W[1].reserve-1);

 for(let k=0;k<155;k++){let p=own(a),q=own(b),yaw=Math.atan2(q.x-p.x,-(q.z-p.z));send(a,{yaw,pitch:-.017,fire:true,scope:true});send(b);if(a.state.phase!=='play')break;await sleep(35)}
 assert.ok(own(a).ammo[1]<before||own(a).reserve[1]<W[1].reserve-1,'server consumed magazine');assert.ok(own(b).hp<hp,'server registered damage');await until(()=>a.state.phase==='finished',4000);assert.equal(own(a).score,1);a.ws.send(JSON.stringify({type:'rematch'}));b.ws.send(JSON.stringify({type:'rematch'}));await until(()=>a.state.phase==='ready');assert.equal(own(a).score,0);
 let bot=await connect('bot',null,'Solo','classic','dust');await until(()=>bot.state?.phase==='ready');assert.notEqual(bot.code,a.code);assert.equal(bot.state.map,'dust');assert.equal(own(bot).money,800);
 const buy=(kind,index)=>bot.ws.send(JSON.stringify({type:'buy',kind,index}));
 buy('weapon',2);buy('grenade',0);await until(()=>own(bot).grenades[0]===1);assert.equal(own(bot).money,500);assert.ok(!own(bot).owned.includes(2));buy('helmet');await until(()=>own(bot).helmet);assert.equal(own(bot).money,150);buy('grenade',0);buy('armor');
 await until(()=>bot.state.phase==='play');assert.equal(own(bot).money,150);assert.equal(own(bot).armor,0);
 send(bot,{weapon:2,throw:0});await until(()=>own(bot).grenades[0]===0);assert.equal(own(bot).weapon,7);assert.equal(bot.state.grenades[0].type,0);await until(()=>bot.state.grenades.length===0,3000);buy('weapon',3);await sleep(100);assert.equal(own(bot).money,150);
 let gun=await connect('bot',null,'Gun','gun','dust');await until(()=>gun.state?.phase==='ready');assert.equal(own(gun).weapon,GUN_ORDER[0]);assert.deepEqual(own(gun).owned,[GUN_ORDER[0]]);gun.ws.send(JSON.stringify({type:'buy',kind:'weapon',index:3}));await sleep(100);assert.equal(own(gun).money,800);

});
test('Classic grenades are owned, consumed and create server-side timed zones', {timeout:18000}, async t=>{
 let port=31000+Math.floor(Math.random()*5000),child=spawn(process.execPath,['server.js'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:String(port),DUEL_TEST_BUY_MS:'2500'},stdio:['ignore','pipe','inherit']});t.after(()=>child.kill());await new Promise(r=>child.stdout.once('data',r));
 async function connect(mode,code){let ws=new WebSocket('ws://127.0.0.1:'+port+'/ws'),c={ws};t.after(()=>ws.close());ws.addEventListener('message',e=>{let m=JSON.parse(e.data);if(m.type==='joined'){c.id=m.id;c.code=m.code}else if(m.type==='state'){c.state=m;c.events=(c.events||[]).concat(m.events)}});await new Promise(r=>ws.addEventListener('open',r,{once:true}));ws.send(JSON.stringify({type:'join',mode,code,map:'dust',rules:'classic'}));await until(()=>c.id);return c}
 let a=await connect('create'),b=await connect('join',a.code);await until(()=>a.state?.phase==='ready');const own=c=>c.state.players.find(p=>p.id===c.id);const send=(c,m)=>c.ws.send(JSON.stringify(m));
 for(let type of [2,3])send(a,{type:'buy',kind:'grenade',index:type});for(let type of [0,1])send(b,{type:'buy',kind:'grenade',index:type});
 await until(()=>own(a).money===100&&own(b).money===300);assert.deepEqual(own(a).grenades,[0,0,1,1]);assert.deepEqual(own(b).grenades,[1,1,0,0]);
 await until(()=>a.state.phase==='play');function throwG(c,type){send(c,{type:'input',input:{yaw:own(c).yaw,pitch:.1,weapon:7,throw:type}})}
 throwG(a,2);throwG(b,0);await until(()=>a.state.zones.some(z=>z.type===2)&&a.events.some(e=>e.kind==='grenade'&&e.type===0));throwG(a,3);throwG(b,1);await until(()=>a.state.zones.some(z=>z.type===3)&&a.events.some(e=>e.kind==='grenade'&&e.type===1));assert.deepEqual(own(a).grenades,[0,0,0,0]);assert.deepEqual(own(b).grenades,[0,0,0,0]);
 throwG(a,2);await sleep(100);assert.equal(a.state.grenades.length,0);
});

import {launchGrenade,stepGrenade} from './public/grenade.js';
import {buildModel,weaponPose} from './public/models.js';
import {makeSounds,stepSound,reloadCues} from './public/audio.js';
import {floorHeight,surfaceAt} from './public/shared.js';
test('grenade swept collision, wall normal, floor rest and throw strength',()=>{
 let wall=[0,1.5,0,.4,3,6,'wall'],g=launchGrenade([-1,1.4,0],[1,0,.2],1);g.v=[25,0,3];let impact=stepGrenade(g,.05,[wall]);assert.ok(impact>10);assert.ok(g.o[0]<-.32);assert.ok(g.v[0]<0);assert.ok(g.v[2]>0);assert.ok(g.spin.every(Number.isFinite));
 let drop=launchGrenade([0,2,0],[0,-1,0],.25);for(let i=0;i<600;i++)stepGrenade(drop,1/60,[]);assert.ok(drop.rest);assert.ok(drop.o[1]>=.125&&drop.o[1]<.14);assert.deepEqual(drop.v,[0,0,0]);
 let weak=launchGrenade([0,1.7,0],[0,0,-1],.25),strong=launchGrenade([0,1.7,0],[0,0,-1],1);for(let i=0;i<30;i++){stepGrenade(weak,1/60,[]);stepGrenade(strong,1/60,[])}assert.ok(strong.o[2]<weak.o[2]-2);
});
test('Dust terrace stairs reachable in both directions and spawn routes remain open',()=>{
 for(let dir of [1,-1]){let p={x:10.7*dir,y:0,z:4.15*dir};for(let k=0;k<110;k++)move(p,.06*dir,0,MAPS.dust);assert.ok(p.x*dir>17);assert.ok(Math.abs(p.y-1.44)<.001);assert.ok(Math.abs(floorHeight(p.x,p.z,MAPS.dust)-1.44)<.001);assert.equal(surfaceAt(p.x,p.z,p.y,'dust'),'stone')}
 // 2m navigation grid: ensure path between both spawns remains.
 let seen=new Set(['0,18']),queue=[[0,18]];for(let i=0;i<queue.length;i++){let [x,z]=queue[i];for(let [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){let X=x+dx,Z=z+dz,k=X+','+Z;if(Math.abs(X)>20||Math.abs(Z)>20||seen.has(k)||blocked(X,Z,0,.55,MAPS.dust))continue;seen.add(k);queue.push([X,Z])}}assert.ok(seen.has('0,-18'));
});
test('articulated original weapon meshes and staged reload poses',()=>{
 let fingerprints=new Set();for(let i=0;i<9;i++){let m=buildModel(i);assert.ok(m.body.length>200);assert.ok(m.right.length>500);assert.ok(m.left.length>500);for(let k of ['body','mag','action','right','left']){assert.equal(m[k].length%27,0);assert.ok(m[k].every(Number.isFinite))}fingerprints.add(JSON.stringify(m.body));let a=weaponPose(i,-1,0,0,0,0,0,-1),b=weaponPose(i,.35,0,0,0,0,0,-1);assert.notDeepEqual(a.root,b.root);if(i!==5&&i!==8)assert.notDeepEqual(a.mag,b.mag)}assert.equal(fingerprints.size,9);assert.equal(reloadCues(5).length,4);
});
test('footstep audio profiles are quieter, slower-onset and varied; all effects finite',()=>{
 let ac={sampleRate:24000,createBuffer:(c,n)=>{let a=new Float32Array(n);return{getChannelData:()=>a}}},s=makeSounds(ac);
 let stats=b=>{let a=b.getChannelData(0),peak=0,energy=0,early=0;for(let i=0;i<a.length;i++){assert.ok(Number.isFinite(a[i]));peak=Math.max(peak,Math.abs(a[i]));energy+=a[i]*a[i];if(i<240)early+=a[i]*a[i]}return {peak,energy,early}};
 let gun=stats(s[0]);for(let surface of ['stone','sand','metal'])for(let k=0;k<4;k++){let x=stats(s[stepSound(surface,k)]);assert.ok(x.peak<gun.peak*.6);assert.ok(x.early<gun.early*.08);assert.ok(x.energy>0);if(k)assert.notDeepEqual(s[stepSound(surface,k)].getChannelData(0),s[stepSound(surface,0)].getChannelData(0))}
 for(let b of s)assert.ok(stats(b).energy>0);
});
import {MAP_INFO,advancePlayer,knifeHit,SKINS} from './public/shared.js';
test('all five maps have connected spawn routes; Frost towers have reachable elevation',()=>{
 for(let [name,map] of Object.entries(MAPS)){let {half,spawn}=MAP_INFO[name],seen=new Set(['0,'+spawn]),q=[[0,spawn]];assert.ok(!blocked(0,spawn,0,.36,map));for(let i=0;i<q.length;i++){let [x,z]=q[i];for(let [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){let X=x+dx,Z=z+dz,k=X+','+Z;if(Math.abs(X)>=half-1||Math.abs(Z)>=half-1||seen.has(k)||blocked(X,Z,0,.55,map))continue;seen.add(k);q.push([X,Z])}}assert.ok(seen.has('0,'+-spawn),name)}
 for(let sign of [-1,1]){let p={x:sign*13.6,y:0,z:sign*-9};for(let k=0;k<200;k++)move(p,sign*.05,0,MAPS.frost);assert.ok(p.y>=2.39)}
});
test('weighted movement, jump and landing, crouch, knife attack variants and skins',()=>{
 let p={x:0,y:0,z:0,yaw:0,weapon:7};advancePlayer(p,{f:1},.016,[]);assert.ok(-p.vz<3&&-p.vz>0);for(let n=0;n<60;n++)advancePlayer(p,{f:1},.016,[]);assert.ok(-p.vz>5);let v=Math.abs(p.vz);advancePlayer(p,{walk:true},.016,[]);assert.ok(Math.abs(p.vz)<v);advancePlayer(p,{jump:true},.016,[]);assert.ok(p.y>0);let landed=false;for(let n=0;n<100;n++){advancePlayer(p,{},.016,[]);landed||=p.land>0}assert.ok(landed&&p.grounded);for(let n=0;n<30;n++)advancePlayer(p,{crouch:true},.016,[]);assert.ok(p.crouchBlend>.95);
 let a={x:0,y:0,z:0,yaw:0},b={x:0,y:0,z:-1,yaw:0,hp:100};assert.ok(knifeHit(a,b,true)>knifeHit(a,b,false));assert.ok(knifeHit(a,b,true)>knifeHit(a,{...b,yaw:Math.PI},true));assert.equal(knifeHit(a,{...b,z:-5}),0);assert.equal(Object.keys(SKINS).length,5);
});
test('all new modes, map/night/skin sync, deathmatch respawn and kill event on actual sockets',{timeout:30000},async t=>{
 let port=36000+Math.floor(Math.random()*5000),child=spawn(process.execPath,['server.js'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit']});t.after(()=>child.kill());await new Promise(r=>child.stdout.once('data',r));
 async function conn(mode,code,rules,map){let ws=new WebSocket('ws://127.0.0.1:'+port+'/ws'),c={ws,events:[]};t.after(()=>ws.close());ws.onmessage=e=>{let m=JSON.parse(e.data);if(m.type==='joined'){c.id=m.id;c.code=m.code}else if(m.type==='state'){c.state=m;c.events.push(...m.events)}};await new Promise(r=>ws.onopen=r);ws.send(JSON.stringify({type:'join',mode,code,rules,map,night:true,skin:'arctic'}));await until(()=>c.id);return c}
 let own=c=>c.state.players.find(p=>p.id===c.id),send=(c,input)=>c.ws.send(JSON.stringify({type:'input',input}));
 for(let [rules,map] of [['awp','frost'],['random','metro']]){let a=await conn('create',null,rules,map),b=await conn('join',a.code);await until(()=>a.state?.phase==='ready'&&b.state?.phase==='ready');assert.equal(a.state.map,map);assert.equal(b.state.night,true);assert.equal(own(a).skin,'arctic');assert.equal(own(a).weapon,own(b).weapon);if(rules==='awp')assert.deepEqual(own(a).owned,[2,8]);a.ws.close();b.ws.close();let bot=await conn('bot',null,rules,map);await until(()=>bot.state?.phase==='ready');assert.equal(bot.state.players.length,2);bot.ws.close()}
 let a=await conn('create',null,'dm','foundry'),b=await conn('join',a.code);await until(()=>a.state?.phase==='play');assert.equal(own(a).owned.length,9);assert.equal(a.state.target,20);
 for(let k=0;k<140;k++){for(let c of [a,b]){let p=own(c);send(c,{yaw:p.yaw,weapon:1,s:Math.max(-1,Math.min(1,(14-p.x)*2))*(c===a?1:-1),flashlight:true})}if(Math.abs(own(a).x-14)<.12&&Math.abs(own(b).x-14)<.12)break;await sleep(25)}
 await until(()=>own(a).flashlight);for(let k=0;k<75;k++){send(a,{yaw:0,weapon:1,f:own(a).z>7?1:0,flashlight:true});send(b,{yaw:Math.PI,weapon:1,f:own(b).z< -7?1:0});await sleep(25)}
 for(let k=0;k<180;k++){let p=own(a),q=own(b);send(a,{yaw:Math.atan2(q.x-p.x,-(q.z-p.z)),pitch:-.018,fire:true,scope:true,weapon:1});if(q.hp===0)break;await sleep(35)}
 assert.equal(own(b).hp,0);assert.equal(a.state.phase,'play');assert.equal(own(a).score,1);assert.ok(own(b).death);assert.ok(a.events.some(e=>e.kind==='kill'));let seq=own(b).seq;await until(()=>own(b).hp===100&&own(b).seq!==seq,3500);assert.equal(a.state.phase,'play');
});
import {config,setupObjective,objectives,route,openSpot} from './operations.js';
import {MODES,PVE} from './public/shared.js';
test('all seven arenas and actual accessible elevated platforms; server fall damage and ceiling',()=>{
 assert.equal(Object.keys(MAPS).length,7);assert.equal(Object.keys(MODES).length,16);
 for(let [name,x,z,h] of [['foundry',-18,10.8,3.36],['frost',-27,20.8,4.32],['rooftop',-18,11.8,3.36],['metro',-5,17.8,2.88],['office',-3,-7.2,3.36],['overwatch',-22,25.8,4.32]]){let p={x,y:0,z};for(let k=0;k<230;k++)move(p,0,-.05,MAPS[name]);assert.ok(p.y>=h-.01,name+': '+p.y)}
 let p={x:0,y:8,z:0,yaw:0,weapon:7};let damage=0;for(let i=0;i<180;i++){advancePlayer(p,{},.016,[]);damage=Math.max(damage,p.fallDamage||0)}assert.ok(damage>0);assert.ok(p.grounded);
 let next=route('office',{x:-3,y:0,z:-7},[-3,3.36,-18],Date.now());assert.ok(next.every(Number.isFinite));
});
function objectiveRoom(mode){let p={id:'a',team:0,hp:100,x:0,y:0,z:0,score:0,money:800,input:{interact:true}},q={id:'b',team:1,hp:100,x:0,y:0,z:0,score:0,money:800,input:{}};let r={mode,map:'foundry',round:1,sizes:[1,1],players:[p,q],teamScore:[0,0],targetScore:3,waves:10};setupObjective(r);let result=null,api={event:()=>{},zombie:()=>{},finish:(p,c,f)=>{result={p,c,f}}};return {r,p,q,api,result:()=>result}}
test('authoritative objective rules: bomb, hill, flags, extraction, wave completion and resurrection',()=>{
 let a=objectiveRoom('bomb'),{r,p,q,api}=a;[p.x,p.y,p.z]=r.objective.sites[0];for(let i=0;i<26;i++)objectives(r,.1,1000+i*100,api);assert.ok(r.objective.armed);p.input.interact=false;q.input.interact=true;[q.x,q.y,q.z]=r.objective.at;for(let i=0;i<42;i++)objectives(r,.1,4000+i*100,api);assert.equal(a.result()?.p.id,'b');
 a=objectiveRoom('hill');({r,p,q,api}=a);[p.x,p.y,p.z]=r.objective.center;q.x=20;q.z=20;for(let i=0;i<35;i++)objectives(r,.1,1000+i*100,api);assert.ok(r.teamScore[0]>=3);assert.equal(a.result()?.p.id,'a');
 a=objectiveRoom('flag');({r,p,q,api}=a);[p.x,p.y,p.z]=r.objective.base[1];q.x=10;q.z=0;objectives(r,.1,1000,api);assert.equal(r.objective.flags[1].carrier,p.id);[p.x,p.y,p.z]=r.objective.base[0];objectives(r,.1,1100,api);assert.equal(r.teamScore[0],1);
 a=objectiveRoom('extraction');({r,p,q,api}=a);q.team=0;q.hp=0;q.downed=true;[p.x,p.y,p.z]=r.objective.tasks[0];Object.assign(q,{x:p.x,y:p.y,z:p.z});for(let i=0;i<32;i++)objectives(r,.1,1000+i*100,api);assert.equal(q.hp,45);assert.equal(r.objective.stage,1);[p.x,p.y,p.z]=r.objective.tasks[1];for(let i=0;i<32;i++)objectives(r,.1,5000+i*100,api);assert.equal(r.objective.stage,2);[p.x,p.y,p.z]=r.objective.tasks[2];for(let i=0;i<52;i++)objectives(r,.1,9000+i*100,api);assert.ok(a.result()?.f);
 a=objectiveRoom('survival');({r,p,q,api}=a);q.team=0;r.round=10;r.objective.spawned=r.objective.total;objectives(r,.1,1000,api);assert.ok(a.result()?.f);assert.ok(p.money>800);
});
test('3v3 real sockets, custom lobby, reconnect, modes and capped PvE load',{timeout:45000},async t=>{
 let port=42000+Math.floor(Math.random()*5000),child=spawn(process.execPath,['server.js'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:String(port),DUEL_TEST_BUY_MS:'500',DUEL_TEST_WAVE_SIZE:'24',DUEL_TEST_SPAWN_MS:'65'},stdio:['ignore','pipe','inherit']});t.after(()=>child.kill());await new Promise(r=>child.stdout.once('data',r));
 async function conn(m){let ws=new WebSocket('ws://127.0.0.1:'+port+'/ws'),c={ws,bytes:0,frames:0};t.after(()=>ws.close());ws.onmessage=e=>{let v=JSON.parse(e.data);if(v.type==='joined'){Object.assign(c,{id:v.id,code:v.code,token:v.token})}else if(v.type==='state'){c.state=v;c.frames++;c.bytes+=e.data.length}else if(v.type==='pong')c.pong=v.t;else if(v.type==='error')c.error=v.message};await new Promise(r=>ws.onopen=r);ws.send(JSON.stringify({type:'join',...m}));await until(()=>c.id||c.error);assert.ok(c.id,c.error);return c}
 let send=(c,m)=>c.ws.send(JSON.stringify(m)),own=c=>c.state.players.find(p=>p.id===c.id);
 let a=await conn({mode:'create',format:'3v3',custom:true,rules:'hill',map:'office',fill:true,difficulty:'elite'}),b=await conn({mode:'join',code:a.code});await until(()=>a.state?.players.length===2);assert.notEqual(own(a).team,own(b).team);send(a,{type:'start'});await until(()=>a.state?.players.length===6);assert.deepEqual(a.state.sizes,[3,3]);assert.equal(a.state.players.filter(p=>p.bot).length,4);assert.ok(a.state.players.every(p=>!('token' in p)));
 await until(()=>a.state.phase==='play',6000);let token=b.token,id=b.id;b.ws.close();await sleep(250);b=await conn({mode:'join',code:a.code,token});assert.equal(b.id,id);await until(()=>b.state?.phase==='play');send(a,{type:'command',command:'hold'});send(a,{type:'mark'});await until(()=>a.state.markers.length>0);
 let modes=['bomb','flag','pistol','blackout','roulette','infection','endless','extraction'];for(let rules of modes){let c=await conn({mode:'bot',rules,map:'frost',custom:true,format:'1v1',coop:1});await until(()=>c.state?.phase==='ready');assert.equal(c.state.mode,rules);if(rules==='blackout')assert.ok(c.state.night);if(rules==='pistol')assert.deepEqual(own(c).owned,[3,7,8]);if(rules==='infection')assert.equal(c.state.players.filter(p=>p.infected).length,1);c.ws.close()}
 let z=await conn({mode:'bot',rules:'survival',map:'office',format:'3v3',coop:3,custom:true,fill:true,difficulty:'veteran'});await until(()=>z.state?.phase==='play');await until(()=>z.state.players.filter(p=>p.zombie&&p.hp>0).length===12,7500);assert.equal(z.state.players.filter(p=>!p.zombie).length,3);
 let t0=Date.now(),f0=a.frames,zb=z.frames;for(let i=0;i<60;i++){for(let c of [a,b,z]){if(c.ws.readyState===1)send(c,{type:'input',input:{yaw:0,weapon:7,f:0,fire:false}})}await sleep(50)}assert.ok(a.frames-f0>=25,'3v3 broadcast rate');assert.ok(z.frames-zb>=25,'PvE broadcast rate');assert.ok(z.state.players.filter(p=>p.zombie&&p.hp>0).length<=12);console.log('load 3v3 snapshots/sec',Math.round((a.frames-f0)*1000/(Date.now()-t0)),'PvE snapshots/sec',Math.round((z.frames-zb)*1000/(Date.now()-t0)),'mean state bytes',Math.round(a.bytes/a.frames),Math.round(z.bytes/z.frames),'active infected',z.state.players.filter(p=>p.zombie&&p.hp>0).length);send(a,{type:'ping',t:123});await until(()=>a.pong===123);
});

import {ShotRadar} from './public/atlas.js';
import {routeWalls} from './public/routes.js';
test('each original arena has at least two independently reachable middle passages and route partitions',()=>{
 for(const [name,map] of Object.entries(MAPS)){
  const {half:h,spawn:s}=MAP_INFO[name];
  assert.ok(routeWalls[name].length>=6,name);
  let routes=0;
  // Constrain the central strip to separate left, center and right lanes.
  for(const lane of [-1,0,1]){
   const seen=new Set(['0,'+s]),queue=[[0,s]];
   for(let i=0;i<queue.length;i++){
    const [x,z]=queue[i];
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const X=x+dx,Z=z+dz,k=X+','+Z;
     if(Math.abs(X)>=h-1||Math.abs(Z)>=h-1||seen.has(k)||blocked(X,Z,0,.4,map))continue;
     if(Math.abs(Z)<=4&&(lane<0?X>-h*.25:lane>0?X<h*.25:Math.abs(X)>h*.25))continue;
     if(blocked(x+dx*.5,z+dz*.5,0,.4,map))continue;
     seen.add(k);queue.push([X,Z]);
    }
   }
   routes+=Number(seen.has('0,'+-s));
  }
  assert.ok(routes>=2,name+' distinct paths '+routes);
  // All three team members have valid starting positions in both halves.
  for(const z of [-s,s])for(const x of [-2.4,0,2.4])assert.equal(blocked(x,z,0,.36,map),false,name);
 }
});
test('radar never tracks live enemy movement, ignores knives and allies, expires shots and clears at phase change',()=>{
 const me={id:'a',team:0},enemy={id:'b',team:1,x:12,y:0,z:13},ally={id:'c',team:0};const players=[me,enemy,ally],radar=new ShotRadar(),state={room:'ABC',map:'office',round:1,phase:'play'};
 radar.sync(state,me);assert.deepEqual(radar.visible(1000),[]);
 radar.record({kind:'shot',id:'b',weapon:8,o:[2,1,3]},players,me,1000);radar.record({kind:'shot',id:'c',weapon:1,o:[2,1,3]},players,me,1000);assert.deepEqual(radar.visible(1000),[]);
 radar.record({kind:'shot',id:'b',weapon:1,o:[2,1,3]},players,me,1000);enemy.x=20;enemy.z=19;
 assert.deepEqual(radar.visible(1500),[{x:2,y:1,z:3,until:3000}]);assert.deepEqual(radar.visible(3000),[]);
 radar.record({kind:'shot',id:'b',weapon:2,o:[5,1,6]},players,me,3100);radar.sync({...state,round:2,phase:'ready'},me);assert.deepEqual(radar.visible(3101),[]);
});

import {roundedVolume,beveledBox,materialFor} from './public/visuals.js';
test('traversable building shells keep genuine interior and opposing door openings',()=>{
 for(const [name,x,z,w,d,axis] of [['foundry',-10,-9,5,10,'z'],['dust',-12,-10,8,8,'x'],['frost',-15,-19,8,6,'x'],['rooftop',-11,-10,7,6,'x'],['metro',-10,-10,4,13,'z'],['overwatch',-6,-13,4,4,'z']]){
  assert.equal(blocked(x,z,0,.36,MAPS[name]),false,name+' interior');
  for(const s of [-1,1]){let p={x,y:0,z};for(let k=0;k<Math.ceil((axis==='x'?w:d)/2/.05)+10;k++)move(p,axis==='x'?s*.05:0,axis==='z'?s*.05:0,MAPS[name]);assert.ok(Math.abs((axis==='x'?p.x-x:p.z-z))>(axis==='x'?w:d)/2+.2,name+' doorway '+s);}
 }
});
test('rounded mesh LODs are finite, progressively detailed and stay within the unit collider',()=>{
 let counts=[];for(let sides of [6,10,14]){const mesh=roundedVolume(sides);counts.push(mesh.length);assert.equal(mesh.length%18,0);assert.ok(mesh.every(Number.isFinite));for(let i=0;i<mesh.length;i+=6){assert.ok(mesh.slice(i,i+3).every(v=>Math.abs(v)<=.50001));assert.ok(Math.abs(Math.hypot(...mesh.slice(i+3,i+6))-1)<.001);}}
 assert.ok(counts[0]<counts[1]&&counts[1]<counts[2]);assert.ok(beveledBox().every(Number.isFinite));assert.notEqual(materialFor('masonry','dust'),materialFor('steelwall','foundry'));
});
