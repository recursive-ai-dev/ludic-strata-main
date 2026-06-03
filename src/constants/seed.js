const MAX_UINT32 = 0xFFFFFFFF;
const SEED_XOR_MASK = 0xDEADBEEF;

/**
 * Validates and converts a seed value to unsigned 32-bit integer.
 * @param {number} n - The seed value to validate
 * @returns {number|null} Validated seed as unsigned 32-bit integer, or null if invalid
 */
function validateSeed(n) {
  if (Number.isFinite(n) && n >= 0 && n <= MAX_UINT32) {
    return n >>> 0;
  }
  return null;
}

/**
 * Parses a seed value from the URL hash or search parameters.
 * Checks hash first (e.g., #seed=123), then search params (e.g., ?seed=123).
 * @returns {number|null} The parsed seed as unsigned 32-bit integer, or null if not found/invalid
 */
export function parseSeedFromURL() {
  try {
    const hashMatch = window.location.hash.match(/seed=(\d+)/i);
    if (hashMatch) {
      const seed = validateSeed(parseInt(hashMatch[1], 10));
      if (seed !== null) return seed;
    }

    const searchMatch = window.location.search.match(/[?&]seed=(\d+)/i);
    if (searchMatch) {
      const seed = validateSeed(parseInt(searchMatch[1], 10));
      if (seed !== null) return seed;
    }
  } catch (e) {
    // Silently fall through on any parsing errors
  }
  return null;
}

/**
 * Generates a fresh seed value using current timestamp and high-precision timer.
 * Combines Date.now(), performance.now(), and a constant XOR mask for entropy.
 * @returns {number} A new seed as unsigned 32-bit integer
 */
export function generateFreshSeed() {
  const timestamp = Date.now() >>> 0;
  const highPrecision = (typeof performance !== 'undefined' && performance.now)
    ? (performance.now() * 1000) >>> 0
    : 0;
  return (timestamp ^ highPrecision ^ SEED_XOR_MASK) >>> 0;
}

/**
 * Checks if the user prefers reduced motion (accessibility preference).
 * Evaluated at module load time.
 * @type {boolean}
 */
export const prefersReducedMotion = window.matchMedia
  ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
  : false;
