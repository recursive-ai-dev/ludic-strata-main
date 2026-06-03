/**
 * Measures and regulates textual entropy by analyzing word diversity and length variance.
 * Maintains a sliding window of recent emissions to compute entropy metrics.
 */
export class EntropyClamp {
  /** @type {Array} */
  recentEmissions;
  /** @type {number} */
  maxHistory;
  /** @type {number} */
  targetEntropy;
  /** @type {number} */
  currentEntropy;
  /** @type {string} */
  lastDirective;

  /**
   * @param {Object} [config={}] - Configuration options
   * @param {number} [config.maxHistory=20] - Maximum number of emissions to track
   * @param {number} [config.targetEntropy=0.55] - Target entropy threshold
   */
  constructor(config = {}) {
    this.recentEmissions = [];
    this.maxHistory = config.maxHistory ?? 20;
    this.targetEntropy = config.targetEntropy ?? 0.55;
    this.currentEntropy = 0.5;
    this.lastDirective = 'neutral';
  }

  /**
   * Measures entropy of a new emission and updates internal state.
   * @param {Object} emission - The emission to measure
   * @param {string} [emission.text] - Text content of the emission
   * @returns {{entropy: number, directive: string}} Current entropy and regulatory directive
   */
  measure(emission) {
    if (!emission || typeof emission !== 'object') {
      return { entropy: this.currentEntropy, directive: this.lastDirective };
    }

    this.recentEmissions.push(emission);
    if (this.recentEmissions.length > this.maxHistory) this.recentEmissions.shift();

    if (this.recentEmissions.length < 3) {
      this.currentEntropy = 0.5;
      this.lastDirective = 'neutral';
      return { entropy: 0.5, directive: 'neutral' };
    }

    const { uniqueRatio, normalizedVariance } = this._computeMetrics();
    this.currentEntropy = uniqueRatio * 0.6 + normalizedVariance * 0.4;
    const directive = this._computeDirective();
    this.lastDirective = directive;
    return { entropy: this.currentEntropy, directive };
  }

  /** @returns {number} Current entropy value */
  getEntropy() { return this.currentEntropy; }
  /** @returns {string} Last computed directive */
  getStoredDirective() { return this.lastDirective; }

  /** @returns {Object} Serializable state */
  serialize() {
    const sliceEnd = Math.min(this.recentEmissions.length, 10);
    return {
      recentEmissions: this.recentEmissions.slice(-sliceEnd),
      currentEntropy: this.currentEntropy,
      lastDirective: this.lastDirective
    };
  }

  /**
   * Restores state from serialized data.
   * @param {Object} data - Serialized state
   */
  deserialize(data) {
    if (!data || typeof data !== 'object') return;
    if (Array.isArray(data.recentEmissions)) this.recentEmissions = data.recentEmissions.slice();
    if (typeof data.currentEntropy === 'number' && data.currentEntropy >= 0 && data.currentEntropy <= 1) {
      this.currentEntropy = data.currentEntropy;
    }
    if (typeof data.lastDirective === 'string' && ['increase', 'decrease', 'neutral'].includes(data.lastDirective)) {
      this.lastDirective = data.lastDirective;
    }
  }

  /** @private */
  _computeMetrics() {
    const allWords = [];
    let sumLen = 0;
    let sumLenSq = 0;
    const n = this.recentEmissions.length;

    for (const e of this.recentEmissions) {
      const text = e.text || '';
      const words = text.toLowerCase().split(/\s+/);
      allWords.push(...words);
      const len = text.length;
      sumLen += len;
      sumLenSq += len * len;
    }

    const unique = new Set(allWords);
    const uniqueRatio = unique.size / Math.max(allWords.length, 1);
    const avgLen = sumLen / n;
    const lenVariance = (sumLenSq / n) - (avgLen * avgLen);
    const normalizedVariance = Math.min(Math.max(lenVariance, 0) / 2000, 1);

    return { uniqueRatio, normalizedVariance };
  }

  /** @private */
  _computeDirective() {
    const deviation = this.currentEntropy - this.targetEntropy;
    if (deviation < -0.15) return 'increase';
    if (deviation > 0.15) return 'decrease';
    return 'neutral';
  }
}
