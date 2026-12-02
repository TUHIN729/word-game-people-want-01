// Compound Smith's controls: mouse clicks on tiles and buttons, and the
// keyboard — type letters, Backspace takes one back, Enter forges, H hints.
import {
  SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY, advanceRound, clearPlaced,
  createGame, forgeWord, placeLetter, takeBackLetter, typeLetter, useHint,
} from './state.js';
import { createSeededRandom } from './words.js';

/**
 * Wire the game's controls to the page. `onChange` runs after every action
 * that changes what the player sees, so the caller can repaint and retime.
 * Returns a small handle the caller uses to start rounds and read the game.
 */
export function createControls(root, onChange) {
  let game = createGame(createSeededRandom(Date.now() % 2147483647));
  let random = createSeededRandom(Date.now() % 2147483647);

  function freshGame() {
    random = createSeededRandom(Date.now() % 2147483647);
    game = createGame(random);
    onChange(game);
  }

  function startGame() {
    game.screen = SCREEN_PLAY;
    onChange(game);
  }

  function nextRound() {
    advanceRound(game, random);
    onChange(game);
  }

  function handleAction(action, detail) {
    if (action === 'start' && game.screen === SCREEN_HOWTO) startGame();
    else if (action === 'again' && game.screen === SCREEN_END) freshGame();
    else if (action === 'next' && game.screen === SCREEN_PLAY && game.round.solved) nextRound();
    else if (action === 'forge' && game.screen === SCREEN_PLAY) {
      if (forgeWord(game) !== 'incomplete') onChange(game);
    } else if (action === 'hint' && game.screen === SCREEN_PLAY) {
      if (useHint(game) !== null) onChange(game);
    } else if (action === 'clear' && game.screen === SCREEN_PLAY) {
      clearPlaced(game);
      onChange(game);
    } else if (action === 'tile' && game.screen === SCREEN_PLAY) {
      if (placeLetter(game, detail)) onChange(game);
    }
  }

  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action], [data-rack]');
    if (!button) return;
    if (button.dataset.rack !== undefined) handleAction('tile', Number(button.dataset.rack));
    else handleAction(button.dataset.action, undefined);
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (game.screen === SCREEN_HOWTO && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      startGame();
      return;
    }
    if (game.screen === SCREEN_END && event.key === 'Enter') {
      freshGame();
      return;
    }
    if (game.screen !== SCREEN_PLAY) return;
    if (/^[a-zA-Z]$/.test(event.key)) {
      if (typeLetter(game, event.key)) onChange(game);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      if (takeBackLetter(game)) onChange(game);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (forgeWord(game) !== 'incomplete') onChange(game);
    } else if (event.key === '?') {
      // '?' hints: 'h' is a letter too, so it types like any other letter.
      if (useHint(game) !== null) onChange(game);
    }
  });

  return {
    getGame() {
      return game;
    },
    setGame(nextGame, nextRandom) {
      game = nextGame;
      random = nextRandom;
    },
    startGame,
    freshGame,
  };
}
