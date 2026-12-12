import {card} from './cards.js';
import {seal,emblem,btn,audioHelp,tile,cardTip,keycap} from './table.js';
import {icon,svg,glint,flower,mirror,repeat} from './enamel.js';
import {beast} from './beasts.js';
import {relics,tonics} from './bestiary.js';
import {difficulties,price,canOffer,restAmount,result} from './expedition.js';

export function titleScreen(r,muted) {
  return `<section class="title">
    <div class="corners">${audioHelp(muted)}</div>
    <div class="masthead">
      ${emblem()}
      <h1>Kilnheart<span>Menagerie</span></h1>
      <h2>Deck of the Porcelain Beasts</h2>
      <p>Climb fifteen floating islands. Fire your deck.<br>Free the beasts from the Crownkiln.</p>
      <div class="difficulties">${difficulties.map((name,i)=>btn('difficulty:'+i,name,r.difficulty===i?'on':'',
        ['More health, gentler enemies','Balanced battles','Stronger beasts and less health'][i])).join('')}</div>
      ${btn('start','Begin run '+icon('right',27),'primary')}
      <div class="seedline">Seed ${r.seed} ${btn('reroll','New seed','reroll')}</div>
    </div>
    <div class="titleFan">${tile('scale')}${tile('fang')}${tile('nova')}</div>
    <div class="mascot">${beast('keeper')}</div>
    <aside class="hotkeys">${keycap('Enter')} Begin <i></i> ${keycap('←')} ${keycap('→')} Difficulty <i></i> ${keycap('1–5')} Play <i></i> ${keycap('Space')} End turn <i></i> ${keycap('H')} Guide <i></i> ${keycap('M')} Sound</aside>
  </section>`;
}
const garland=svg(mirror(flower(73,48,1.26)+glint(34,32,1.18,'#ffd55d')+glint(102,64,.76,'#f59033'),440),'0 0 880 96','garland');
function heading(title,kicker) {
  return `<div class="headline">${garland}<div class="eyebrow">${kicker}</div><h1>${title}</h1></div>`;
}
function spoils(room) {
  return `<div class="spoils"><span>${icon('coin',30)} +${room.gold} gold</span>
    ${room.relic?'<span data-tip="'+relics[room.relic].join('|')+'">'+seal(room.relic)+' '+relics[room.relic][0]+'</span>':''}
    ${room.potion?'<span>+ '+tonics[room.potion][0]+'</span>':''}</div>`;
}
function packSummary(r) {
  const types=r.deck.map(k=>card(k).type);
  return btn('deck',icon('deck',30)+'<strong>Deck · '+r.deck.length+'</strong>'+
    ['Attack','Skill','Power'].map((t,i)=>'<span>'+icon(['hit','guard','power'][i],24)+types.filter(x=>x===t).length+' '+t+'s</span>').join(''),'packSummary');
}
function draftCard(k,i,mode,cursor,disabled=false) {
  if(!k) return '<div class="sold">Sold</div>';
  const c=card(k);
  const tag=mode==='buy'?icon('coin',22)+' '+price(k):keycap(i+1)+' '+c.rarity;
  return btn(mode+':'+i,'<div class="zoomCard">'+tile(k)+'</div><span class="draftTag">'+tag+'</span>',
    'draftCard '+(cursor===i?'highlight':''),cardTip(k),disabled);
}
function reward(r,cursor) {
  return `<section class="rewards">
    ${heading('Choose a beast','Victory · Floor '+r.floor)}
    ${spoils(r.room)}
    <div class="draft">${r.room.cards.map((k,i)=>draftCard(k,i,'reward',cursor)).join('')}</div>
    <div class="bottomStrip">${packSummary(r)}${btn('skip','Skip reward '+icon('right',21),'secondary '+(cursor===3?'highlight':''))}</div>
  </section>`;
}
function market(r,cursor) {
  const {cards,relic,removed}=r.room;
  const goods=relic?seal(relic,true)+'<b>'+relics[relic][0]+'</b><p>'+relics[relic][1]+'</p><strong>'+icon('coin',23)+' 80</strong>':'Relic sold';
  return `<section class="shop">${heading('The Sky Market','Floor '+r.floor+' · Trade your gold')}
    <div class="draft">${cards.map((k,i)=>draftCard(k,i,'buy',cursor,k && price(k)>r.gold)).join('')}</div>
    <div class="stock">
      ${btn('buy:3',goods,'choice '+(cursor===3?'highlight':''),'',!relic||r.gold<80)}
      ${btn('remove','<b>'+(removed?'Polished':'Remove a card')+'</b><strong>'+icon('coin',23)+' 45</strong>','choice '+(cursor===4?'highlight':''),'',removed||r.gold<45||r.deck.length<=1)}
    </div>
    <div class="bottomStrip">${packSummary(r)}${btn('leave','Leave '+icon('right',22),'primary '+(cursor===5?'highlight':''))}</div>
  </section>`;
}
function option(text,detail,action,index,cursor,disabled) {
  return btn(action,keycap(index+1)+'<div><b>'+text+'</b><p>'+detail+'</p></div>'+icon('right',28),
    'choice '+(index===cursor?'highlight':''),'',disabled);
}
function waystation(r,cursor) {
  let title,art,quote,body;
  const room=r.room;
  if(r.screen==='rest') {
    title='The Humming Kiln';
    art='keeper';
    quote='The clay is warm. Tend to your heart or to your beasts.';
    body=option('Rest','Recover '+restAmount(r)+' HP.','heal',0,cursor)+
      option('Fire a card','Upgrade one card permanently.'+(r.relics.includes('bowl')?' Heal 9 HP.':''),'upgrade',1,cursor,!canOffer(r,'upgrade'));
  } else if(r.screen==='shrine') {
    title=room.name;
    art=room.art;
    quote=room.story;
    body=room.offers.map(([text,desc,kind],i)=>option(text,desc,'offer:'+i,i,cursor,!canOffer(r,kind))).join('')+
      option('Pass by','Keep what you have.','leave',2,cursor);
  } else {
    title='A Hidden Hoard';
    art='crab';
    quote='A grateful Clinkclaw leaves a gift in your path.';
    body=spoils(room)+(room.relic?'<p>'+relics[room.relic][1]+'</p>':'')+
      btn('leave','Continue '+icon('right',25),'primary');
  }
  return `<section class="station">${heading(title,'Floor '+r.floor+' · '+(r.screen==='rest'?'Kiln rest':r.screen))}
    <div class="scenePanel">
    <div class="host">${beast(art)}</div>
    <div class="dialogue"><h3>${quote}</h3>${body}</div>
    </div></section>`;
}
function summary(r) {
  const {score,rank}=result(r), win=r.screen==='victory';
  const counts=[['Floors',r.floor+' / 15'],['Deck size',r.deck.length],['Damage dealt',r.damage],['Turns',r.turns],['Beasts freed',r.kills],['Kiln fires',r.fired]];
  return `<section class="result">${heading(win?'The menagerie is free!':'The kiln grows cold',win?'Victory':'Defeat')}
    <div class="scenePanel"><div class="host">${beast(win?'keeper':r.battle.foes.find(f=>f.hp)?.art||'lion')}</div>
    <div class="dialogue"><div class="eyebrow">${difficulties[r.difficulty]} · Seed ${r.seed}</div><h2>${rank}</h2>
    <div class="counts">${counts.map(([name,n])=>'<div>'+name+'<b>'+n+'</b></div>').join('')}</div>
    <div class="score">Score · ${score}</div>${btn('restart','New run '+keycap('R'),'primary')}</div></div></section>`;
}
export function roomView(r,cursor) {
  if(r.screen==='reward') return reward(r,cursor);
  if(r.screen==='market') return market(r,cursor);
  if(['victory','defeat'].includes(r.screen)) return summary(r);
  return waystation(r,cursor);
}
