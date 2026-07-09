# Colour Rush

Spot the odd colour out before the timer runs out. A fast little arcade game built with
**PixiJS v8** on a modern **Vite + React 19 + TypeScript + Tailwind v4 + TanStack Router** stack.

> Rebuild of the original 2016 _GameOfColours_ PixiJS proof-of-concept — now with a real difficulty
> curve, per-round countdown, lives, synth sound effects, and a local leaderboard.

## How to play

- Each round shows a grid of tiles that are all the same colour — except one.
- Tap the odd tile out before the countdown empties.
- The grid grows and the colours drift closer together as you level up; the clock gets shorter too.
- A wrong tap or a timeout costs a life. Chain correct picks to build a score-multiplying streak.
- Three lives and you're out — qualifying runs land on the top-10 local leaderboard.

Scores, the leaderboard, and your mute preference are stored in `localStorage` (no account, no server).

## Develop

```bash
yarn install
yarn dev        # start the dev server
yarn validate   # typecheck + lint + format:check + build
```

## Deploy

Pushing to `master` builds and publishes to GitHub Pages via `.github/workflows/deploy.yml`.
Live: https://ilken.github.io/GameOfColours/
