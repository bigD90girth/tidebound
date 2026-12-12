// Boot, plus ?shot= demo states for screenshots: each seeds a real
// mid-run position through the same code paths a player reaches —
// cover combat at High tide, the spiral map mid-climb, a card reward,
// and the boss in its second phase. Nothing is composited.

import { G, newRun, enterNode, availableNodes, makeReward, gainRelic, shuffle } from './run.js';
import { startCombat, addFloater } from './combat.js';
import { spawnEnemy } from './enemies.js';
import { render, fitStage } from './render.js';
import { bindInput } from './input.js';

function seedRun(floor) {
  newRun(7);
  const r = G.run;
  // Walk the lit path up to the requested floor, first stair each time.
  for (let f = 1; f < floor; f++) {
    const options = availableNodes();
    const node = options[Math.min(1, options.length - 1)];
    r.currentId = node.id;
    r.visited.push(node.id);
    r.floor = node.floor;
  }
  r.floor = floor;
  return r;
}

function dressRun(r, { hp, gold, relics, extraCards }) {
  r.hp = hp; r.gold = gold;
  relics.forEach(gainRelic);
  extraCards.forEach((id) => r.deck.push({ id, up: false }));
}

function shotCover() {
  const r = seedRun(7);
  dressRun(r, { hp: 62, gold: 132,
    relics: ['brass-key', 'tide-chart', 'copper-bell', 'prism-lens'],
    extraCards: ['tide-surge', 'harpoon', 'storm-bell', 'ebb-flow', 'riptide', 'mist-veil'] });
  startCombat('fight');
  const c = G.combat;
  c.enemies = [spawnEnemy('tide-wraith', 7, G.rng), spawnEnemy('barnacle-crab', 7, G.rng)];
  c.enemies[0].hp = 19; c.enemies[0].maxHp = 38; c.enemies[0].soaked = 2; c.enemies[0].moveIdx = 0;
  c.enemies[1].hp = 31; c.enemies[1].maxHp = 47; c.enemies[1].block = 9; c.enemies[1].moveIdx = 0;
  c.tide = 2; // High
  c.turn = 3; c.oil = 2; c.maxOil = 3; c.block = 12;
  c.hand = ['tide-surge', 'ebb-blade', 'oilskin', 'push-tide', 'harpoon']
    .map((id) => ({ id, up: false }));
  c.drawPile = shuffle(r.deck.slice(0, 18).map((x) => ({ ...x })), G.rng);
  c.discard = r.deck.slice(0, 7).map((x) => ({ ...x }));
  addFloater('-18', 735, 285, '', true);
  G.screen = 'combat';
}

function shotMap() {
  const r = seedRun(7);
  dressRun(r, { hp: 62, gold: 132,
    relics: ['brass-key', 'tide-chart', 'copper-bell'],
    extraCards: ['tide-surge', 'harpoon', 'storm-bell', 'ebb-flow', 'riptide'] });
  G.screen = 'map';
}

function shotReward() {
  const r = seedRun(6);
  dressRun(r, { hp: 61, gold: 148,
    relics: ['brass-key', 'salt-pouch'],
    extraCards: ['harpoon', 'ebb-flow'] });
  makeReward('elite');
  r.gold = 234; r.hp = 68;
  G.reward.cards = [{ id: 'cresting-wave', up: false },
                    { id: 'ever-burning', up: false },
                    { id: 'anchor-drop', up: true }];
  G.reward.gold = 86;
  G.screen = 'reward';
}

function shotBoss() {
  const r = seedRun(15);
  dressRun(r, { hp: 44, gold: 64,
    relics: ['brass-key', 'tide-chart', 'copper-bell', 'prism-lens', 'iron-keel', 'oil-flask'],
    extraCards: ['tide-surge', 'harpoon', 'storm-bell', 'ebb-flow', 'riptide', 'mist-veil',
                 'anchor-drop', 'sandbags', 'lightning-rod'] });
  startCombat('boss');
  const c = G.combat;
  const boss = c.enemies[0];
  boss.hp = 71; boss.phase = 2; boss.moveIdx = 0; boss.str = 5;
  boss.soaked = 3; boss.lit = 3; boss.block = 0;
  c.tide = 2; c.turn = 6; c.oil = 3; c.block = 8; c.pLit = 2;
  c.hand = ['anchor-drop', 'cresting-wave', 'ebb-flow', 'salt-ward', 'trim-wick']
    .map((id) => ({ id, up: false }));
  c.drawPile = shuffle(r.deck.slice(0, 14).map((x) => ({ ...x })), G.rng);
  c.discard = r.deck.slice(0, 9).map((x) => ({ ...x }));
  addFloater('-24', 855, 270, '', true);
  G.banner = 'THE KEEPER RELIGHTS ITS LAMP';
  G.screen = 'combat';
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  G.shotMode = true;
  ({ cover: shotCover, map: shotMap, reward: shotReward, boss: shotBoss }[shot] || shotCover)();
}
bindInput();
render();
fitStage();
