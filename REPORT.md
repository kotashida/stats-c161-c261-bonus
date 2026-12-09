# AI Agents as Playtesters: A/B Evaluation Report

**Course:** STATS C161 — Bonus Project  
**AI Model:** Antigravity with Gemini 4 Hydrogen (Low)  
**Data:** 6 humans (`P1`–`P6`, 48 rounds) and 40 AI trials (5 per game version)

---

## 1. Game Modifications

Each game was modified in one focused area while keeping core rules and scoring unchanged (verified by comparing `repos/` vs. `modified/`):

| Game | Files Changed | What Changed | Kept Unchanged |
| :--- | :--- | :--- | :--- |
| **Water Sort** | `index.html` (loads `../../repos/web-games/i18n.js`) | Valid pour targets get a green outline, slight lift, and bouncing `↓` arrow; invalid tubes dim; selected tube outline is brighter; separate save key. | Tube size, colors, level generation, pour rules, undo/restart. |
| **Gem Match** | `style.css`, `game.js` | Staggered cascade animation (210 ms steps), burst particles, floating `+score` popups, combo badge (`2×+`), subtle shake, combo chimes, richer status text, separate best-score key. | 8×8 board, 6 colors, 20-move limit, scoring formula. |
| **2048** | `index.html` | Replaced the 2-sentence instructions below the board with a styled 3-step How-to-Play card, a visual `←` (left) merge example, and a Corner Anchor strategy tip. | All JavaScript game logic, grid, controls, and scoring. |
| **Retroban** | `js/game.js` | Added corner-deadlock detection: crates pushed into non-goal corners pulse red with a `!` badge, and an Undo/Restart alert banner appears below the board. | Levels, movement/push rules, undo/reset shortcuts, win logic. |

---

## 2. Procedure & What Was Verified

- **Humans:** Six recruited players (`P1`–`P6`, excluding the author, none of whom had previously played either version) played both versions of all four games (48 rounds) and rated **Engagement**, **Functionality (pros & cons)**, and **Willingness to continue** on 1–10 scales (Total = sum, /30). For each game, 3 players were assigned `Original -> Modified` and 3 `Modified -> Original`. Raw scores and play orders are recorded in `data/human_trials.csv` in the GitHub repository.
- **AI Agent:** Each trial used Antigravity's built-in browser agent with **Gemini 4 Hydrogen (Low)** in a fresh conversation (live browser play only, no source code, no Original/Modified label). Each trial stopped at **20 successful moves**, or earlier if the first level was cleared or no legal moves remained. Five independent trials (`Trial 1`–`Trial 5`) were recorded per game version (40 total; the earlier 29-move Water Sort pilot was excluded). Raw scores and verbatim transcripts are in `data/ai_trials.csv` and `data/ai_logs/`.
  > **Standardized AI Prompt:** *"You are a playtester evaluating a browser mini-game. Open this URL and play the game live in the browser: `<URL>`. Stop as soon as you make 20 successful gameplay moves, complete the first level you play, or run out of legal moves, whichever happens first. Count actions that advance gameplay. Selecting an item or attempting an invalid move does not count. At the stopping point, stop playing and rate the round immediately. Base your ratings on live gameplay only. Do not read the game's source code or consult descriptions or walkthroughs. Report how many moves you made and why you stopped. Give three integer scores from 1 to 10 (1 = very poor, 10 = excellent), with a brief reason for each: 1. Engagement — How fun and interesting was it? 2. Functionality — How clear, responsive, easy to use, and bug-free was it? Mention specific pros and cons you observed. 3. Willingness to continue — How much would you want to keep playing? End with `SCORES: Engagement=X/10, Functionality=Y/10, Willingness=Z/10, Total=T/30`."*
- **Protocol vs. verified records:**
  - **Scores & balance:** CSVs verify all 48 human and 40 AI rows, exact totals, all 6 humans playing both versions of every game, and exact 3/3 order balance per game. The random assignment step itself has no separate log.
  - **Independent sessions & move cap:** All **40 of 40** AI trials have local Antigravity transcripts in `data/ai_logs/` confirming separate conversation IDs, fresh prompts, and adherence to the 20-move cap (33 stopped at 20 moves; 7 Water Sort trials cleared their level in 8–18 moves before reaching 20). Note that browser `localStorage` persisted on `127.0.0.1:8081` across some earlier sessions (e.g., Water Sort opened on later levels and Gem Match showed earlier best scores).

