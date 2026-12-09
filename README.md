# AI Agents as Playtesters (STATS C161 Bonus Project)

A/B playtesting comparison between 6 human players (`P1`–`P6`) and an AI agent across four browser mini-games: **Water Sort**, **Gem Match**, **2048**, and **Retroban**.

## Repository Layout

- `repos/` — Original unmodified game source code
- `modified/` — Modified game builds (one isolated design change per game)
- `data/human_trials.csv` — All 48 human ratings (`P1`–`P6`, both versions, play order)
- `data/ai_trials.csv` — All 40 AI trial ratings (5 trials per build)
- `data/ai_logs/` — All 40 verbatim AI playtest transcripts (prompt + response)
- `REPORT.md` — Full A/B evaluation report
- `REPRODUCTION.md` — Detailed reproduction guide
- `server.js`, `index.html`, `analyze.js` — Local HTTP server, A/B hub, and zero-dependency analysis script

## Setup & Reproduction

Requires **Node.js v18+** (no packages to install, no API keys required):

```bash
# 1. Start the local HTTP server at http://127.0.0.1:8081/
node server.js

# 2. Verify CSV integrity, balance, and regenerate all summary tables
node analyze.js
```

Open `http://127.0.0.1:8081/` for the A/B hub, or open any build directly:
- **Water Sort:** `/repos/web-games/water-sort/index.html` vs. `/modified/water-sort/index.html`
- **Gem Match:** `/repos/gem-match/index.html` vs. `/modified/gem-match/index.html`
- **2048:** `/repos/2048/index.html` vs. `/modified/2048/index.html`
- **Retroban:** `/repos/retroban/index.html` vs. `/modified/retroban/index.html`

## AI Model, Tool & Prompt

- **Tool:** Antigravity (built-in browser agent)
- **Model:** Gemini 4 Hydrogen (Low)
- **Protocol:** Open a fresh Antigravity conversation per trial (5 independent trials per build = 40 total), clear `localStorage` on `http://127.0.0.1:8081` for strict isolation, and paste the verbatim prompt below (replacing `<URL>` without labeling it Original or Modified):

```text
You are a playtester evaluating a browser mini-game. Open this URL and play the game live in the browser:
<URL>

Stop as soon as you make 20 successful gameplay moves, complete the first level you play, or run out of legal moves, whichever happens first. Count actions that advance gameplay. Selecting an item or attempting an invalid move does not count. At the stopping point, stop playing and rate the round immediately.

Base your ratings on live gameplay only. Do not read the game's source code or consult descriptions or walkthroughs. Report how many moves you made and why you stopped.

Give three integer scores from 1 to 10 (1 = very poor, 10 = excellent), with a brief reason for each.

1. Engagement — How fun and interesting was it?
2. Functionality — How clear, responsive, easy to use, and bug-free was it? Mention specific pros and cons you observed.
3. Willingness to continue — How much would you want to keep playing?

Replace X, Y, Z, and T with numbers, where T is the sum of the three scores. End with this line:
SCORES: Engagement=X/10, Functionality=Y/10, Willingness=Z/10, Total=T/30
```
