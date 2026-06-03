const VECTOR_SIZE = 8;
const DEFAULT_VECTOR_VALUE = 0.5;
const MAX_TENSION = 1;
const EMISSION_THRESHOLD = 0.35;
const MIN_TENSION_FLOOR = 0.05;
const HISTORY_MAX_SIZE = 50;
const REALITY_DECAY = 0.7;
const REALITY_UPDATE_WEIGHT = 0.3;
const DIVERGENCE_WEIGHT = 0.5;
const PRESSURE_WEIGHT = 0.3;
const STRATUM_WEIGHT = 0.2;
const DEFAULT_STRATUM_BLEND = 0.1;
const TENSION_DECAY = 0.85;
const TENSION_INPUT_WEIGHT = 0.35;
const RELEASE_RATIO = 0.7;
const TREND_RECENT_WINDOW = 5;
const TREND_EARLIER_WINDOW = 5;
const TREND_MIN_HISTORY = 3;

export class TensionReservoir {
  constructor() {
    this.tension = 0;
    this.maxTension = MAX_TENSION;
    this.emissionThreshold = EMISSION_THRESHOLD;
    this.history = [];
    this.expectationVector = new Array(VECTOR_SIZE).fill(DEFAULT_VECTOR_VALUE);
    this.realityVector = new Array(VECTOR_SIZE).fill(DEFAULT_VECTOR_VALUE);
  }

  accumulate(pressures, stratum, emissionHistory) {
    const pressureValues = Object.values(pressures);
    if (pressureValues.length === 0) return this.tension;

    this.expectationVector = pressureValues.map(p => p);
    if (emissionHistory.length > 0) {
      this.realityVector = this.realityVector.map((v, i) =>
        v * REALITY_DECAY + (i < pressureValues.length ? pressureValues[i] * 0.5 : DEFAULT_VECTOR_VALUE) * REALITY_UPDATE_WEIGHT
      );
    }

    const divergence = this.expectationVector.reduce((sum, exp, i) =>
      sum + Math.abs(exp - this.realityVector[i]), 0
    ) / this.expectationVector.length;

    const totalPressure = pressureValues.reduce((s, v) => s + v, 0) / pressureValues.length;
    const tensionInput = divergence * DIVERGENCE_WEIGHT + totalPressure * PRESSURE_WEIGHT +
      (stratum?.blend ?? DEFAULT_STRATUM_BLEND) * STRATUM_WEIGHT;

    this.tension = Math.min(this.maxTension, this.tension * TENSION_DECAY + tensionInput * TENSION_INPUT_WEIGHT);
    this.history.push(this.tension);
    if (this.history.length > HISTORY_MAX_SIZE) this.history.shift();
    return this.tension;
  }

  shouldEmit() { return this.tension >= this.emissionThreshold; }

  release(amount) {
    if (amount <= 0) return 0;
    const released = Math.min(amount, this.tension * RELEASE_RATIO);
    this.tension = Math.max(MIN_TENSION_FLOOR, this.tension - released);
    return released;
  }

  getTension() { return this.tension; }

  getTrend() {
    if (this.history.length < TREND_MIN_HISTORY) return 0;
    const recent = this.history.slice(-TREND_RECENT_WINDOW);
    const earlier = this.history.slice(-TREND_RECENT_WINDOW - TREND_EARLIER_WINDOW, -TREND_RECENT_WINDOW);
    if (earlier.length === 0) return 0;
    const avgRecent = recent.reduce((s, v) => s + v, 0) / recent.length;
    const avgEarlier = earlier.reduce((s, v) => s + v, 0) / earlier.length;
    return avgRecent - avgEarlier;
  }

  getThresholdProximity() { return this.tension / this.emissionThreshold; }

  serialize() {
    return {
      tension: this.tension,
      history: [...this.history],
      expectationVector: [...this.expectationVector],
      realityVector: [...this.realityVector]
    };
  }

  deserialize(data) {
    if (!data || typeof data !== 'object') return;
    if (typeof data.tension === 'number' && data.tension >= 0 && data.tension <= this.maxTension) {
      this.tension = data.tension;
    }
    if (Array.isArray(data.history)) {
      this.history = data.history.filter(v => typeof v === 'number' && v >= 0 && v <= this.maxTension);
    }
    if (Array.isArray(data.expectationVector) && data.expectationVector.length === VECTOR_SIZE) {
      this.expectationVector = [...data.expectationVector];
    }
    if (Array.isArray(data.realityVector) && data.realityVector.length === VECTOR_SIZE) {
      this.realityVector = [...data.realityVector];
    }
  }
}
