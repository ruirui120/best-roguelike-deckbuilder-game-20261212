// A high partial decays quickly to give each synthetic note a ceramic edge.
let context;
let silent=false;
export function unlockSound() {
  if(!window.AudioContext) return;
  if(!context) context=new AudioContext();
  if(context.state==='suspended') context.resume().catch(()=>{});
}
export function muted() {return silent;}
export function toggleSound() {
  silent=!silent;
  if(!silent) chime('pick');
}
const melodies={
  tap:[512],pick:[587,880],heal:[784,988,1175],fire:[659,784,988,1318],
  enemy:[147,110],hit:[247,165],newTurn:[494,740],won:[523,659,784,1047],
  defeat:[440,349,262,220],victory:[523,659,784,1047,988,1175,1568]
};
export function chime(name='tap') {
  if(!context || silent) return;
  const notes=melodies[name];
  notes.forEach((hz,i)=>{
    const t=context.currentTime+i*(notes.length>3?.105:.07);
    for(const overtone of [1,2.72]) {
      const osc=context.createOscillator(), gain=context.createGain();
      const length=overtone===1?.3:.08;
      osc.frequency.value=hz*overtone;
      osc.type=hz<300?'triangle':'sine';
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.067/overtone,t+.004);
      gain.gain.exponentialRampToValueAtTime(.0001,t+length);
      osc.connect(gain).connect(context.destination);
      osc.start(t);osc.stop(t+length+.01);
    }
  });
}

const stage=document.getElementById('stage'), effects=document.getElementById('effects');
const toast=document.getElementById('toast'), tip=document.getElementById('tip');
let timer;
export function fit() {
  stage.style.setProperty('--fit',Math.min(innerWidth/1280,innerHeight/720));
}
function position(el) {
  const rect=el.getBoundingClientRect(), scene=stage.getBoundingClientRect();
  const ratio=1280/scene.width;
  return {x:(rect.x+rect.width/2-scene.x)*ratio,y:(rect.y+rect.height/2-scene.y)*ratio,
    width:rect.width*ratio,height:rect.height*ratio};
}
export function hideTip() {tip.replaceChildren();}
export function showTip(el,info) {
  if(!el || !info) return hideTip();
  const {x,y,width,height}=position(el);
  tip.innerHTML=info.split('|').map((v,i)=>i?'<div>'+v+'</div>':'<strong>'+v+'</strong>').join('');
  const h=tip.offsetHeight,w=tip.offsetWidth;
  let top=y-height/2-h-12,left=x-w/2;
  if(top<8) {
    top=y+height/2+12;
    if(top+h>713) {
      left=x<640?x+width/2+12:x-width/2-w-12;
      top=y-h/2;
    }
  }
  tip.style.left=Math.max(10,Math.min(left,1270-w))+'px';
  tip.style.top=Math.max(10,Math.min(top,710-h))+'px';
}
export function notice(text) {
  clearTimeout(timer);
  toast.textContent=text;
  timer=setTimeout(()=>toast.textContent='',1450);
}
function temporary(cls,text,ms) {
  const node=document.createElement('div');
  node.className=cls;
  node.textContent=text;
  effects.append(node);
  setTimeout(()=>node.remove(),ms);
  return node;
}
export function announce(text) {temporary('banner',text,850);}
export function impacts(s) {
  const counts={};
  for(const event of s.events.splice(0)) {
    const {index,text,style}=event;
    const unit=document.querySelector('[data-who="'+index+'"]');
    if(!unit) continue;
    const {x,y}=position(unit);
    const n=counts[index]||0;
    const pop=temporary('pop '+style,text,1800);
    pop.style.left=(x-pop.offsetWidth/2+(n%2?19:-12))+'px';
    pop.style.top=(y-22-(n%3)*19)+'px';
    pop.style.animationDelay=n*.105+'s';
    if(style==='hurt') unit.querySelector('.model').classList.add('bounce');
    if(text==='Kilnfire!') chime('fire');
  }
}
export function throwCard(i,exhaust) {
  const button=document.querySelectorAll('.held')[i];
  if(!button) return;
  const start=position(button), end=position(document.querySelector(exhaust?'.pile.exhaust':'.pile.discard'));
  const art=button.querySelector('.card').cloneNode(true);
  effects.append(art);
  art.style.position='absolute';
  art.style.left=start.x-84+'px';
  art.style.top=start.y-114+'px';
  art.animate([
    {transform:'scale(1.1)',opacity:1},
    {transform:'translateY(-110px) scale(.92)',offset:.28},
    {transform:'translate('+(end.x-start.x)+'px,'+(end.y-start.y)+'px) rotate('+(exhaust?-90:90)+'deg) scale(.16)',opacity:.22}
  ],{duration:450,easing:'ease-in-out'}).onfinish=()=>art.remove();
}
export function deal() {
  document.querySelectorAll('.held').forEach((node,i)=>{
    const dest=position(node);
    node.querySelector('.card').animate([
      {transform:'translate('+(53-dest.x)+'px,100px) rotate(-50deg) scale(.28)',opacity:.4},
      {transform:'translate(0) scale(1)',opacity:1}
    ],{duration:260,delay:40*i,easing:'ease-out',fill:'backwards'});
  });
}
export function reflowHand(oldCount,index) {
  const oldGap=Math.min(173,855/oldCount);
  document.querySelectorAll('.held').forEach((node,i)=>{
    const oldSlot=i<index?i:i+1;
    const card=node.querySelector('.card');
    const x=(oldSlot-(oldCount-1)/2)*oldGap-parseFloat(node.style.getPropertyValue('--x'));
    card.animate([{transform:oldSlot<oldCount?'translateX('+x+'px)':'translateY(115px) scale(.7)'},{transform:'none'}],
      {duration:235,easing:'cubic-bezier(.14,.83,.3,1)'});
  });
}
