// Input: click a card then click its target (untargeted cards play
// at once), number keys 1-9, E or Space to end the turn, M to mute,
// Esc to close overlays or cancel targeting. One delegated listener
// reads data-action attributes the renderer stamps on elements.

import { G, newRun, enterNode, backToMap, gainRelic } from './run.js';
import { cardDef } from './cards.js';
import { playCard, endTurn, needsTarget, canPlay } from './combat.js';
import { render } from './render.js';
import { sfx, toggleMute, startWaves } from './audio.js';

function toast(msg) {
  G.toast = msg;
  setTimeout(() => { if (G.toast === msg) { G.toast = ''; render(); } }, 2200);
}

function tryPlayCard(index) {
  const c = G.combat;
  if (!c || !c.hand[index]) return;
  const card = cardDef(c.hand[index]);
  if (!canPlay(c.hand[index])) { toast('Not enough Lantern Oil.'); render(); return; }
  if (needsTarget(card) && c.enemies.filter((e) => !e.dead).length > 1) {
    G.selected = G.selected === index ? -1 : index;
    sfx.click();
    render();
    return;
  }
  const target = c.enemies.findIndex((e) => !e.dead);
  playCard(index, target);
  render();
}

const actions = {
  start() { startWaves(); sfx.bell(); newRun(); },
  node(el) { sfx.click(); enterNode(Number(el.dataset.index)); },
  card(el) { tryPlayCard(Number(el.dataset.index)); return; },
  enemy(el) {
    if (G.selected >= 0) { playCard(G.selected, Number(el.dataset.index)); render(); }
    return;
  },
  'end-turn'() { endTurn(); },
  pile(el) { G.overlay = el.dataset.index; },
  'close-overlay'() { G.overlay = null; },
  'reward-card'(el) {
    const entry = G.reward.cards[Number(el.dataset.index)];
    G.run.deck.push(entry);
    sfx.coin();
    backToMap();
  },
  'reward-skip'() { backToMap(); },
  'shop-buy'(el) {
    const item = G.shop.cards[Number(el.dataset.index)];
    if (item.sold || G.run.gold < item.price) return;
    G.run.gold -= item.price; item.sold = true;
    G.run.deck.push(item.entry); sfx.coin();
  },
  'shop-relic'() {
    const s = G.shop;
    if (!s.relic || s.relic.sold || G.run.gold < s.relic.price) return;
    G.run.gold -= s.relic.price; s.relic.sold = true;
    gainRelic(s.relic.id); sfx.bell();
  },
  'shop-remove'() { G.shop.removing = true; },
  'shop-cancel-remove'() { G.shop.removing = false; },
  'shop-remove-card'(el) {
    const s = G.shop;
    if (G.run.gold < s.removePrice) return;
    G.run.gold -= s.removePrice; s.removed = true; s.removing = false;
    G.run.deck.splice(Number(el.dataset.index), 1);
    sfx.card();
  },
  'rest-heal'() {
    const amt = Math.round(G.run.maxHp * 0.3) * (G.run.relics.includes('warm-blanket') ? 2 : 1);
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + amt);
    sfx.heal(); backToMap();
  },
  'rest-upgrade'() { G.screen = 'upgrade'; },
  'upgrade-card'(el) {
    G.run.deck[Number(el.dataset.index)].up = true;
    sfx.bell(); backToMap();
  },
  'event-choice'(el) {
    const choice = G.event.choices[Number(el.dataset.index)];
    G.event.result = choice.apply();
    sfx.click();
  },
  leave() { backToMap(); },
};

export function bindInput() {
  const stage = document.getElementById('stage');
  stage.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-action]');
    if (!el) return;
    const fn = actions[el.dataset.action];
    if (!fn) return;
    startWaves();
    fn(el);
    if (el.dataset.action !== 'card' && el.dataset.action !== 'enemy') render();
  });
  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key === 'm') { toast(toggleMute() ? 'Sound off.' : 'Sound on.'); render(); return; }
    if (key === 'escape') {
      if (G.overlay) G.overlay = null;
      else G.selected = -1;
      render(); return;
    }
    if (G.screen === 'title' && (key === 'enter' || key === ' ')) { actions.start(); render(); return; }
    if (G.screen !== 'combat' || G.overlay) return;
    if (key === 'e' || key === ' ') { ev.preventDefault(); endTurn(); render(); return; }
    const n = Number(key);
    if (n >= 1 && n <= 9) tryPlayCard(n - 1);
  });
  window.addEventListener('resize', render);
}
