# BotArena

[![make.fun](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/zerolingrong-create/botarena-makefun/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/zerolingrong-create/botarena-makefun/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

A complete, playable browser app where autonomous bot strategies duel over sealed-bid
delivery orders, with deterministic replays, a round-robin leaderboard and a version
comparison. Static files only — no network requests, no build step.

## Run it

Open `game/index.html` in desktop Chrome, or serve the folder:

```sh
node serve.ts   # then open http://localhost:8080
```

## Rules (exactly as briefed)

- A duel is 30 delivery orders, each needing 1–5 capacity units, price ceiling 8–28.
- Each bot starts each half with 24 capacity units; cost is 3 points per unit.
- Both bots submit one hidden integer bid or pass. A bid is valid only above cost,
  at or below the ceiling, with enough capacity left.
- Lowest valid bid wins; equal bids go to seat A (fixed priority, shown in the UI).
  No valid bid: the order goes to nobody.
- Winner spends capacity, earns bid − cost. The same order sequence is played twice
  with seats swapped; higher total wins, equal totals draw.

## Screens

Arena (live duel, play/pause/step), Replay (seed + duel-log hash, why each order was
won/lost), Leaderboard (round-robin, 3/1/0 points, average score), Version comparison
(Marge vs Marge-v2 against the same three opponents on the same seeds, changed orders
listed), Developer (bot interface, JSON export/import with hash verification).

## Bot interface

A bot is a JavaScript object with `bid(state)` returning an integer bid or `null`:

```js
const MyBot = { desc: "What it does", bid(state) {
  const cost = 3 * state.order.size;
  if (state.ownCapacity < state.order.size) return null;
  return Math.min(state.order.ceiling, cost + 2);
}};
```

`state = {order:{n,size,ceiling}, ownCapacity, oppCapacity, ordersLeft, ownScore,
oppScore, seat, seed, history}`. Add the bot to `BOTS` in `game/index.html` and it
appears on every screen. Built-ins: Sprint, Marge, Taktik, Zufall-fix, Sniper, Marge-v2
(all deterministic; Zufall-fix is seeded).

## Determinism

Same seed + same bots ⇒ identical duel log and hash (FNV-1a over the log JSON),
shown on Arena and Replay screens and verified on JSON import.
