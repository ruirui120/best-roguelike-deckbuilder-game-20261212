// The number on an intent is the base amount. The combat engine previews modifiers.
export const beasts = {
  boar:   ['Cinder Boar', 34, ['hit 8','guard 6','hit 5 2','glaze 2']],
  turtle: ['Jadeback', 32, ['guard 10','hit 10','weak 2','hit 7']],
  moth:   ['Dusk Moth', 24, ['weak 2','hit 5 2','ember 3']],
  snake:  ['Tea Viper', 28, ['crack 2','hit 11','hit 6','guard 8']],
  owl:    ['Chime Owl', 30, ['hit 4 2','glaze 2','hit 8']],
  koi:    ['Ripplefin', 26, ['hit 6','guard 8','hit 4 2','ember 2']],
  crab:   ['Clinkclaw', 36, ['hit 4 2','guard 7','crack 2','hit 10']],
  crane:  ['Ash Heron', 27, ['ember 3','hit 7','weak 2','hit 10']],
  ram:    ['Giltbreaker', 80, ['hit 13','guard 12','hit 7 2','crack 2','hit 17','glaze 3'], 'elite'],
  fox:    ['Smoke Kitsune', 74, ['ember 4','hit 6 2','weak 2','hit 15','glaze 3'], 'elite'],
  lion:   ['The Crownkiln', 168, ['hit 15','guard 16','ember 5','hit 9 2'], 'boss']
};
export const rageCycle = ['hit 7 3','crack 2','hit 18','glaze 3','hit 9 2'];
export const statusText = {
  glaze:'Each attack hit deals this much more damage.',
  crack:'Take 50% more attack damage. Lose one stack per round.',
  ember:'Lose this much HP after acting, then lose 1 Ember. Bypasses Block.',
  weak:'Attacks deal 25% less damage. Counts down after acting.',
  guard:'Absorbs damage until the start of your next turn.',
  armor:'Gain Block at the start of your turn.',
  echo:'Your next Attack plays again at no cost.',
  thorns:'Return damage for each enemy hit, even when blocked.',
  keep:'Keep unused Block through the next turn start.',
  charge:'Gain extra Energy each turn.',
  extra:'Draw extra cards each turn.',
  ramp:'Gain Glaze at the start of each turn.',
  scorch:'Skills apply Ember to all enemies.'
};
export const statusName = {
  crack:'Cracked', weak:'Weakened', guard:'Block', glaze:'Glaze', ember:'Ember',
  armor:'Warm Nest', echo:'Mirror', thorns:'Spikes', keep:'Retention', charge:'Charge',
  extra:'Flight', ramp:'Living Kiln', scorch:'Jade Current'
};
export const relics = {
  seal: ['Keeper’s Seal','Play an Attack and a Skill in one turn to fire the kiln for 3 damage to all enemies. Once per turn.'],
  bell: ['Morning Bell','Start each battle with 8 Block.'],
  leaf: ['Tea Sprig','Heal 4 HP after each battle.'],
  pearl:['Milk Pearl','Start with 1 Glaze.'],
  coin: ['Lucky Cash','Earn 12 extra gold from battles.'],
  star: ['Star Tile','Start each battle with 1 extra Energy.'],
  wing: ['Wind Chime','Draw an extra card on turn one.'],
  fang: ['Red Fang','Every third Attack in a battle deals 4 extra damage per hit.'],
  lotus:['Sun Lotus','Whenever you fire the kiln, gain 4 Block.'],
  eye:  ['Opal Eye','Your first Skill each turn draws a card.'],
  bowl: ['Rice Bowl','At kiln rests, heal 9 HP even when upgrading.'],
  horn: ['Clay Horn','Apply 2 Cracked to all enemies when battle begins.'],
  flame:['Long Wick','Each time a card applies Ember, add 2 more.'],
  knot: ['Copper Knot','Gain 1 Energy on every third turn.']
};
export const tonics = {
  red:['Peach Nectar','Heal 16 HP.','#ef5744'],
  blue:['Sea Salt','Gain 16 Block.','#24b9bb'],
  gold:['Daybreak','Gain 2 Energy and draw 1.','#fcb532'],
  purple:['Wild Plum','Deal 12 damage to all enemies.','#9d68c5']
};
