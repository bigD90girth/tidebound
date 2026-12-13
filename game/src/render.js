// Rendering: the flooded lighthouse interior (arched windows onto a
// storm sea, rain, lantern motes, water over the floorboards), SVG
// creatures, and every screen — title, spiral map, combat, reward,
// shop, rest, event, victory, defeat. The stage is a fixed 1280x800
// scaled to fit the window, so screenshots and play look identical.

import { G, availableNodes, runScore } from './run.js';
import { cardDef } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { nodeLabel } from './map.js';
import { icon, hudHtml, cardHtml } from './hud.js';
import { intentInfo, canPlay, needsTarget } from './combat.js';
import { isMuted } from './audio.js';

const stage = () => document.getElementById('stage');

export function fitStage() {
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage().style.transform = `scale(${s})`;
}

// ---------- scenery ----------
function sceneHtml() {
  const motes = Array.from({ length: 30 }, (_, i) => {
    const x = 60 + ((i * 173) % 1140), y = 380 + ((i * 97) % 300);
    const size = 3 + (i % 3) * 2, dur = 5 + (i % 5);
    return `<div class="mote" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:${-i * 0.7}s"></div>`;
  }).join('');
  const arch = (left, moon) => `<div class="arch" style="left:${left}px">${moon ? '<div class="moon"></div>' : ''}
    <div class="wave" style="bottom:88px"></div><div class="wave" style="bottom:52px;animation-delay:-2s"></div>
    <div class="wave" style="bottom:16px;animation-delay:-1s"></div></div>`;
  const hanging = (left) => `<svg class="prop" style="left:${left}px;top:62px" width="54" height="150" viewBox="0 0 54 150">
      <path d="M27 0 v74" stroke="#0a1c28" stroke-width="5" stroke-dasharray="7 6"/>
      <circle cx="27" cy="104" r="30" fill="#ffb03a" opacity="0.18"/>
      <rect x="12" y="82" width="30" height="44" rx="6" fill="#2c1e0c" stroke="#ffd166" stroke-width="3.5"/>
      <circle cx="27" cy="104" r="9" fill="#ffd166"/><circle cx="27" cy="104" r="4" fill="#fff6de"/></svg>`;
  return `<div class="scene"><div class="wall"></div>
    ${arch(70, true)}${arch(420)}${arch(770)}${arch(1090)}
    ${hanging(300)}${hanging(648)}${hanging(982)}
    <div class="rain"></div>
    <div class="floor-water"></div>
    <div class="motes">${motes}</div>
    <div class="vignette"></div></div>`;
}

