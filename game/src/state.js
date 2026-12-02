// Compound Smith's rules, kept in one place: rounds, timer, scoring and ranks.
// The state machine moves: howto -> play -> (round feedback) -> end.
import { makeRack, pickWords } from './words.js';

export const ROUNDS_PER_GAME = 10;
export const SECONDS_PER_ROUND = 30;
export const BASE_POINTS = 100;
export const TIME_BONUS_PER_SECOND = 2;
export const STREAK_BONUS_PER_STEP = 10;
export const HINT_COST = 30;
export const WRONG_GUESS_COST = 25;

export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** The rank a smith earns from a final score out of a perfect 10-round game. */
export function rankForScore(score, maxScore) {
  const share = maxScore > 0 ? score / maxScore : 0;
  if (share >= 0.85) return { title: 'Master Smith', blurb: 'Every weld held. The forge salutes you.' };
  if (share >= 0.6) return { title: 'Journeyman Smith', blurb: 'Strong work — a few welds still cooling.' };
  if (share >= 0.35) return { title: 'Apprentice Smith', blurb: 'You can smell the forge now. Keep hammering.' };
  return { title: 'First-Day Smith', blurb: 'The anvil is warm. Try again — the words will come.' };
}

/** A fresh game: 10 words picked with `random`, first round staged, timer full. */
export function createGame(random) {
  const words = pickWords(ROUNDS_PER_GAME, random);
  const game = {
    screen: SCREEN_HOWTO,
    words,
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    hintsUsed: 0,
    round: null,
    feedback: null,
    finishedAt: null,
  };
  stageRound(game, random);
  return game;
}

/** Set up `game.round` for the current round index from its word and a rack. */
export function stageRound(game, random) {
  const entry = game.words[game.roundIndex];
  game.round = {
    entry,
    rack: makeRack(entry.word, random),
    placed: [],
    usedRack: new Array(entry.word.length).fill(false),
    timeLeft: SECONDS_PER_ROUND,
    hintsRevealed: 0,
    attempts: 0,
    solved: false,
  };
  game.feedback = null;
}

/** The letters the player has placed so far, as one string. */
export function placedWord(game) {
  return game.round.placed.join('');
}

/** Place the rack tile at `rackIndex` into the next empty answer slot. */
export function placeLetter(game, rackIndex) {
  const round = game.round;
  if (game.screen !== SCREEN_PLAY || round.solved || round.usedRack[rackIndex]) return false;
  if (round.placed.length >= round.entry.word.length) return false;
  round.usedRack[rackIndex] = true;
  round.placed.push(round.rack[rackIndex]);
  return true;
}

/** Take the last placed letter back to its rack tile. */
export function takeBackLetter(game) {
  const round = game.round;
  if (game.screen !== SCREEN_PLAY || round.solved || round.placed.length === 0) return false;
  const letter = round.placed.pop();
  const rackIndex = round.usedRack.findIndex((used, index) => used && round.rack[index] === letter);
  if (rackIndex !== -1) round.usedRack[rackIndex] = false;
  return true;
}

/** Clear every placed letter back to the rack. */
export function clearPlaced(game) {
  while (takeBackLetter(game)) { /* each call takes one letter back */ }
}

/** Type a letter straight from the keyboard: use the first free matching tile. */
export function typeLetter(game, letter) {
  const round = game.round;
  const upper = letter.toUpperCase();
  const rackIndex = round.rack.findIndex((tile, index) => tile === upper && !round.usedRack[index]);
  if (rackIndex === -1) return false;
  return placeLetter(game, rackIndex);
}

/**
 * A hint reveals the next unfilled letter of the answer in place, for HINT_COST
 * points, and marks its rack tile used. Returns the revealed letter or null.
 */
export function useHint(game) {
  const round = game.round;
  if (game.screen !== SCREEN_PLAY || round.solved) return null;
  if (round.placed.length >= round.entry.word.length) return null;
  const next = round.entry.word[round.placed.length];
  const rackIndex = round.rack.findIndex((tile, index) => tile === next && !round.usedRack[index]);
  if (rackIndex === -1) return null;
  round.usedRack[rackIndex] = true;
  round.placed.push(next);
  round.hintsRevealed += 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - HINT_COST);
  game.feedback = { kind: 'hint', text: `Hint: the next letter is ${next} (−${HINT_COST} points).`, points: -HINT_COST };
  return next;
}

/** Points for solving a round with `timeLeft` seconds spare and a `streak`. */
export function pointsForRound(timeLeft, streak) {
  return BASE_POINTS + Math.round(timeLeft) * TIME_BONUS_PER_SECOND + streak * STREAK_BONUS_PER_STEP;
}

/**
 * Judge the placed letters. A full correct word scores and ends the round;
 * a wrong full word costs WRONG_GUESS_COST and clears the slots to try again.
 * Returns 'incomplete' | 'correct' | 'wrong'.
 */
export function forgeWord(game) {
  const round = game.round;
  if (game.screen !== SCREEN_PLAY || round.solved) return 'incomplete';
  if (round.placed.length < round.entry.word.length) return 'incomplete';
  round.attempts += 1;
  if (placedWord(game) === round.entry.word) {
    round.solved = true;
    const earned = pointsForRound(round.timeLeft, game.streak);
    game.score += earned;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.correctCount += 1;
    game.feedback = {
      kind: 'correct',
      text: `FORGED! ${round.entry.parts.join(' + ')} = ${round.entry.word}`,
      points: earned,
    };
    return 'correct';
  }
  game.score = Math.max(0, game.score - WRONG_GUESS_COST);
  game.streak = 0;
  game.feedback = { kind: 'wrong', text: `Not quite — that weld didn't hold. −${WRONG_GUESS_COST} points, try again!`, points: -WRONG_GUESS_COST };
  clearPlaced(game);
  return 'wrong';
}

/** Move on to the next round, or to the end screen when the last is done. */
export function advanceRound(game, random) {
  if (game.roundIndex + 1 >= ROUNDS_PER_GAME) {
    game.screen = SCREEN_END;
    game.finishedAt = Date.now();
    return false;
  }
  game.roundIndex += 1;
  stageRound(game, random);
  return true;
}

/** One second of the round timer. Returns true when the round just ran out. */
export function tickTimer(game) {
  const round = game.round;
  if (game.screen !== SCREEN_PLAY || round.solved) return false;
  round.timeLeft = Math.max(0, round.timeLeft - 1);
  if (round.timeLeft === 0) {
    game.streak = 0;
    game.feedback = { kind: 'timeout', text: `Time's up! The word was ${round.entry.word} — ${round.entry.parts.join(' + ')}.`, points: 0 };
    round.solved = true;
    return true;
  }
  return false;
}

/** The highest score a perfect game could reach (for the rank share). */
export function maxPossibleScore() {
  let total = 0;
  for (let streak = 0; streak < ROUNDS_PER_GAME; streak += 1) {
    total += pointsForRound(SECONDS_PER_ROUND, streak);
  }
  return total;
}
