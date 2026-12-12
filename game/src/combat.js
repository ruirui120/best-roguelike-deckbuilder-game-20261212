import {card} from './cards.js';
import {beasts, rageCycle, statusName, tonics} from './bestiary.js';
import {shuffled, choose, heal, winBattle} from './expedition.js';

function encounter(run) {
  const kind=run.path.at(-1).kind;
  if(kind==='boss') return ['lion'];
  if(kind==='elite') {
    const elite=choose(run,['ram','fox'].filter(k=>k!==run.lastEnemy));
    run.lastEnemy=elite;
    return [elite];
  }
  const pack=shuffled(run,Object.keys(beasts).filter(k=>!beasts[k][3]));
  return pack.slice(0,run.floor<3 ? 1 : run.floor<6 ? 2 : choose(run,[2,2,3]));
}
export function summon(run,art,index,count) {
  const [name,base,cycle,rank]=beasts[art];
  const growth=rank==='boss' ? 1.48 : 0.90 + run.floor*0.057;
  const max=Math.round(base*growth*[0.74,1,1.18][run.difficulty]*(count===3 ? .82 : 1));
  return {art,name,max,hp:max,cycle,rank,step:0,phase:1,index,guard:0};
}
export function startCombat(run,pack=encounter(run)) {
  run.screen='combat';
  const s=run.battle={turn:0,energy:0,draw:shuffled(run,run.deck),hand:[],discard:[],exhaust:[],
    foes:pack.map((name,i)=>summon(run,name,i,pack.length)),hero:{index:-1,guard:0},
    events:[], log:[], side:'keeper', attacks:0, next:0};
  if(run.relics.includes('pearl')) s.hero.glaze=1;
  if(run.relics.includes('horn')) s.foes.forEach(foe=>foe.crack=2);
  beginTurn(run);
}
function record(s,text) {
  s.log.unshift(text);
  s.log.length=Math.min(20,s.log.length);
}
function effect(s,who,text,style='buff') {
  s.events.push({index:who.index,text,style});
}
function add(who,stat,n) {
  who[stat]=(who[stat]||0)+n;
}
function guard(s,who,n) {
  if(!n) return;
  add(who,'guard',n);
  effect(s,who,'+'+n+' Block','block');
}
function draw(run,count) {
  const s=run.battle;
  const drawn=[];
  for(let i=0;i<count && s.hand.length<9;i++) {
    if(!s.draw.length) {
      if(!s.discard.length) break;
      s.draw=shuffled(run,s.discard);
      s.discard=[];
      record(s,'Discard reshuffled');
    }
    const key=s.draw.pop();
    s.hand.push(key);
    drawn.push(card(key));
  }
  return drawn;
}
function beginTurn(run) {
  const s=run.battle, h=s.hero;
  const first=++s.turn===1;
  run.turns++;
  s.side='keeper';
  s.played=0;
  s.attack=s.skill=false;
  if(!h.keep) h.guard=0;
  h.keep=0;
  h.guard+=(h.armor||0)+(first && run.relics.includes('bell') ? 8 : 0);
  add(h,'glaze',h.ramp||0);
  s.energy=3+(h.charge||0)+(first && run.relics.includes('star') ? 1 : 0)
    +(s.turn%3===0 && run.relics.includes('knot') ? 1 : 0);
  draw(run,5+(h.extra||0)+(first && run.relics.includes('wing') ? 1 : 0));
  record(s,'Turn '+s.turn+' · Your move');
}
function damage(from,to,base) {
  return Math.floor((base+(from.glaze||0))*(from.weak ? .75 : 1)*(to.crack ? 1.5 : 1));
}
export function intent(run,foe) {
  const [kind,amount,hits]=foe.cycle[foe.step%foe.cycle.length].split(' ');
  const power=Number(amount);
  const bonus=[-2,0,2][run.difficulty]+Math.floor(run.floor/4);
  const n=kind==='hit' ? damage(foe,run.battle.hero,power+bonus) : power;
  const repeat=Number(hits)||1;
  const action=kind==='hit' ? 'Attack for '+n+(hits?' × '+hits:'') :
    (['glaze','guard'].includes(kind) ? 'Gain ' : 'Apply ')+n+' '+statusName[kind];
  return {kind,n,repeat,action};
}
function hurt(run,who,n,bypass=false) {
  const s=run.battle, player=who===s.hero;
  if(!player && who.hp<=0) return;
  const block=bypass?0:Math.min(who.guard,n);
  who.guard-=block;
  const target=player?run:who;
  const lost=Math.min(target.hp,n-block);
  target.hp-=lost;
  if(!player) {
    run.damage+=lost;
    if(!who.hp) {
      run.kills++;
      record(s,who.name+' shattered');
    }
  }
  effect(s,who,lost?'−'+lost:'Blocked',lost?'hurt':'block');
}
function living(s) {
  return s.foes.filter(f=>f.hp>0);
}
function applyCard(run,c,target) {
  const s=run.battle,h=s.hero,f=c.fx;
  const targets=f.all ? living(s) : target && target.hp>0 ? [target] : [];
  if(f.heal) effect(s,h,'+'+heal(run,f.heal)+' HP');
  if(f.energy) {s.energy+=f.energy; effect(s,h,'+'+f.energy+' Energy');}
  if(f.clean) h.ember=h.weak=h.crack=0;
  if(f.echo) add(h,'echo',1);
  for(const k of ['keep','armor','thorns','charge','extra','ramp','scorch']) {
    if(f[k]) add(h,k,+f[k]);
  }
  const drawn=draw(run,f.draw||0);
  guard(s,h,f.fins ? f.guard*drawn.filter(x=>x.type==='Attack').length : f.guard);
  if(c.type==='Attack') s.attacks++;
  const fang=run.relics.includes('fang') && s.attacks%3===0;
  for(const t of targets) {
    if(f.hit) {
      const base=f.hit+(f.bash?h.guard:0)+(f.perCard||0)*s.played+(fang?4:0);
      const amount=damage(h,t,base)*(f.fracture && t.crack ? 2 : 1);
      for(let j=0;j<(f.repeat||1);j++) hurt(run,t,amount);
    }
    if(f.double) t.ember=(t.ember||0)*2;
    if(f.burn) add(t,'ember',f.burn+(run.relics.includes('flame')?2:0));
    if(f.crack) add(t,'crack',f.crack);
    if(f.weak) add(t,'weak',f.weak);
  }
  if(f.strength) { add(h,'glaze',f.strength); effect(s,h,'+'+f.strength+' Glaze'); }
  if(c.type==='Skill' && h.scorch) living(s).forEach(t=>add(t,'ember',h.scorch));
}
export function playCard(run,i,enemy) {
  const s=run.battle;
  if(!s || s.side!=='keeper' || !s.hand[i]) return false;
  const c=card(s.hand[i]), target=s.foes[enemy];
  if(c.cost>s.energy || (c.target && !target?.hp)) return false;
  const echo=c.type==='Attack' && s.hero.echo;
  const startDamage=run.damage, startBlock=s.hero.guard;
  s.energy-=c.cost;
  s.hand.splice(i,1);
  applyCard(run,c,target);
  if(echo) { s.hero.echo--; applyCard(run,c,target); }
  const dealt=run.damage-startDamage, blocked=s.hero.guard-startBlock;
  const detail=dealt ? dealt+' damage' : blocked ? '+'+blocked+' Block' : '';
  record(s,c.name+(echo?' × 2':'')+(detail?' · '+detail:''));
  s.played++;
  (c.fx.exhaust || c.type==='Power' ? s.exhaust : s.discard).push(c.key);
  const fired=s.attack && s.skill;
  if(c.type==='Attack') s.attack=true;
  if(c.type==='Skill') {
    if(!s.skill && run.relics.includes('eye')) draw(run,1);
    s.skill=true;
  }
  if(!fired && s.attack && s.skill) {
    run.fired++;
    living(s).forEach(t=>hurt(run,t,3));
    if(run.relics.includes('lotus')) guard(s,s.hero,4);
    record(s,'Kiln fired · 3 to all');
    effect(s,s.hero,'Kilnfire!');
  }
  return true;
}
// Resolve against an isolated battle and RNG so previews include multi-hits,
// relics, Block and the kiln combo without consuming a card or a random roll.
export function damagePreview(run,i,foe) {
  const sandbox={...run,battle:structuredClone(run.battle)};
  if(!playCard(sandbox,i,foe.index)) return '';
  const after=sandbox.battle.foes[foe.index];
  if(!after.hp) return 'Shatter';
  const hp=foe.hp-after.hp;
  const guard=foe.guard-after.guard;
  if(!hp && !guard) return '';
  return hp ? '−'+hp+' HP' : '−'+guard+' Block';
}
export function drink(run,i) {
  const s=run.battle, key=run.potions[i];
  if(s.side!=='keeper' || !key) return;
  run.potions[i]=null;
  if(key==='red') effect(s,s.hero,'+'+heal(run,16)+' HP');
  if(key==='blue') guard(s,s.hero,16);
  if(key==='gold') {s.energy+=2;draw(run,1);}
  if(key==='purple') living(s).forEach(t=>hurt(run,t,12));
  record(s,tonics[key][0]);
}
function decay(run,u) {
  if(u.ember) hurt(run,u,u.ember,true);
  for(const k of ['weak','ember']) if(u[k]) u[k]--;
  if(u!==run.battle.hero && u.crack) u.crack--;
}
export function endTurn(run) {
  const s=run.battle;
  if(s.side!=='keeper') return;
  s.side='beasts';
  s.next=0;
  s.newCrack=0;
  s.discard.push(...s.hand.splice(0));
  decay(run,s.hero);
}
// One telegraphed action per step so the UI can animate or pause between enemies.
export function advanceBeasts(run) {
  const s=run.battle;
  if(s.side!=='beasts') return;
  const t=s.foes.find(f=>f.hp && f.index>=s.next);
  if(!t) {
    // New Cracked stacks start next round so earlier enemies cannot silently
    // increase the attacks already telegraphed by the rest of the pack.
    s.hero.crack=Math.max(0,(s.hero.crack||0)-1)+s.newCrack;
    beginTurn(run);
    return;
  }
  s.next=t.index+1;
  const {kind,n,repeat,action}=intent(run,t);
  t.guard=0;
  record(s,t.name+' · '+action);
  if(kind==='hit') {
    for(let j=0;j<repeat && run.hp && t.hp;j++) {
      hurt(run,s.hero,n);
      if(s.hero.thorns) hurt(run,t,s.hero.thorns);
    }
  } else if(kind==='guard') guard(s,t,n);
  else {
    const u=kind==='glaze'?t:s.hero;
    if(kind==='crack') s.newCrack+=n;
    else add(u,kind,n);
    effect(s,u,'+'+n+' '+statusName[kind]);
  }
  decay(run,t);
  t.step++;
  if(t.rank==='boss' && t.phase===1 && t.hp>0 && t.hp<=t.max*.6) {
    t.phase=2;
    t.step=0;
    t.cycle=rageCycle;
    add(t,'glaze',1);
    guard(s,t,15);
    effect(s,t,'Crown ablaze');
    record(s,'Phase II · Crown ablaze');
  }
}
export function outcome(run) {
  if(run.hp<=0) return 'defeat';
  if(!living(run.battle).length) return 'won';
  return null;
}
export function settle(run) {
  if(outcome(run)==='defeat') run.screen='defeat';
  else if(outcome(run)==='won') winBattle(run);
}
