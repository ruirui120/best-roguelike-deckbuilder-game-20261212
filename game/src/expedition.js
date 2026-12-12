import { starterDeck, recipes } from './cards.js';
import { relics, tonics } from './bestiary.js';

export const rooms = {
  battle: ['Battle','Defeat a pack of porcelain beasts.'],
  elite: ['Elite','Face a guardian for a relic and a rare pick.'],
  market: ['Market','Buy cards, trade for relics or trim the deck.'],
  rest: ['Kiln rest','Recover HP or fire a card to upgrade it.'],
  shrine: ['Shrine','Make an offering to an island spirit.'],
  treasure: ['Treasure','Claim a relic and a cache of gold.'],
  boss: ['The Crownkiln','Break the crown to free the menagerie.']
};
export const difficulties = ['Apprentice','Keeper','Artisan'];

export function random(run) {
  run.rng = (Math.imul(1664525,run.rng) + 1013904223) >>> 0;
  return run.rng / 4294967296;
}
export function choose(run, items) {
  return items[Math.floor(random(run)*items.length)];
}
export function shuffled(run, items) {
  const pile = [...items];
  for(let end=pile.length-1;end>0;end--) {
    const p = Math.floor(random(run)*(end+1));
    [pile[end],pile[p]] = [pile[p],pile[end]];
  }
  return pile;
}

// Each strand has a continuation. Wider tiers split, narrower ones converge.
export function buildRoute(run) {
  const tiers = ['battle','battle shrine','market battle battle','battle rest',
    'elite shrine battle','battle elite','treasure rest elite','battle shrine',
    'rest battle market','elite battle','shrine battle treasure','market elite',
    'battle elite rest','rest market','boss'];
  const map = tiers.map((tier,i) => shuffled(run,tier.split(' ')).map((kind,lane) =>
    ({floor:i+1,lane,kind,id:(i+1)+'-'+lane,links:[]})));
  map.slice(1).forEach((row,i) => {
    const prev = map[i];
    prev.forEach((node,lane) => {
      const spread = row.length-prev.length;
      let left = lane+Math.min(0,spread), right = lane+Math.max(0,spread);
      if(!spread) {
        if(i%2) right++;
        else left--;
      }
      node.links = row.filter(n => n.lane>=left && n.lane<=right).map(n => n.id);
    });
  });
  return map;
}
export function newRun(seed, difficulty=1) {
  let rng = 2166136261;
  for(const c of seed) rng = Math.imul(rng ^ c.charCodeAt(0),16777619) >>> 0;
  const max = [92,78,68][difficulty];
  const run = {seed, rng, difficulty, max, hp:max, gold:55, deck:[...starterDeck], floor:0,
    relics:['seal'], potions:['red',null], path:[], screen:'map', kills:0, damage:0,
    turns:0, elites:0, fired:0, lastEnemy:'', battle:null, room:null};
  run.map = buildRoute(run);
  return run;
}
export function available(run) {
  if(!run.floor) return run.map[0];
  const last = run.path.at(-1);
  return (run.map[run.floor] || []).filter(n => last.links.includes(n.id));
}
export function heal(run, amount) {
  const prev = run.hp;
  run.hp = Math.min(run.hp+amount,run.max);
  return run.hp-prev;
}
function findRelic(run) {
  return choose(run,Object.keys(relics).filter(id=>!run.relics.includes(id)));
}
function draft(run, quality) {
  const choices = [];
  for(let i=0;i<3;i++) {
    const roll = random(run);
    const rarity = quality && !i || roll<0.12 ? 'Rare' : quality || roll<0.51 ? 'Uncommon' : 'Common';
    const pool = Object.values(recipes).filter(c=>c.rarity===rarity && !choices.includes(c.id));
    choices.push(choose(run,pool).id);
  }
  return choices;
}
function gainLoot(run, special) {
  const gold = (special ? 42 : 22) + Math.floor(random(run)*15) + (run.relics.includes('coin') ? 12 : 0);
  const relic = special || random(run)<0.12 ? findRelic(run) : null;
  const potion = run.potions.includes(null) && random(run)<0.4 ? choose(run,Object.keys(tonics)) : null;
  run.gold += gold;
  if(relic) run.relics.push(relic);
  if(potion) run.potions[run.potions.indexOf(null)] = potion;
  return {gold,relic,potion};
}
export function winBattle(run) {
  if(run.relics.includes('leaf')) heal(run,4);
  const kind = run.path.at(-1).kind;
  if(kind==='elite') run.elites++;
  run.battle = null;
  if(kind==='boss') { run.screen='victory'; return; }
  run.room = {...gainLoot(run,kind==='elite'),cards:draft(run,kind==='elite')};
  run.screen = 'reward';
}
export function leave(run) {
  run.room = null;
  run.screen = 'map';
}
export function selectReward(run, i) {
  if(i>=0 && run.room.cards[i]) run.deck.push(run.room.cards[i]);
  leave(run);
}

