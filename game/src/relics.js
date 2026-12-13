// Sixteen lighthouse artifacts. Each bends one rule of the climb;
// combat.js and run.js check for them by id at the matching moment.

export const RELICS = [
  { id: 'brass-key', name: 'Brass Stair Key', icon: 'key',
    text: 'Start each fight with +1 Oil on turn one.' },
  { id: 'tide-chart', name: 'Tide Chart', icon: 'map',
    text: 'Pushing the tide draws a card.' },
  { id: 'iron-keel', name: 'Iron Keel', icon: 'keel',
    text: 'Half your Block carries into the next turn.' },
  { id: 'gull-feather', name: 'Gull Feather', icon: 'feather',
    text: 'Draw 1 extra card on turn one.' },
  { id: 'salt-pouch', name: 'Salt Pouch', icon: 'pouch',
    text: 'Enemies start each fight with 2 Soaked.' },
  { id: 'copper-bell', name: 'Copper Bell', icon: 'bell',
    text: 'Your first attack each fight deals +6.' },
  { id: 'keeper-heart', name: "Keeper's Heart", icon: 'heart',
    text: '+14 Max HP. Heal 14 now.' },
  { id: 'oil-flask', name: 'Oil Flask', icon: 'flask',
    text: 'Heal 4 HP after every fight.' },
  { id: 'smuggler-coin', name: "Smuggler's Coin", icon: 'coin',
    text: 'Gain 35% more gold from fights.' },
  { id: 'prism-lens', name: 'Prism Lens', icon: 'lens',
    text: 'Fights start at High tide.' },
  { id: 'merchants-scale', name: "Merchant's Scale", icon: 'scale',
    text: 'Shop prices are 25% lower.' },
  { id: 'warm-blanket', name: 'Warm Blanket', icon: 'blanket',
    text: 'Resting heals twice as much.' },
  { id: 'storm-lantern', name: 'Storm Lantern', icon: 'lantern',
    text: 'Attacks deal +2 damage at High tide.' },
  { id: 'anchor-charm', name: 'Anchor Charm', icon: 'anchor',
    text: 'Start each fight with 8 Block.' },
  { id: 'tide-pearl', name: 'Tide Pearl', icon: 'lens',
    text: 'Pushing the tide gains 3 Block.' },
  { id: 'keepers-tea', name: "Keeper's Tea", icon: 'flask',
    text: 'Heal 2 HP at the start of each turn.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function unownedRelics(ownedIds) {
  return RELICS.filter((r) => !ownedIds.includes(r.id));
}
