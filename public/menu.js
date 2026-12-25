import {MAP_NAMES,MODES} from './shared.js';
import {MAP_DETAIL,drawPreview} from './atlas.js';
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
 let kind='create',page='home',category='duel',previews=false;
 const groups={duel:['classic','aim','awp','pistol'],team:['bomb','hill','flag'],arcade:['dm','gun','random','blackout','roulette'],outbreak:['survival','endless','extraction','infection']};
 const pressed=(id,v)=>$(id).setAttribute?.('aria-pressed',String(v));
 function chooseCategory(key){category=key;for(const k of Object.keys(groups)){hide('group-'+k,k!==key);pressed('cat-'+k,k===key)}}
 const hide=(id,v)=>{$(id).hidden=v};
 function refresh(){
  const rules=$('modeSelect').value, zombie=pve.includes(rules);
  $('modeDetail').textContent=descriptions[rules]||'';
  $('selectedMode').textContent=MODES[rules]||'Classic';$('selectedMap').textContent=MAP_NAMES[$('mapSelect').value]||'The Foundry';
  for(const key of Object.keys(MAP_NAMES))pressed('map-'+key,key===$('mapSelect').value);for(const key of Object.keys(MODES))pressed('mode-'+key,key===rules);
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
  page=next;const picker=next==='maps'||next==='modes';
  for(const [key,id] of Object.entries({home:'menuHome',match:'menuMatch',join:'menuJoin',settings:'menuSettings',maps:'menuMaps',modes:'menuModes'}))hide(id,key!==next);
  hide('navBack',next==='home');hide('nameLabel',next==='settings'||picker);$('navBack').textContent=picker?'← Параметры матча':'← Главное меню';
  $('menuStep').textContent={home:'ГЛАВНОЕ МЕНЮ',match:'ПАРАМЕТРЫ МАТЧА',join:'МУЛЬТИПЛЕЕР',settings:'ПРОФИЛЬ',maps:'АРЕНЫ',modes:'РЕЖИМЫ'}[next];
  if(next==='maps'&&!previews){for(const k of Object.keys(MAP_NAMES))drawPreview($('preview-'+k),k);previews=true;}
  if(next==='modes')chooseCategory(Object.keys(groups).find(k=>groups[k].includes($('modeSelect').value))||category);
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
 $('navBack').onclick=()=>show(['maps','modes'].includes(page)?'match':'home');$('settingsDone').onclick=()=>show('home');
 $('pickMap').onclick=()=>show('maps');$('pickMode').onclick=()=>show('modes');
 for(const k of Object.keys(MAP_NAMES)){$('detail-'+k).textContent=MAP_DETAIL[k];$('map-'+k).onclick=()=>{$('mapSelect').value=k;refresh();show('match')}}
 for(const k of Object.keys(MODES)){$('desc-'+k).textContent=descriptions[k];$('mode-'+k).onclick=()=>{$('modeSelect').value=k;$('modeSelect').onchange();show('match')}}
 for(const k of Object.keys(groups))$('cat-'+k).onclick=()=>chooseCategory(k);
 $('modeSelect').onchange=()=>{if($('modeSelect').value==='awp')$('mapSelect').value='overwatch';refresh()};
 $('fill').onchange=$('coopVsBots').onchange=refresh;
 $('code').onkeydown=e=>{if(e.key==='Enter')$('join').onclick()};
 refresh();show(invited?'join':'home');
 return {home:()=>show('home'),refresh};
}
