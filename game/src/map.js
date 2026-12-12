// The spiral stair: 15 floors of branching rooms. Floor 1 is always
// a fight, the lamp room (rest) waits on floor 14, and the boss
// holds floor 15. Edges climb to the nearest rooms above, so every
// route is a real choice between danger, gold and rest.

export const MAP_FLOORS = 15;

const NODE_LABEL = {
  fight: 'FIGHT', elite: 'ELITE', shop: 'SHOP',
  rest: 'REST', event: 'EVENT', boss: 'THE LAMP',
};
export function nodeLabel(type) { return NODE_LABEL[type] || type.toUpperCase(); }

function nodeTypeFor(floor, rng) {
  if (floor === 1) return 'fight';
  if (floor === 14) return 'rest';
  const r = rng();
  if (floor >= 5 && r < 0.16) return 'elite';
  if (r < 0.30) return 'event';
  if (r < 0.43) return 'rest';
  if (r < 0.55) return 'shop';
  return 'fight';
}

// Returns rows[0..14]; each node { id, floor, type, x, next: [ids] }.
// x is 0..1 across the stage; the renderer bends rows into a spiral.
export function generateMap(rng) {
  const rows = [];
  let id = 0;
  for (let floor = 1; floor <= MAP_FLOORS; floor++) {
    if (floor === MAP_FLOORS) {
      rows.push([{ id: id++, floor, type: 'boss', x: 0.5, next: [] }]);
      continue;
    }
    const count = floor === 1 ? 3 : 2 + Math.floor(rng() * 3); // 2..4
    const row = [];
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + (rng() - 0.5) * 0.05;
      row.push({ id: id++, floor, type: nodeTypeFor(floor, rng), x, next: [] });
    }
    // Guarantee at least one shop and one rest in the middle stretch.
    if (floor === 7 && !row.some((n) => n.type === 'shop')) row[0].type = 'shop';
    if (floor === 10 && !row.some((n) => n.type === 'rest')) row[row.length - 1].type = 'rest';
    rows.push(row);
  }
  for (let f = 0; f < MAP_FLOORS - 1; f++) {
    const below = rows[f];
    const above = rows[f + 1];
    for (const node of below) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    // No orphan rooms: every room above needs a stair from below.
    for (const up of above) {
      if (!below.some((n) => n.next.includes(up.id))) {
        const nearest = [...below].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return rows;
}

export function findNode(rows, id) {
  for (const row of rows) for (const node of row) if (node.id === id) return node;
  return null;
}