// ---------- creatures (inline SVG, one silhouette per kind) ----------
export function creatureSvg(kind, hue) {
  const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9b0"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#101418"/>`;
  const bodies = {
    rat: `<ellipse cx="100" cy="128" rx="66" ry="40" fill="${hue}"/><circle cx="152" cy="106" r="27" fill="${hue}"/>
      <circle cx="140" cy="82" r="13" fill="${hue}"/><circle cx="140" cy="82" r="6" fill="#d8a7a0"/>
      <path d="M38 140 C6 150 2 118 18 104" fill="none" stroke="#c9a08f" stroke-width="7"/>
      <path d="M168 116 l26 6 M168 126 l24 12" stroke="#e8e2d2" stroke-width="3"/>${eye(158, 100, 5)}
      <path d="M70 162 v14 M128 162 v14" stroke="${hue}" stroke-width="11"/>`,
    wraith: `<path d="M100 16 C62 16 46 52 48 96 l-8 76 22-16 16 20 18-22 20 22 16-20 22 16-8-76 C154 52 138 16 100 16z"
      fill="${hue}" opacity="0.88"/><path d="M52 96 C30 110 22 132 28 152 M148 96 C170 110 178 132 172 152"
      fill="none" stroke="${hue}" stroke-width="13" opacity="0.8"/>${eye(82, 72, 7)}${eye(118, 72, 7)}
      <ellipse cx="100" cy="102" rx="11" ry="16" fill="#07364f"/>`,
    crab: `<ellipse cx="100" cy="116" rx="62" ry="44" fill="${hue}"/>
      <path d="M44 96 C16 84 8 54 26 36 c16 4 24 18 20 34" fill="${hue}"/>
      <path d="M156 96 C184 84 192 54 174 36 c-16 4-24 18-20 34" fill="${hue}"/>
      <path d="M48 146 l-30 26 M70 156 l-18 28 M152 146 l30 26 M130 156 l18 28" stroke="${hue}" stroke-width="11" fill="none"/>
      <path d="M84 76 v-24 M116 76 v-24" stroke="${hue}" stroke-width="8"/>${eye(84, 46, 8)}${eye(116, 46, 8)}
      <circle cx="78" cy="104" r="8" fill="#f0e2c8"/><circle cx="122" cy="112" r="10" fill="#f0e2c8"/><circle cx="100" cy="92" r="7" fill="#f0e2c8"/>`,
    gull: `<ellipse cx="100" cy="118" rx="46" ry="36" fill="${hue}"/><circle cx="138" cy="84" r="24" fill="${hue}"/>
      <path d="M158 88 l34 8-32 10z" fill="#f0a41e"/><path d="M62 104 C30 84 14 52 22 26 c26 10 44 34 48 62z" fill="${hue}" opacity="0.85"/>
      <path d="M96 92 C120 66 146 58 172 66 c-12 22-34 34-58 36z" fill="${hue}" opacity="0.75"/>${eye(144, 78, 5)}
      <path d="M88 152 v22 M112 152 v22 M78 176 h20 M102 176 h20" stroke="#f0a41e" stroke-width="6"/>`,
    moth: `<ellipse cx="100" cy="116" rx="24" ry="52" fill="${hue}"/>
      <path d="M80 84 C40 50 14 52 8 84 c22 20 48 22 72 12z" fill="${hue}" opacity="0.8"/>
      <path d="M120 84 C160 50 186 52 192 84 c-22 20-48 22-72 12z" fill="${hue}" opacity="0.8"/>
      <path d="M82 128 C52 128 34 144 34 164 c20 8 40 2 52-12z M118 128 c30 0 48 16 48 36 c-20 8-40 2-52-12z" fill="${hue}" opacity="0.62"/>
      <path d="M92 66 C84 44 70 34 56 32 M108 66 c8-22 22-32 36-34" fill="none" stroke="${hue}" stroke-width="6"/>
      ${eye(90, 84, 6)}${eye(110, 84, 6)}<circle cx="100" cy="116" r="10" fill="#fff3c4"/>`,
    eel: `<path d="M30 168 C30 96 78 78 104 108 C128 136 118 66 152 40" fill="none" stroke="${hue}" stroke-width="30" stroke-linecap="round"/>
      <circle cx="156" cy="38" r="21" fill="${hue}"/><path d="M168 48 l22 6-20 10z" fill="${hue}"/>
      <path d="M60 92 l-16-22 M96 104 l-8-26" stroke="${hue}" stroke-width="9"/>${eye(160, 32, 5)}
      <path d="M150 22 l10-14 M140 20 l2-16" stroke="#ffe9b0" stroke-width="4"/>`,
    statue: `<path d="M66 182 V84 a34 40 0 0 1 68 0 v98z" fill="${hue}"/>
      <circle cx="100" cy="52" r="27" fill="${hue}"/><path d="M66 96 C40 110 32 140 40 166 M134 96 c26 14 34 44 26 70"
      fill="none" stroke="${hue}" stroke-width="17"/><path d="M84 50 q6 8 12 0 M104 50 q6 8 12 0" stroke="#33505e" stroke-width="5" fill="none"/>
      <path d="M88 62 v34 M112 62 v26" stroke="#7fd4ef" stroke-width="5" opacity="0.8"/>
      <path d="M58 182 h84" stroke="#5d7a86" stroke-width="10"/>`,
    siren: `<path d="M100 88 C76 118 74 150 58 182 c26-10 34-4 42 4 c8-8 16-14 42-4 C126 150 124 118 100 88z" fill="${hue}"/>
      <circle cx="100" cy="58" r="26" fill="#e8c9a8"/><path d="M74 58 C70 24 130 24 126 58 c14 26 6 52-4 66 c-4-30-8-44-22-44 s-18 14-22 44 c-10-14-18-40-4-66z" fill="${hue}"/>
      <path d="M78 96 C54 104 42 124 44 144 M122 96 c24 8 36 28 34 48" fill="none" stroke="#e8c9a8" stroke-width="13"/>${eye(90, 56, 4)}${eye(110, 56, 4)}
      <ellipse cx="100" cy="70" rx="6" ry="8" fill="#7a3b2e"/>`,
    ghoul: `<path d="M70 182 V92 a30 34 0 0 1 60 0 v90z" fill="${hue}"/><circle cx="100" cy="56" r="25" fill="#a8b8a0"/>
      <path d="M70 100 C44 112 34 138 40 160 M130 100 c26 12 36 38 30 60" fill="none" stroke="${hue}" stroke-width="16"/>
      <path d="M100 84 v52 M82 104 h36" stroke="#39434c" stroke-width="8"/>
      <path d="M76 150 c0 20 10 32 24 32 s24-12 24-32 M76 150 l-8 14 M124 150 l8 14" fill="none" stroke="#39434c" stroke-width="8"/>
      ${eye(90, 54, 5)}${eye(110, 54, 5)}`,
    jelly: `<path d="M42 96 a58 52 0 0 1 116 0 c-14 10-24-4-38 4 c-12 7-22-6-34 0 c-14 7-28-8-44-4z" fill="${hue}" opacity="0.82"/>
      <path d="M60 104 c-6 30 6 44-2 72 M88 108 c-4 28 6 40 0 66 M114 108 c4 28-6 40 0 66 M140 104 c6 30-6 44 2 72"
      fill="none" stroke="${hue}" stroke-width="8" opacity="0.75"/>${eye(82, 76, 6)}${eye(118, 76, 6)}
      <circle cx="100" cy="58" r="12" fill="#eafffb" opacity="0.7"/>`,
    shade: `<path d="M64 186 V96 a36 42 0 0 1 72 0 v90z" fill="#2c3440"/><circle cx="100" cy="58" r="26" fill="#3d4a58"/>
      <path d="M64 108 C38 122 30 148 38 170 M136 108 c10 4 16 12 18 22" fill="none" stroke="#2c3440" stroke-width="17"/>
      <rect x="146" y="118" width="34" height="46" rx="6" fill="#1c242e" stroke="${hue}" stroke-width="4"/>
      <circle cx="163" cy="141" r="11" fill="${hue}"/>${eye(90, 56, 5)}${eye(110, 56, 5)}
      <path d="M74 30 h52 l-6-14 H80z" fill="#232c36"/>`,
    horror: `<path d="M34 182 C26 110 52 58 100 52 c48 6 74 58 66 130z" fill="${hue}"/>
      <path d="M52 84 q14-20 30-6 M118 78 q16-14 30 6" stroke="#5e2418" stroke-width="9" fill="none"/>
      ${eye(74, 108, 8)}${eye(126, 108, 8)}<path d="M66 146 q34 22 68 0 l-8 18 q-26 12-52 0z" fill="#471407"/>
      <path d="M76 152 l6 14 7-13 M104 156 l6 13 7-14" fill="#f3e9d2"/>
      <path d="M40 130 C16 138 8 158 14 178 M160 130 c24 8 32 28 26 48" fill="none" stroke="${hue}" stroke-width="15"/>`,
    boss: `<path d="M58 190 V92 a42 50 0 0 1 84 0 v98z" fill="#24313e"/><circle cx="100" cy="52" r="29" fill="#8fa5ad"/>
      <path d="M58 104 C28 120 18 150 28 176 M142 104 c12 6 20 16 22 28" fill="none" stroke="#24313e" stroke-width="19"/>
      <rect x="152" y="112" width="40" height="56" rx="7" fill="#141e28" stroke="${hue}" stroke-width="5"/>
      <circle cx="172" cy="140" r="14" fill="${hue}"/><circle cx="172" cy="140" r="26" fill="${hue}" opacity="0.22"/>
      <path d="M70 26 h60 l-8-18 H78z" fill="#18242f"/>${eye(89, 50, 6)}${eye(111, 50, 6)}
      <path d="M84 72 q16 10 32 0 M78 118 h44 M78 140 h44" stroke="#5d7a86" stroke-width="6" fill="none"/>
      <path d="M64 190 c10-14 22 6 36-6 c14 12 26-8 36 6" fill="none" stroke="#37b6dd" stroke-width="7"/>`,
  };
  return `<svg viewBox="0 0 200 200" width="225" height="225">${bodies[kind] || bodies.wraith}</svg>`;
}

function keeperSvg() {
  return `<svg viewBox="0 0 200 200" width="215" height="215">
    <circle cx="152" cy="128" r="46" fill="#ffb03a" opacity="0.20"/>
    <path d="M62 192 V98 a34 40 0 0 1 68 0 v94z" fill="#6e4a16"/>
    <path d="M62 192 V98 a34 40 0 0 1 68 0 v94z" fill="none" stroke="#452c08" stroke-width="5"/>
    <circle cx="96" cy="60" r="25" fill="#e8c9a8"/>
    <path d="M64 54 a32 24 0 0 1 64 0z" fill="#17455e"/>
    <ellipse cx="96" cy="56" rx="42" ry="8" fill="#0f3448"/>
    <path d="M72 84 q24 14 48 0 l-4 22 q-20 10-40 0z" fill="#c9c2b2"/>
    <path d="M62 112 C40 126 34 150 40 172" fill="none" stroke="#8a5a1e" stroke-width="16"/>
    <path d="M128 110 c14 2 22 8 26 16" fill="none" stroke="#8a5a1e" stroke-width="15"/>
    <rect x="140" y="112" width="34" height="46" rx="6" fill="#2c1e0c" stroke="#ffd166" stroke-width="4"/>
    <circle cx="157" cy="135" r="11" fill="#ffd166"/><circle cx="157" cy="135" r="5" fill="#fff6de"/>
    <path d="M86 118 h20 M86 142 h20" stroke="#5e3c10" stroke-width="6"/>
    ${''}<circle cx="87" cy="58" r="3.6" fill="#101418"/><circle cx="105" cy="58" r="3.6" fill="#101418"/>
  </svg>`;
}

// ---------- shared bits ----------
function hpBar(hp, maxHp, player = false) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${player ? 'player' : ''}"><div class="fill" style="width:${pct}%"></div>
    <div class="hpnum">${hp} / ${maxHp}</div></div>`;
}
function blockBadge(block) {
  if (!block) return '';
  return `<div class="blockbadge">${icon('shield', '#37b6dd', 1.6)}<b>${block}</b></div>`;
}
function statusPills(list) {
  const pills = list.filter(([, n]) => n > 0)
    .map(([label, n, cls]) => `<span class="status ${cls}">${label} ${n}</span>`).join('');
  return `<div class="statuses">${pills}</div>`;
}
function floatersHtml() {
  return G.floaters.map((f) =>
    `<div class="floater ${f.cls} ${f.sticky ? 'static' : ''}" style="left:${f.x}px;top:${f.y}px">${f.text}</div>`).join('');
}

