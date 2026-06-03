import { WordClassifier } from '../classification/wordClassifier.js';

const DECAY_RATE = 0.92;
const ACCRETE_RATE = 0.15;
const MAX_VOCABULARY = 2000;
const MAX_TIMESTAMP_HISTORY = 20;
const VELOCITY_WINDOW_MS = 10000;
const VELOCITY_NORMALIZER = 5;
const MAX_HISTORY = 50;
const PRUNE_PERCENTAGE = 0.2;
const REPEAT_FREQUENCY_CAP = 5;
const PERSONAL_PRONOUNS_REGEX = /^(i|me|my|mine|myself|we|us|our|ours|you|your|yours)$/;

/**
 * SignalAccretionUnit analyzes text input to track linguistic pressures and patterns.
 * Maintains word frequency, input history, and calculates pressure metrics including
 * exploration, aggression, contemplation, resistance, attachment, entropy, velocity, and weight.
 */
export class SignalAccretionUnit {
  constructor() {
    this.pressures = {
      exploration: 0, aggression: 0, contemplation: 0, resistance: 0,
      attachment: 0, entropy: 0, velocity: 0, weight: 0
    };
    this.history = [];
    this.wordFrequency = new Map();
    this.totalWords = 0;
    this.inputTimestamps = [];
  }

