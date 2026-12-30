import {MAP_NAMES,MODES} from './shared.js';
import {MAP_DETAIL,drawPreview} from './atlas.js';
const descriptions={
 classic:'Раунды с экономикой и закупкой оружия.',
 aim:'Дуэль с выбранным оружием.',
 gun:'Меняй оружие после каждого убийства.',
 awp:'Снайперская дуэль. Overwatch рекомендуется.',
 dm:'Каждый сам за себя. Бесконечные возрождения, победа по личному лимиту убийств.',
 random:'Случайное оружие в каждом раунде.',
 bomb:'Установка и обезвреживание заряда.',
 hill:'Удерживай контрольную точку.',
 flag:'Захвати флаг противника.',
 pistol:'Бой только на пистолетах.',
 blackout:'Ночная операция с фонариками.',
 roulette:'Случайные условия боя.',
 wingman:'Командный бой 2 на 2 с экономикой.',
 retake:'Одна команда защищает уже активированный заряд.',
 elimination:'Без закупок, фиксированные комплекты, одна жизнь.',
 laststand:'Один против трёх, фиксированные комплекты.',
 hardcore:'Сниженное здоровье и экономика.',
 tournament:'Серия дуэлей участников лобби.'

};
export function initMenu($,invited=false){
 let kind='create',page='home',category='duel',previews=false;
 const groups={duel:['classic','aim','awp','pistol','hardcore','elimination','tournament'],team:['bomb','hill','flag','wingman','retake','laststand'],arcade:['dm','gun','random','blackout','roulette']};
 const pressed=(id,v)=>$(id).setAttribute?.('aria-pressed',String(v));
 function chooseCategory(key){category=key;for(const k of Object.keys(groups)){hide('group-'+k,k!==key);pressed('cat-'+k,k===key)}}
 const hide=(id,v)=>{$(id).hidden=v};
 function refresh(){
  const rules=$('modeSelect').value;
  $('modeDetail').textContent=descriptions[rules]||'';
  $('selectedMode').textContent=MODES[rules]||'Classic';$('selectedMap').textContent=MAP_NAMES[$('mapSelect').value]||'The Foundry';
  for(const key of Object.keys(MAP_NAMES))pressed('map-'+key,key===$('mapSelect').value);for(const key of Object.keys(MODES))pressed('mode-'+key,key===rules);
  hide('aimLabel',rules!=='aim');hide('map-aimbox',rules!=='aim');
  hide('formatLabel',['dm','wingman','laststand','tournament'].includes(rules));
  hide('dmPlayersLabel',rules!=='dm');hide('dmLimitLabel',rules!=='dm');hide('friendlyLabel',rules==='dm');hide('randomConditionsLabel',rules==='dm');
  hide('limitLabel',['dm','gun'].includes(rules));
  hide('fillLabel',kind==='bot');
  hide('nightLabel',rules==='blackout');
  hide('difficultyLabel',kind!=='bot'&&!$('fill').checked);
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
 $('modeSelect').onchange=()=>{if($('modeSelect').value==='awp')$('mapSelect').value='overwatch';else if($('modeSelect').value==='aim')$('mapSelect').value='aimbox';else if($('mapSelect').value==='aimbox')$('mapSelect').value='foundry';refresh()};
 $('fill').onchange=refresh;
 $('code').onkeydown=e=>{if(e.key==='Enter')$('join').onclick()};
 refresh();show(invited?'join':'home');
 return {home:()=>show('home'),refresh};
}