// ---------- screens ----------
function titleHtml() {
  const best = G.best.floor
    ? `<p class="sub" style="margin-top:14px">Best climb: floor ${G.best.floor}/15 · best score ${G.best.score} · lamps relit ${G.best.wins}</p>` : '';
  return `${sceneHtml()}<div class="panel" style="width:980px">
    <div style="display:flex;justify-content:center">${icon('lantern', '#ffd166', 1.4).replace('<svg', '<svg width="64" height="64"')}</div>
    <h1>TIDEBOUND</h1>
    <p class="sub">The lighthouse is drowning floor by floor. You are its last keeper.<br>
    Climb 15 flooded floors, build your deck, and relight the lamp before the storm takes it.</p>
    <div class="rules">
      <div class="rule"><b>Watch the tide</b>Low, Rising, High, Falling — the gauge turns every turn.
        High-tide cards hit harder, low-tide cards guard better, and some cards push the tide itself.</div>
      <div class="rule"><b>Read the intents</b>Every drowned thing shows its next move. At High tide,
        surging enemies hit harder — push the tide or block big.</div>
      <div class="rule"><b>Spend Lantern Oil</b>3 oil a turn plays your hand. Win fights for cards,
        elites for relics, and rest, shop or gamble on the way up.</div>
    </div>
    <button class="bigbtn" data-action="start">BEGIN THE CLIMB</button>
    <p class="sub" style="margin-top:16px;font-size:18px">Click a card, then a target · keys 1–9 play · E ends turn · M ${isMuted() ? 'unmutes' : 'mutes'}</p>
    ${best}</div>`;
}