  /**
   * Process input text and update pressure metrics.
   * @param {string} input - The text input to analyze
   * @returns {Object} Analysis object containing word counts, linguistic features, and timestamp
   * @throws {TypeError} If input is not a string
   */
  ingest(input) {
    if (typeof input !== 'string') {
      throw new TypeError('Input must be a string');
    }

    const now = Date.now();
    this.inputTimestamps.push(now);
    if (this.inputTimestamps.length > MAX_TIMESTAMP_HISTORY) {
      this.inputTimestamps = this.inputTimestamps.slice(-MAX_TIMESTAMP_HISTORY);
    }

    const words = input.trim().split(/\s+/).filter(w => w.length > 0);
    const cleanWords = words.map(w => w.toLowerCase().replace(/[^a-z']/g, '')).filter(w => w.length > 0);
    const wordCount = cleanWords.length;
    const safeWordCount = Math.max(wordCount, 1);

    const contentWords = cleanWords.filter(w => WordClassifier.isContentWord(w));
    const uniqueWords = new Set(cleanWords);
    const uniqueRatio = uniqueWords.size / safeWordCount;
    const totalLength = cleanWords.reduce((s, w) => s + w.length, 0);
    const avgWordLength = totalLength / safeWordCount;
    const valence = cleanWords.reduce((s, w) => s + WordClassifier.getValence(w), 0);
    const phoneticWeight = cleanWords.reduce((s, w) => s + WordClassifier.getPhoneticWeight(w), 0) / safeWordCount;

    const analysis = {
      raw: input,
      words,
      cleanWords,
      contentWords,
      wordCount: words.length,
      charCount: input.length,
      questionMarks: (input.match(/\?/g) || []).length,
      exclamations: (input.match(/!/g) || []).length,
      ellipses: (input.match(/\.\.\./g) || []).length,
      allCaps: words.filter(w => w === w.toUpperCase() && w.length > 1).length,
      negations: cleanWords.filter(w => WordClassifier.negPatterns.test(w)).length,
      questions: cleanWords.filter(w => WordClassifier.questionPatterns.test(w)).length,
      avgWordLength,
      uniqueRatio,
      valence,
      phoneticWeight,
      personalPronouns: cleanWords.filter(w => PERSONAL_PRONOUNS_REGEX.test(w)).length,
      timestamp: now
    };

    cleanWords.forEach(w => {
      this.wordFrequency.set(w, (this.wordFrequency.get(w) || 0) + 1);
      this.totalWords++;
    });

    if (this.wordFrequency.size > MAX_VOCABULARY) {
      const entries = [...this.wordFrequency.entries()];
      entries.sort((a, b) => a[1] - b[1]);
      const pruneCount = Math.floor(MAX_VOCABULARY * PRUNE_PERCENTAGE);
      for (let i = 0; i < pruneCount && i < entries.length; i++) {
        this.wordFrequency.delete(entries[i][0]);
      }
    }

    const recentInputs = this.inputTimestamps.filter(t => now - t < VELOCITY_WINDOW_MS).length;
    const velocity = Math.min(recentInputs / VELOCITY_NORMALIZER, 1);

    for (const key in this.pressures) {
      this.pressures[key] *= DECAY_RATE;
    }

    const a = ACCRETE_RATE;
    this.pressures.exploration += a * (analysis.questionMarks * 0.3 + analysis.questions * 0.2 + Math.min(analysis.wordCount / 15, 1) * 0.2 + analysis.uniqueRatio * 0.3);
    this.pressures.aggression += a * (analysis.exclamations * 0.3 + analysis.allCaps * 0.2 + (analysis.wordCount < 4 ? 0.2 : 0) + analysis.phoneticWeight * 0.3);
    this.pressures.contemplation += a * (Math.min(analysis.avgWordLength / 8, 1) * 0.4 + analysis.ellipses * 0.3 + (analysis.wordCount > 6 && analysis.wordCount < 25 ? 0.3 : 0));
    this.pressures.resistance += a * (analysis.negations * 0.4 + (analysis.wordCount === 1 && analysis.negations > 0 ? 0.4 : 0) + (analysis.valence < 0 ? Math.abs(analysis.valence) * 0.15 : 0));

    const repeatScore = cleanWords.reduce((s, w) => {
      const freq = this.wordFrequency.get(w) || 0;
      return s + Math.min(freq / REPEAT_FREQUENCY_CAP, 1);
    }, 0) / safeWordCount;
    this.pressures.attachment += a * (analysis.personalPronouns * 0.15 + repeatScore * 0.3 + Math.abs(analysis.valence) * 0.2);

    const novelWords = cleanWords.filter(w => (this.wordFrequency.get(w) || 0) <= 1).length;
    this.pressures.entropy += a * ((novelWords / safeWordCount) * 0.5 + (1 - uniqueRatio) * -0.1 + (analysis.charCount > 100 ? 0.2 : 0));
    this.pressures.velocity = velocity;
    this.pressures.weight += a * (Math.abs(analysis.valence) * 0.4 + analysis.exclamations * 0.2 + analysis.allCaps * 0.2);

    for (const key in this.pressures) this.pressures[key] = Math.max(0, Math.min(1, this.pressures[key]));

    this.history.push(analysis);
    if (this.history.length > MAX_HISTORY) {
      this.history.shift();
    }
    return analysis;
  }

  /**
   * Get current pressure values (cloned to prevent mutation).
   * @returns {Object} Object containing all pressure metrics (0-1 range)
   */
  getPressures() {
    return { ...this.pressures };
  }

  /**
   * Get the current word frequency map.
   * @returns {Map} Map of words to their occurrence counts
   */
  getVocabulary() {
    return this.wordFrequency;
  }

  /**
   * Get unique content words from recent inputs.
   * @param {number} n - Maximum number of words to return (default: 30)
   * @returns {Array<string>} Array of unique content words from recent history
   */
  getRecentWords(n = 30) {
    const recent = this.history.slice(-5);
    const words = [];
    for (const h of recent) {
      words.push(...h.contentWords);
    }
    return [...new Set(words)].slice(-n);
  }

  /**
   * Get most frequent content words.
   * @param {number} n - Number of top words to return (default: 10)
   * @returns {Array<string>} Array of most frequent content words, sorted by frequency
   */
  getTopWords(n = 10) {
    return [...this.wordFrequency.entries()]
      .filter(e => WordClassifier.isContentWord(e[0]))
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(e => e[0]);
  }

  /**
   * Get the total number of inputs processed.
   * @returns {number} Count of processed inputs
   */
  getInputCount() {
    return this.history.length;
  }

  /**
   * Serialize the current state for persistence.
   * @returns {Object} Serialized state containing pressures, vocabulary, and recent history
   */
  serialize() {
    return {
      pressures: { ...this.pressures },
      wordFrequency: [...this.wordFrequency.entries()],
      totalWords: this.totalWords,
      historyLen: this.history.length,
      recentHistory: this.history.slice(-10).map(h => ({
        raw: h.raw,
        contentWords: h.contentWords,
        valence: h.valence,
        wordCount: h.wordCount
      }))
    };
  }

  /**
   * Restore state from serialized data.
   * @param {Object} data - Serialized state object from serialize()
   */
  deserialize(data) {
    if (!data) return;
    if (data.pressures) {
      Object.assign(this.pressures, data.pressures);
    }
    if (Array.isArray(data.wordFrequency)) {
      this.wordFrequency = new Map(data.wordFrequency);
    }
    if (typeof data.totalWords === 'number') {
      this.totalWords = data.totalWords;
    }
    if (Array.isArray(data.recentHistory)) {
      this.history = data.recentHistory.slice();
    }
  }
}
