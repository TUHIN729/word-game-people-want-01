// Compound Smith's painter: turns the game state into the page a player sees.
// One render per screen — how-to, play, end — with big letters, the clue, the
// rack, the answer slots and the feedback a player reads at a glance.
import {
  ROUNDS_PER_GAME, SECONDS_PER_ROUND, HINT_COST, SCREEN_END, SCREEN_HOWTO,
  SCREEN_PLAY, maxPossibleScore, placedWord, rankForScore,
} from './state.js';

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function howtoHtml() {
  return `
  <section class="panel howto" aria-label="How to play">
    <p class="eyebrow">A WORD-FORGING GAME</p>
    <h1>⚒️ Compound Smith</h1>
    <p class="tagline">Every answer is <strong>two plain words welded into one</strong>. Read the riddle, then forge the weld from the letter rack.</p>
    <div class="example">
      <p class="clue-demo">“a tiny light that flies through the night”</p>
      <p class="weld-demo"><span class="part">FIRE</span><span class="plus">+</span><span class="part">FLY</span><span class="equals">=</span><span class="answer-word">FIREFLY</span></p>
    </div>
    <ol class="rules">
      <li><strong>Read the riddle.</strong> It never names either half of the word.</li>
      <li><strong>Click letter tiles</strong> — or just type — to fill the answer slots in order.</li>
      <li><strong>Press FORGE</strong> (or Enter) to weld your letters. A right weld scores; a wrong one costs ${25} points and clears the slots.</li>
      <li><strong>Beat the clock:</strong> ${SECONDS_PER_ROUND} seconds a round, ${ROUNDS_PER_GAME} rounds. Faster welds and streaks pay more.</li>
      <li><strong>Stuck?</strong> HINT reveals the next letter for −${HINT_COST} points.</li>
    </ol>
    <p class="twist"><strong>The twist:</strong> you are not guessing a word — you are rebuilding it from its two halves. Every round ends by showing the weld, so you learn a new compound each time.</p>
    <p class="controls"><strong>Controls:</strong> mouse — click tiles &amp; buttons · keyboard — type letters, Backspace takes a letter back, Enter forges, ? hints</p>
    <button class="big-button" data-action="start" type="button">Start forging — 10 rounds</button>
    <p class="foot">No install, no network. Best score is kept on this browser.</p>
  </section>`;
}

function rackHtml(game) {
  const round = game.round;
  return `<div class="rack" role="group" aria-label="Letter rack">${round.rack.map((letter, index) => `
    <button class="tile${round.usedRack[index] ? ' used' : ''}" data-rack="${index}" type="button" ${round.usedRack[index] || round.solved ? 'disabled' : ''} aria-label="letter ${letter}">${escapeHtml(letter)}</button>`).join('')}
  </div>`;
}

function slotsHtml(game) {
  const round = game.round;
  const word = round.entry.word;
  return `<div class="slots" aria-label="Your answer">${word.split('').map((letter, index) => {
    const placed = round.placed[index] ?? '';
    return `<span class="slot${placed ? ' filled' : ''}">${escapeHtml(placed)}</span>`;
  }).join('')}
  </div>`;
}

function feedbackHtml(game) {
  if (!game.feedback) return '<p class="feedback idle">Forge the word the riddle describes.</p>';
  const points = game.feedback.points > 0 ? ` +${game.feedback.points} pts` : game.feedback.points < 0 ? ` ${game.feedback.points} pts` : '';
  return `<p class="feedback ${game.feedback.kind}" role="status">${escapeHtml(game.feedback.text)}<strong>${points}</strong></p>`;
}

function playHtml(game) {
  const round = game.round;
  const lowTime = round.timeLeft <= 10 && !round.solved;
  const full = round.placed.length === round.entry.word.length;
  return `
  <section class="panel play" aria-label="Round ${game.roundIndex + 1} of ${ROUNDS_PER_GAME}">
    <header class="hud">
      <span class="hud-item">Round <strong>${game.roundIndex + 1} / ${ROUNDS_PER_GAME}</strong></span>
      <span class="hud-item">Score <strong>${game.score}</strong></span>
      <span class="hud-item">Streak <strong>🔥 ${game.streak}</strong></span>
      <span class="hud-item timer${lowTime ? ' low' : ''}">⏱ ${round.timeLeft}s</span>
    </header>
    <p class="clue-label">THE RIDDLE</p>
    <p class="clue">“${escapeHtml(round.entry.clue)}”</p>
    <p class="word-length">${round.entry.word.length} letters · two words welded into one</p>
    ${slotsHtml(game)}
    ${rackHtml(game)}
    <div class="actions">
      <button class="big-button forge" data-action="forge" type="button" ${full && !round.solved ? '' : 'disabled'}>⚒️ FORGE${full ? '' : ' (fill every slot)'}</button>
      <button class="small-button" data-action="hint" type="button" ${round.solved ? 'disabled' : ''}>💡 Hint −${HINT_COST}</button>
      <button class="small-button" data-action="clear" type="button" ${round.placed.length === 0 || round.solved ? 'disabled' : ''}>Clear</button>
    </div>
    ${feedbackHtml(game)}
    ${round.solved ? '<button class="big-button next" data-action="next" type="button">Next round →</button>' : ''}
    <p class="foot">Click tiles or type letters · Backspace takes one back · Enter forges</p>
  </section>`;
}

function endHtml(game) {
  const rank = rankForScore(game.score, maxPossibleScore());
  const best = Number.parseInt(window.localStorage.getItem('compound-smith-best') ?? '0', 10) || 0;
  return `
  <section class="panel end" aria-label="Game over">
    <p class="eyebrow">THE FORGE COOLS</p>
    <h1>Game over!</h1>
    <p class="final-score">Score <strong>${game.score}</strong></p>
    <p class="rank">🏅 ${escapeHtml(rank.title)}</p>
    <p class="rank-blurb">${escapeHtml(rank.blurb)}</p>
    <ul class="tally">
      <li><strong>${game.correctCount} / ${ROUNDS_PER_GAME}</strong> words forged</li>
      <li>Best streak <strong>🔥 ${game.bestStreak}</strong></li>
      <li>Hints used <strong>${game.hintsUsed}</strong></li>
      <li>Best score on this browser <strong>${Math.max(best, game.score)}</strong></li>
    </ul>
    <p class="twist">Every word you forged was two plain words welded into one — FIRE + FLY, SUN + FLOWER. That weld is the game.</p>
    <button class="big-button" data-action="again" type="button">Forge again</button>
    <p class="foot">Tip: a faster weld pays more — each spare second is worth 2 points, and every round in a row adds a streak bonus.</p>
  </section>`;
}

/** Paint the whole screen for the game's current state. */
export function renderGame(root, game) {
  if (game.screen === SCREEN_HOWTO) root.innerHTML = howtoHtml();
  else if (game.screen === SCREEN_PLAY) root.innerHTML = playHtml(game);
  else if (game.screen === SCREEN_END) root.innerHTML = endHtml(game);
}

/** The document title follows the game: score and round while playing. */
export function renderTitle(game) {
  if (game.screen === SCREEN_PLAY) {
    document.title = `Compound Smith — Round ${game.roundIndex + 1}/${ROUNDS_PER_GAME} · ${game.score} pts`;
  } else if (game.screen === SCREEN_END) {
    document.title = `Compound Smith — ${game.score} pts`;
  } else {
    document.title = 'Compound Smith — forge compound words';
  }
}
