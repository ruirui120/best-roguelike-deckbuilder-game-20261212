// Shared glazing, linework and relief stamps for the beasts and the tabletop.
export const ink='#322539', ivory='url(#ivory)', gold='url(#gold)', red='url(#red)',
  teal='url(#teal)', blue='url(#blue)', plum='url(#plum)', dark='#164352', white='#fffce1';
export const p=(d,f='none',w=3,s=ink)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
export const line=(d,s=ink,w=3)=>p(d,'none',w,s);
export const e=(x,y,r,t=r,f=ivory,w=3,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${t}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
export const group=(transform,html,attrs='')=>`<g transform="${transform}" ${attrs}>${html}</g>`;
export const at=(x,y,k,html,angle=0)=>group(`translate(${x} ${y}) rotate(${angle}) scale(${k})`,html);
export const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const mirror=(html,axis=120)=>html+group('translate('+axis*2+' 0) scale(-1 1)',html);
export const svg=(body,box='0 0 240 220',cls='')=>`<svg class="${cls}" viewBox="${box}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export const shine=(x,y,r=5,a=-35)=>at(x,y,1,e(0,0,r,r*.46,'white',0),a);
export const glint=(x,y,k=1,col='#fffcd2')=>at(x,y,k,p('M0 -12 Q2 -2 9 0 Q2 2 0 12 Q-2 2 -9 0 Q-2 -2 0 -12',col,0));
export const flower=(x,y,k=1,col=red)=>at(x,y,k,repeat(5,i=>group('rotate('+i*72+')',p('M0 1 Q-14 -9 -6 -18 Q1 -24 6 -18 Q13 -10 0 1',col,1.6)))+e(0,0,5,5,gold,1.8));
export const crack=(x,y,k=1,a=0)=>at(x,y,k,line('M0 0 L7 11 3 15 14 29 10 35 25 48 M7 11 L17 13 20 19 M14 29 L1 26 -4 30',ink,2.4)+line('M1 0 L8 11 4 15 15 29 11 35 25 48','#f5ac27',1.15),a);
export const flame=p('M12 1C17 7 9 9 15 12Q19 9 18 6C28 17 18 24 11 23C2 23 -1 15 6 8Q6 11 8 12Q6 5 12 1',red,1.5)+p('M12 11Q12 15 8 17C6 22 16 24 16 18Q16 15 12 11',gold,0);
const colors={
  ivory:['#fffef5','#fff7dd','#f4dcbc','#97c8c0'],
  gold:['#fff4a5','#ffc444','#e78022','#b4502b'],
  red:['#ffb250','#fb6740','#de3436','#922445'],
  teal:['#97ffe1','#23c4b5','#078688','#12526d'],
  blue:['#a9effa','#37a9d6','#2973ac','#273976'],
  plum:['#f9b9e3','#c477c6','#8255a4','#48306b'],
  night:['#295d66','#1e4856','#163642','#132937'],
  sky:['#47bcc9','#86d9d8','#fff3ca','#ffcd86'],
  sunset:['#a44d80','#fc8261','#ffcc71','#fff0bd']
};
export function glazeDefs() {
  const gradients=Object.entries(colors).map(([id,stops])=>
    `<linearGradient id="${id}" x1="20%" y1="0%" x2="35%" y2="100%">${stops.map((c,i)=>`<stop offset="${[0,43,78,100][i]}%" stop-color="${c}"/>`).join('')}</linearGradient>`).join('');
  return `<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>${gradients}
    <pattern id="fans" width="50" height="24" patternUnits="userSpaceOnUse">
    <path d="M0 12Q25 -13 50 12M0 17Q25 -8 50 17M0 22Q25 -3 50 22M-25 24Q0 -1 25 24T75 24" fill="none" stroke="#ffedad" stroke-opacity=".10" stroke-width="1.5"/></pattern>
    <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
      <circle cx="2" cy="2" r=".75" fill="#703223" opacity=".25"/></pattern>
    </defs></svg>`;
}

const icons = {
  heart:p('M12 22Q-2 13 2 6Q6 0 12 6Q19 -1 22 7Q24 14 12 22',red,1.8)+shine(7,7,2.5),
  coin:e(12,12,10,10,gold,1.8)+e(12,12,7,7,'#fba12a',1.4,'#fff19a')+p('M12 7L16 12 12 17 8 12Z','#fff5b1',1,'#ad5124'),
  hit:p('M5 15L16 3 22 2 21 8 9 18Z',ivory,1.8)+line('M9 15L20 4','#dc9660',1.2)+p('M3 12L12 21 10 23 1 14ZM6 17L1 21 4 23 8 19',gold,1.5),
  guard:p('M12 1Q16 5 22 5Q22 17 12 23Q2 17 2 5Q9 4 12 1',blue,1.7)+p('M12 5L18 8Q18 15 12 18Z','#c7f5ff',0)+line('M12 5L6 8Q6 14 12 18','#fffbd2',1.6),
  glaze:p('M12 1C14 7 22 11 20 16A8 8 0 0 1 4 16Q3 11 12 1',teal,1.8)+shine(8,12,3,-55)+glint(14,16,.43),
  ember:flame,
  weak:p('M2 4L12 10 22 4V11L12 18 2 11Z',plum,1.6)+line('M4 17L12 22 20 17',ink,2),
  crack:p('M11 1L3 5V15L11 23 9 14 13 11 8 8ZM15 2L22 6 20 16 14 22 16 14 19 11 13 8Z',gold,1.5),
  battle:group('translate(24) scale(-1 1)',p('M5 15L16 3 22 2 21 8 9 18ZM6 17L1 21 4 23 8 19',gold,1.5)),
  boss:p('M2 5L8 10 12 2 16 10 22 5 20 19H4Z',gold,1.8)+line('M5 16H19',ink,1.4)+e(12,12,2,2,red,1),
  elite:p('M3 2L9 8 15 8 21 2 21 12 17 20 12 23 7 20 3 12Z',red,1.7)+p('M4 10L10 13V16L6 15ZM20 10L14 13V16L18 15Z',white,1.6),
  shrine:p('M2 7L12 2 22 7V10H2ZM5 10H19V21H5Z',ivory,1.8)+p('M9 21V14Q12 10 15 14V21Z',plum,1.5)+line('M2 22H22'),
  market:p('M4 8H20V21H4Z',ivory,1.7)+p('M4 3H20L23 10Q20 15 16 11Q12 15 8 11Q4 15 1 10Z',red,1.5)+line('M10 4L9 10M15 4L16 10',white,2)+p('M7 16H13V21H7Z',gold,1.3),
  rest:p('M8 7V2H16V7Q23 11 22 22H2Q1 11 8 7Z',red,1.6)+p('M6 22Q6 10 12 11T18 22Z',dark,1.5)+at(8,13,.36,flame),
  treasure:p('M2 11Q1 4 7 4H17Q23 4 22 11V21H2Z',gold,1.8)+line('M3 12H22',ink,2)+p('M10 10H14V16H10Z',ivory,1.3),
  deck:p('M2 4L13 1 17 18 6 21ZM8 5L21 4 22 21 9 22Z',ivory,1.5)+p('M10 7L19 6 20 19 11 20Z',teal,1.2)+glint(15,13,.48),
  map:p('M2 4L9 2 15 5 22 3V20L15 22 9 19 2 21Z',ivory,1.7)+line('M9 2V19M15 5V22','#b28552',1.3)+line('M4 16Q10 8 12 13T20 8','#d7432f',1.8),
  bell:p('M11 3Q3 4 5 13L2 17H22L19 13Q21 4 13 3Z',gold,1.7)+e(12,19,3,3,gold,1.5)+shine(9,8,2.5),
  leaf:p('M3 20Q-1 4 22 2Q23 22 3 20Z',teal,1.6)+line('M2 22L16 9M9 15L10 9M9 15H15',ink,1.5),
  pearl:e(12,12,9,9,ivory,2)+glint(9,9,.5,'#1fa1ad')+shine(16,7,3),
  star:flower(12,12,.5,gold),
  wing:p('M2 21Q1 5 23 3L19 9 15 10 19 11 14 15 11 15 13 17Z',ivory,1.6)+line('M3 20L14 9','#158989',1.7),
  fang:p('M4 3Q13 8 21 3Q21 17 6 22Q13 15 4 3',ivory,1.7)+line('M6 8Q15 11 19 7','#d42830',3),
  lotus:mirror(p('M12 21Q3 20 1 10Q8 10 12 15L6 5Q12 6 12 12Z',red,1.3),12)+p('M12 21Q5 10 12 2Q19 10 12 21',gold,1.4),
  eye:p('M1 12Q12 -3 23 12Q12 27 1 12',ivory,1.5)+e(12,12,6,6,teal,1.6)+e(12,12,2,4,ink,0)+shine(10,10,2),
  bowl:p('M2 12Q2 20 12 21Q20 21 22 12Z',teal,1.7)+p('M2 12Q3 3 9 5Q17 1 22 12Z',ivory,1.7),
  horn:p('M20 2Q-6 7 6 20Q14 25 19 16Q20 8 11 12Q10 8 20 2',gold,1.7),
  knot:p('M4 4Q12 -3 20 20Q12 27 4 4ZM20 4Q12 -3 4 20Q12 27 20 4Z',red,1.4),
  sound:p('M2 9H6L12 4V20L6 15H2Z','currentColor',0)+line('M16 8Q20 12 16 16M19 5Q26 12 19 19','currentColor',2),
  right:line('M3 12H20M13 5L20 12 13 19','currentColor',3),
  tick:line('M3 12L9 18 21 5','currentColor',3.5),
  close:line('M5 5L19 19M19 5L5 19','currentColor',2.5),
  power:p('M13 1L3 14H10L9 23 21 9H14L17 1Z',gold,1.6)
};
icons.battle+=icons.hit;
icons.mute=p('M2 9H6L12 4V20L6 15H2Z','currentColor',0)+line('M16 9L22 15M22 9L16 15','currentColor',2);
icons.flame=icons.seal=flame;
Object.assign(icons,{thorns:icons.fang,echo:icons.pearl,keep:icons.guard,armor:icons.guard,charge:icons.power,extra:icons.deck,ramp:icons.glaze,scorch:flame});
export function icon(name,size=24) {
  return `<span class="icon" style="width:${size}px;height:${size}px">${svg(icons[name]||icons.star,'0 0 24 24')}</span>`;
}
export function bottle(color) {
  return svg(p('M8 3H16V8C27 14 22 23 12 23S-3 14 8 8Z',ivory,1.6)+p('M6 12Q11 15 18 11Q25 21 12 21T6 12',color,0)+p('M7 2H17V6H7Z',gold,1.5)+shine(8,15,2),'0 0 24 24');
}
