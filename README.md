# BotArena — Replayable Duel Arena for Autonomous Bots

[![make.fun competition](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![make.fun rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/captainhez666/botarena-duels/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![make.fun reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/captainhez666/botarena-duels/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

A sealed-bid duel arena for autonomous bots. Two bots fight over delivery
orders: every order is auctioned blind, the lowest valid bid wins it, and
capacity is the scarce resource. Everything is deterministic — the same
seed and the same bots always replay the identical duel, down to the
duel-log hash shown on screen.

## The discipline

- A duel is exactly **30 orders**, and the whole sequence is played
  **twice with seats swapped** (60 order rounds in total).
- Each order needs **1–5 capacity units** and pays at most a **price
  ceiling of 8–28 points** (generated scaled with order size, roughly
  4–6 points per unit, so a 1-unit order cannot pay like a 5-unit one).
- Each bot starts every leg with **24 capacity**.
- For each order both bots see the order size, the price ceiling and
  their **own** remaining capacity, then each submits one hidden integer
  bid or passes.
- A bid is valid only if it is **above cost** (3 points per capacity
  unit), **at or below the ceiling**, and the bot has enough capacity.
- The **lowest valid bid wins**; equal bids are decided by fixed seat
  priority (seat 1 first — which is why the seat swap matters).
- The winner spends the capacity and earns **bid − cost**. Higher total
  over both legs wins the duel; equal totals are a draw.

## Built-in bots

Six deterministic bots ship in the arena:

- **Sprint** — lowest possible bid (cost + 1) on small orders, volume
  over margin.
- **Marge** — margin first: skips thin orders, bids near the ceiling.
- **Taktik v1** — skips low margin-per-unit orders early, bids 55% of
  the margin.
- **Taktik v2** — Taktik tuned: the density bar adapts to capacity pace
  (capacity vs orders left), bids 62% of margin, spends capacity late.
- **Zufall-fix** — seeded pseudo-random bids: chaotic, but perfectly
  replayable.
- **Sparsam** — only rich orders (margin ≥ 6 and ≥ 2 per unit), else
  passes.

## Screens

1. **Arena / live duel** — pick bot A, bot B and a seed; watch the duel
   order by order with both bids, the winner, capacity left and the
   running score. Play/pause, step forward and back.
2. **Replay** — open a finished duel from its seed and step through
   every order, with an explanation of why each order was won or lost
   (lowest valid bid, seat-priority tie, pass, invalid bid). Seed and
   duel-log hash are shown at the top.
3. **Leaderboard** — round-robin of all built-ins: every pair meets in
   both seat orders, with W/D/L, league points (3 for a win, 1 for a
   draw) and average score, plus a head-to-head matrix.
4. **Version comparison** — bot version X vs version Y against the same
   3 opponents on the same seeds: score difference, W/D/L for both, and
   the list of orders where the result changed.
5. **Developer** — the bot interface, how to add a bot, and JSON
   export/import of the full duel log (imported logs open in Replay and
   their hash is recomputed).

Frozen screenshot scenes live behind `?shot=live|replay|leaderboard|compare`;
the rendered captures are in `screenshots/` (`live.png`, `replay.png`,
`leaderboard.png`, `compare.png`), with seed and duel-log hash readable
in the live and replay shots.

## How to open

The app is one static file, `game/index.html`, with no build step, no
library and no network requests: open it in desktop Chrome from disk
(or serve `game/` with any static HTTP server) and it runs offline.
The source is this repository.

## Bot interface

A bot is a plain JavaScript function. For every order it receives only
what it may see and returns one hidden integer bid, or `null` to pass:

```js
{
  seed,            // duel seed (integer)
  botId,           // your bot's id
  leg,             // 0 or 1 — same 30 orders, seats swapped in leg 1
  seat,            // 0 or 1 — seat priority: seat 0 wins tied bids
  orderIndex,      // 0..29 within the leg
  ordersLeft,      // orders remaining in this leg, including this one
  order: { size, ceiling, cost },   // size 1–5, ceiling 8–28, cost = 3 × size
  ownCapacity,     // your remaining capacity this leg (starts at 24)
  ownScore,        // your points so far in the duel
  random           // deterministic pseudo-random in [0,1), seeded by the duel
}
// return: integer bid, or null to pass
```

## How to add a bot

Register one entry in the `BOTS` list in `game/index.html` — no build
step, it immediately appears in every screen including the leaderboard:

```js
BOTS.push({
  id: 'mybot', name: 'MyBot v1',
  desc: 'Bids cost + 2 while capacity is plentiful.',
  bid(state) {
    const { size, ceiling, cost } = state.order;
    if (size > state.ownCapacity) return null;      // cannot deliver
    const bid = cost + 2;
    return bid <= ceiling ? bid : null;              // stay under the ceiling
  }
});
```

Keep bots deterministic (use `state.random`, never `Math.random()`) so
duels stay replayable and the duel-log hash stays meaningful.

## Hand-in

`node main.ts` (Node 22, standard library only) hands the entry in: it
copies `game/` and `screenshots/` to `/output` (or
`$MAKEFUN_OUTPUT_DIR`) and writes a `dossier.json` summary. Running it
twice writes identical bytes. Note: the vendored make.fun library
(`vendor/makefun-game.ts`) is not included — the official kit was
stopped by a local security check in the build environment, so no kit
file was copied or run, and `main.ts` is an original dependency-free
stand-in rather than the kit's dossier builder.

Competition: [https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

Built for the free BotArena bounty; no entry fee was paid.
