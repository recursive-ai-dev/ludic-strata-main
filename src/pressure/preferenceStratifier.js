const STRATUM_CONFIGS = Object.freeze([
  { name: 'seeker',    weights: { exploration: 0.5, contemplation: 0.3, aggression: -0.2 }, signature: { expansion: true, patience: true } },
  { name: 'striker',   weights: { aggression: 0.5, velocity: 0.3, contemplation: -0.2 }, signature: { force: true, speed: true } },
  { name: 'witness',   weights: { contemplation: 0.4, attachment: 0.3, velocity: -0.3 }, signature: { depth: true, stillness: true } },
  { name: 'dissenter', weights: { resistance: 0.5, entropy: 0.3, attachment: -0.2 }, signature: { rejection: true, chaos: true } },
  { name: 'binder',    weights: { attachment: 0.5, weight: 0.3, entropy: -0.2 }, signature: { fixation: true, emotion: true } },
  { name: 'drifter',   weights: { entropy: 0.4, weight: -0.3, attachment: -0.3 }, signature: { detachment: true, flow: true } }
]);

const MIN_SCORE_THRESHOLD = 0.01;
const MAX_HISTORY_LENGTH = 30;
const SERIALIZED_HISTORY_LENGTH = 10;

/**
 * Stratifies pressure values into behavioral strata based on weighted scoring.
 * Tracks stratum transitions and maintains history for volatility analysis.
 */
export class PreferenceStratifier {
  constructor() {
    this.currentStratum = null;
    this.stratumHistory = [];
    this.transitionCount = 0;
  }

  /**
   * Calculates stratum based on pressure values.
   * @param {Object} pressures - Object containing pressure values (exploration, contemplation, aggression, velocity, attachment, resistance, entropy, weight)
   * @returns {Object} The calculated stratum with primary, secondary, scores, and signature
   * @throws {Error} If pressures is invalid or missing required properties
   */
  stratify(pressures) {
    if (!pressures || typeof pressures !== 'object') {
      throw new Error('Invalid pressures: must be an object');
    }

    const requiredProps = ['exploration', 'contemplation', 'aggression', 'velocity', 'attachment', 'resistance', 'entropy', 'weight'];
    for (const prop of requiredProps) {
      if (typeof pressures[prop] !== 'number') {
        throw new Error(`Invalid pressures: missing or invalid property '${prop}'`);
      }
    }

    const configs = STRATUM_CONFIGS.map(config => ({
      name: config.name,
      score: Object.entries(config.weights).reduce(
        (sum, [key, weight]) => sum + (weight >= 0 ? pressures[key] : 1 - pressures[key]) * Math.abs(weight),
        0
      ),
      signature: config.signature
    }));

    configs.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.name.localeCompare(b.name);
    });

    const [dominant, secondary] = configs;
    const newStratum = {
      primary: dominant.name,
      secondary: secondary.name,
      primaryScore: dominant.score,
      secondaryScore: secondary.score,
      blend: secondary.score / Math.max(dominant.score, MIN_SCORE_THRESHOLD),
      signature: { ...dominant.signature, ...secondary.signature },
      allScores: configs.map(c => ({ name: c.name, score: Number(c.score.toFixed(3)) }))
    };

    if (this.currentStratum && this.currentStratum.primary !== newStratum.primary) {
      this.transitionCount++;
    }
    this.currentStratum = newStratum;
    this.stratumHistory.push(newStratum);
    if (this.stratumHistory.length > MAX_HISTORY_LENGTH) {
      this.stratumHistory.shift();
    }
    return newStratum;
  }

  /**
   * Returns the current stratum.
   * @returns {Object|null} The current stratum or null if none exists
   */
  getStratum() {
    return this.currentStratum;
  }

  /**
   * Calculates volatility based on primary stratum transitions in history.
   * @returns {number} Volatility ratio between 0 and 1
   */
  getVolatility() {
    if (this.stratumHistory.length < 3) return 0;
    const transitions = this.stratumHistory.slice(1).reduce(
      (count, stratum, i) => count + (stratum.primary !== this.stratumHistory[i].primary ? 1 : 0),
      0
    );
    return transitions / (this.stratumHistory.length - 1);
  }

  /**
   * Serializes the stratifier state.
   * @returns {Object} Serialized state with current stratum, transition count, and recent history
   */
  serialize() {
    return {
      currentStratum: this.currentStratum,
      transitionCount: this.transitionCount,
      stratumHistory: this.stratumHistory.slice(-SERIALIZED_HISTORY_LENGTH)
    };
  }

  /**
   * Deserializes and restores the stratifier state.
   * @param {Object} data - Serialized data from serialize()
   */
  deserialize(data) {
    if (!data || typeof data !== 'object') return;
    this.currentStratum = data.currentStratum ?? null;
    this.transitionCount = typeof data.transitionCount === 'number' ? data.transitionCount : 0;
    this.stratumHistory = Array.isArray(data.stratumHistory) ? data.stratumHistory.slice() : [];
  }
}
