// HUD pieces shared by every screen: the top bar with floor, HP,
// gold and relics; the tide gauge; and the parchment card itself.
// All icons are small inline SVGs drawn here — no emoji, no assets.

import { cardDef } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { TIDE_PHASES, tideBoostLive, boostLabel } from './tide.js';
import { G } from './run.js';

const PATHS = {
  sword: 'M6 18 L17 3 l4 1 -1 4 L9 19 l-3-1 z M4 15 l5 5 -2 2 -5-5 z',
  shield: 'M12 2 l8 3 v6 c0 5-3.5 8.5-8 11 C7.5 19.5 4 16 4 11 V5 z',
  heart: 'M12 21 C5 15 3 11 3 7.5 A4.5 4.5 0 0 1 12 5 a4.5 4.5 0 0 1 9 2.5 C21 11 19 15 12 21z',
  coin: 'M12 2 a10 10 0 1 0 0 20 a10 10 0 0 0 0-20 M12 6 v12 M9 8.5 h4.5 a2 2 0 0 1 0 4 H9.5 a2 2 0 0 0 0 4 H15',
  drop: 'M12 2 C12 2 5 10 5 15 a7 7 0 0 0 14 0 C19 10 12 2 12 2z',
  wave: 'M2 14 c3-4 6-4 9 0 s6 4 9 0 l2-2 v6 c-3 4-6 4-9 0 s-6-4-9 0 l-2 2 z M2 7 c3-4 6-4 9 0 s6 4 9 0',
  lantern: 'M9 2 h6 M12 2 v3 M8 5 h8 l1.5 13 a2 2 0 0 1-2 2 h-7 a2 2 0 0 1-2-2 z M12 9 c-2 2.5-2 5 0 7 c2-2 2-4.5 0-7z',
  flame: 'M12 2 c1 4-4 6-4 11 a4.5 4.5 0 0 0 9 0 c0-2-1-3.5-2-5 c0 2-1 3-2 3 c.5-3 0-6-1-9z',
  bell: 'M12 3 a6 6 0 0 1 6 6 c0 5 2 6 2 6 H4 s2-1 2-6 a6 6 0 0 1 6-6 M10 19 a2.2 2.2 0 0 0 4 0',
  anchor: 'M12 3 a2.5 2.5 0 1 0 0 .01 M12 6 v13 M5 13 c0 5 3 8 7 8 s7-3 7-8 M5 13 l-2 4 M5 13 l4 1 M19 13 l2 4 M19 13 l-4 1 M8 10 h8',
  blade: 'M5 19 L16 4 l4-1-1 4 L8 19 z M4 15 l5 5',
  harpoon: 'M4 20 L17 7 M17 3 l4 4-5 1-1-5z M13 11 l3 3',
  swirl: 'M12 3 a9 9 0 1 1-9 9 a6.5 6.5 0 1 0 6.5-6.5 A4 4 0 1 1 5.5 9.5',
  rung: 'M7 3 v18 M17 3 v18 M7 8 h10 M7 14 h10',
  hook: 'M15 3 v10 a5 5 0 1 1-10 0 M15 3 l4 4 M15 3 l-4 1',
  flare: 'M12 2 v4 M12 18 v4 M2 12 h4 M18 12 h4 M5 5 l3 3 M16 16 l3 3 M19 5 l-3 3 M8 16 l-3 3 M12 9 a3 3 0 1 0 0 6 a3 3 0 0 0 0-6z',
  wall: 'M3 9 h18 M3 15 h18 M7 3 v18 M12 9 v6 M17 3 v6 M12 15 v6 M17 15 v6 M3 3 h18 v18 H3 z',
  horn: 'M3 10 v4 h4 l11 6 V4 L7 10 z M21 9 a5 5 0 0 1 0 6',
  shard: 'M12 2 L19 12 L12 22 L5 12 z M12 2 v20 M5 12 h14',
  surge: 'M2 18 c4-9 8-13 13-13 c4 0 6 3 7 7 c-3-2-6-1-7 2 c-1 3-4 5-8 5 z M2 21 h20',
  keel: 'M3 6 h18 l-3 9 a8 8 0 0 1-12 0 z M12 15 v6 M8 21 h8',
  bolt: 'M13 2 L4 14 h6 l-1 8 9-12 h-6 z',
  coat: 'M9 3 L4 7 l2 4 1-1 v11 h10 V10 l1 1 2-4-5-4 a3 3 0 0 1-6 0z',
  wick: 'M12 21 v-8 M12 13 c-3-3-3-7 0-10 c3 3 3 7 0 10z M6 21 h12',
  map: 'M4 5 l5-2 6 2 5-2 v15 l-5 2-6-2-5 2 z M9 3 v15 M15 5 v15',
  rope: 'M6 3 c6 4-6 8 0 12 c3 2 6 1 6-2 M6 3 a3 3 0 1 0 0 .01',
  wind: 'M3 8 h11 a3 3 0 1 0-3-3 M2 13 h15 a3 3 0 1 1-3 3 M3 18 h7',
  mist: 'M4 9 h13 M7 13 h14 M4 17 h11 M17 9 a3.5 3.5 0 1 0-3-4',
  ward: 'M12 2 l8 3 v6 c0 5-3.5 8.5-8 11 C7.5 19.5 4 16 4 11 V5 z M12 7 v7 M8.5 10.5 h7',
  calm: 'M12 3 a9 9 0 1 0 9 9 A7 7 0 0 1 12 3z',
  book: 'M5 3 h13 a1 1 0 0 1 1 1 v17 H6 a2 2 0 0 1-2-2 z M5 19 a2 2 0 0 1 2-2 h12',
  shell: 'M12 21 C6 17 4 12 6 7 a7 7 0 0 1 12 0 c2 5 0 10-6 14z M12 21 V8 M7 18 L9 8 M17 18 L15 8',
  glass: 'M9 2 h6 M10 2 v7 l-4 9 a3 3 0 0 0 3 4 h6 a3 3 0 0 0 3-4 l-4-9 V2 M8 15 h8',
  key: 'M14 4 a6 6 0 1 0 4 10 L21 17 v3 h-3 v-3 h-3 l-2.5-2.5 A6 6 0 0 0 14 4z M9 9 a1.6 1.6 0 1 0 0 .01',
  feather: 'M20 4 C11 4 5 10 4 20 l2-1 c1-4 3-6 6-8-3 3-5 6-6 9 l2 1 C9 13 14 7 20 4z',
  pouch: 'M9 3 h6 l-1 4 c3 1 5 4 5 8 a7 6 0 0 1-14 0 c0-4 2-7 5-8 z M8 7 h8',
  flask: 'M10 2 h4 M11 2 v6 l-4 9 a3.5 3.5 0 0 0 3 5 h4 a3.5 3.5 0 0 0 3-5 l-4-9 V2 M8.5 15 h7',
  lens: 'M12 3 a9 9 0 1 0 0 18 a9 9 0 0 0 0-18 M12 8 a4 4 0 1 0 0 8 a4 4 0 0 0 0-8z',
  scale: 'M12 3 v16 M6 21 h12 M12 6 L5 6 M12 6 L19 6 M5 6 L2 13 a3.5 3.5 0 0 0 6 0 z M19 6 l-3 7 a3.5 3.5 0 0 0 6 0 z',
  blanket: 'M4 6 c5-3 11 3 16 0 v12 c-5 3-11-3-16 0 z M4 11 c5-3 11 3 16 0',
  up: 'M12 20 V5 M5 12 l7-7 7 7',
  summon: 'M12 4 a3.5 3.5 0 1 0 0 .01 M5 21 c0-4 3-6 7-6 s7 2 7 6 M19 5 v6 M16 8 h6',
  stairs: 'M3 21 h6 v-5 h6 v-5 h6',
  shop: 'M4 8 l1-4 h14 l1 4 M4 8 a3 3 0 0 0 6 0 a3 3 0 0 0 5 0 a3 3 0 0 0 5 0 M5 12 v9 h14 v-9',
  rest: 'M12 12 c-3-3-3-7 0-10 c3 3 3 7 0 10z M5 21 l14-4 M5 17 l14 4',
  event: 'M12 3 a9 9 0 1 0 0 18 a9 9 0 0 0 0-18 M10 9 a2.4 2.4 0 1 1 3.4 2.2 c-.9.4-1.4 1-1.4 2.3 M12 17.5 a1 1 0 1 0 0 .01',
  boss: 'M8 21 l1-12 h6 l1 12 z M9 9 L5 4 M15 9 l4-5 M12 13 a2.6 2.6 0 1 0 0 .01 M4 21 h16',
  deck: 'M7 3 h11 a2 2 0 0 1 2 2 v14 a2 2 0 0 1-2 2 H7 a2 2 0 0 1-2-2 V5 a2 2 0 0 1 2-2z M9 8 h7 M9 12 h7',
};

