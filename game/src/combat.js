// Combat: draw, spend Lantern Oil, play cards into intents you can
// read, then the tide turns and the drowned things act. Statuses:
// Soaked (takes +1 damage per stack from every hit), Barnacled
// (block crumbles away each turn), Lit (burns enemies / mends you).

import { cardDef } from './cards.js';
import { encounterFor, spawnEnemy, currentMove } from './enemies.js';
import { isHigh, isLow, tideName } from './tide.js';
import { G, shuffle, hasRelic, makeReward, finishRun } from './run.js';
import { sfx } from './audio.js';

let floaterSeq = 0;
export function addFloater(text, x, y, cls = '', sticky = false) {
  const f = { id: ++floaterSeq, text, x, y, cls, sticky };
  G.floaters.push(f);
  if (!sticky) setTimeout(() => { G.floaters = G.floaters.filter((o) => o.id !== f.id); }, 1300);
  return f;
}

export function startCombat(kind) {
  const r = G.run;
  const ids = encounterFor(r.floor, kind, G.rng);
  const enemies = ids.map((id) => spawnEnemy(id, r.floor, G.rng));
  if (hasRelic('salt-pouch')) enemies.forEach((e) => { e.soaked += 2; });
  G.combat = {
    kind, enemies, turn: 0,
    drawPile: shuffle(r.deck.map((c) => ({ ...c })), G.rng),
    hand: [], discard: [], exhausted: [],
    oil: 0, maxOil: 3, block: 0,
    tide: hasRelic('prism-lens') ? 2 : Math.floor(G.rng() * 4),
    powers: [], firstAttackDone: false,
    pSoaked: 0, pBarnacled: 0, pLit: 0,
    over: false,
  };
  G.selected = -1;
  G.screen = 'combat';
  beginPlayerTurn(true);
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(c.discard, G.rng);
      c.discard = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn += 1;
  // Block resets, unless the Iron Keel keeps half of it.
  c.block = hasRelic('iron-keel') ? Math.floor(c.block / 2) : 0;
  if (c.pBarnacled > 0) c.block = Math.max(0, c.block - c.pBarnacled * 2);
  if (c.pLit > 0) {
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + c.pLit);
    addFloater(`+${c.pLit}`, 250, 300, 'heal');
  }
  c.maxOil = 3 + c.powers.filter((p) => p === 'oil').length;
  c.oil = c.maxOil + (first && hasRelic('brass-key') ? 1 : 0);
  const blockPower = c.powers.filter((p) => p === 'block').length;
  if (blockPower) c.block += blockPower * 4;
  if (first && hasRelic('anchor-charm')) c.block += 8;
  if (hasRelic('keepers-tea')) {
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + 2);
    addFloater('+2', 250, 300, 'heal');
  }
  drawCards(5 + (first && hasRelic('gull-feather') ? 1 : 0));
  G.banner = first ? '' : `TIDE: ${tideName(c.tide).toUpperCase()}`;
  if (!first) setTimeout(() => { if (G.banner.startsWith('TIDE')) G.banner = ''; }, 1600);
}

export function needsTarget(card) {
  return card.type === 'attack' && !card.fx.aoe;
}

export function canPlay(entry) {
  const c = G.combat;
  return c && !c.over && cardDef(entry).cost <= c.oil;
}

function pushTide() {
  const c = G.combat;
  c.tide = (c.tide + 1) % 4;
  sfx.tide();
  if (hasRelic('tide-chart') || c.powers.includes('pushDraw')) drawCards(1);
  if (hasRelic('tide-pearl')) c.block += 3;
}

function damageEnemy(enemy, amount, x, y) {
  if (enemy.dead) return 0;
  let dmg = amount + enemy.soaked; // Soaked flesh stings
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  addFloater(blocked && !dmg ? 'BLOCKED' : `-${dmg + blocked}`, x, y, dmg ? '' : 'block');
  if (dmg + blocked >= 16) { G.shake = true; setTimeout(() => { G.shake = false; }, 400); }
  sfx.hit(dmg + blocked >= 16);
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    G.run.kills += 1;
    sfx.die();
    addFloater('DROWNED', x - 30, y - 46, 'heal');
  } else if (enemy.boss && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2; enemy.moveIdx = 0; enemy.str += 2;
    G.banner = 'THE DROWNED KEEPER RELIGHTS ITS LAMP';
    sfx.bell();
    setTimeout(() => { if (G.banner.includes('RELIGHTS')) G.banner = ''; }, 2400);
  }
  return dmg;
}

