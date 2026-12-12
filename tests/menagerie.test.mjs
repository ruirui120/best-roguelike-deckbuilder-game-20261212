import {test} from 'node:test';
import assert from 'node:assert/strict';
import {card, recipes} from '../game/src/cards.js';
import {newRun, visit, available, selectReward, changeDeck, trade} from '../game/src/expedition.js';
import {startCombat, endTurn, advanceBeasts, damagePreview, playCard, intent, settle} from '../game/src/combat.js';
import {checkpoint} from '../game/src/scenes.js';

function sandbox(pack=['boar']) {
  const run=newRun('test');
  visit(run,available(run)[0]);
  startCombat(run,pack);
  return run;
}
function checkPiles(r) {
  const {hand,draw,discard,exhaust}=r.battle;
  assert.deepEqual([...hand,...draw,...discard,...exhaust].sort(),[...r.deck].sort());
}

test('equal seeds repeat, and every room leads to the same final island',()=>{
  assert.deepEqual(sandbox(),sandbox());
  for(let i=0;i<50;i++) {
    const r=newRun('pot'+i);
    let reachable=new Set(available(r).map(n=>n.id));
    assert.equal(r.map.length,15);
    for(const tier of r.map) {
      assert.deepEqual(new Set(tier.map(n=>n.id)),reachable);
      for(const room of tier) assert.equal(room.links.length===0,room.kind==='boss');
      reachable=new Set(tier.flatMap(n=>n.links));
    }
    assert.deepEqual(r.map.at(-1).map(n=>n.kind),['boss']);
  }
});
test('a fresh encounter cycles all ten cards through a reshuffle',()=>{
  const r=sandbox();
  assert.equal(r.deck.length,10);
  for(let turn=1;turn<=3;turn++) {
    checkPiles(r);
    assert.equal(r.battle.turn,turn);
    assert.equal(r.battle.hand.length,5);
    assert.equal(r.battle.energy,3);
    endTurn(r);
    advanceBeasts(r);
    advanceBeasts(r);
  }
});
test('all base and upgraded recipes resolve against a living pack',()=>{
  for(const c of Object.values(recipes)) {
    assert.notDeepEqual(card(c.id).fx,card(c.id+'+').fx);
    for(const key of [c.id,c.id+'+']) {
      const r=sandbox(['owl','snake']);
      const recipe=card(key);
      const s=r.battle;
      s.hand=[key];
      s.draw=[...r.deck];
      r.deck.push(key);
      if(recipe.target) {
        assert.equal(playCard(r,0),false);
        assert.equal(s.energy,3);
      }
      assert.equal(playCard(r,0,0),true,key);
      assert.equal(s.energy,3-recipe.cost+(recipe.fx.energy||0));
      assert.ok((recipe.fx.exhaust || recipe.type==='Power' ? s.exhaust : s.discard).includes(key));
      checkPiles(r);
    }
  }
});
test('a preview includes Block, Glaze and kiln damage without changing the run',()=>{
  const r=checkpoint('combat','74192');
  const before=structuredClone(r);
  const turtle=r.battle.foes[1];
  assert.equal(damagePreview(r,0,turtle),'−7 HP');
  assert.deepEqual(r,before);
  assert.equal(playCard(r,0,1),true);
  assert.equal(turtle.hp,turtle.max-7);
  assert.equal(r.fired,before.fired+1);
  playCard(r,0);
  assert.equal(r.fired,before.fired+1);
  checkPiles(r);
});
test('Cracked from one beast cannot change another’s announced attack',()=>{
  const r=sandbox(['snake','boar']);
  const s=r.battle, before=r.hp;
  const swing=intent(r,s.foes[1]);
  endTurn(r);
  advanceBeasts(r);
  advanceBeasts(r);
  assert.equal(r.hp,before-swing.n);
  advanceBeasts(r);
  assert.equal(s.hero.crack,2);
});
test('an elite grants loot and three choices, and taking one changes the deck once',()=>{
  const r=sandbox();
  r.path.at(-1).kind='elite';
  r.battle.foes[0].hp=0;
  settle(r);
  assert.equal(r.room.cards.length,3);
  assert.equal(card(r.room.cards[0]).rarity,'Rare');
  assert.equal(r.relics.length,2);
  assert.ok(r.gold>55);
  selectReward(r,0);
  assert.equal(r.screen,'map');
  assert.equal(r.deck.length,11);
});
test('market purchases and removal cannot be charged twice',()=>{
  const r=newRun('pot');
  r.gold=200;
  r.screen='market';
  r.room={cards:['mend','bask','ash'],relic:'star',removed:false};
  trade(r,0);
  trade(r,0);
  trade(r,3);
  trade(r,3);
  changeDeck(r,'remove',0);
  changeDeck(r,'remove',0);
  assert.equal(r.gold,5);
  assert.equal(r.deck.length,10);
  assert.deepEqual(r.relics,['seal','star']);
});
test('the boss changes phase, and both endings can be reached',()=>{
  const r=sandbox(['lion']);
  const foe=r.battle.foes[0];
  foe.hp=30;
  endTurn(r);
  advanceBeasts(r);
  assert.equal(foe.phase,2);
  assert.equal(intent(r,foe).repeat,3);
  for(const win of [false,true]) {
    const run=checkpoint('boss','74192');
    checkPiles(run);
    if(win) playCard(run,0,0);
    else {endTurn(run);advanceBeasts(run);}
    settle(run);
    assert.equal(run.screen,win?'victory':'defeat');
  }
});
