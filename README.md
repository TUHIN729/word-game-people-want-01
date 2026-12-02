# word-game-people-want-01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/TUHIN729/word-game-people-want-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/TUHIN729/word-game-people-want-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Compound Smith** — a word-forging game. Every answer is two plain words welded into one. Read the riddle, then forge the weld from a shuffled letter rack before the clock runs out.

## How to run

Serve `game/` with any static server and open `index.html` in desktop Chrome. No install, no network:

```sh
node serve.ts
# open http://localhost:8080
```

## Rules

- 10 rounds. Each round shows a riddle for a compound word (e.g. “a tiny light that flies through the night”) and a rack of that word's letters, shuffled.
- Click letter tiles — or just type — to fill the answer slots in order, then press **FORGE** (or Enter) to weld your letters.
- A right weld scores 100 points plus 2 per second left on the 30-second clock, plus a streak bonus of 10 per round in a row. A wrong weld costs 25 points and clears the slots so you can try again.
- Stuck? **Hint** reveals the next letter for −30 points.
- When time runs out, the answer is revealed and the game moves on. The end screen gives your score, words forged, best streak, and a smith's rank from First-Day Smith to Master Smith.

## Controls

- Mouse: click letter tiles and buttons.
- Keyboard: type letters, Backspace takes a letter back, Enter forges, ? hints, Space/Enter starts.

## The wordplay

The twist is the weld itself: you are not guessing a word, you are rebuilding it from its two halves. The riddle never names either half, and every solved round shows the weld — FIRE + FLY = FIREFLY — so each round teaches a new compound. 36 original riddle-clues, all written for this game.

<sub>Entered on [make.fun](https://make.fun/?ref=TUHIN729&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