export const shrines = [
  {name:'The Singing Cup', art:'koi', story:'A koi chimes against the porcelain rim. What will you pour into its pool?',
    offers:[['A little life','Trade 7 HP for a relic','blood'],['A little gold','Pay 25 gold for +8 max HP and heal 8','life']]},
  {name:'Hillside of Bells', art:'crane', story:'The heron listens to the wind. One bell rings for every beast you carry.',
    offers:[['Ring the bronze bell','Collect 40 gold','cash'],['Ring the silver bell','Remove a card for free','remove']]},
  {name:'The Potter’s Dream', art:'turtle', story:'An old potter sleeps beneath a mountain of unfired clay. Her wheel still turns.',
    offers:[['Turn the wheel','Fire a card for free','upgrade'],['Shape a new beast','Receive a random rare card','rare']]}
];
export function visit(run, node) {
  if(!available(run).includes(node)) return;
  run.path.push(node);
  run.floor=node.floor;
  run.screen=node.kind;
  if(node.kind==='market') run.room={cards:draft(run,false),relic:findRelic(run),removed:false};
  if(node.kind==='shrine') run.room=choose(run,shrines);
  if(node.kind==='treasure') run.room=gainLoot(run,true);
}
export function price(id) {
  return {Common:32,Uncommon:48,Rare:70}[recipes[id].rarity];
}
export function trade(run,i) {
  const store=run.room;
  if(i===3) {
    if(store.relic && run.gold>=80) {
      run.gold-=80;
      run.relics.push(store.relic);
      store.relic=null;
    }
  } else {
    const id=store.cards[i];
    if(id && run.gold>=price(id)) {
      run.gold-=price(id);
      run.deck.push(id);
      store.cards[i]=null;
    }
  }
}
export function canOffer(run,action) {
  if(action==='blood') return run.hp>7 && run.relics.length<Object.keys(relics).length;
  if(action==='life') return run.gold>=25;
  if(action==='upgrade') return run.deck.some(k=>!k.endsWith('+'));
  if(action==='remove') return run.deck.length>1;
  return true;
}
export function makeOffer(run,action) {
  if(!canOffer(run,action)) return;
  let gift = '';
  if(action==='blood') {
    run.hp-=7;
    const id=findRelic(run);
    run.relics.push(id);
    gift=relics[id][0];
  }
  if(action==='life') { run.max+=8; heal(run,8); gift='+8 max HP'; }
  if(action==='cash') { run.gold+=40; gift='+40 gold'; }
  if(action==='rare') {
    const c=choose(run,Object.values(recipes).filter(c=>c.rarity==='Rare'));
    run.deck.push(c.id);
    gift=c.name;
  }
  leave(run);
  return gift;
}
export function changeDeck(run,mode,i) {
  if(!run.deck[i]) return;
  if(mode==='remove') {
    if(run.deck.length<=1) return;
    if(run.screen==='market') {
      if(run.gold<45 || run.room.removed) return;
      run.gold-=45;
      run.room.removed=true;
      run.deck.splice(i,1);
      return;
    }
    run.deck.splice(i,1);
  } else {
    if(run.deck[i].endsWith('+')) return;
    run.deck[i]+='+';
    if(run.screen==='rest' && run.relics.includes('bowl')) heal(run,9);
  }
  leave(run);
}
export function restAmount(run) {
  return Math.ceil(run.max*0.34)+(run.relics.includes('bowl')?9:0);
}
export function result(run) {
  const won=run.screen==='victory';
  const score=Math.floor((run.damage+run.floor*65+run.kills*30+run.elites*110+
    run.fired*15+(won ? 750+run.hp*5 : 0))*[0.75,1,1.4][run.difficulty]);
  const rank=won ? (score>3000 ? 'Master of Porcelain' : 'Crown Keeper') :
    run.floor>=10 ? 'Glaze Artist' : run.floor>=5 ? 'Kiln Tender' : 'Clay Shaper';
  return {score,rank};
}
