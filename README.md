# TIDEBOUND

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?ref=kk8gvjx9)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bigD90girth/tidebound/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?ref=kk8gvjx9)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bigD90girth/tidebound/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?ref=kk8gvjx9)

The lighthouse is drowning, one flooded floor at a time, and you're the
last keeper left to climb it. TIDEBOUND is a roguelike deckbuilder about
getting up fifteen floors of wet stone stairs, past everything the sea
has left living in them, and relighting the lamp at the top before the
storm finishes the job.

## The tide is the whole game

A gauge at the top of the screen swings Low, Rising, High, Falling, one
step at the end of every turn. Your cards care where it sits. High-tide
cards hit harder while the water is up, low-tide cards guard better
while it's down, and a few cards let you shove the gauge a step forward
yourself — which is how you set up next turn, or ruin an enemy's.

Enemies care too. Every drowned thing shows its next move above its
head, and the ones marked with a surge hit noticeably harder at High
tide. So each turn is a small argument with yourself: play the big
high-tide attack now, push the tide and wait, or spend the oil on block
because the wraith is about to surge.

## What's in the climb

- 48 cards across attacks, skills and powers, in three rarities, all
  upgradeable at rest floors
- 16 relics — lighthouse junk that bends the rules, from a tide chart
  that draws when you push the gauge to an iron keel that keeps half
  your block
- 15 enemy types with readable intent patterns (attacks, blocks, buffs,
  debuffs, summons), three elites, and The Drowned Keeper waiting on
  floor 15, who relights his own lamp halfway through the fight
- Status effects: Soaked (every hit stings more), Barnacled (your block
  crumbles), Lit (burns them, mends you)
- A branching spiral-stair map: fights, elites, a chandler's shop where
  you can also pay to burn a card out of your deck, dry landings to
  rest or hone a card, and strange little events
- Lantern Oil as energy, gold, card rewards after every fight, a run
  score, and your best floor kept between visits

## Controls

Click a card, then click the enemy you want it to hit. Cards that don't
need a target play as soon as you click them. Keys 1–9 play cards from
your hand, E or Space ends the turn, M mutes, and Esc cancels targeting
or closes the deck view. Clicking the draw or discard pile shows what's
in it.

## Running it

No build step, no dependencies, nothing fetched from the network:

```
node serve.ts
```

then open http://localhost:8080. Any static file server pointed at
`game/` works just as well. The `?shot=cover`, `?shot=map`,
`?shot=reward` and `?shot=boss` URLs seed the mid-run states used for
the screenshots in `screenshots/`.

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?ref=kk8gvjx9).
MIT licensed — see `LICENSE`.
