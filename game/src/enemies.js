// Fifteen drowned things that haunt the flooded floors, plus the boss.
// Each enemy cycles a fixed intent pattern (attack / defend / buff /
// debuff / summon) so the player can plan around the telegraphed move.
// Attacks marked `surge` hit harder while the tide is High — the
// gauge is danger you can read, not decoration.

export const ENEMIES = [
  { id: 'bilge-rat', name: 'Bilge Rat', hp: 24, kind: 'rat', hue: '#8a7a5c', tier: 1,
    moves: [{ kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 7 }, { kind: 'defend', block: 6 }] },
  { id: 'tide-wraith', name: 'Tide Wraith', hp: 34, kind: 'wraith', hue: '#2e8aa8', tier: 1,
    moves: [{ kind: 'attack', dmg: 8, surge: 4 }, { kind: 'debuff', status: 'soaked', n: 2, label: 'Soaks you' },
            { kind: 'attack', dmg: 9, surge: 4 }] },
  { id: 'barnacle-crab', name: 'Barnacle Crab', hp: 42, kind: 'crab', hue: '#d97a4d', tier: 1,
    moves: [{ kind: 'defend', block: 9 }, { kind: 'attack', dmg: 8 }, { kind: 'attack', dmg: 10 }] },
  { id: 'drowned-gull', name: 'Drowned Gull', hp: 22, kind: 'gull', hue: '#cfe3ea', tier: 1,
    moves: [{ kind: 'attack', dmg: 5, hits: 2 }, { kind: 'buff', str: 2, label: 'Screeches +2' },
            { kind: 'attack', dmg: 6, hits: 2 }] },
  { id: 'lamp-moth', name: 'Lamp Moth', hp: 28, kind: 'moth', hue: '#e8c97a', tier: 1,
    moves: [{ kind: 'debuff', status: 'barnacled', n: 2, label: 'Barnacles you' },
            { kind: 'attack', dmg: 7 }, { kind: 'attack', dmg: 7 }] },
  { id: 'eel', name: 'Flood Eel', hp: 36, kind: 'eel', hue: '#57c98a', tier: 2,
    moves: [{ kind: 'attack', dmg: 9, surge: 5 }, { kind: 'attack', dmg: 6, hits: 2 },
            { kind: 'defend', block: 8 }] },
  { id: 'statue', name: 'Weeping Statue', hp: 58, kind: 'statue', hue: '#9db4bd', tier: 2,
    moves: [{ kind: 'defend', block: 12 }, { kind: 'attack', dmg: 13 }, { kind: 'buff', str: 3, label: 'Hardens +3' },
            { kind: 'attack', dmg: 15 }] },
  { id: 'fog-siren', name: 'Fog Siren', hp: 40, kind: 'siren', hue: '#b48ae0', tier: 2,
    moves: [{ kind: 'debuff', status: 'soaked', n: 3, label: 'Sings you Soaked' },
            { kind: 'attack', dmg: 11, surge: 4 }, { kind: 'summon', summon: 'bilge-rat', label: 'Calls a rat' }] },
  { id: 'anchor-ghoul', name: 'Anchor Ghoul', hp: 52, kind: 'ghoul', hue: '#7a8a99', tier: 2,
    moves: [{ kind: 'attack', dmg: 12 }, { kind: 'defend', block: 10 },
            { kind: 'attack', dmg: 9, hits: 2 }] },
  { id: 'glass-jelly', name: 'Glass Jelly', hp: 32, kind: 'jelly', hue: '#8ae0d4', tier: 2,
    moves: [{ kind: 'attack', dmg: 8, surge: 6 }, { kind: 'debuff', status: 'barnacled', n: 3, label: 'Stings Barnacled' },
            { kind: 'attack', dmg: 10, surge: 6 }] },
  { id: 'keeper-shade', name: "Keeper's Shade", hp: 64, kind: 'shade', hue: '#ffb03a', tier: 3, elite: true,
    moves: [{ kind: 'attack', dmg: 14, surge: 4 }, { kind: 'buff', str: 3, label: 'Stokes itself +3' },
            { kind: 'attack', dmg: 8, hits: 2 }, { kind: 'defend', block: 14 }] },
  { id: 'hull-horror', name: 'Hull Horror', hp: 78, kind: 'horror', hue: '#c95d4d', tier: 3, elite: true,
    moves: [{ kind: 'attack', dmg: 16 }, { kind: 'summon', summon: 'drowned-gull', label: 'Spills gulls' },
            { kind: 'attack', dmg: 11, hits: 2 }, { kind: 'defend', block: 16 }] },
  { id: 'brine-hound', name: 'Brine Hound', hp: 30, kind: 'rat', hue: '#5c7a8a', tier: 1,
    moves: [{ kind: 'attack', dmg: 5, hits: 2 }, { kind: 'attack', dmg: 8, surge: 3 },
            { kind: 'buff', str: 2, label: 'Shakes off +2' }] },
  { id: 'candle-witch', name: 'Candle Witch', hp: 38, kind: 'siren', hue: '#e0a458', tier: 2,
    moves: [{ kind: 'debuff', status: 'barnacled', n: 2, label: 'Waxes you Barnacled' },
            { kind: 'attack', dmg: 10, surge: 4 }, { kind: 'defend', block: 10 }] },
  { id: 'tide-colossus', name: 'Tide Colossus', hp: 88, kind: 'horror', hue: '#3d7a8a', tier: 3, elite: true,
    moves: [{ kind: 'attack', dmg: 15, surge: 6 }, { kind: 'defend', block: 18 },
            { kind: 'attack', dmg: 10, hits: 2 }, { kind: 'buff', str: 3, label: 'Swells +3' }] },
  { id: 'drowned-keeper', name: 'The Drowned Keeper', hp: 148, kind: 'boss', hue: '#ffd166', tier: 4, boss: true,
    moves: [{ kind: 'attack', dmg: 13, surge: 5 }, { kind: 'debuff', status: 'soaked', n: 3, label: 'Floods you Soaked' },
            { kind: 'attack', dmg: 8, hits: 2 }, { kind: 'defend', block: 18 },
            { kind: 'buff', str: 3, label: 'Relights its lamp +3' }],
    phase2: [{ kind: 'attack', dmg: 16, surge: 6 }, { kind: 'attack', dmg: 9, hits: 2 },
             { kind: 'summon', summon: 'tide-wraith', label: 'Raises a wraith' },
             { kind: 'attack', dmg: 19, surge: 6 }] },
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Encounter tables by depth: early floors are gentle, elites loom late.
export function encounterFor(floor, kind, rng) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return ['drowned-keeper'];
  if (kind === 'elite') {
    return floor >= 11 && rng() < 0.5
      ? [pick(['keeper-shade', 'hull-horror', 'tide-colossus']), 'tide-wraith']
      : [pick(['keeper-shade', 'hull-horror', 'tide-colossus'])];
  }
  const t1 = ['bilge-rat', 'tide-wraith', 'barnacle-crab', 'drowned-gull', 'lamp-moth', 'brine-hound'];
  const t2 = ['eel', 'statue', 'fog-siren', 'anchor-ghoul', 'glass-jelly', 'candle-witch'];
  if (floor <= 3) return rng() < 0.45 ? [pick(t1), pick(t1)] : [pick(t1)];
  if (floor <= 8) return rng() < 0.55 ? [pick(t1.concat(t2)), pick(t1)] : [pick(t2)];
  return rng() < 0.65 ? [pick(t2), pick(t1)] : [pick(t2)];
}

export function spawnEnemy(id, floor, rng) {
  const base = ENEMY_BY_ID[id];
  const scale = base.boss ? 1 : 1 + Math.max(0, floor - 1) * 0.028;
  const hp = Math.round(base.hp * scale * (0.92 + rng() * 0.16));
  return {
    id, name: base.name, kind: base.kind, hue: base.hue, boss: !!base.boss, elite: !!base.elite,
    hp, maxHp: hp, block: 0, str: 0, moveIdx: Math.floor(rng() * base.moves.length),
    soaked: 0, barnacled: 0, lit: 0, phase: 1, dead: false,
  };
}

export function currentMove(enemy) {
  const base = ENEMY_BY_ID[enemy.id];
  const moves = enemy.phase === 2 && base.phase2 ? base.phase2 : base.moves;
  return moves[enemy.moveIdx % moves.length];
}
