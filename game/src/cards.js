// A recipe serves both the rule text and the action resolver. Pairs are base / fired.
export const recipes = {};
function recipe(id, name, art, type, rarity, cost, text, effects) {
  recipes[id] = { id, name, art, type, rarity, cost, text, effects };
}

export const starterDeck = ['pounce','pounce','pounce','pounce','shell','shell','shell','shell','spark','brush'];
recipe('pounce','Clay Pounce','fox','Attack','Basic',1,'Deal $hit damage.',{hit:[7,10]});
recipe('shell','Curl Up','turtle','Skill','Basic',1,'Gain $guard Block.',{guard:[6,9]});
recipe('spark','Foxfire','fox','Attack','Basic',1,'Deal $hit damage. Apply $burn Ember.',{hit:[4,6],burn:[3,5]});
recipe('brush','Slipstream','koi','Skill','Basic',1,'Gain $guard Block. Draw $draw.',{guard:[4,6],draw:[1,2]});

recipe('tusk','Tusk Rush','boar','Attack','Common',1,'Deal $hit damage. Apply $crack Cracked.',{hit:[6,9],crack:[2,3]});
recipe('pinch','Twin Pinch','crab','Attack','Common',1,'Deal $hit damage twice.',{hit:[5,7],repeat:2});
recipe('feather','Quill Flick','crane','Attack','Common',0,'Deal $hit damage.',{hit:[5,8]});
recipe('wave','Reef Break','koi','Attack','Common',1,'Deal $hit damage to all enemies.',{hit:[6,9],all:true});
recipe('whorl','Coil Strike','snake','Attack','Common',1,'Deal $hit damage. Draw $draw.',{hit:[7,10],draw:[1,1]});
recipe('hoof','Stone Hoof','ram','Attack','Common',2,'Deal $hit damage. Gain $guard Block.',{hit:[13,17],guard:[6,9]});
recipe('scale','Scale Mail','koi','Skill','Common',1,'Gain $guard Block. Cleanse debuffs.',{guard:[8,12],clean:true});
recipe('silt','Soft Landing','crane','Skill','Common',0,'Gain $guard Block. Draw $draw.',{guard:[3,6],draw:[1,1]});
recipe('vapor','Moth Dust','moth','Skill','Common',1,'Apply $weak Weakened to all. Draw $draw.',{weak:[2,3],draw:[1,2],all:true});
recipe('bloom','Kiln Bloom','fox','Skill','Common',0,'Gain $energy Energy. Draw $draw. Exhaust.',{energy:[1,1],draw:[1,2],exhaust:true});
recipe('hide','Jade Shell','turtle','Skill','Common',2,'Gain $guard Block. Keep it next turn.',{guard:[13,18],keep:true});
recipe('ash','Cinder Fan','owl','Skill','Common',1,'Apply $burn Ember to all enemies.',{burn:[4,6],all:true});

recipe('fang','Blazing Fang','fox','Attack','Uncommon',1,'Deal $hit damage. Apply $burn Ember.',{hit:[8,12],burn:[4,6]});
recipe('sting','Shard Sting','moth','Attack','Uncommon',1,'Deal $hit damage. Double vs Cracked.',{hit:[9,13],fracture:true});
recipe('lance','Heron Dive','crane','Attack','Uncommon',2,'Deal $hit damage. $perCard more per card played this turn.',{hit:[11,14],perCard:[4,6]});
recipe('maul','Mallet Paw','lion','Attack','Uncommon',2,'Deal $hit damage. Apply $weak Weakened.',{hit:[17,22],weak:[2,3]});
recipe('steam','Steam Burst','turtle','Attack','Uncommon',1,'Deal $hit damage plus your Block.',{hit:[4,8],bash:true});
recipe('bask','Sun Soak','snake','Skill','Uncommon',0,'Gain $guard Block and $strength Glaze. Exhaust.',{guard:[5,8],strength:[2,3],exhaust:true});
recipe('dart','Flash Fin','koi','Skill','Uncommon',0,'Draw $draw. Gain $guard Block per Attack drawn.',{draw:[2,3],guard:[4,5],fins:true});
recipe('flare','Ash Spiral','ram','Skill','Uncommon',1,'Double Ember on all. Gain $guard Block.',{double:true,guard:[6,10],all:true});
recipe('venom','Split Glaze','snake','Skill','Uncommon',0,'Apply $crack Cracked and $weak Weakened.',{crack:[2,3],weak:[1,2]});
recipe('paint','Gold Inlay','crab','Power','Uncommon',1,'Gain $strength Glaze. Draw $draw.',{strength:[2,3],draw:[1,2]});
recipe('thorn','Spike Shell','turtle','Power','Uncommon',1,'Return $thorns damage when hit.',{thorns:[4,6]});
recipe('nest','Warm Nest','owl','Power','Uncommon',1,'Gain $armor Block each turn.',{armor:[4,6]});

recipe('nova','Sun Mane','lion','Attack','Rare',2,'Deal $hit damage and $burn Ember to all.',{hit:[15,20],burn:[5,7],all:true});
recipe('flock','Featherstorm','crane','Attack','Rare',2,'Deal $hit damage $repeat times.',{hit:[5,6],repeat:[4,5]});
recipe('charge','Crown Crush','ram','Attack','Rare',3,'Deal $hit damage. Gain $strength Glaze.',{hit:[35,45],strength:[3,4]});
recipe('mirror','Mirror Koi','koi','Skill','Rare',1,'Gain $guard Block. Repeat your next Attack.',{guard:[9,14],echo:true});
recipe('mend','Pearl Moth','moth','Skill','Rare',0,'Heal $heal HP. Gain $energy Energy. Exhaust.',{heal:[7,10],energy:[1,2],exhaust:true});
recipe('furnace','Living Kiln','fox','Power','Rare',2,'Gain $ramp Glaze each turn.',{ramp:[2,3]});
recipe('tide','Jade Current','snake','Power','Rare',1,'Every Skill adds $scorch Ember to all.',{scorch:[2,3]});
recipe('flight','Sky Weave','owl','Power','Rare',2,'Draw $extra more and gain $charge Energy each turn.',{extra:[1,2],charge:[1,1]});

export function card(key) {
  const up = key.endsWith('+');
  const base = recipes[up ? key.slice(0,-1) : key];
  const fx = {};
  for (const [k,v] of Object.entries(base.effects)) fx[k] = Array.isArray(v) ? v[+up] : v;
  const rule = base.text.replace(/\$(\w+)/g, (_,k) => '<b>' + fx[k] + '</b>');
  const target = !fx.all && !!(fx.hit || fx.burn || fx.weak || fx.crack);
  return {...base, key, up, name:base.name + (up ? '+' : ''), fx, target, rule};
}

export function groupCards(keys) {
  const groups = new Map();
  keys.forEach((key,i) => {
    if (!groups.has(key)) groups.set(key, {...card(key), first:i, count:0});
    groups.get(key).count++;
  });
  return [...groups.values()].sort((a,b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
}
