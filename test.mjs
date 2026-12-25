import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {Renderer} from './public/render.js';
import {rayBox,blocked,move,W,direction,MAPS,GUN_ORDER,GRENADES,speed} from './public/shared.js';
test('static arena batched into one draw call; adaptive frame size',()=>{let calls=[],g=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:(_,k)=>['a','n','tint'].indexOf(k),getUniformLocation:(_,k)=>k,createBuffer:()=>({}),drawArrays:(...a)=>calls.push(a)}, {get:(t,k)=>k in t?t[k]:(/^([A-Z_]+)$/.test(k)?1:()=>{})});globalThis.devicePixelRatio=1;let r=new Renderer({getContext:()=>g,clientWidth:1280,clientHeight:720,width:0,height:0});r.frame({x:0,y:2,z:18,yaw:0,pitch:0},[],null,[],[],null,0,false,false,false);assert.ok(r.staticCount>100);assert.equal(calls.length,1);assert.equal(calls[0][2],r.staticCount*36);assert.equal(r.drawCalls,1);calls.length=0;r.frame({x:0,y:2,z:18,yaw:0,pitch:0},[],null,[],[],null,0,false,false,false,'dust');assert.equal(calls.length,1);assert.ok(r.worlds.dust.staticCount>30);for(let i=0;i<9;i++)r.frame({x:0,y:2,z:18,yaw:0,pitch:0},[],'me',[],[],i,.8,true,true,false,'dust',[],[],.5);});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=8000){let end=Date.now()+ms;while(Date.now()<end){let v=fn();if(v)return v;await sleep(20)}throw Error('timeout')}
test('map collision and projectile intersection',()=>{assert.equal(blocked(0,0),true);assert.equal(blocked(0,18),false);assert.equal(rayBox([0,1,5],[0,0,-10],[0,1,0,2,2,2]),.4);assert.equal(rayBox([5,1,5],[0,0,-10],[0,1,0,2,2,2]),null);let p={x:0,z:3,y:0};move(p,0,-1.2);assert.equal(p.z,3);assert.equal(W.length,9);assert.equal(direction(0,0)[2],-1);assert.equal(GRENADES.length,4);assert.equal(new Set(GUN_ORDER).size,9);assert.equal(blocked(0,18,0,.36,MAPS.dust),false);assert.equal(blocked(-3,-4,0,.36,MAPS.dust),true);assert.ok(speed({walk:true})<speed({}));assert.ok(speed({crouch:true})<speed({walk:true}))});
test('two actual WebSockets, private rooms, countdown, movement, shooting, damage, reload, and bot', {timeout:30000},async t=>{
 let port=19000+Math.floor(Math.random()*10000),child=spawn(process.execPath,['server.js'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:String(port),DUEL_TEST_WIN_SCORE:"1",DUEL_TEST_BUY_MS:"1800"},stdio:['ignore','pipe','inherit']});t.after(()=>child.kill());await new Promise(r=>child.stdout.once('data',r));let response=await fetch('http://127.0.0.1:'+port);assert.equal(response.status,200);assert.match(await response.text(),/DUEL/);
 async function connect(mode,code,name,rules="aim",map="foundry"){let ws=new WebSocket('ws://127.0.0.1:'+port+'/ws'),c={ws,state:null,id:null,error:null,code:null};t.after(()=>ws.close());ws.addEventListener('message',e=>{let m=JSON.parse(e.data);if(m.type==='joined'){c.id=m.id;c.code=m.code}else if(m.type==='state')c.state=m;else if(m.type==='error')c.error=m.message;else if(m.type==='pong')c.pong=m.t});await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});ws.send(JSON.stringify({type:'join',mode,code,name,rules,map,aim:1}));await until(()=>c.id||c.error);return c}
 let a=await connect('create',null,'Alpha');await until(()=>a.state?.phase==='waiting');a.ws.send(JSON.stringify({type:'ping',t:12345}));await until(()=>a.pong===12345);let b=await connect('join',a.code,'Bravo');let full=await connect('join',a.code,'Third');assert.ok(full.error);await until(()=>a.state?.phase==='play',5000);assert.equal(a.state.players.length,2);
 const own=c=>c.state.players.find(p=>p.id===c.id);const send=(c,input={})=>c.ws.send(JSON.stringify({type:'input',input:{yaw:own(c).yaw,pitch:0,weapon:1,...input}}));
 // Move both through a clear lane near x=14; server computes the positions.
 for(let k=0;k<140;k++){for(let c of [a,b]){let p=own(c);send(c,{s:Math.max(-1,Math.min(1,(14-p.x)*2))*(c===a?1:-1)})}if(Math.abs(own(a).x-14)<.12&&Math.abs(own(b).x-14)<.12)break;await sleep(25)}
 assert.ok(own(a).x>13&&own(b).x>13,'server movement');send(a);send(b);await sleep(120);
 // Travel toward one another in this lane.
 for(let k=0;k<75;k++){send(a,{f:own(a).z>7?1:0});send(b,{f:own(b).z< -7?1:0});await sleep(25)}
 send(a);send(b);await sleep(150);
 let before=own(a).ammo[1], hp=own(b).hp;
 send(a,{yaw:Math.PI,shot:true});await until(()=>own(a).ammo[1]===before-1);send(a,{reload:true});await until(()=>own(a).reload>0);send(a);await until(()=>own(a).ammo[1]===before,3000);assert.equal(own(a).reserve[1],W[1].reserve-1);

 for(let k=0;k<65;k++){let p=own(a),q=own(b),yaw=Math.atan2(q.x-p.x,-(q.z-p.z));send(a,{yaw,pitch:.012,fire:true});send(b);if(a.state.phase!=='play')break;await sleep(35)}
 assert.ok(own(a).ammo[1]<before,'server consumed magazine');assert.ok(own(b).hp<hp,'server registered damage');assert.equal(a.state.phase,'finished');assert.equal(own(a).score,1);a.ws.send(JSON.stringify({type:'rematch'}));b.ws.send(JSON.stringify({type:'rematch'}));await until(()=>a.state.phase==='ready');assert.equal(own(a).score,0);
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
 throwG(a,2);throwG(b,0);await until(()=>a.state.zones.some(z=>z.type===2));assert.ok(a.events.some(e=>e.kind==='grenade'&&e.type===0));throwG(a,3);throwG(b,1);await until(()=>a.state.zones.some(z=>z.type===3));assert.ok(a.events.some(e=>e.kind==='grenade'&&e.type===1));assert.deepEqual(own(a).grenades,[0,0,0,0]);assert.deepEqual(own(b).grenades,[0,0,0,0]);
 throwG(a,2);await sleep(100);assert.equal(a.state.grenades.length,0);
});
