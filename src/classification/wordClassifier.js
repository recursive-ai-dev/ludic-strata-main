import { STOP_WORDS } from '../constants/stopWords.js';
import { getRng } from '../prng/rngInstance.js';

/**
 * Word classification utility using regex patterns and heuristics.
 * Categorizes words by part of speech, emotion valence, and content status.
 */
export const WordClassifier = {
  nounPatterns: /(?:ness|ment|tion|sion|ity|ance|ence|ism|ist|dom|ship|ure|age|ery|ling)$/i,
  verbPatterns: /(?:ing|ize|ify|ate|ens|ish|en)$/i,
  adjPatterns: /(?:ous|ive|ful|less|ish|like|able|ible|al|ial|ent|ant|ic|tic)$/i,
  advPatterns: /(?:ly|ward|wise|ways)$/i,
  negPatterns: /^(?:no|not|never|nothing|nobody|nowhere|neither|nor|none|don't|doesn't|didn't|won't|wouldn't|can't|couldn't|shouldn't|isn't|aren't|wasn't|weren't)$/i,
  questionPatterns: /^(?:who|what|when|where|why|how|which|whose|whom)$/i,
  intensityWords: /^(?:very|extremely|incredibly|absolutely|utterly|completely|totally|really|truly|deeply|vastly|immensely|terribly|awfully|desperately|fiercely|wildly|madly|furiously|violently)$/i,
  emotionPositive: /(?:love|joy|happy|hope|light|bright|warm|peace|calm|gentle|kind|sweet|soft|good|great|wonder|beauty|dream|laugh|smile|glow|bloom|sing|dance|free|alive|sacred|pure|grace)/i,
  emotionNegative: /(?:hate|fear|dark|cold|dead|pain|loss|grief|rage|anger|bitter|cruel|harsh|bleed|break|burn|fall|drown|empty|hollow|void|ash|dust|ruin|decay|rot|wither|fade|dread|doom|suffer|wound|scar|tear|shatter)/i,

  /**
 * Classifies a word into a part of speech category.
 * @param {string} word - The word to classify
 * @param {Object} [rng] - Optional random number generator with chance() method
 * @returns {string} The classification category (noun, verb, adjective, etc.)
 */
  classify(word, rng) {
    if (typeof word !== 'string') return 'particle';
    const w = word.toLowerCase().replace(/[^a-z']/g, '');
    if (w.length < 2) return 'particle';
    if (this.negPatterns.test(w)) return 'negation';
    if (this.questionPatterns.test(w)) return 'question';
    if (this.intensityWords.test(w)) return 'intensifier';
    if (this.advPatterns.test(w)) return 'adverb';
    if (this.adjPatterns.test(w)) return 'adjective';
    if (this.verbPatterns.test(w)) return 'verb';
    if (this.nounPatterns.test(w)) return 'noun';
    if (w.length <= 3) return 'particle';
    if (w.length <= 5) return (rng || getRng()).chance(0.6) ? 'verb' : 'noun';
    return (rng || getRng()).chance(0.5) ? 'noun' : 'adjective';
  },

  /**
 * Determines the emotional valence (positive/negative) of a word.
 * @param {string} word - The word to evaluate
 * @returns {number} 1 for positive, -1 for negative, 0 for neutral
 */
  getValence(word) {
    if (this.emotionPositive.test(word)) return 1;
    if (this.emotionNegative.test(word)) return -1;
    return 0;
  },

  /**
 * Checks if a word is a content word (not a stop word).
 * @param {string} word - The word to check
 * @returns {boolean} True if the word is a content word
 */
  isContentWord(word) {
    return !STOP_WORDS.has(word.toLowerCase()) && word.length > 2;
  },

  /**
 * Returns all possible classification categories.
 * @returns {string[]} Array of all classification category names
 */
  getAllClassifications() {
    return ['particle', 'negation', 'question', 'intensifier', 'adverb', 'adjective', 'verb', 'noun'];
  },

  /**
 * Returns information about the regex patterns used for classification.
 * @returns {Object} Object mapping pattern names to their regex patterns
 */
  getPatternInfo() {
    return {
      nounPatterns: this.nounPatterns,
      verbPatterns: this.verbPatterns,
      adjPatterns: this.adjPatterns,
      advPatterns: this.advPatterns,
      negPatterns: this.negPatterns,
      questionPatterns: this.questionPatterns,
      intensityWords: this.intensityWords,
      emotionPositive: this.emotionPositive,
      emotionNegative: this.emotionNegative
    };
  }
};
