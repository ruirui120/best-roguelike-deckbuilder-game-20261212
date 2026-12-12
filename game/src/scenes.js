import {newRun, available} from './expedition.js';
import {startCombat} from './combat.js';
import {rageCycle} from './bestiary.js';

// Playable checkpoints for the four gallery links. Combat piles partition the run deck.
export function checkpoint(scene,seed) {
  const run=newRun(seed);
  const final=scene==='boss', map=scene==='map', reward=scene==='reward';
  const goal=final?15:map?6:reward?7:6;
  const route=['battle','battle','market','battle','elite','battle','elite','shrine',
    'market','battle','treasure','elite','rest','rest','boss'];
  for(let i=0;i<goal;i++) {
    const options=available(run);
    const next=options.find(n=>n.kind===route[i]) || options.at(-1);
    run.path.push(next);
    run.floor=next.floor;
  }
  run.deck.push('fang','scale','pinch+','bask','flight','paint');
  run.relics.push('bell','leaf','eye');
  run.potions[1]='blue';
  run.hp=57;
  run.gold=128;
  run.damage=244;
  run.kills=8;
  run.turns=16;
  run.elites=1;
  run.fired=10;
  if(map) return run;
  if(reward) {
    run.screen='reward';
    run.relics.push('lotus');
    run.gold+=46;
    run.room={cards:['nova','mirror','flight'],gold:46,relic:'lotus'};
    return run;
  }
  if(final) {
    run.hp=26;
    run.gold=86;
    run.damage=866;
    run.kills=19;
    run.elites=3;
    run.turns=43;
    run.deck.push('nova+','hide+','mirror','furnace+','flock+');
    run.relics.push('lotus','star','horn');
    run.deck[0]='pounce+';
    run.deck[4]='shell+';
  }
  startCombat(run,final?['lion']:['boar','turtle','moth']);
  const s=run.battle;
  s.hand=final ? ['flock+','hide+','nova+','furnace+','mirror'] : ['fang','scale','pinch+','bask','flight'];
  s.exhaust=final ? ['paint','bask'] : ['paint'];
  s.discard=final ? ['pounce+','spark','pounce','shell+','shell'] : ['pounce','spark','brush'];
  const rest=[...run.deck];
  for(const key of [...s.hand,...s.discard,...s.exhaust]) rest.splice(rest.indexOf(key),1);
  s.draw=rest;
  s.hero.glaze=final?4:2;
  s.hero.guard=final?12:8;
  s.turn=final?6:3;
  s.energy=final?3:2;
  s.played=1;
  s.skill=true;
  s.log=['Slipstream · +4 Block','Turn '+s.turn+' · Your move','Cinder Boar · 9 damage'];
  if(final) {
    const boss=s.foes[0];
    boss.hp=69;
    boss.phase=2;
    boss.cycle=rageCycle;
    boss.glaze=2;
    boss.ember=8;
    boss.crack=2;
    s.hero.ember=3;
    s.log=['Sun Soak · +2 Glaze','Turn 6 · Your move','Phase II · Crown ablaze'];
  } else {
    const [boar,turtle,moth]=s.foes;
    boar.hp=18;
    boar.step=0;
    boar.ember=3;
    turtle.guard=6;
    moth.hp=15;
    moth.step=1;
    moth.crack=2;
  }
  return run;
}