---

## 3. A/B Results

Human differences use **within-player paired differences** ($\text{Modified} - \text{Original}$, $n = 6$ per game). AI differences use $\text{Mean}_{\text{Modified}} - \text{Mean}_{\text{Original}}$ ($n = 5$ per version). All raw per-player and per-trial ratings are stored in `data/human_trials.csv` and `data/ai_trials.csv` (with verbatim AI logs in `data/ai_logs/`) in the project repository.

### Human Results ($n = 6$ per game)

| Game | Metric | Original Mean (SD) | Modified Mean (SD) | Paired Diff (M − O) | Diff SD | Players (`+ / 0 / −`) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Water Sort** | Engagement | 5.17 (1.17) | 6.33 (1.63) | **+1.17** | 0.75 | 5 / 1 / 0 |
| | Functionality | 5.17 (1.72) | 6.50 (2.07) | **+1.33** | 0.82 | 6 / 0 / 0 |
| | Willingness | 4.83 (1.17) | 5.67 (2.16) | **+0.83** | 1.17 | 3 / 3 / 0 |
| | **Total (/30)** | **15.17 (3.82)** | **18.50 (5.36)** | **+3.33** | **1.63** | **6 / 0 / 0** |
| **Gem Match** | Engagement | 4.00 (2.53) | 4.17 (2.32) | +0.17 | 1.33 | 3 / 0 / 3 |
| | Functionality | 4.67 (3.27) | 4.67 (3.44) | 0.00 | 0.89 | 2 / 2 / 2 |
| | Willingness | 3.33 (1.51) | 3.33 (1.86) | 0.00 | 0.63 | 1 / 4 / 1 |
| | **Total (/30)** | **12.00 (7.16)** | **12.17 (7.36)** | **+0.17** | **2.56** | **3 / 0 / 3** |
| **2048** | Engagement | 6.00 (2.10) | 5.83 (1.83) | −0.17 | 1.17 | 2 / 2 / 2 |
| | Functionality | 6.33 (2.58) | 6.33 (2.16) | 0.00 | 1.10 | 2 / 3 / 1 |
| | Willingness | 6.67 (2.66) | 6.33 (2.16) | −0.33 | 1.51 | 2 / 2 / 2 |
| | **Total (/30)** | **19.00 (7.21)** | **18.50 (6.02)** | **−0.50** | **3.62** | **3 / 1 / 2** |
| **Retroban** | Engagement | 3.00 (1.79) | 3.33 (2.16) | +0.33 | 0.52 | 2 / 4 / 0 |
| | Functionality | 3.33 (2.07) | 3.50 (2.43) | +0.17 | 0.41 | 1 / 5 / 0 |
| | Willingness | 3.00 (2.10) | 3.33 (2.16) | +0.33 | 0.52 | 2 / 4 / 0 |
| | **Total (/30)** | **9.33 (5.85)** | **10.17 (6.68)** | **+0.83** | **0.98** | **3 / 3 / 0** |

*Per-player Total diffs (`P1`–`P6`): Water Sort `[+4, +5, +5, +2, +1, +3]`; Gem Match `[+3, +3, −3, −2, +1, −1]`; 2048 `[0, −7, +1, +3, −2, +2]`; Retroban `[0, +1, +2, 0, 0, +2]`.*

### AI Results ($n = 5$ per version)

| Game | Metric | Original Mean (SD) | Modified Mean (SD) | Diff (M − O) |
| :--- | :--- | :---: | :---: | :---: |
| **Water Sort** | Engagement | 8.00 (0.00) | 7.80 (0.45) | −0.20 |
| | Functionality | 7.40 (0.55) | 8.00 (0.00) | **+0.60** |
| | Willingness | 8.20 (0.45) | 8.00 (0.00) | −0.20 |
| | **Total (/30)** | **23.60 (0.89)** | **23.80 (0.45)** | **+0.20** |
| **Gem Match** | Engagement | 5.80 (0.84) | 6.40 (0.55) | **+0.60** |
| | Functionality | 6.80 (0.45) | 7.00 (0.00) | +0.20 |
| | Willingness | 4.80 (0.84) | 5.60 (0.55) | **+0.80** |
| | **Total (/30)** | **17.40 (1.95)** | **19.00 (1.00)** | **+1.60** |
| **2048** | Engagement | 7.60 (0.55) | 8.00 (0.00) | +0.40 |
| | Functionality | 7.20 (1.30) | 7.40 (0.55) | +0.20 |
| | Willingness | 7.60 (0.55) | 8.00 (0.00) | +0.40 |
| | **Total (/30)** | **22.40 (2.30)** | **23.40 (0.55)** | **+1.00** |
| **Retroban** | Engagement | 7.00 (1.22) | 6.60 (2.07) | −0.40 |
| | Functionality | 6.60 (0.55) | 6.40 (1.14) | −0.20 |
| | Willingness | 7.00 (1.22) | 6.60 (2.07) | −0.40 |
| | **Total (/30)** | **20.60 (2.70)** | **19.60 (5.13)** | **−1.00** |

