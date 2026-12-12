import {icon,bottle,svg,at,glint,p,repeat,group,gold,flower} from './enamel.js';
import {beast} from './beasts.js';
import {card} from './cards.js';
import {relics,tonics,statusText,statusName} from './bestiary.js';
import {intent,damagePreview} from './combat.js';

export function btn(action,html,cls='',tip='',disabled=false) {
  return `<button type="button" class="${cls}" data-act="${action}" ${tip?'data-tip="'+tip+'"':''} ${disabled?'disabled':''}>${html}</button>`;
}
export const label=(title,body)=>title+'|'+body;
export const keycap=k=>`<kbd>${k}</kbd>`;
export function emblem() {
  return '<div class="emblem">'+icon('flame',38)+'</div>';
}
export function seal(id,large=false) {
  return `<span class="seal ${large?'large':''}" data-tip="${relics[id].join('|')}">${icon(id,large?43:28)}</span>`;
}
export function audioHelp(muted) {
  return btn('mute',icon(muted?'mute':'sound',23),'round',muted?'Enable sound · M':'Mute · M')+
    btn('help','?','round','Keeper’s guide · H');
}
export function header(r,muted) {
  return `<header>
    <div class="brand">${emblem()}<div>Kilnheart<small>MENAGERIE</small></div></div>
    <div class="readout floor">${icon('shrine',26)}<div>Floor <b>${r.floor}</b><small> / 15</small></div></div>
    <div class="readout">${icon('heart',30)}${r.hp}<small>/${r.max}</small></div>
    <div class="readout">${icon('coin',29)}${r.gold}</div>
    <div class="relics" style="--n:${r.relics.length}">${r.relics.map(id=>seal(id)).join('')}</div>
    <div class="tonics">${r.potions.map((id,i)=>btn('drink:'+i,id?bottle(tonics[id][2]):'+','tonic '+(!id?'empty':''),
      id?label(tonics[id][0]+' · '+(i?'W':'Q'),tonics[id][1]+' In battle only.'):'Empty tonic slot')).join('')}</div>
    ${btn('deck',icon('deck',27)+' Deck <b>'+r.deck.length+'</b>','deckButton','View deck · D')}
    ${btn('map',icon('map',26),'round','Island map · G')}${audioHelp(muted)}
  </header>`;
}

const rays=svg(repeat(22,i=>group('rotate('+i*360/22+' 90 85)',p('M85 86L75 -60L108 -60Z','#fff6bf48',0)))+
  glint(29,69,1.1)+glint(147,39,.87)+glint(153,77,.6)+glint(46,38,.52)+glint(21,97,.45),'0 0 180 118','rays');
