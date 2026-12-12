// The 36 cards of TIDEBOUND: attacks, skills and powers in three
// rarities. A card may carry a tide tag — "high" cards grow stronger
// at High tide, "low" cards at Low tide, and "push" cards shove the
// tide gauge one step forward when played. Effects are plain data;
// combat.js interprets them. `up` overrides effect numbers when the
// card is upgraded at a rest floor.

export const CARDS = [
  // ---- attacks ----
  { id: 'lantern-strike', name: 'Lantern Strike', cost: 1, type: 'attack', rarity: 'common', icon: 'lantern',
    text: 'Deal <b>6</b> damage.', fx: { dmg: 6 }, up: { dmg: 9 } },
  { id: 'salt-cut', name: 'Salt Cut', cost: 0, type: 'attack', rarity: 'common', icon: 'blade',
    text: 'Deal <b>3</b> damage.', fx: { dmg: 3 }, up: { dmg: 5 } },
  { id: 'harpoon', name: 'Harpoon', cost: 1, type: 'attack', rarity: 'common', icon: 'harpoon',
    text: 'Deal <b>8</b> damage. Apply <b>2 Soaked</b>.', fx: { dmg: 8, soaked: 2 }, up: { dmg: 11, soaked: 3 } },
  { id: 'ebb-blade', name: 'Ebb Blade', cost: 1, type: 'attack', rarity: 'common', icon: 'wave', tide: 'low',
    text: 'Deal <b>5</b> damage. <b>Low tide:</b> draw 1.', fx: { dmg: 5, lowDraw: 1 }, up: { dmg: 8 } },
  { id: 'undertow', name: 'Undertow', cost: 1, type: 'attack', rarity: 'common', icon: 'swirl', tide: 'push',
    text: 'Deal <b>6</b> damage. <b>Push the tide.</b>', fx: { dmg: 6, push: 1 }, up: { dmg: 9 } },
  { id: 'iron-rung', name: 'Iron Rung', cost: 1, type: 'attack', rarity: 'common', icon: 'rung', tide: 'low',
    text: 'Deal <b>6</b> damage, gain <b>4 Block</b>. <b>Low:</b> +4 Block.',
    fx: { dmg: 6, block: 4, lowBlock: 4 }, up: { dmg: 8, block: 6, lowBlock: 6 } },
  { id: 'gaff-hook', name: 'Gaff Hook', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'hook',
    text: 'Deal <b>7</b> damage. Apply <b>2 Barnacled</b>.', fx: { dmg: 7, barnacled: 2 }, up: { dmg: 10, barnacled: 3 } },
  { id: 'beacon-flare', name: 'Beacon Flare', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'flare',
    text: 'Deal <b>5</b> damage. Apply <b>3 Lit</b>.', fx: { dmg: 5, lit: 3 }, up: { dmg: 8, lit: 4 } },
  { id: 'riptide', name: 'Riptide', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'wave', tide: 'high',
    text: 'Deal <b>4</b> damage twice. <b>High tide:</b> once more.',
    fx: { dmg: 4, hits: 2, highHits: 1 }, up: { dmg: 5 } },
  { id: 'breakwater', name: 'Breakwater', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'wall',
    text: 'Deal <b>9</b> damage. Gain <b>6 Block</b>.', fx: { dmg: 9, block: 6 }, up: { dmg: 12, block: 9 } },
  { id: 'storm-bell', name: 'Storm Bell', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'bell',
    text: 'Deal <b>7</b> damage to <b>ALL</b> enemies.', fx: { dmg: 7, aoe: true }, up: { dmg: 10 } },
  { id: 'foghorn', name: 'Foghorn Blast', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'horn',
    text: 'Deal <b>10</b> damage. Apply <b>3 Soaked</b>.', fx: { dmg: 10, soaked: 3 }, up: { dmg: 14, soaked: 4 } },
  { id: 'glass-shard', name: 'Lens Shard', cost: 0, type: 'attack', rarity: 'uncommon', icon: 'shard',
    text: 'Deal <b>2</b> damage. Draw <b>1</b>.', fx: { dmg: 2, draw: 1 }, up: { dmg: 4 } },
  { id: 'tide-surge', name: 'Tide Surge', cost: 2, type: 'attack', rarity: 'rare', icon: 'surge', tide: 'high',
    text: 'Deal <b>12</b> damage. <b>High tide: +6</b> damage.',
    fx: { dmg: 12, highDmg: 6 }, up: { dmg: 16, highDmg: 8 } },
  { id: 'cresting-wave', name: 'Cresting Wave', cost: 2, type: 'attack', rarity: 'rare', icon: 'wave', tide: 'high',
    text: 'Deal <b>9</b> to <b>ALL</b>. <b>High tide: +5</b>.',
    fx: { dmg: 9, aoe: true, highDmg: 5 }, up: { dmg: 12, highDmg: 7 } },
  { id: 'keel-haul', name: 'Keel Haul', cost: 2, type: 'attack', rarity: 'rare', icon: 'keel',
    text: 'Deal <b>14</b> damage. Gain <b>1 Oil</b> if it kills.',
    fx: { dmg: 14, oilOnKill: 1 }, up: { dmg: 19 } },
  { id: 'anchor-drop', name: 'Anchor Drop', cost: 3, type: 'attack', rarity: 'rare', icon: 'anchor',
    text: 'Deal <b>22</b> damage. Apply <b>3 Barnacled</b>.',
    fx: { dmg: 22, barnacled: 3 }, up: { dmg: 30, barnacled: 4 } },
  { id: 'lightning-rod', name: 'Lightning Rod', cost: 1, type: 'attack', rarity: 'rare', icon: 'bolt',
    text: 'Deal <b>4</b> damage, <b>+3</b> per Soaked on target.',
    fx: { dmg: 4, perSoaked: 3 }, up: { dmg: 6, perSoaked: 4 } },

  // ---- skills ----
  { id: 'oilskin', name: 'Oilskin Coat', cost: 1, type: 'skill', rarity: 'common', icon: 'coat',
    text: 'Gain <b>8 Block</b>.', fx: { block: 8 }, up: { block: 12 } },
  { id: 'low-guard', name: 'Low Water Guard', cost: 1, type: 'skill', rarity: 'common', icon: 'shield', tide: 'low',
    text: 'Gain <b>6 Block</b>. <b>Low tide: +6</b> Block.',
    fx: { block: 6, lowBlock: 6 }, up: { block: 8, lowBlock: 8 } },
  { id: 'trim-wick', name: 'Trim the Wick', cost: 0, type: 'skill', rarity: 'common', icon: 'wick',
    text: 'Draw <b>2</b> cards. Exhaust.', fx: { draw: 2, exhaust: true }, up: { draw: 3 } },
  { id: 'push-tide', name: 'Push the Tide', cost: 0, type: 'skill', rarity: 'common', icon: 'swirl', tide: 'push',
    text: '<b>Push the tide.</b> Draw <b>1</b>.', fx: { push: 1, draw: 1 }, up: { draw: 2 } },
  { id: 'chart-stairs', name: 'Chart the Stairs', cost: 1, type: 'skill', rarity: 'common', icon: 'map', tide: 'push',
    text: 'Draw <b>2</b>. <b>Push the tide.</b>', fx: { draw: 2, push: 1 }, up: { draw: 3 } },
  { id: 'rope-pulley', name: 'Rope & Pulley', cost: 1, type: 'skill', rarity: 'common', icon: 'rope',
    text: 'Gain <b>5 Block</b>. Draw <b>1</b>.', fx: { block: 5, draw: 1 }, up: { block: 8 } },
  { id: 'stoke-lamp', name: 'Stoke the Lamp', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'flame',
    text: 'Gain <b>2 Oil</b>. Exhaust.', fx: { oil: 2, exhaust: true }, up: { oil: 3 } },
  { id: 'hold-fast', name: 'Hold Fast', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'anchor',
    text: 'Gain <b>11 Block</b>.', fx: { block: 11 }, up: { block: 16 } },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wind',
    text: 'Heal <b>5</b> HP. Exhaust.', fx: { heal: 5, exhaust: true }, up: { heal: 8 } },
  { id: 'mist-veil', name: 'Mist Veil', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'mist',
    text: 'Gain <b>7 Block</b>. Apply <b>2 Soaked</b> to ALL.',
    fx: { block: 7, soakedAll: 2 }, up: { block: 10, soakedAll: 3 } },
  { id: 'ebb-flow', name: 'Ebb & Flow', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'swirl', tide: 'push',
    text: '<b>Push the tide.</b> Gain <b>8 Block</b>.', fx: { push: 1, block: 8 }, up: { block: 12 } },
  { id: 'salt-ward', name: 'Salt Ward', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'ward',
    text: 'Gain <b>6 Block</b> and <b>2 Lit</b> (heal each turn).',
    fx: { block: 6, selfLit: 2 }, up: { block: 9, selfLit: 3 } },
  { id: 'sandbags', name: 'Sandbag Wall', cost: 2, type: 'skill', rarity: 'rare', icon: 'wall',
    text: 'Gain <b>16 Block</b>.', fx: { block: 16 }, up: { block: 22 } },
  { id: 'keepers-calm', name: "Keeper's Calm", cost: 2, type: 'skill', rarity: 'rare', icon: 'calm',
    text: 'Heal <b>8</b> HP. Gain <b>6 Block</b>. Exhaust.',
    fx: { heal: 8, block: 6, exhaust: true }, up: { heal: 12, block: 9 } },

  // ---- powers ----
  { id: 'ever-burning', name: 'Ever-Burning Lamp', cost: 2, type: 'power', rarity: 'rare', icon: 'lantern',
    text: '<b>Power:</b> gain <b>+1 Oil</b> every turn.', fx: { power: 'oil' }, up: { power: 'oil' }, upCost: 1 },
  { id: 'tide-reader', name: 'Tide Reader', cost: 1, type: 'power', rarity: 'uncommon', icon: 'book', tide: 'push',
    text: '<b>Power:</b> pushing the tide draws <b>1</b>.', fx: { power: 'pushDraw' }, up: { power: 'pushDraw' }, upCost: 0 },
  { id: 'barnacle-armor', name: 'Barnacle Armor', cost: 2, type: 'power', rarity: 'uncommon', icon: 'shell',
    text: '<b>Power:</b> gain <b>4 Block</b> each turn.', fx: { power: 'block' }, up: { power: 'block' }, upCost: 1 },
  { id: 'storm-glass', name: 'Storm Glass', cost: 1, type: 'power', rarity: 'rare', icon: 'glass', tide: 'high',
    text: '<b>Power:</b> attacks deal <b>+3</b> at High tide.', fx: { power: 'highDmg' }, up: { power: 'highDmg' }, upCost: 0 },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// A deck entry is { id, up } so upgrades travel with the card.
export function cardDef(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.up) return base;
  return { ...base, cost: base.upCost ?? base.cost, fx: { ...base.fx, ...base.up },
           name: base.name + '+' };
}

export function starterDeck() {
  const ids = ['lantern-strike', 'lantern-strike', 'lantern-strike', 'lantern-strike',
               'oilskin', 'oilskin', 'oilskin', 'oilskin',
               'ebb-blade', 'push-tide', 'salt-cut', 'low-guard'];
  return ids.map((id) => ({ id, up: false }));
}

export const RARITY_PRICE = { common: 45, uncommon: 75, rare: 140 };
