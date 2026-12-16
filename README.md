# Twin Peaks Observatory — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ichwann12/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ichwann12/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Two pictures. A handful of quiet lies. Find them all.

A hand-drawn spot-the-difference game in plain canvas: three painted
scenes (an alpine observatory under a changing moon, a caravan camp at
dusk, and a clockmaker's tower), each twin hiding 8–9 differences —
a flag that changed colour, a lantern gone dark, a cat whose tail curls
the other way.

- Click a difference in either picture; found ones ring in teal with a
  sparkle burst and a rising chime.
- Countdown per level, streak multiplier, wrong clicks cost 5 seconds.
- Three hints per level (a pulsing gold ring), a magnifier lens, and a
  full keyboard hunt (arrows + Enter, Tab swaps panels, H/M/R).
- No assets, no network: every scene is painted by `game/src/scenes.js`,
  every sound synthesized by `game/src/audio.js`.

## Play

Serve `game/` with any static server and open `index.html`, or:

```sh
node serve.ts   # http://localhost:8080
```

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.
