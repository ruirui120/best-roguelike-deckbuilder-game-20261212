import {rooms,available} from './expedition.js';
import {btn} from './table.js';
import {icon,svg,line} from './enamel.js';
import {beast} from './beasts.js';

function spot(map,node) {
  const i=node.floor-1, count=map[i].length;
  const x=i===14 ? 1201 : 82+i*78.5;
  const center=490-17.9*i+Math.sin(i*1.27)*21+(i===2?-27:i===12?24:0);
  const offset=(node.lane-(count-1)/2)*(count===2?144:119);
  const y=i===14 ? 194 : Math.max(192,Math.min(563,center+offset));
  return {x,y};
}
function pathInk(from,to,done,open) {
  const bend=(from.x+to.x)/2;
  const d=`M${from.x} ${from.y}C${bend+10} ${from.y} ${bend-10} ${to.y} ${to.x} ${to.y}`;
  if(done) return line(d,'#ffe18b',12)+line(d,'#233045',7);
  if(open) return line(d,'#fff2a3',11)+line(d,'#ef5a31',6);
  return line(d,'#fff5cfca',6)+line(d,'#296070',3.6).replace('<path','<path stroke-dasharray="5 7"');
}
function routeNode(run,node,paths,next,cursor,readOnly) {
  const {x,y}=spot(run.map,node);
  const visited=paths.has(node.id);
  const here=run.path.at(-1)===node;
  const index=next.indexOf(node);
  const available=index>=0;
  const boss=node.kind==='boss';
  const kind=node.kind;
  const symbol=here && !boss?beast('keeper'):icon(kind,boss?48:29);
  const text=rooms[kind][0];
  return `<button class="node ${kind} ${here?'here':visited?'visited':''} ${available?'open':''} ${cursor===index && available?'chosen':''}" data-act="${available && !readOnly ? 'visit:'+index : 'inspect'}"
    aria-label="Floor ${node.floor} · ${text}" data-tip="Floor ${node.floor} · ${text}|${rooms[kind][1]}"
    style="left:${x}px;top:${y}px">
    ${symbol}${visited&&!here?'<i>'+icon('tick',14)+'</i>':''}
    ${boss?'<strong>The Crownkiln</strong>':''}
    ${here&&!boss?'<strong>You</strong>':''}
    ${available&&!boss?'<b>'+text+'</b>':''}
  </button>`;
}

export function mapView(run,cursor=0,readOnly=false) {
  const next=available(run);
  const visited=new Set(run.path.map(n=>n.id));
  const nodes=run.map.flat();
  const routes=nodes.flatMap(node=>node.links.map(id=>{
    const to=nodes.find(n=>n.id===id);
    const done=visited.has(node.id) && visited.has(id);
    const open=run.path.at(-1)===node;
    return {priority:done?2:open?1:0,d:pathInk(spot(run.map,node),spot(run.map,to),done,open)};
  })).sort((a,b)=>a.priority-b.priority);
  return `<section class="mapScreen">
    <div class="atlas">
      <div class="eyebrow">The ascent · Seed ${run.seed}</div><h1>The Kiln Isles</h1>
      <p>${readOnly?'Chart of the fifteen islands':'Choose a path to floor '+(run.floor+1)}</p>
    </div>
    ${svg(routes.map(r=>r.d).join(''),'0 0 1280 720','roads')}
    ${nodes.map(n=>routeNode(run,n,visited,next,cursor,readOnly)).join('')}
    ${readOnly?'':`<div class="routeChoice">
      <div><b>${icon(next[cursor].kind,26)} ${rooms[next[cursor].kind][0]}</b><span>${rooms[next[cursor].kind][1]}</span></div>
      ${btn('visit:'+cursor,'Travel '+icon('right',22),'primary')}
    </div>`}
    <div class="legend">${Object.entries(rooms).map(([k,v])=>'<span>'+icon(k,30)+(k==='boss'?'Boss':v[0])+'</span>').join('')}</div>
    ${readOnly?btn('close','Return '+icon('close',19),'primary return'):''}
  </section>`;
}
