# Reproduction Instructions

This guide explains how to launch all eight mini-game builds (4 Original + 4 Modified), run a fresh AI playtester trial in Antigravity, record ratings, and regenerate the verification checks and summary tables from the CSVs.

---

## 1. Prerequisites

- **Node.js** (v18+ recommended; tested with Node.js v22.17.0). No `npm install` or external packages are required.
- **Antigravity** (for running fresh AI playtester sessions using the built-in browser agent).

---

## 2. Launching the Games & Locating All Eight Builds

All four games must be served over HTTP (not opened via `file://`) so Retroban's `.xsb` puzzle files load properly.

From the project root directory (where `server.js` is located), start the included static server:

```bash
node server.js
```

By default this starts an HTTP server at `http://127.0.0.1:8081/` (override with `PORT=8081 node server.js` if needed).

### A/B Hub & Build Paths

Open `http://127.0.0.1:8081/` for the hub page (`index.html`), or open any of the eight builds directly:

| Game | Version | Source Path | Local URL |
| :--- | :--- | :--- | :--- |
| **Water Sort** | Original (A) | `repos/web-games/water-sort/index.html` | `http://127.0.0.1:8081/repos/web-games/water-sort/index.html` |
| **Water Sort** | Modified (B) | `modified/water-sort/index.html` | `http://127.0.0.1:8081/modified/water-sort/index.html` |
| **Gem Match** | Original (A) | `repos/gem-match/index.html` | `http://127.0.0.1:8081/repos/gem-match/index.html` |
| **Gem Match** | Modified (B) | `modified/gem-match/index.html` | `http://127.0.0.1:8081/modified/gem-match/index.html` |
| **2048** | Original (A) | `repos/2048/index.html` | `http://127.0.0.1:8081/repos/2048/index.html` |
| **2048** | Modified (B) | `modified/2048/index.html` | `http://127.0.0.1:8081/modified/2048/index.html` |
| **Retroban** | Original (A) | `repos/retroban/index.html` | `http://127.0.0.1:8081/repos/retroban/index.html` |
| **Retroban** | Modified (B) | `modified/retroban/index.html` | `http://127.0.0.1:8081/modified/retroban/index.html` |

---

## 3. Running a Fresh AI Playtester Trial in Antigravity

To replicate an AI trial under the same protocol:

1. Ensure `node server.js` is running locally on port `8081`.
2. Open a **brand-new Antigravity conversation** (do not reuse an earlier playtest session or carry over prior ratings).
3. Set the model to **Gemini 4 Hydrogen (Low)**.
4. *(Recommended for strict state isolation)* Clear browser `localStorage` for `http://127.0.0.1:8081` before starting so Water Sort starts on Level 1 and Gem Match/2048 high scores start at 0.
5. Paste the standardized prompt below, replacing `<URL>` with one of the eight local URLs above (do **not** label the URL as "Original" or "Modified"):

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

6. Verify that the agent stopped at ≤ 20 successful moves (or earlier upon clearing the level / running out of legal moves) and ended with the `SCORES:` summary line.
7. Repeat in fresh sessions until you have 5 trials per build (40 trials total).

---

## 4. Recording Ratings

- **AI trials (`data/ai_trials.csv`):** Record one row per trial with columns:
  `game,version,trial,engagement_1_10,functionality_1_10,willingness_1_10,total_30,agent_model,agent_session_id,notes`
  where `total_30 = engagement_1_10 + functionality_1_10 + willingness_1_10`.
- **Human trials (`data/human_trials.csv`):** Record two rows per participant per game (one `original`, one `modified`), using anonymized participant IDs (`P1`–`P6`) and balanced `play_order` (`Original -> Modified` for 3 players and `Modified -> Original` for 3 players per game):
  `participant_id,game,play_order,version,engagement_1_10,functionality_1_10,willingness_1_10,total_30,notes`

---

## 5. Regenerating the Verification Checks & Summary Tables

Run the included zero-dependency Node.js analysis script from the project root directory:

```bash
node analyze.js
```

You can also pass explicit CSV paths if needed:

```bash
node analyze.js data/human_trials.csv data/ai_trials.csv
```

### What `analyze.js` Verifies and Outputs

1. **Data integrity:** Confirms 48 human rows, 40 AI rows, valid 1–10 integer ratings, and exact `total_30` sums.
2. **Design balance:** Confirms all 6 human participants (`P1`–`P6`) played both versions of all 4 games, with exact 3 vs. 3 play-order balance per game, and 5 AI trials per game version.
3. **Human summary tables:** Original mean (SD), Modified mean (SD), within-player paired difference mean (SD), `+ / 0 / −` counts, and per-player differences (`P1`–`P6`) for Engagement, Functionality, Willingness, and Total.
4. **AI summary tables:** Original mean (SD), Modified mean (SD), and `Modified − Original` difference for each metric and game.
5. **Overall cross-game means:** Grand means across all 4 games for both humans and AI.
