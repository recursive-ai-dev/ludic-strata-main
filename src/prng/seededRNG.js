const MULTIPLIER = 1664525;
const INCREMENT = 1013904223;
const MODULUS = 0x100000000;

export class SeededRNG {
  static generateRandomSeed() {
    return (Math.random() * MODULUS) >>> 0;
  }

  constructor(seed) {
    if (typeof seed !== 'number' || !Number.isFinite(seed)) {
      throw new TypeError('Seed must be a finite number');
    }
    this.seed = seed >>> 0;
    this.state = this.seed;
  }

  setSeed(seed) {
    if (typeof seed !== 'number' || !Number.isFinite(seed)) {
      throw new TypeError('Seed must be a finite number');
    }
    this.seed = seed >>> 0;
    this.state = this.seed;
  }

  reset() {
    this.state = this.seed;
  }

  getState() {
    return this.state >>> 0;
  }

  setState(s) {
    if (typeof s !== 'number' || !Number.isFinite(s)) {
      throw new TypeError('State must be a finite number');
    }
    this.state = s >>> 0;
  }

  clone() {
    const cloned = new SeededRNG(this.seed);
    cloned.state = this.state;
    return cloned;
  }

  next() {
    this.state = (Math.imul(this.state, MULTIPLIER) + INCREMENT) >>> 0;
    return this.state / MODULUS;
  }

  pick(arr) {
    if (!Array.isArray(arr)) {
      throw new TypeError('pick() requires an array');
    }
    if (arr.length === 0) return undefined;
    return arr[Math.floor(this.next() * arr.length)];
  }

  range(min, max) {
    if (typeof min !== 'number' || typeof max !== 'number') {
      throw new TypeError('range() requires numeric min and max');
    }
    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      throw new RangeError('range() requires finite min and max');
    }
    return min + this.next() * (max - min);
  }

  intRange(min, max) {
    if (typeof min !== 'number' || typeof max !== 'number') {
      throw new TypeError('intRange() requires numeric min and max');
    }
    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      throw new RangeError('intRange() requires finite min and max');
    }
    if (min > max) {
      throw new RangeError('intRange() min must be <= max');
    }
    return Math.floor(this.range(min, max + 1));
  }

  shuffle(arr) {
    if (!Array.isArray(arr)) {
      throw new TypeError('shuffle() requires an array');
    }
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  chance(p) {
    if (typeof p !== 'number') {
      throw new TypeError('chance() requires a numeric probability');
    }
    if (!Number.isFinite(p)) {
      throw new RangeError('chance() requires a finite probability');
    }
    return this.next() < p;
  }

  weightedPick(items) {
    if (!Array.isArray(items)) {
      throw new TypeError('weightedPick() requires an array');
    }
    if (items.length === 0) return undefined;
    
    let total = 0;
    for (const it of items) {
      if (typeof it?.weight !== 'number' || !Number.isFinite(it.weight)) {
        throw new TypeError('weightedPick() items must have numeric weight property');
      }
      total += it.weight;
    }
    
    if (total <= 0) return items[0].value;
    
    let r = this.next() * total;
    for (const it of items) {
      r -= it.weight;
      if (r <= 0) return it.value;
    }
    return items[items.length - 1].value;
  }
}
