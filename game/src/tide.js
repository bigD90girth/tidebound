// The tide gauge: TIDEBOUND's signature mechanic. It swings
// Low -> Rising -> High -> Falling, one step at the end of every
// player turn. Cards tagged high/low cash their bonus only while
// the gauge sits on their phase, and push cards advance it early,
// so sequencing a hand around the gauge is the plan every turn.

export const TIDE_PHASES = ['Low', 'Rising', 'High', 'Falling'];

export function tideName(index) {
  return TIDE_PHASES[((index % 4) + 4) % 4];
}
export function isHigh(index) { return tideName(index) === 'High'; }
export function isLow(index) { return tideName(index) === 'Low'; }

// Would this card's tide bonus be live right now?
export function tideBoostLive(card, tideIndex) {
  if (card.tide === 'high') return isHigh(tideIndex);
  if (card.tide === 'low') return isLow(tideIndex);
  return false;
}

// Short ribbon text for a boosted card, e.g. "HIGH TIDE +6".
export function boostLabel(card) {
  const fx = card.fx;
  if (fx.highDmg) return `HIGH TIDE +${fx.highDmg}`;
  if (fx.highHits) return 'HIGH TIDE +1 HIT';
  if (fx.lowBlock) return `LOW TIDE +${fx.lowBlock} BLOCK`;
  if (fx.lowDraw) return 'LOW TIDE DRAW 1';
  return 'TIDE BONUS LIVE';
}
