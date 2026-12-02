// The screenshot scenes behind ?shot=howto|play|end. Each one plays the real
// rules forward from a fresh game with a fixed seed, so the frame is what a
// short game really looks like and the same seed always gives the same frame.
import {
  SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY, advanceRound, createGame,
  forgeWord, placeLetter, tickTimer, useHint,
} from './state.js';
import { createSeededRandom } from './words.js';

/** Place the first `count` letters of the round's answer, from the rack. */
function placeAnswerPrefix(game, count) {
  const word = game.round.entry.word;
  for (let index = 0; index < count; index += 1) {
    const letter = word[index];
    const rackIndex = game.round.rack.findIndex((tile, at) => tile === letter && !game.round.usedRack[at]);
    if (rackIndex === -1) break;
    placeLetter(game, rackIndex);
  }
}

/**
 * Stage the named scene on a fresh game and return it. Unknown names stage
 * the how-to screen. The timer is frozen in shot mode (main.js never ticks
 * it there), so the play scene keeps its seconds on display.
 */
export function stageShot(name, seed) {
  const random = createSeededRandom(seed);
  const game = createGame(random);
  if (name === 'play') {
    game.screen = SCREEN_PLAY;
    game.score = 245;
    game.streak = 2;
    placeAnswerPrefix(game, 3);
    useHint(game);
    game.round.timeLeft = 24;
    return game;
  }
  if (name === 'end') {
    game.screen = SCREEN_PLAY;
    // Play five rounds out for real: solve each one, then let the rest lapse,
    // so the end screen's tally is earned, not typed in.
    for (let round = 0; round < 5; round += 1) {
      placeAnswerPrefix(game, game.round.entry.word.length);
      forgeWord(game);
      if (round < 4) advanceRound(game, random);
    }
    // The last five rounds run out of time, one tick at a time.
    for (let round = 0; round < 5; round += 1) {
      while (!game.round.solved) tickTimer(game);
      if (round < 4) advanceRound(game, random);
    }
    game.screen = SCREEN_END;
    return game;
  }
  game.screen = SCREEN_HOWTO;
  return game;
}
