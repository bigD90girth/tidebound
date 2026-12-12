// One climb of the lighthouse: run state, the map walk, rewards,
// shop, rest and events, plus score and the best-floor record kept
// in localStorage between visits.

import { CARDS, RARITY_PRICE, starterDeck } from './cards.js';
import { generateMap, findNode } from './map.js';
import { unownedRelics } from './relics.js';
import { startCombat } from './combat.js';

export const G = {
  screen: 'title',
  rng: Math.random,
  run: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  toast: '',
  overlay: null,        // 'deck' | 'draw' | 'discard' | null
  selected: -1,         // hand index awaiting a target
  floaters: [],         // damage numbers in flight
  shake: false,
  banner: '',
  shotMode: false,
  best: loadBest(),
};

export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function loadBest() {
  try { return JSON.parse(localStorage.getItem('tidebound-best') || '{"floor":0,"score":0,"wins":0}'); }
  catch { return { floor: 0, score: 0, wins: 0 }; }
}
export function saveBest() {
  try { localStorage.setItem('tidebound-best', JSON.stringify(G.best)); } catch { /* private mode */ }
}

export function newRun(seed) {
  G.rng = seed != null ? mulberry(seed) : Math.random;
  G.run = {
    hp: 82, maxHp: 82, gold: 99,
    deck: starterDeck(), relics: [],
    map: generateMap(G.rng), visited: [], currentId: null,
    floor: 0, kills: 0, cardsPlayed: 0, goldEarned: 0, startedAt: Date.now(),
  };
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.selected = -1; G.floaters = []; G.banner = ''; G.toast = '';
  G.screen = 'map';
}

export function hasRelic(id) { return G.run && G.run.relics.includes(id); }

export function gainRelic(id) {
  if (!id || hasRelic(id)) return;
  G.run.relics.push(id);
  if (id === 'keeper-heart') { G.run.maxHp += 14; G.run.hp += 14; }
}

export function runScore(won) {
  const r = G.run;
  return r.floor * 120 + r.kills * 45 + r.deck.length * 12 +
         r.relics.length * 90 + r.gold + (won ? 1500 : 0);
}

export function finishRun(won) {
  const score = runScore(won);
  G.best.floor = Math.max(G.best.floor, G.run.floor);
  G.best.score = Math.max(G.best.score, score);
  if (won) G.best.wins += 1;
  saveBest();
  G.screen = won ? 'victory' : 'defeat';
}

// Rooms the keeper may step to next: floor 1 at the start, then the
// stairs out of the current room.
export function availableNodes() {
  const r = G.run;
  if (r.currentId == null) return r.map[0];
  const cur = findNode(r.map, r.currentId);
  return cur.next.map((id) => findNode(r.map, id)).filter(Boolean);
}

export function enterNode(nodeId) {
  const r = G.run;
  const node = findNode(r.map, nodeId);
  if (!node) return;
  r.currentId = nodeId;
  r.visited.push(nodeId);
  r.floor = node.floor;
  G.toast = '';
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type);
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'rest') {
    G.screen = 'rest';
  } else {
    openEvent();
  }
}

export function backToMap() {
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.selected = -1; G.screen = 'map';
}

// ---- rewards ------------------------------------------------------

function rollCard(rng, eliteBoost = 0) {
  const r = rng();
  const rarity = r < 0.10 + eliteBoost ? 'rare' : r < 0.42 + eliteBoost ? 'uncommon' : 'common';
  const pool = CARDS.filter((c) => c.rarity === rarity);
  const card = pool[Math.floor(rng() * pool.length)];
  return { id: card.id, up: rng() < 0.08 };
}

export function makeReward(kind) {
  const r = G.run;
  const elite = kind === 'elite';
  const cards = [];
  while (cards.length < 3) {
    const c = rollCard(G.rng, elite ? 0.18 : 0);
    if (!cards.some((x) => x.id === c.id)) cards.push(c);
  }
  let gold = Math.round((elite ? 55 : 24) + G.rng() * (elite ? 40 : 26));
  if (hasRelic('smuggler-coin')) gold = Math.round(gold * 1.35);
  const relicPool = unownedRelics(r.relics);
  const relic = elite && relicPool.length
    ? relicPool[Math.floor(G.rng() * relicPool.length)].id : null;
  G.reward = { cards, gold, relic, taken: false };
  r.gold += gold; r.goldEarned += gold;
  if (relic) gainRelic(relic);
  r.hp = Math.min(r.maxHp, r.hp + 3 + (hasRelic('oil-flask') ? 4 : 0));
  G.screen = 'reward';
}

// ---- shop ---------------------------------------------------------

