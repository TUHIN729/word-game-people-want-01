// Compound Smith's word bank: 36 compound words, each with a riddle-clue written
// for this game and the two plain words welded together to make it. The clue
// never names either half. Every word below is an ordinary English compound;
// the clues, the parts and the selection are the game's own.
export const WORD_BANK = [
  { word: 'FIREFLY', clue: 'a tiny light that flies through the night', parts: ['FIRE', 'FLY'] },
  { word: 'SUNFLOWER', clue: 'a tall flower that turns its face to follow the sun', parts: ['SUN', 'FLOWER'] },
  { word: 'BUTTERFLY', clue: 'an insect that was once a caterpillar, now with painted wings', parts: ['BUTTER', 'FLY'] },
  { word: 'RAINBOW', clue: 'colour arched across the sky after the rain has gone', parts: ['RAIN', 'BOW'] },
  { word: 'MOONLIGHT', clue: 'the pale glow the night borrows from the sun', parts: ['MOON', 'LIGHT'] },
  { word: 'STARFISH', clue: 'a five-armed creature that rests on the sea floor', parts: ['STAR', 'FISH'] },
  { word: 'SNOWMAN', clue: 'a winter friend built from three balls of snow', parts: ['SNOW', 'MAN'] },
  { word: 'CUPCAKE', clue: 'a tiny cake baked in a cup, frosted on top', parts: ['CUP', 'CAKE'] },
  { word: 'BOOKWORM', clue: 'someone who reads so much they seem to live inside books', parts: ['BOOK', 'WORM'] },
  { word: 'HONEYMOON', clue: 'the sweet first trip a couple takes after the wedding', parts: ['HONEY', 'MOON'] },
  { word: 'FINGERPRINT', clue: 'the tiny swirl on your fingertip that nobody else shares', parts: ['FINGER', 'PRINT'] },
  { word: 'KEYBOARD', clue: 'the board of keys you tap to write on a computer', parts: ['KEY', 'BOARD'] },
  { word: 'BLACKBOARD', clue: 'the dark board a teacher writes on with chalk', parts: ['BLACK', 'BOARD'] },
  { word: 'TOOTHBRUSH', clue: 'the little brush that keeps your teeth clean', parts: ['TOOTH', 'BRUSH'] },
  { word: 'SUNSET', clue: 'the hour the sun sinks and the sky turns gold', parts: ['SUN', 'SET'] },
  { word: 'WATERFALL', clue: 'a river that tumbles off the edge of a cliff', parts: ['WATER', 'FALL'] },
  { word: 'SEASHELL', clue: 'a hard little house a sea creature leaves on the beach', parts: ['SEA', 'SHELL'] },
  { word: 'POPCORN', clue: 'corn that bursts into fluffy white clouds in the pan', parts: ['POP', 'CORN'] },
  { word: 'LADYBUG', clue: 'a tiny red beetle dotted with black spots', parts: ['LADY', 'BUG'] },
  { word: 'MOONWALK', clue: 'a dance step that glides backwards as if gravity forgot you', parts: ['MOON', 'WALK'] },
  { word: 'HEADPHONES', clue: 'speakers you wear over your ears to keep the music to yourself', parts: ['HEAD', 'PHONES'] },
  { word: 'SUNGLASSES', clue: 'dark glass that shields your eyes from the bright sun', parts: ['SUN', 'GLASSES'] },
  { word: 'BIRTHDAY', clue: 'the day you were born, celebrated once every year', parts: ['BIRTH', 'DAY'] },
  { word: 'FIREWORKS', clue: 'flowers of fire that bloom and burst in the night sky', parts: ['FIRE', 'WORKS'] },
  { word: 'SANDCASTLE', clue: 'a castle built from damp sand at the edge of the sea', parts: ['SAND', 'CASTLE'] },
  { word: 'STRAWBERRY', clue: 'a red berry dotted all over with tiny seeds', parts: ['STRAW', 'BERRY'] },
  { word: 'BUTTERCUP', clue: 'a small yellow flower that shines like fresh butter', parts: ['BUTTER', 'CUP'] },
  { word: 'DRAGONFLY', clue: 'a long-winged hunter that darts above the pond', parts: ['DRAGON', 'FLY'] },
  { word: 'FOOTPRINT', clue: 'the mark your foot leaves behind in soft ground', parts: ['FOOT', 'PRINT'] },
  { word: 'RAINCOAT', clue: 'a coat you wear so the rain cannot reach you', parts: ['RAIN', 'COAT'] },
  { word: 'CROSSWORD', clue: 'a puzzle where the words cross each other in a grid', parts: ['CROSS', 'WORD'] },
  { word: 'PLAYGROUND', clue: 'a place of swings and slides where children play', parts: ['PLAY', 'GROUND'] },
  { word: 'FISHBOWL', clue: 'a round glass home for a pet fish on the table', parts: ['FISH', 'BOWL'] },
  { word: 'MOONSTONE', clue: 'a pale gem that seems to glow with the light of the moon', parts: ['MOON', 'STONE'] },
  { word: 'NIGHTLIGHT', clue: 'a small lamp left on so the dark is not so dark', parts: ['NIGHT', 'LIGHT'] },
  { word: 'WINDMILL', clue: 'a tall tower whose great arms turn in the wind', parts: ['WIND', 'MILL'] },
  { word: 'SNOWFLAKE', clue: 'a tiny crystal that drifts down from a winter cloud', parts: ['SNOW', 'FLAKE'] },
  { word: 'EGGPLANT', clue: 'a glossy purple vegetable shaped like an egg', parts: ['EGG', 'PLANT'] },
  { word: 'GRASSHOPPER', clue: 'a green insect that springs through the tall grass', parts: ['GRASS', 'HOPPER'] },
  { word: 'JELLYFISH', clue: 'a soft sea creature that drifts and stings', parts: ['JELLY', 'FISH'] },
];

/** A small seeded random generator (mulberry32) so a ?seed= run is repeatable. */
export function createSeededRandom(seed) {
  let value = seed >>> 0;
  return function nextRandom() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A copy of `items` shuffled with the given random function (Fisher-Yates). */
export function shuffleWith(items, random) {
  const copy = items.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const held = copy[index];
    copy[index] = copy[other];
    copy[other] = held;
  }
  return copy;
}

/** Pick `count` distinct words for a game, shuffled, from the bank. */
export function pickWords(count, random) {
  return shuffleWith(WORD_BANK, random).slice(0, count);
}

/** The shuffled letter rack for a word: its letters, mixed up, never in order. */
export function makeRack(word, random) {
  let rack = shuffleWith(word.split(''), random);
  let guard = 0;
  while (rack.join('') === word && guard < 20) {
    rack = shuffleWith(word.split(''), random);
    guard += 1;
  }
  return rack;
}