const artTints={fox:'tomato',snake:'aqua',crane:'azure',turtle:'aqua',koi:'azure',owl:'lilac',ram:'sun',moth:'lilac',boar:'tomato',lion:'sun',crab:'tomato'};
export function tile(key) {
  const c=card(key);
  const gems=['Basic','Common','Uncommon','Rare'].indexOf(c.rarity);
  return `<div class="card ${c.type} ${c.rarity} ${c.up?'upgrade':''}">
    <div class="picture ${artTints[c.art]}">${rays}${beast(c.art)}</div>
    <div class="cost">${c.cost}</div>
    ${gems>=2?'<div class="silk" aria-label="'+c.rarity+'"><i></i></div>':''}
    <div class="ribbon">${c.type}</div>
    <div class="cardname ${c.name.length>12?'tight':''}">${c.name}</div>
    <div class="rule">${c.rule}</div>
    <div class="rarity">${'<i></i>'.repeat(gems||1)}</div></div>`;
}
export function cardTip(key) {
  const c=card(key);
  const hints=[];
  for(const [k,name] of Object.entries(statusName)) {
    if(c.rule.includes(name)) hints.push(name+' · '+statusText[k]);
  }
  if(c.fx.exhaust || c.type==='Power') hints.push('Exhausts for the rest of this fight.');
  return [c.rarity+' '+c.type+(c.up?' · Fired':''), c.target?'Choose one enemy.':'Plays immediately.',...hints].join('|');
}
export function hand(s,selected) {
  const gap=Math.min(173,855/s.hand.length);
  return '<div class="hand">'+s.hand.map((key,i)=>{
    const d=i-(s.hand.length-1)/2, x=d*gap, y=x*x*.000163;
    const active=i===selected;
    return `<button data-act="play:${i}" class="held ${active?'picked':''} ${card(key).cost>s.energy?'expensive':''}"
      style="--x:${x}px;--y:${y}px;--tilt:${x*.017}deg;--order:${i+1}">
      ${tile(key)}${keycap(i+1)}</button>`;
  }).join('')+'</div>';
}
function stats(unit, hp, max, name, player=false) {
  const effects=Object.keys(statusName).filter(k=>k!=='guard' && unit[k]);
  return `<div class="unitStats">
    <div class="unitName">${name}</div>
    <div class="life" style="--hp:${100*hp/max}%">
    ${unit.guard?'<span class="block" data-tip="Block|'+statusText.guard+'">'+icon('guard',37)+'<b>'+unit.guard+'</b></span>':''}
    <span class="hpText">${hp} / ${max}</span></div>
    <div class="statuses ${effects.length>3?'compact':''}">${effects.map(k=>`<span class="status ${k}" data-tip="${label(statusName[k],statusText[k])}">${icon(k,19)}${unit[k]} ${effects.length<=1?statusName[k]:''}</span>`).join('')}</div>
  </div>`;
}
function opponent(run,t,selected,target) {
  const select=selected>=0;
  const change=select && t.hp ? damagePreview(run,selected,t) : '';
  const count=run.battle.foes.length;
  const x=[[0],[895],[740,1048],[621,867,1113]][count][t.index];
  const {kind,n,repeat,action}=intent(run,t);
  const boss=t.rank==='boss';
  const message=(kind==='weak'||kind==='crack'||kind==='ember' ? statusName[kind]+' ' : kind==='glaze'?'+':'')+n+(repeat>1?' × '+repeat:'');
  return `<button class="unit foe ${t.rank||''} ${t.hp?'':'out'} ${select?'targetable':''} ${select&&target===t.index?'aim':''}"
    data-act="enemy:${t.index}" data-who="${t.index}" style="left:${x}px" ${t.hp?'':'disabled'}>
    <div class="intent ${kind}" data-tip="${label(t.name,action)}">${icon(kind,31)}${message}</div>
    <div class="model">${beast(t.art)}</div>
    ${change?'<span class="preview '+(change==='Shatter'?'lethal':'')+'">'+change+'</span>':''}
    ${stats(t,t.hp,t.max,boss?'The Crownkiln <em>PHASE '+(t.phase===2?'II':'I')+'</em>':t.name)}
    </button>`;
}
function piles(s) {
  return ['draw','exhaust','discard'].map(k=>btn(k,`<div class="backs"><div>${icon(k==='draw'?'flame':k==='discard'?'lotus':'crack',28)}</div><b>${s[k].length}</b></div><span>${k}</span>`,'pile '+k,'View '+k+' pile')).join('');
}
function energy(s) {
  return `<div class="energy" data-tip="Energy|Spend Energy to play beasts. Refill to 3 each turn.">
    <div class="orb"><strong>${s.energy}<small>/3</small></strong>
      <span>Energy</span>
    </div>
    <div class="pips">${repeat(3,i=>'<i class="'+(s.energy>i?'lit':'')+'"></i>')}</div></div>`;
}
export function combatView(r,selected,target) {
  const s=r.battle, active=s.side==='keeper', aiming=selected>=0;
  return `<div class="arena ${s.foes.length===1?'duel':''}">
    <div class="turn">${active?'Turn '+s.turn:'Beasts act'}</div>
    <div class="unit keeper" data-who="-1">
      <div class="model">${beast('keeper')}</div>${stats(s.hero,r.hp,r.max,'Kiln Keeper',true)}
    </div>
    <div class="combo ${s.attack&&s.skill?'fired':''}" data-tip="${relics.seal.join('|')}">
      <span class="${s.attack?'lit':''}">${icon('hit',24)}</span>${icon('flame',32)}
      <span class="${s.skill?'lit':''}">${icon('guard',24)}</span>
    </div>
    ${s.foes.map(t=>opponent(r,t,selected,target)).join('')}
    ${aiming?'<div class="aimHint">Choose a target <small>Esc to cancel</small></div>':''}
  </div>
  <div class="tabletop">
    ${svg(p('M0 0H1280V275H0Z','url(#fans)',0),'0 0 1280 275','cloth')}
    ${energy(s)}${piles(s)}
    ${btn('log','<strong>Battle log</strong>'+s.log.slice(0,3).map(x=>'<span>'+x+'</span>').join(''),'log')}
    ${btn('end','End Turn '+icon('right',23),'endTurn','End your turn · Space or Enter',!active)}
    <small class="seed">Seed ${r.seed}</small>
  </div>
  ${hand(s,selected)}`;
}
