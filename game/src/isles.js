import {ink,gold,red,teal,ivory,dark,white,p,line,e,group,at,repeat,mirror,svg,flower,glint} from './enamel.js';

function cumulus(x,y,size) {
  return at(x,y,size,p('M-225 3Q-211 -12 -167 -10Q-151 -51 -103 -34Q-93 -54 -76 -46Q-60 -104 -10 -92Q21 -87 29 -52Q64 -80 89 -37Q128 -55 145 -15Q185 -15 205 3Z','#fff8de',0)+
    p('M-202 3Q-157 -8 -131 -6Q-92 -38 -62 -17Q-35 -53 -1 -20Q37 -33 49 -24Q64 -49 93 -19Q122 -28 126 -8L183 3Z','#ffeacd',0)+
    line('M-126 15H12M82 11H229M-194 -7H-108M-4 -11H119M-79 2Q-66 -34 -42 -19C-21 -7 -46 10 -54 -2Q-57 -8 -51 -9',white,5));
}
function roof(x,y,k) {
  return at(x,y,k,p('M-72 -8Q-37 -2 -9 -35L9 -35Q35 -1 72 -8L61 4Q7 16 -61 4Z',teal,2,dark)+
    p('M-73 -9Q-56 2 -6 -33Q-19 -5 -68 -1Z',gold,1,dark)+
    repeat(9,i=>line('M'+((i-4)*5)+' -21L'+((i-4)*13)+' 3','#146571',1.6))+
    line('M-62 3Q0 13 62 3','#ffd36a',4)+e(0,-34,7,7,gold,2,dark));
}
export function tower(x,y,k) {
  return at(x,y,k,p('M-47 0L-37 -53H37L47 0Z',ivory,2,dark)+
    p('M-34 0L-31 -68H31L35 0ZM-23 -68V-98H23V-68Z',red,2,dark)+
    p('M-14 0V-21A14 14 0 0 1 14 -21V0ZM-6 -69V-86H6V-69Z',dark,1)+
    line('M-25 -50V-6M25 -50V-6M-17 -68V-89M17 -68V-89','#ffda70',5)+
    roof(0,-49,1)+roof(0,-89,.7)+line('M0 -117V-146',dark,4)+
    e(0,-141,6,8,gold,1.6,dark)+line('M-45 -3H45',dark,5));
}
function tree(x,y,k,tint='#ee6950') {
  return at(x,y,k,p('M-2 0Q13 -37 -17 -52L1 -47L-3 -67L8 -47L32 -66L9 -39L7 0',dark,0)+
    repeat(8,i=>e(Math.cos(i*2.5)*i*5,-64+Math.sin(i*2.5)*i*4,21,17,i<4?'#a44246':tint,0))+
    repeat(12,i=>e(Math.cos(i*2.5)*i*3.8,-83+Math.sin(i*2.5)*i*2.3,11,8,'#ffac56',0)));
}
export function isle(x,y,k,spire=true) {
  return at(x,y,k,
    p('M-98 0L-68 30L-53 28L-41 59L-21 48L-4 85L13 73L23 47L45 51L56 32L72 29L98 0Z','#518e91',2,'#498188')+
    p('M-97 0L-66 24L-69 7L-44 44L-56 7L-21 30L-4 61L-12 26L24 0','#83b5a0',0)+
    p('M44 0Q49 80 19 143L49 139Q63 51 64 0',teal,0)+line('M52 5Q53 78 34 130M59 0Q62 38 55 63','#d2ffff',2.5)+
    e(0,0,98,16,'#287b75',0)+e(-9,-8,90,12,'#caca7b',0)+
    tree(-54,-8,.8)+tree(50,-11,.62,'#458c62')+
    (spire?tower(2,-7,.86):tree(0,-4,1.4))+tree(58,-3,.45));
}
function sun(x,y,r) {
  return at(x,y,r/100,repeat(25,i=>group('rotate('+i*14.4+')',p('M-6 -88L-26 -390L22 -390Z','#fff6ab28',0)))+
    e(0,0,114,114,'none',1.4,'#fffbd4')+e(0,0,102,102,'none',4,'#fff7c6')+
    e(0,0,95,95,'#ffda72',2,white)+e(-3,-4,90,90,'#ffef9f',0));
}
function mountain(x,y,k,clr) {
  return at(x,y,k,p('M-145 134Q-87 109 -67 64L-44 56L-18 2Q-1 -16 18 0L53 75L79 82L127 134Z',clr,0)+
    p('M-145 134Q-86 109 -67 64L-44 56L-18 2L-30 61L-9 39L-28 100L-22 92L-28 134Z','#fff2bd66',0));
}
function festoon(x,y,k) {
  return at(x,y,k,line('M-6 0Q113 103 318 -6','#755b48',2.6)+
    repeat(9,i=>{
      const t=(i+.55)/9;
      return at(-6+238*t+86*t*t,206*t-212*t*t,1,p('M-13 0L13 0L1 27Z',[teal,red,gold][i%3],1.8,'#955239')+
        p('M-6 5H6L1 15Z',white,0),30-t*60);
    }));
}
function terrace() {
  return repeat(23,i=>at(i*58,326,1,p('M-3 -15L57 -15L58 18H-4Z',ivory,1.4,'#b6804d')+
    p('M2 -12H51V12H2Z',teal,1.2,dark)+p('M12 3L27 -6L42 3L27 10Z',gold,0)))+
    line('M0 310H1280M0 338H1280','#aa6138',6)+line('M0 308H1280M0 336H1280','#ffe991',3)+
    repeat(8,i=>at(40+i*174,316,1,p('M-12 19V-29H12V19Z',ivory,2,'#8b5243')+
      e(0,-32,11,12,gold,2,'#94653a')+line('M-16 -21H16M-16 14H16','#9b6043',6)))+
    p('M0 340H1280V490H0Z','#e7a368',0)+
    e(640,498,840,162,'#f9d796',3,'#c1784e')+
    repeat(21,i=>line('M'+(640+85*(i-10))+' 335L'+(640+165*(i-10))+' 484','#d89e64',1.7))+
    repeat(2,i=>e(640,491,780-i*185,142-i*19,'none',2,'#d89758'))+
    e(640,490,575,117,'#fde4a8',4,'#e7a353')+e(640,489,535,110,'none',2,'#e7a353')+
    repeat(18,i=>at(640+553*Math.sin((i-9)*.137),490-113*Math.cos((i-9)*.137),.43,
      p('M-21 0L0 -6L21 0L0 6Z','#dd9556',0),2.4*(i-9)))+
    e(640,495,290,88,'#f2c37e',3,'#e5ac5a')+e(640,495,255,81,'#ffeab1',3,'#fef3ca');
}
function leaves(x,y,k) {
  return at(x,y,k,repeat(9,i=>group('rotate('+(i*21-70)+')',
    p('M0 0Q-32 -42 -6 -95Q36 -57 0 0',i%3?teal:'#2a7676',2.5,dark)+line('M0 -4L-6 -76','#ffdb6b',1.6)))+
    flower(42,-33,.91)+flower(-12,-55,.82,gold)+flower(-28,-12,1.6)+flower(15,-26,.65,ivory));
}
function coronation() {
  const flag=p('M0 0H67V151L34 127L0 151Z','#b72d42',3,'#73243a')+
    line('M7 0V138L34 118L60 138V0','#ffcb53',3)+
    flower(34,69,1.1,gold)+glint(34,104,.72)+glint(34,34,.72);
  return mirror(at(18,65,1.04,flag),640)+
    at(895,245,1,e(0,0,174,174,'#ffb33977',3,'#ffef9b')+
      e(0,0,164,164,'none',1.5,white)+e(0,0,146,146,'#ffdd58a1',2,white)+
      repeat(40,i=>group('rotate('+i*9+')',p('M0 -164L-6 -154L0 -147L6 -154Z',gold,0))))+
    repeat(32,i=>at(463+(i*283)%792,127+(i*97)%220,.38+i%3*.2,
      p('M0 2Q-10 -4 3 -16Q1 -9 6 -9Q11 -3 0 2',gold,1.2,'#f76328'),19));
}
export function landscape(mode) {
  const battle=mode==='combat'||mode==='boss', boss=mode==='boss', map=mode==='map';
  let body=p('M0 0H1280V720H0Z',boss?'url(#sunset)':'url(#sky)',0)+
    sun(battle?430:map?978:640,battle?172:237,battle?72:153)+
    cumulus(54,188,.71)+cumulus(886,154,.53)+cumulus(1211,215,.9)+cumulus(518,241,.64)+
    repeat(8,i=>mountain(i*187,222+(i%3)*35,battle?.94:1.7,boss?'#e99369':'#85c6bd'))+
    cumulus(266,277,.7)+cumulus(857,281,.73)+
    group('',isle(376,268,.67)+isle(1010,236,.52,false)+isle(710,223,.37,false),'opacity=".8"')+
    (battle? group('',mirror(tree(0,317,1.8)+tower(5,314,1.72)+tree(64,321,.75),640),'opacity=".94"')+
      (boss?coronation():mirror(festoon(0,71,.8),640))+terrace()+mirror(leaves(-6,463,.88),640):
      cumulus(136,427,1.1)+cumulus(891,438,1.24)+
      repeat(6,i=>mountain(i*266,441+i%2*85,2.6,'#4ca3a4'))+
      (map? isle(1167,204,1.16)+isle(121,535,.86,false) :
        mirror(isle(121,390,1.51),640)+mirror(festoon(0,72,1.16),640))+
      cumulus(91,648,1.75)+cumulus(1083,627,1.52)+cumulus(500,723,1.35)+
      mirror(leaves(8,715,1.48)+leaves(151,749,.89),640));
  body+=repeat(38,i=>at((i*337)%1280,85+(i*133)%(battle?245:587),.45+.17*(i%4),
    i%3?glint(0,0,.85):p('M-8 0Q0 -8 11 -4Q6 5 -8 0','#ff8053',0),i%3?0:21*i));
  if(!battle) body+=p('M0 0H1280V720H0Z','url(#dots)',0);
  return svg(body,'0 0 1280 720','vista');
}
