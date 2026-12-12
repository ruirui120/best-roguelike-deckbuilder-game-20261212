import {groupCards,card} from './cards.js';
import {btn,keycap,cardTip} from './table.js';
import {icon} from './enamel.js';
import {beast} from './beasts.js';
import {mapView} from './route.js';
import {landscape} from './isles.js';
import {difficulties} from './expedition.js';

const names={deck:'Your deck',draw:'Draw pile',discard:'Discard pile',exhaust:'Exhaust pile',
  upgrade:'Fire a card',remove:'Remove a card',help:'Keeper’s guide',log:'Battle log',restart:'Leave this run?'};
export function pileContents(r,mode) {
  const pile=['draw','discard','exhaust'].includes(mode)?r.battle[mode]:r.deck;
  return groupCards(pile).filter(c=>mode!=='upgrade'||!c.up);
}
function collection(r,mode,index) {
  const groups=pileContents(r,mode);
  const page=Math.floor(index/10);
  const interactive=['upgrade','remove'].includes(mode);
  const instruction=mode==='upgrade'?'Choose a card to fire. Each row previews its upgraded form.':
    mode==='remove'?'Choose one copy to remove'+(r.screen==='market'?' for 45 gold.':'.'):
      groups.reduce((sum,g)=>sum+g.count,0)+' cards · grouped by type';
  const items=groups.slice(page*10,page*10+10).map((c,i)=>{
    const show=mode==='upgrade'?card(c.key+'+'):c;
    const key=page*10+i;
    return btn(interactive?'edit:'+c.first:'none',
      `<span class="miniArt ${show.type}">${beast(show.art)}</span>
       <div><b>${show.name} <em>${show.type} · ${show.cost}</em></b>
       <p>${show.rule}</p></div><span>×${c.count}</span>`,
      'deckRow '+(key===index?'focus ':'')+(interactive?'interactive':''),cardTip(show.key));
  }).join('');
  return `<p class="subtitle">${instruction}</p>
    <div class="collection">${items||'<div class="emptyPile">No cards here yet.</div>'}</div>
    <div class="pageControls">${btn('prev','‹ Previous','secondary','',page===0)}
      <span>${page+1} / ${Math.max(1,Math.ceil(groups.length/10))}</span>
      ${btn('next','Next ›','secondary','',(page+1)*10>=groups.length)}</div>`;
}

function guide(r) {
  return `<p class="subtitle">${difficulties[r.difficulty]} · Seed ${r.seed} · Floor ${r.floor} of 15</p>
    <div class="instructions">
      <section><h3>${icon('deck',30)} On your turn</h3>
        <p>Click a card or press <b>1–9</b>. Choose a target with the mouse or <b>arrows + Enter</b>. Cards without targets play immediately. <b>Esc</b> or right-click cancels aim.</p>
        <p><b>Space</b> or <b>Enter</b> ends the turn. Unplayed cards go to discard. Draw five and refill 3 Energy. The discard reshuffles when needed.</p>
        <p><b>Block</b> absorbs damage until your next turn. Powers last all battle. Exhausted cards return after combat.</p>
        <h3>${icon('flame',30)} Fire the kiln</h3>
        <p>Play an <b>Attack</b> and a <b>Skill</b> in either order for 3 damage to every enemy, once per turn. Watch the seals above your keeper light up.</p></section>
      <section><h3>${icon('map',30)} Climb the islands</h3>
        <p>Click a glowing room or use <b>arrows + Enter</b>. The same controls select rewards, trades and upgrades. Defeat the Crownkiln on floor 15.</p>
        <p><b>D</b> deck · <b>G</b> map · <b>Q/W</b> drink tonics in battle · <b>M</b> sound · <b>H / ?</b> pause · <b>R</b> new run</p>
        <h3>Glazes and flaws</h3>
        <p>${icon('glaze')} <b>Glaze</b> adds damage per hit.</p>
        <p>${icon('crack')} <b>Cracked</b> takes 50% more attack damage.</p>
        <p>${icon('ember')} <b>Ember</b> burns through Block after acting.</p>
        <p>${icon('weak')} <b>Weakened</b> deals 25% less attack damage.</p>
        <p>Flaws lose 1 stack each round.</p></section>
    </div>
    <div class="helpActions">${r.screen!=='title'?btn('restart','New run','secondary'):''}${btn('close','Resume '+keycap('Esc'),'primary')}</div>`;
}
export function panel(r,mode,index) {
  if(!mode) return '';
  if(mode==='map') return '<div class="fullmap">'+landscape('map')+mapView(r,0,true)+'</div>';
  let inside;
  if(mode==='help') inside=guide(r);
  else if(mode==='log') inside='<div class="entries">'+r.battle.log.map((s,i)=>'<p>'+(i?'':'Latest · ')+s+'</p>').join('')+'</div>';
  else if(mode==='restart') inside='<p class="subtitle">Your current deck and progress will be lost.</p><div class="helpActions">'+
    btn('close','Keep playing '+keycap('Esc'),'secondary')+btn('confirm','New run '+keycap('R'),'primary')+'</div>';
  else inside=collection(r,mode,index);
  return `<div class="shade"><section class="panel panel-${mode}" role="dialog" aria-label="${names[mode]}">
    ${btn('close',icon('close',24),'round xButton','Close · Esc')}<h2>${names[mode]}</h2>${inside}
  </section></div>`;
}
