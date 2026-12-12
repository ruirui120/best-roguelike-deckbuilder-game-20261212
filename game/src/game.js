import {newRun,visit,available,heal,restAmount,changeDeck,selectReward,trade,leave,makeOffer,canOffer} from './expedition.js';
import {startCombat,playCard,drink,endTurn,advanceBeasts,outcome,settle} from './combat.js';
import {card} from './cards.js';
import {mapView} from './route.js';
import {header,combatView,cardTip} from './table.js';
import {roomView,titleScreen} from './rooms.js';
import {panel,pileContents} from './panels.js';
import {glazeDefs} from './enamel.js';
import {landscape} from './isles.js';
import {checkpoint} from './scenes.js';
import * as fx from './feedback.js';

const room=document.querySelector('#room');
const modal=document.querySelector('#modal');
const world=document.querySelector('#landscape');
const params=new URLSearchParams(location.search);
const shot=params.get('shot');
const gallery=['map','combat','reward','boss'].includes(shot);
let freezePose=gallery;
const seed=(params.get('seed')||'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,12)||(gallery?'74192':rollSeed());
let run=gallery?checkpoint(shot,seed):newRun(seed);
if(!gallery) run.screen='title';

let cursor=0, selected=-1, target=0, overlay='', row=0, backdrop='', pending=false;
const inBattle=()=>run.screen==='combat';
const wrap=(n,max)=>((n%max)+max)%max;
function rollSeed() {
  return String(10000+crypto.getRandomValues(new Uint32Array(1))[0]%90000);
}
function reset() {
  const previous=run.seed;
  let next=rollSeed();
  while(next===previous) next=rollSeed();
  run=newRun(next,run.difficulty);
  run.screen='title';
  history.replaceState(null,'','?seed='+next);
  document.querySelector('#effects').replaceChildren();
  transition();
}
function render() {
  fx.hideTip();
  const mode=inBattle()?(run.path.at(-1).kind==='boss'?'boss':'combat'):run.screen;
  if(backdrop!==mode) {
    backdrop=mode;
    world.innerHTML=landscape(mode);
  }
  if(run.screen==='title') room.innerHTML=titleScreen(run,fx.muted());
  else {
    const view=inBattle()?combatView(run,selected,target):
      run.screen==='map'?mapView(run,cursor):roomView(run,cursor);
    room.innerHTML=header(run,fx.muted())+view;
  }
  renderOverlay();
}
function renderOverlay() {
  fx.hideTip();
  room.inert=!!overlay;
  modal.innerHTML=panel(run,overlay,row);
  document.getAnimations().forEach(animation=>{
    if(animation.animationName==='float'||animation.animationName==='fly') {
      if(overlay||freezePose) animation.pause();
      else animation.play();
    }
  });
}
function transition() {
  cursor=target=row=0;
  selected=-1;
  overlay='';
  pending=false;
  render();
  if(inBattle()) {
    fx.deal();
    fx.announce('Your turn · 1');
    fx.chime('newTurn');
  }
  room.animate([{opacity:.52},{opacity:1}],{duration:190});
}
function openPanel(mode) {
  overlay=mode;
  row=0;
  renderOverlay();
}
function cancel() {
  if(overlay) openPanel('');
  else if(selected>=0) {selected=-1;render();}
  else openPanel('help');
}
function travel(i) {
  const node=available(run)[i];
  if(!node) return;
  visit(run,node);
  if(['battle','elite','boss'].includes(node.kind)) startCombat(run);
  fx.chime(node.kind==='treasure'?'won':'pick');
  transition();
}

// Pause keeps the current enemy step queued. Restart invalidates the captured run.
function later(action,ms) {
  const original=run;
  function step() {
    if(run!==original || !inBattle()) return;
    if(overlay) {setTimeout(step,100);return;}
    action();
  }
  setTimeout(step,ms);
}
function finishStep() {
  const s=run.battle;
  const result=outcome(run);
  pending=!!result;
  render();
  fx.impacts(s);
  if(result) {
    later(()=>{
      settle(run);
      fx.chime(run.screen==='reward'?'won':run.screen);
      transition();
    },560);
    return;
  }
  if(s.side==='beasts') later(beastStep,430);
}
function beastStep() {
  advanceBeasts(run);
  const s=run.battle;
  finishStep();
  if(s.side==='keeper') {
    fx.deal();
    fx.announce('Your turn · '+s.turn);
    fx.chime('newTurn');
  } else {
    const unit=document.querySelector('[data-who="'+(s.next-1)+'"] .model .beast');
    unit?.animate([{translate:'0'},{translate:'-32px -7px'},{translate:'0'}],{duration:300});
    fx.chime('enemy');
  }
}
function chooseCard(i) {
  const s=run.battle;
  if(!s.hand[i]) return;
  const c=card(s.hand[i]);
  if(s.energy<c.cost) {fx.notice('Not enough Energy');return;}
  if(c.target) {
    selected=selected===i?-1:i;
    target=s.foes.findIndex(t=>t.hp);
    fx.chime('tap');
    render();
  } else cast(i);
}
function cast(i,enemy) {
  const s=run.battle, c=card(s.hand[i]);
  const before=s.hand.length;
  if(!playCard(run,i,enemy)) return;
  fx.throwCard(i,c.fx.exhaust||c.type==='Power');
  selected=-1;
  fx.chime(c.type==='Attack'?'hit':'pick');
  finishStep();
  fx.reflowHand(before,i);
}
function battleAction(action,i) {
  const s=run.battle;
  if(pending || s.side!=='keeper') return;
  if(action==='play') chooseCard(i);
  if(action==='enemy' && selected>=0) cast(selected,i);
  if(action==='drink' && run.potions[i]) {
    drink(run,i);
    if(selected>=0 && !s.foes[target].hp) selected=-1;
    fx.chime('heal');
    finishStep();
  }
  if(action==='end') {
    selected=-1;
    endTurn(run);
    fx.chime('tap');
    finishStep();
  }
}
function screenAction(action,i) {
  if(action==='visit') {travel(i);return;}
  if(inBattle()) {battleAction(action,i);return;}
  if(action==='start') {run.screen='map';fx.chime('fire');}
  if(action==='difficulty') {run=newRun(run.seed,i);run.screen='title';fx.chime('tap');}
  if(action==='reroll') {reset();return;}
  if(action==='reward'||action==='skip') {selectReward(run,action==='skip'?-1:i);fx.chime('pick');}
  if(action==='buy') {
    trade(run,i);
    fx.chime('pick');
    render();
    return;
  }
  if(action==='leave') leave(run);
  if(action==='heal') {
    const amount=heal(run,restAmount(run));
    fx.notice('Rested · +'+amount+' HP');
    fx.chime('heal');
    leave(run);
  }
  if(action==='remove'||action==='upgrade') {openPanel(action);return;}
  if(action==='offer') {
    const kind=run.room.offers[i][2];
    if(!canOffer(run,kind)) return;
    if(kind==='remove'||kind==='upgrade') {openPanel(kind);return;}
    fx.notice(makeOffer(run,kind));
    fx.chime('pick');
  }
  transition();
}
function issue(command) {
  const [action,param]=command.split(':');
  const i=Number(param);
  if(action==='inspect'||action==='none') return;
  if(action==='mute') {
    fx.toggleSound();
    render();
    return;
  }
  if(action==='restart') {
    if(['title','defeat','victory'].includes(run.screen)||overlay==='restart') reset();
    else openPanel('restart');
    return;
  }
  if(action==='close') {openPanel('');return;}
  if(action==='help') {openPanel(overlay==='help'?'':'help');return;}
  if(overlay) {
    if(action==='confirm' && overlay==='restart') reset();
    if(action==='edit' && ['remove','upgrade'].includes(overlay)) {
      changeDeck(run,overlay,i);
      fx.chime('fire');
      transition();
    }
    if(action==='prev'||action==='next') {
      row=(Math.floor(row/10)+(action==='next'?1:-1))*10;
      renderOverlay();
    }
    return;
  }
  if(['deck','draw','discard','exhaust','map','log'].includes(action)) {
    if(run.screen==='map' && action==='map') {fx.notice('Choose a glowing room to travel');return;}
    openPanel(action);
    return;
  }
  if(action==='drink'&&!inBattle()) {fx.notice('Use tonics during battle');return;}
  screenAction(action,i);
}
const menuSelectors={
  reward:'.draftCard,.bottomStrip .secondary',
  market:'.draft>* , .stock button, .bottomStrip .primary',
  shrine:'.dialogue .choice',rest:'.dialogue .choice',treasure:'.dialogue .primary'
};
function keyboardMenu(delta,confirm,num) {
  if(run.screen==='title') {
    if(delta) issue('difficulty:'+wrap(run.difficulty+delta,3));
    if(num>=0 && num<3) issue('difficulty:'+num);
    if(confirm) issue('start');
    return;
  }
  if(run.screen==='map') {
    const next=available(run);
    if(delta) {cursor=wrap(cursor+delta,next.length);render();}
    if(confirm||num>=0) travel(num>=0?num:cursor);
    return;
  }
  if(['defeat','victory'].includes(run.screen)) {
    if(confirm) reset();
    return;
  }
  const choices=room.querySelectorAll(menuSelectors[run.screen]);
  if(delta) {cursor=wrap(cursor+delta,choices.length);render();}
  if(confirm||num>=0) {
    const el=choices[num>=0?num:cursor];
    if(el && (el.disabled || !el.dataset.act)) fx.notice('This option is unavailable');
    else el?.click();
  }
}
function keyboardPanel(key,delta,confirm) {
  if((key==='d'&&overlay==='deck')||(key==='g'&&overlay==='map')) return openPanel('');
  if(['restart','help','log','map'].includes(overlay)) {
    if(confirm) issue(overlay==='restart'?'confirm':'close');
    return;
  }
  const groups=pileContents(run,overlay);
  if(!groups.length) return;
  if(delta) {
    row=wrap(row+delta*(key==='arrowdown'||key==='arrowup'?2:1),groups.length);
    renderOverlay();
  }
  if(key==='pageup') {row=Math.max(0,row-10);renderOverlay();}
  if(key==='pagedown') {row=Math.min(groups.length-1,row+10);renderOverlay();}
  if(confirm) {
    if(['upgrade','remove'].includes(overlay)) issue('edit:'+groups[row].first);
    else openPanel('');
  }
}
function keyDown(event) {
  if(event.ctrlKey||event.altKey||event.metaKey||event.key==='Tab') return;
  freezePose=false;
  fx.unlockSound();
  const key=event.key.toLowerCase();
  const delta=['arrowleft','arrowup'].includes(key)?-1:['arrowright','arrowdown'].includes(key)?1:0;
  const confirm=key==='enter'||key===' ';
  const num=/^[1-9]$/.test(key)?Number(key)-1:-1;
  if(confirm||delta) event.preventDefault();
  if(event.repeat && !delta) return;
  if(key==='escape') return cancel();
  if(key==='h'||key==='?') return issue('help');
  if(key==='m') return issue('mute');
  if(key==='r') return issue('restart');
  if(confirm && event.target.matches('button:focus-visible')) return event.target.click();
  if(overlay) return keyboardPanel(key,delta,confirm);
  if(run.screen!=='title' && key==='d') return issue('deck');
  if(run.screen!=='title' && key==='g') return issue('map');
  if(!inBattle()) return keyboardMenu(delta,confirm,num);
  const s=run.battle;
  if(num>=0) return issue('play:'+num);
  if(delta && selected>=0) {
    do target=wrap(target+delta,s.foes.length); while(!s.foes[target].hp);
    render();
  }
  if(confirm) issue(selected>=0?'enemy:'+target:'end');
  const commands={q:'drink:0',w:'drink:1',a:'draw',s:'discard',x:'exhaust',l:'log'};
  if(commands[key]) issue(commands[key]);
}

document.addEventListener('keydown',keyDown);
document.addEventListener('pointerdown',()=>{freezePose=false;fx.unlockSound();});
document.addEventListener('click',e=>{
  const control=e.target.closest('button');
  if(control && !control.disabled) issue(control.dataset.act);
  else if(e.target.classList.contains('shade')) openPanel('');
  else if(selected>=0 && !overlay && !control) cancel();
});
document.addEventListener('contextmenu',e=>{
  e.preventDefault();
  if(overlay||selected>=0) cancel();
});
let tipTimer;
document.addEventListener('pointerover',e=>{
  clearTimeout(tipTimer);
  const el=e.target.closest('[data-tip],.held');
  if(!el) return fx.hideTip();
  if(el.classList.contains('held')) {
    fx.hideTip();
    if(selected>=0) return;
    const key=run.battle.hand[Number(el.dataset.act.split(':')[1])];
    tipTimer=setTimeout(()=>{if(el.isConnected && el.matches(':hover')) fx.showTip(el,cardTip(key));},470);
  } else fx.showTip(el,el.dataset.tip);
});
document.addEventListener('pointerout',e=>{
  if(!e.relatedTarget) {clearTimeout(tipTimer);fx.hideTip();}
});
window.addEventListener('resize',fx.fit);
document.body.insertAdjacentHTML('afterbegin',glazeDefs());
fx.fit();
render();
