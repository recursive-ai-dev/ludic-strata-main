import { SeededRNG } from './seededRNG.js';

let instance = null;
let fallbackWarningIssued = false;
const fallbackRng = new SeededRNG(Math.floor(Math.random() * 0xFFFFFFFF));

/**
 * Sets the global RNG instance. Called once at bootstrap by index.js.
 * @param {import('./seededRNG.js').SeededRNG} rng
 */
export function setRng(rng) {
  instance = rng;
}

/**
 * Returns the global RNG instance.
 * @returns {import('./prng/seededRNG.js').SeededRNG}
 */
export function getRng() {
  if (!instance) {
    if (!fallbackWarningIssued) {
      console.warn('RNG not initialized — using fallback RNG. Call setRng() at bootstrap for deterministic behavior.');
      fallbackWarningIssued = true;
    }
    return fallbackRng;
  }
  return instance;
}