export function icon(name, color = 'currentColor', width = 2) {
  const d = PATHS[name] || PATHS.wave;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${width}"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

export function tideGaugeHtml(tideIndex) {
  const steps = TIDE_PHASES.map((name, i) => {
    const on = i === ((tideIndex % 4) + 4) % 4;
    return `<div class="tide-step ${on ? 'on' : ''} ${name === 'High' ? 'high' : ''}">${icon('wave', on ? '#fff' : '#5d93ad', 2.4)}${name.toUpperCase()}</div>`;
  }).join('');
  return `<div><div class="tide-title">THE TIDE</div><div class="tide-gauge">${steps}</div></div>`;
}

export function hudHtml() {
  const r = G.run;
  if (!r) return '';
  const relics = r.relics.map((id) => {
    const rel = RELIC_BY_ID[id];
    const short = rel.name.replace(/^The /, '').split(' ').slice(-1)[0];
    const label = r.relics.length > 4 ? '' : `<span>${short}</span>`;
    return `<div class="relic-pill" title="${rel.name} — ${rel.text}">
      <div class="relic">${icon(rel.icon, '#4a2c04', 2.2)}</div>${label}</div>`;
  }).join('');
  const tide = G.combat ? tideGaugeHtml(G.combat.tide) : '';
  return `<div class="hud">
    <div class="floor">FLOOR ${Math.max(1, r.floor)}/15</div>
    <div class="stat" style="color:#ffb59d">${icon('heart', '#ff8a6b')} ${r.hp}/${r.maxHp}</div>
    <div class="stat" style="color:#ffd98a">${icon('coin', '#ffd166')} ${r.gold}</div>
    <div class="stat" style="color:#bcd9e6">${icon('deck', '#9fd8ee')} ${r.deck.length} cards</div>
    <div class="spacer"></div>
    ${tide}
    <div class="spacer"></div>
    ${r.relics.length ? `<div class="relic-row">${relics}</div>` : ''}
  </div>`;
}

// One parchment card. opts: { big, index, playable, selected, action }
export function cardHtml(entry, opts = {}) {
  const card = cardDef(entry);
  const tide = G.combat ? G.combat.tide : -1;
  const boosted = G.combat && tideBoostLive(card, tide);
  const tag = card.tide
    ? `<div class="tidetag ${card.tide}">${card.tide === 'push' ? 'PUSH TIDE' : card.tide.toUpperCase() + ' TIDE'}</div>`
    : '';
  const ribbon = boosted ? `<div class="boostribbon">${boostLabel(card)}</div>` : '';
  const key = opts.key && opts.index != null ? `<div class="keyhint">${opts.index + 1}</div>` : '';
  const action = opts.action ? `data-action="${opts.action}" data-index="${opts.index ?? ''}"` : '';
  const rot = opts.rot != null ? `style="transform:rotate(${opts.rot}deg) translateY(${Math.abs(opts.rot) * 2.2}px)"` : '';
  return `<div class="card ${card.type} ${card.rarity} ${opts.big ? 'big' : ''}
      ${opts.playable === false ? 'unplayable' : ''} ${boosted ? 'boosted' : ''}
      ${opts.selected ? 'selected' : ''}" ${action} ${rot}
      title="${card.name} (${card.type}, ${card.rarity})">
    <div class="cost">${card.cost}</div>${tag}
    <div class="cname">${card.name}</div>
    <div class="cart">${icon(card.icon, '#ffe9b0', 1.7)}</div>
    <div class="ctype">${card.type.toUpperCase()} · ${card.rarity.toUpperCase()}</div>
    <div class="ctext">${card.text}</div>${key}${ribbon}
  </div>`;
}