export function enemyPos(index, total) {
  // Stage coordinates matching render.js layout, for damage numbers.
  const xs = total === 1 ? [880] : total === 2 ? [760, 1030] : [660, 880, 1100];
  return { x: xs[Math.min(index, xs.length - 1)], y: 300 };
}

export function playCard(handIndex, targetIndex = -1) {
  const c = G.combat;
  if (!c || c.over) return false;
  const entry = c.hand[handIndex];
  if (!entry) return false;
  const card = cardDef(entry);
  if (card.cost > c.oil) { G.toast = 'Not enough Lantern Oil.'; return false; }
  const living = c.enemies.filter((e) => !e.dead);
  if (needsTarget(card) && (targetIndex < 0 || !c.enemies[targetIndex] || c.enemies[targetIndex].dead)) {
    G.selected = handIndex;
    return false;
  }
  c.oil -= card.cost;
  c.hand.splice(handIndex, 1);
  G.selected = -1;
  G.run.cardsPlayed += 1;
  sfx.card();
  const fx = card.fx;
  const high = isHigh(c.tide);
  const low = isLow(c.tide);

  if (fx.power) {
    c.powers.push(fx.power);
    addFloater(card.name.toUpperCase(), 520, 330, 'block');
    sfx.bell();
  }
  if (card.type === 'attack') {
    let dmg = fx.dmg || 0;
    if (high && fx.highDmg) dmg += fx.highDmg;
    if (high && c.powers.includes('highDmg')) dmg += 3;
    if (high && hasRelic('storm-lantern')) dmg += 2;
    if (!c.firstAttackDone && hasRelic('copper-bell')) { dmg += 6; sfx.bell(); }
    c.firstAttackDone = true;
    const hits = (fx.hits || 1) + (high && fx.highHits ? fx.highHits : 0);
    const targets = fx.aoe ? living : [c.enemies[targetIndex]];
    for (const enemy of targets) {
      const idx = c.enemies.indexOf(enemy);
      const pos = enemyPos(idx, c.enemies.length);
      let total = dmg + (fx.perSoaked ? fx.perSoaked * enemy.soaked : 0);
      for (let h = 0; h < hits; h++) {
        damageEnemy(enemy, total, pos.x + h * 34, pos.y - h * 30);
        total = dmg; // per-soaked bonus lands on the first hit only
      }
      if (fx.soaked) enemy.soaked += fx.soaked;
      if (fx.barnacled) enemy.barnacled += fx.barnacled;
      if (fx.lit) enemy.lit += fx.lit;
      if (enemy.dead && fx.oilOnKill) c.oil += fx.oilOnKill;
    }
  }
  if (fx.soakedAll) living.forEach((e) => { e.soaked += fx.soakedAll; });
  let block = fx.block || 0;
  if (low && fx.lowBlock) block += fx.lowBlock;
  if (block) { c.block += block; addFloater(`+${block} BLOCK`, 215, 330, 'block'); sfx.block(); }
  if (fx.heal) {
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + fx.heal);
    addFloater(`+${fx.heal}`, 250, 300, 'heal'); sfx.heal();
  }
  if (fx.selfLit) c.pLit += fx.selfLit;
  if (fx.oil) c.oil += fx.oil;
  if (fx.draw) drawCards(fx.draw);
  if (low && fx.lowDraw) drawCards(fx.lowDraw);
  if (high && fx.highDraw) drawCards(fx.highDraw);
  if (low && fx.lowOil) c.oil += fx.lowOil;
  if (fx.push) pushTide();

  if (fx.exhaust || card.type === 'power') c.exhausted.push(entry);
  else c.discard.push(entry);

  checkCombatEnd();
  return true;
}

function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return;
  if (c.enemies.every((e) => e.dead)) {
    c.over = true;
    sfx.win();
    if (c.kind === 'boss') finishRun(true);
    else makeReward(c.kind);
  }
}