export function openShop() {
  const discount = hasRelic('merchants-scale') ? 0.75 : 1;
  const cards = [];
  while (cards.length < 4) {
    const entry = rollCard(G.rng, 0.06);
    if (cards.some((x) => x.entry.id === entry.id)) continue;
    const base = CARDS.find((c) => c.id === entry.id);
    cards.push({ entry, price: Math.round(RARITY_PRICE[base.rarity] * discount), sold: false });
  }
  const pool = unownedRelics(G.run.relics);
  const relic = pool.length
    ? { id: pool[Math.floor(G.rng() * pool.length)].id, price: Math.round(160 * discount), sold: false }
    : null;
  G.shop = { cards, relic, removePrice: Math.round(75 * discount), removed: false, removing: false };
  G.screen = 'shop';
}

// ---- events -------------------------------------------------------

const EVENTS = [
  { id: 'drowned-chest', title: 'A Chest on the Stairs',
    body: 'A sea chest, barnacled shut, weeps seawater onto the step. Something heavy shifts inside when you knock.',
    choices: [
      { label: 'Force it open', detail: 'Gain 70 gold. Take 6 damage from the splintered lid.',
        apply() { G.run.gold += 70; hurt(6); return 'Gold spills out, green with age. Your palm stings.'; } },
      { label: 'Work the lock gently', detail: 'Gain a random card.',
        apply() { const c = rollCard(G.rng, 0.1); G.run.deck.push(c); return 'Inside, wrapped in oilcloth: a card, dry as bone.'; } },
      { label: 'Leave it be', detail: 'Heal 8 HP while you catch your breath.',
        apply() { heal(8); return 'You sit, breathe, and let the tide do the knocking.'; } },
    ] },
  { id: 'old-keeper', title: "The Old Keeper's Nook",
    body: 'A bunk, a cold stove, and a logbook open to a page dated tomorrow. The handwriting is yours.',
    choices: [
      { label: 'Read the logbook', detail: 'Upgrade a random card in your deck.',
        apply() { const plain = G.run.deck.filter((c) => !c.up);
          if (plain.length) plain[Math.floor(G.rng() * plain.length)].up = true;
          return 'You memorize a better way to swing the lantern.'; } },
      { label: 'Sleep in the bunk', detail: 'Heal 16 HP.',
        apply() { heal(16); return 'You dream of a calm sea. You wake steadier.'; } },
      { label: 'Take the spare oil', detail: 'Gain a relic, lose 8 HP to the climb back.',
        apply() { const pool = unownedRelics(G.run.relics);
          if (pool.length) gainRelic(pool[Math.floor(G.rng() * pool.length)].id);
          hurt(8); return 'The nook gives up its treasure. The stairs take their toll.'; } },
    ] },
  { id: 'tide-pool', title: 'A Pool That Shows the Sky',
    body: 'The floodwater on this floor is perfectly still, and it reflects a sky with no storm in it. Your reflection holds a different hand of cards.',
    choices: [
      { label: 'Trade reflections', detail: 'Remove a random card, gain a rare card.',
        apply() { if (G.run.deck.length > 5) G.run.deck.splice(Math.floor(G.rng() * G.run.deck.length), 1);
          const rares = CARDS.filter((c) => c.rarity === 'rare');
          G.run.deck.push({ id: rares[Math.floor(G.rng() * rares.length)].id, up: false });
          return 'The reflection nods, satisfied with the exchange.'; } },
      { label: 'Drink deep', detail: '+6 Max HP.',
        apply() { G.run.maxHp += 6; G.run.hp += 6; return 'It tastes of rain that has not fallen yet.'; } },
      { label: 'Step around it', detail: 'Gain 40 gold from the dry ledge.',
        apply() { G.run.gold += 40; return 'Someone left coins for the ferryman. He is late.'; } },
    ] },
  { id: 'bell-rope', title: 'The Bell Rope',
    body: 'The fog bell rope hangs through a hole in the ceiling, swaying though the air is still. Below, something in the water is listening.',
    choices: [
      { label: 'Ring it hard', detail: 'Gain a relic. The noise costs 10 HP of bruising echoes.',
        apply() { const pool = unownedRelics(G.run.relics);
          if (pool.length) gainRelic(pool[Math.floor(G.rng() * pool.length)].id);
          hurt(10); return 'The whole tower hums. Something below stops listening.'; } },
      { label: 'Climb the rope', detail: 'Upgrade 2 random cards.',
        apply() { const plain = shuffle(G.run.deck.filter((c) => !c.up), G.rng);
          plain.slice(0, 2).forEach((c) => { c.up = true; });
          return 'From up here, every move looks simpler.'; } },
      { label: 'Cut it down', detail: 'Gain 55 gold worth of good rope.',
        apply() { G.run.gold += 55; return 'The bell sighs once, far above, and is silent.'; } },
    ] },
];

function hurt(n) { G.run.hp = Math.max(1, G.run.hp - n); }
function heal(n) { G.run.hp = Math.min(G.run.maxHp, G.run.hp + n); }

export function openEvent() {
  const ev = EVENTS[Math.floor(G.rng() * EVENTS.length)];
  G.event = { ...ev, result: '' };
  G.screen = 'event';
}
