const descriptions={
 classic:'Раунды с экономикой и закупкой оружия.',
 aim:'Дуэль с выбранным оружием.',
 gun:'Меняй оружие после каждого убийства.',
 awp:'Снайперская дуэль. Overwatch рекомендуется.',
 dm:'Непрерывный бой с возрождением.',
 random:'Случайное оружие в каждом раунде.',
 bomb:'Установка и обезвреживание заряда.',
 hill:'Удерживай контрольную точку.',
 flag:'Захвати флаг противника.',
 pistol:'Бой только на пистолетах.',
 blackout:'Ночная операция с фонариками.',
 roulette:'Случайные условия боя.',
 survival:'Переживи заданное число волн заражённых.',
 endless:'Выдержи как можно больше волн.',
 extraction:'Выполни задачи и доберись до эвакуации.',
 infection:'Выжившие против заражённых.'
};
export function initMenu($,pve,invited=false){
 let kind='create';
 const hide=(id,v)=>{$(id).hidden=v};
 function refresh(){
  const rules=$('modeSelect').value, zombie=pve.includes(rules);
  $('modeDetail').textContent=descriptions[rules]||'';
  hide('aimLabel',rules!=='aim');
  hide('formatLabel',zombie);hide('coopLabel',!zombie);
  hide('wavesLabel',rules!=='survival');
  hide('limitLabel',zombie||['dm','gun'].includes(rules));
  hide('coopBotsLabel',zombie);
  hide('fillLabel',kind==='bot');
  hide('nightLabel',rules==='blackout');
  hide('difficultyLabel',kind!=='bot'&&!$('fill').checked&&!$('coopVsBots').checked&&!zombie);
 }
 function show(next){
  for(const [key,id] of Object.entries({home:'menuHome',match:'menuMatch',join:'menuJoin',settings:'menuSettings'}))hide(id,key!==next);
  hide('navBack',next==='home');hide('nameLabel',next==='settings');
  $('menuStep').textContent={home:'ГЛАВНОЕ МЕНЮ',match:'ПАРАМЕТРЫ МАТЧА',join:'МУЛЬТИПЛЕЕР',settings:'ПРОФИЛЬ'}[next];
  $('error').textContent='';
  if(next==='join')$('code').focus?.();
  else if(next==='home')$('navCreate').focus?.();
 }
 function match(type){
  kind=type;hide('create',type==='bot');hide('bot',type!=='bot');
  $('matchTitle').textContent=type==='bot'?'Играть с ботами':'Создать матч';
  $('setup').open=false;
  refresh();show('match');
 }
 $('navCreate').onclick=()=>match('create');
 $('navBot').onclick=()=>match('bot');
 $('navJoin').onclick=()=>show('join');
 $('navSettings').onclick=()=>show('settings');
 $('navBack').onclick=$('settingsDone').onclick=()=>show('home');
 $('modeSelect').onchange=()=>{if($('modeSelect').value==='awp')$('mapSelect').value='overwatch';refresh()};
 $('fill').onchange=$('coopVsBots').onchange=refresh;
 $('code').onkeydown=e=>{if(e.key==='Enter')$('join').onclick()};
 refresh();show(invited?'join':'home');
 return {home:()=>show('home'),refresh};
}