function hurtPlayer(amount) {
  const c = G.combat;
  let dmg = amount + (c.pSoaked > 0 ? 1 : 0);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  dmg -= blocked;
  G.run.hp -= dmg;
  addFloater(blocked && !dmg ? 'BLOCKED' : `-${dmg + blocked}`, 250, 300, dmg ? 'hurt' : 'block');
  if (dmg > 0) { sfx.hurt(); G.shake = true; setTimeout(() => { G.shake = false; }, 400); }
  else sfx.block();
  if (G.run.hp <= 0) {
    G.run.hp = 0;
    c.over = true;
    sfx.lose();
    finishRun(false);
  }
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  G.selected = -1;
  c.discard.push(...c.hand);
  c.hand = [];
  // Lit enemies burn before they can act.
  for (const e of c.enemies) {
    if (!e.dead && e.lit > 0) {
      const pos = enemyPos(c.enemies.indexOf(e), c.enemies.length);
      e.hp -= e.lit;
      addFloater(`-${e.lit} LIT`, pos.x, pos.y - 40, 'heal');
      if (e.hp <= 0) { e.dead = true; e.hp = 0; G.run.kills += 1; }
    }
    if (!e.dead && e.barnacled > 0) e.block = Math.max(0, e.block - e.barnacled * 2);
  }
  checkCombatEnd();
  if (c.over) return;

  for (const e of c.enemies) {
    if (e.dead || c.over) continue;
    e.block = 0; // enemy block lasts one round
    const move = currentMove(e);
    e.moveIdx += 1;
    if (move.kind === 'attack') {
      const surge = move.surge && isHigh(c.tide) ? move.surge : 0;
      const hits = move.hits || 1;
      for (let h = 0; h < hits && !c.over; h++) hurtPlayer(move.dmg + e.str + surge);
    } else if (move.kind === 'defend') {
      e.block += move.block;
      const pos = enemyPos(c.enemies.indexOf(e), c.enemies.length);
      addFloater(`+${move.block} BLOCK`, pos.x - 40, pos.y, 'block');
    } else if (move.kind === 'buff') {
      e.str += move.str;
      const pos = enemyPos(c.enemies.indexOf(e), c.enemies.length);
      addFloater(`+${move.str} STR`, pos.x - 20, pos.y, 'hurt');
    } else if (move.kind === 'debuff') {
      if (move.status === 'soaked') c.pSoaked += move.n;
      if (move.status === 'barnacled') c.pBarnacled += move.n;
      addFloater(move.label.toUpperCase(), 215, 270, 'hurt');
    } else if (move.kind === 'summon' && c.enemies.filter((x) => !x.dead).length < 3) {
      const minion = spawnEnemy(move.summon, G.run.floor, G.rng);
      c.enemies.push(minion);
      addFloater('SUMMONED', 900, 250, 'hurt');
    }
  }
  if (c.over) return;
  // The tide turns, statuses ebb.
  c.tide = (c.tide + 1) % 4;
  sfx.tide();
  if (c.pSoaked > 0) c.pSoaked -= 1;
  for (const e of c.enemies) if (e.soaked > 0) e.soaked -= 1;
  beginPlayerTurn();
}

export function intentInfo(enemy) {
  const move = currentMove(enemy);
  const c = G.combat;
  if (move.kind === 'attack') {
    const surge = move.surge && c && isHigh(c.tide) ? move.surge : 0;
    const per = move.dmg + enemy.str + surge;
    return { icon: 'sword', calm: false,
             text: move.hits > 1 ? `${per}×${move.hits}` : `${per}`,
             note: surge ? 'HIGH TIDE SURGE' : (move.surge ? `+${move.surge} at High tide` : 'attacking') };
  }
  if (move.kind === 'defend') return { icon: 'shield', calm: true, text: `${move.block}`, note: 'defending' };
  if (move.kind === 'buff') return { icon: 'up', calm: true, text: `+${move.str}`, note: move.label };
  if (move.kind === 'debuff') return { icon: 'drop', calm: false, text: `${move.n}`, note: move.label };
  return { icon: 'summon', calm: false, text: '', note: move.label };
}