function mapHtml() {
  const r = G.run;
  const avail = new Set(availableNodes().map((n) => n.id));
  const pos = (node) => {
    // Bend the stair into a spiral: rows sweep left-right as they climb.
    const t = (node.floor - 1) / 14;
    const sway = Math.sin(t * Math.PI * 1.6) * 52;
    const x = 175 + node.x * 700 + sway * (node.type === 'boss' ? 0 : 1);
    const y = 668 - t * 492;
    return { x, y };
  };
  let edges = '';
  for (const row of r.map) for (const node of row) {
    const a = pos(node);
    for (const nextId of node.next) {
      const target = r.map.flat().find((n) => n.id === nextId);
      const b = pos(target);
      const lit = r.visited.includes(node.id) && r.visited.includes(nextId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${lit ? '#ffd166' : 'rgba(127,180,205,.45)'}" stroke-width="${lit ? 5 : 3}"
        stroke-dasharray="${lit ? '' : '7 8'}"/>`;
    }
  }
  const icons = { fight: 'sword', elite: 'boss', shop: 'shop', rest: 'rest', event: 'event', boss: 'lantern' };
  let nodes = '';
  for (const row of r.map) for (const node of row) {
    const p = pos(node);
    const visited = r.visited.includes(node.id);
    const open = avail.has(node.id);
    nodes += `<div class="map-node ${node.type} ${visited ? 'visited' : ''} ${open ? 'available' : ''}"
      style="left:${p.x}px;top:${p.y}px" ${open ? `data-action="node" data-index="${node.id}"` : ''}
      title="Floor ${node.floor}: ${nodeLabel(node.type)}">
      ${icon(icons[node.type], visited ? '#5e3c10' : '#dff3fc', 2)}
      ${node.type === 'boss' || open ? `<div class="nlabel">${node.type === 'boss' ? 'THE DROWNED KEEPER' : nodeLabel(node.type)}</div>` : ''}
    </div>`;
  }
  const legend = [['sword', 'Fight — win a card'], ['boss', 'Elite — win a relic'],
    ['shop', 'Shop — buy & remove'], ['rest', 'Rest — heal or upgrade'],
    ['event', 'Event — a strange choice'], ['lantern', 'Floor 15 — the lamp']]
    .map(([i, t]) => `<div>${icon(i, '#ffd98a', 2)}${t}</div>`).join('');
  return `${sceneHtml()}${hudHtml()}<div class="map-wrap">
    <svg class="map-svg" viewBox="0 0 1280 738" preserveAspectRatio="none">${edges}</svg>
    ${nodes}
    <div class="map-title"><h2>THE SPIRAL STAIR</h2>
      <p>Choose the next room — the lit path is where you have been.</p></div>
    <div class="legend">${legend}</div></div>`;
}

function combatHtml() {
  const r = G.run, c = G.combat;
  const total = c.enemies.length;
  const xs = total === 1 ? [750] : total === 2 ? [625, 900] : [515, 745, 975];
  const enemies = c.enemies.map((e, i) => {
    if (e.dead) return '';
    const intent = intentInfo(e);
    const targetable = G.selected >= 0;
    return `<div class="fighter enemy ${targetable ? 'targetable' : ''}" style="left:${xs[i]}px"
        data-action="enemy" data-index="${i}">
      <div class="intent ${intent.calm ? 'calm' : ''}">${icon(intent.icon, '#fff', 2.2)}${intent.text}
        <small>${intent.note}</small></div>
      <div class="art">${creatureSvg(e.kind, e.hue)}</div>
      ${blockBadge(e.block)}
      <div class="name">${e.name}${e.boss && e.phase === 2 ? ' — RELIT' : ''}${e.str ? ` · +${e.str} STR` : ''}</div>
      ${hpBar(e.hp, e.maxHp)}
      ${statusPills([['Soaked', e.soaked, ''], ['Barnacled', e.barnacled, 'bad'], ['Lit', e.lit, 'good']])}
    </div>`;
  }).join('');
  const n = c.hand.length;
  const hand = c.hand.map((entry, i) => {
    const rot = n > 1 ? (i - (n - 1) / 2) * 5.5 : 0;
    return cardHtml(entry, { index: i, rot, action: 'card', key: true,
      playable: canPlay(entry), selected: G.selected === i });
  }).join('');
  const selectedCard = G.selected >= 0 ? cardDef(c.hand[G.selected]) : null;
  const hint = selectedCard && !G.shotMode
    ? `<div class="hintbar">${selectedCard.name}: click an enemy to strike — Esc to cancel</div>` : '';
  const powerNames = { oil: 'Ever-Burning Lamp', pushDraw: 'Tide Reader',
    block: 'Barnacle Armor', highDmg: 'Storm Glass +3' };
  const powers = c.powers.length
    ? `<div class="powers-pill">POWER · ${c.powers.map((p) => powerNames[p] || p).join(' · ')}</div>` : '';
  return `${sceneHtml()}${hudHtml()}<div class="arena ${G.shake ? 'shake' : ''}">
    <div class="fighter" style="left:78px">
      <div class="art">${keeperSvg()}</div>${blockBadge(c.block)}
      <div class="name">The Keeper · Turn ${c.turn}</div>
      ${hpBar(r.hp, r.maxHp, true)}
      ${statusPills([['Soaked', c.pSoaked, 'bad'], ['Barnacled', c.pBarnacled, 'bad'], ['Lit', c.pLit, 'good']])}
    </div>
    ${enemies}
    ${G.banner ? `<div class="turn-banner">${G.banner}</div>` : ''}
    ${hint}${powers}
    <div class="oil-orb"><div><div class="num">${c.oil}/${c.maxOil}</div><div class="lbl">LANTERN OIL</div></div></div>
    <div class="pile draw" data-action="pile" data-index="draw">
      <div><div class="pnum">${c.drawPile.length}</div><div class="plbl">DRAW</div></div></div>
    <div class="pile discard" data-action="pile" data-index="discard">
      <div><div class="pnum">${c.discard.length}</div><div class="plbl">DISCARD</div></div></div>
    <div class="hand">${hand}</div>
    <button class="endturn" data-action="end-turn">END TURN<small>${c.oil} oil left · tide turns</small></button>
    ${floatersHtml()}
  </div>`;
}

function synergyHint(entry) {
  const card = cardDef(entry);
  const deckIds = G.run.deck.map((d) => d.id);
  const soakedDeck = deckIds.filter((id) =>
    ['harpoon', 'foghorn', 'mist-veil', 'wave-caller', 'floodgate', 'drown-the-light'].includes(id)).length;
  if (card.fx.perSoaked && soakedDeck) return `Pairs with your ${soakedDeck} Soaked cards`;
  if (card.tide === 'high') return 'Hits harder at High tide — push to set it up';
  if (card.tide === 'push') return 'Moves the tide — feeds every tide card you own';
  if (card.tide === 'low') return 'Guards best at Low tide, when surges fade';
  if (card.fx.aoe) return 'Answers swarms and summoners';
  if (card.type === 'power') return 'Scales for the whole climb';
  return 'Solid on its own, better in a tide plan';
}

function rewardHtml() {
  const r = G.run, rw = G.reward;
  const relic = rw.relic ? RELIC_BY_ID[rw.relic] : null;
  return `${sceneHtml()}${hudHtml()}<div class="panel" style="width:1020px">
    <h2>THE FLOOR IS YOURS</h2>
    <p class="sub">Spoils: <b style="color:#ffd98a">${rw.gold} gold</b>${relic
      ? ` and the relic <b style="color:#ffd98a">${relic.name}</b> — ${relic.text}` : ''}.
      Your deck holds ${r.deck.length} cards. Take one card, or climb on without it.</p>
    <div class="choice-row">${rw.cards.map((entry, i) =>
      `<div class="reward-pick">${cardHtml(entry, { big: true, index: i, action: 'reward-card' })}
       <div class="synergy-hint">${synergyHint(entry)}</div></div>`).join('')}</div>
    <button class="btn" data-action="reward-skip" style="margin-top:30px">Skip — keep the deck lean</button>
  </div>`;
}

function shopHtml() {
  const r = G.run, s = G.shop;
  if (s.removing) {
    return `${sceneHtml()}${hudHtml()}<div class="panel" style="width:1120px">
      <h2>REMOVE A CARD — ${s.removePrice} GOLD</h2>
      <p class="sub">The chandler burns it in the stove. Choose wisely.</p>
      <div class="deck-grid" style="margin-top:20px;max-height:440px;overflow-y:auto">
        ${r.deck.map((entry, i) => cardHtml(entry, { index: i, action: 'shop-remove-card' })).join('')}
      </div>
      <button class="btn" data-action="shop-cancel-remove" style="margin-top:20px">Never mind</button></div>`;
  }
  const items = s.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml(item.entry, { index: i })}
      <div class="price"><button class="btn" data-action="shop-buy" data-index="${i}"
        ${item.sold || r.gold < item.price ? 'disabled' : ''}>${item.sold ? 'SOLD' : `${item.price} gold`}</button></div>
    </div>`).join('');
  const relic = s.relic ? RELIC_BY_ID[s.relic.id] : null;
  return `${sceneHtml()}${hudHtml()}<div class="panel" style="width:1120px">
    <h2>THE CHANDLER'S LEDGE</h2>
    <p class="sub">"Dry cards, warm oil, no questions." You carry <b style="color:#ffd98a">${r.gold} gold</b>;
      your deck holds ${r.deck.length} cards.</p>
    <div class="shop-grid">${items}</div>
    <div style="display:flex;gap:16px;justify-content:center;margin-top:26px;flex-wrap:wrap">
      ${relic ? `<button class="btn" data-action="shop-relic" ${s.relic.sold || r.gold < s.relic.price ? 'disabled' : ''}>
        ${s.relic.sold ? 'Relic sold' : `${relic.name} — ${s.relic.price} gold`}</button>` : ''}
      <button class="btn" data-action="shop-remove" ${s.removed || r.gold < s.removePrice ? 'disabled' : ''}>
        ${s.removed ? 'Removal used' : `Remove a card — ${s.removePrice} gold`}</button>
      <button class="bigbtn" data-action="leave" style="margin-top:0;font-size:22px;padding:12px 34px">CLIMB ON</button>
    </div>
    ${relic ? `<p class="sub" style="margin-top:12px;font-size:17px">${relic.name}: ${relic.text}</p>` : ''}
  </div>`;
}

function restHtml() {
  const r = G.run;
  const healAmt = Math.round(r.maxHp * 0.3) * (r.relics.includes('warm-blanket') ? 2 : 1);
  return `${sceneHtml()}${hudHtml()}<div class="panel" style="width:900px">
    <h2>A DRY LANDING</h2>
    <p class="sub">For once, the water stops at the stair below. The lamp burns steady here.<br>
    You are at ${r.hp}/${r.maxHp} HP on floor ${r.floor}/15.</p>
    <div class="choice-row">
      <button class="btn" data-action="rest-heal" style="font-size:24px;padding:22px 34px">
        Rest<br><small style="font-weight:normal">Heal ${healAmt} HP</small></button>
      <button class="btn" data-action="rest-upgrade" style="font-size:24px;padding:22px 34px">
        Hone a card<br><small style="font-weight:normal">Upgrade one card for good</small></button>
    </div></div>`;
}

function upgradeHtml() {
  const r = G.run;
  return `${sceneHtml()}${hudHtml()}<div class="panel" style="width:1120px">
    <h2>HONE A CARD</h2><p class="sub">Sharpen it on the whetstone by the lamp. It stays sharper all climb.</p>
    <div class="deck-grid" style="margin-top:20px;max-height:460px;overflow-y:auto">
      ${r.deck.map((entry, i) => entry.up ? '' :
        cardHtml(entry, { index: i, action: 'upgrade-card' })).join('')}
    </div></div>`;
}

function eventHtml() {
  const ev = G.event;
  const body = ev.result
    ? `<p class="sub" style="font-size:24px">${ev.result}</p>
       <button class="bigbtn" data-action="leave">CLIMB ON</button>`
    : `<p class="sub">${ev.body}</p><div class="event-choices">
       ${ev.choices.map((ch, i) => `<button class="btn" data-action="event-choice" data-index="${i}">
         ${ch.label}<small>${ch.detail}</small></button>`).join('')}</div>`;
  return `${sceneHtml()}${hudHtml()}<div class="panel" style="width:920px">
    <h2>${ev.title.toUpperCase()}</h2>${body}</div>`;
}

function endHtml(won) {
  const r = G.run;
  const mins = Math.max(1, Math.round((Date.now() - r.startedAt) / 60000));
  const stats = [[`${r.floor}/15`, 'FLOORS CLIMBED'], [`${r.kills}`, 'DROWNED THINGS FELLED'],
    [`${r.deck.length}`, 'CARDS IN DECK'], [`${r.relics.length}`, 'RELICS CARRIED'],
    [`${runScore(won)}`, 'RUN SCORE']];
  return `${sceneHtml()}<div class="panel" style="width:1020px">
    <div style="display:flex;justify-content:center">${icon('lantern', won ? '#ffd166' : '#7fa8ba', 1.4).replace('<svg', '<svg width="72" height="72"')}</div>
    <h1 style="font-size:58px">${won ? 'THE LAMP IS LIT' : 'THE TIDE TAKES YOU'}</h1>
    <p class="sub">${won
      ? 'Light spills over a calming sea. Somewhere below, the Drowned Keeper finally sleeps.'
      : `The water closes over floor ${r.floor}. The lamp gutters — but another keeper is already climbing.`}
      <br>Run time ${mins} min · best floor ${G.best.floor}/15 · best score ${G.best.score}</p>
    <div class="stat-grid">${stats.map(([v, k]) =>
      `<div class="stat-box"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('')}</div>
    <button class="bigbtn" data-action="start">CLIMB AGAIN</button></div>`;
}

function overlayHtml() {
  if (!G.overlay) return '';
  const c = G.combat;
  const piles = { deck: G.run.deck, draw: c ? c.drawPile : [], discard: c ? c.discard : [] };
  const titles = { deck: 'YOUR DECK', draw: 'DRAW PILE', discard: 'DISCARD PILE' };
  const cards = piles[G.overlay] || [];
  return `<div class="overlay" data-action="close-overlay"><div class="sheet">
    <h2>${titles[G.overlay]} — ${cards.length} CARDS</h2>
    <div class="deck-grid">${cards.map((entry) => cardHtml(entry, {})).join('') ||
      '<p class="sub">Empty.</p>'}</div>
    <button class="btn" data-action="close-overlay" style="margin-top:20px">Close (Esc)</button>
  </div></div>`;
}

export function render() {
  const screens = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, upgrade: upgradeHtml, event: eventHtml,
    victory: () => endHtml(true), defeat: () => endHtml(false),
  };
  const html = (screens[G.screen] || titleHtml)();
  stage().innerHTML = html +
    (G.toast ? `<div class="toast">${G.toast}</div>` : '') + overlayHtml();
  document.getElementById('status').textContent =
    `TIDEBOUND, ${G.screen}${G.run ? `, floor ${G.run.floor} of 15, ${G.run.hp} HP` : ''}`;
  fitStage();
}
