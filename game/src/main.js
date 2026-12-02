// Compound Smith's boot and loop: the screens, the round timer, and the
// screenshot scenes. In normal play the timer ticks once a second while a
// round is live; with ?shot=howto|play|end (and &seed=N) the named scene is
// staged instead, painted twice, and window.__shotReady is set for a shot.
import { SCREEN_END, SCREEN_PLAY, advanceRound, tickTimer } from './state.js';
import { createSeededRandom } from './words.js';
import { renderGame, renderTitle } from './render.js';
import { createControls } from './input.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'compound-smith-best';
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const root = document.getElementById('app');
const status = document.getElementById('status');
let timerId = null;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

/** Repaint after a state change, restart the timer, and announce the screen. */
function refresh(game, announce) {
  renderGame(root, game);
  renderTitle(game);
  if (announce) status.textContent = announce;
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
  if (game.screen === SCREEN_PLAY && !game.round.solved) {
    timerId = window.setInterval(() => {
      if (tickTimer(game)) {
        refresh(game, `Time's up! The word was ${game.round.entry.word}.`);
        window.setTimeout(() => {
          advanceRound(game, createSeededRandom(Date.now() % 2147483647));
          refresh(game, null);
        }, 2600);
      } else {
        renderGame(root, game);
      }
    }, 1000);
  }
  if (game.screen === SCREEN_END && game.score > readBest()) saveBest(game.score);
}

function runShot(name) {
  const game = stageShot(name, seed);
  if (game.screen === SCREEN_END && game.score > readBest()) saveBest(game.score);
  let painted = 0;
  function paint() {
    renderGame(root, game);
    renderTitle(game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const controls = createControls(root, (game) => {
    let announce = null;
    if (game.screen === SCREEN_PLAY && game.feedback) announce = game.feedback.text;
    else if (game.screen === SCREEN_END) announce = `Game over. Score ${game.score}.`;
    else if (game.screen === SCREEN_PLAY) announce = `Round ${game.roundIndex + 1}. ${game.round.entry.clue}`;
    refresh(game, announce);
  });
  // A handle for automated checks (and nothing else): lets a test read the
  // game state without touching the page's own controls.
  window.__compoundSmith = controls;
  refresh(controls.getGame(), 'Compound Smith. Read the riddle, forge the word.');
  document.addEventListener('visibilitychange', () => {
    // Leaving the tab pauses the clock rather than letting a round run unseen.
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    } else if (document.hidden === false) {
      refresh(controls.getGame(), null);
    }
  });
}

if (shot) runShot(shot);
else runGame();