---

## 4. Human–AI Comparison

| Game | Human Diff (/30) | AI Diff (/30) | Summary |
| :--- | :---: | :---: | :--- |
| **Water Sort** | **+3.33** (6/6 up) | +0.20 | Same direction; clear human gain, tiny AI gain (Functionality +0.60, high baseline). |
| **Gem Match** | +0.17 (3 up, 3 down) | **+1.60** | Largest AI gain; flat, split human ratings. |
| **2048** | −0.50 (3 up, 1 tie, 2 down) | +1.00 | Opposite signs; human mean pulled down by `P2` (−7), while AI leaned positive. |
| **Retroban** | +0.83 (3 up, 3 tie) | −1.00 | Opposite signs; AI pulled down by one 11/30 outlier. |

- **Functionality pros & cons observed in AI logs:** *Water Sort* logs praised the green valid-target highlights and bouncing downward arrows in the modified build (lifting Functionality to 8.00/10) while noting minor UI/click-targeting quirks; *Gem Match* logs praised the staggered cascades, floating `+score` popups, and combo badges in the modified build while consistently noting the lack of drag-to-swap and occasional viewport clipping; *2048* logs noted clearer instructions in the modified build while flagging missing slide animations; *Retroban* logs praised responsive arrow/undo controls, while only 1 of 5 modified runs triggered and noted the corner-deadlock warning within 20 moves.
- **Agreements:** Both groups leaned positive on **Water Sort** (AI logs explicitly noted the green highlights and downward target arrows, lifting AI Functionality by +0.60 to a ceiling of 8.00/10) and **Gem Match** (directionally positive in both, though much larger for AI). Both also ranked **2048** and **Water Sort** above **Gem Match** and **Retroban**.
- **Differences:** AI gave much higher, tighter scores overall (mean total 21.00 Original / 21.45 Modified vs. 13.88 / 14.83 for humans), leaving little headroom to reflect large human gains like Water Sort (+3.33). On **Gem Match**, AI rewarded the visual/audio effects (+1.60), while humans were split (+0.17). On **2048**, AI improved by +1.00, while humans averaged −0.50 due to `P2`'s −7 drop (the other 5 humans averaged +0.80). On **Retroban**, humans leaned slightly positive (+0.83), while AI averaged −1.00 due to Modified Trial 3 (11/30), where the agent mistakenly thought Level 1 was unsolvable (without that trial, the other 4 modified runs averaged 21.75).
- **Small effects:** Given the small samples, **Gem Match (Human +0.17)**, **2048 (Human −0.50, AI +1.00)**, **Water Sort (AI +0.20)**, and **Retroban (Human +0.83, AI −1.00)** are small relative to variability and should be read descriptively. Only the **human improvement on Water Sort** (+3.33, 6/6 positive) was consistent across all players.

---

## 5. Limitations

- **Small sample size:** With 6 humans per game and 5 AI trials per build, a single outlier (`P2` at −7 on 2048; AI Trial 3 at 11/30 on Retroban) can swing the mean.
- **20-move cap:** Short AI runs limited exposure to conditional features—only 1 of 5 Modified Retroban logs even mentioned the deadlock feature.
- **Shared browser state:** Persistent `localStorage` on `127.0.0.1:8081` carried saved levels/best scores across some AI trials.
- **High AI baseline & single model:** Gemini 4 Hydrogen (Low) clustered around 7–8/10, compressing A/B differences; other models may behave differently.

*Participant full names (`P1`–`P6`) are omitted from this report and the packaged CSV and entered separately in the course Google Form.*
