import { CONSONANT_ONSETS, VOWEL_NUCLEI, CONSONANT_CODAS, SUFFIXES_NOUN, SUFFIXES_VERB, SUFFIXES_ADJ, PREFIXES_INTENSIFY } from '../constants/phonetic.js';
import { getRng } from '../prng/rngInstance.js';

const VOWEL_SWAP_MAP = { a: 'o', e: 'i', i: 'a', o: 'u', u: 'e' };
const HIGH_INTENSITY_THRESHOLD = 0.7;
const MID_INTENSITY_THRESHOLD = 0.4;
const SYLLABLE_BLEND_CHANCE = 0.5;
const VOWEL_SWAP_CHANCE = 0.4;
const CODA_CHANCE = 0.6;
const COMPLEXITY_THRESHOLD = 0.5;
const MIN_STEM_LENGTH = 2;

const normalizeWord = (word) => {
  if (typeof word !== 'string') return '';
  return word.toLowerCase().replace(/[^a-z]/g, '');
};

const normalizeStem = (stem, fallback) => {
  return stem.length < MIN_STEM_LENGTH ? fallback : stem;
};

export const Morphology = {
  /**
   * Extracts consonant and vowel skeleton from a word.
   * @param {string} word - The input word to analyze.
   * @returns {{consonants: string, vowels: string, length: number}} Object containing consonants, vowels, and original length.
   */
  extractSkeleton(word) {
    if (!word) return { consonants: '', vowels: '', length: 0 };
    const lower = word.toLowerCase();
    const consonants = lower.replace(/[aeiou]/g, '');
    const vowels = lower.replace(/[^aeiou]/g, '');
    return { consonants, vowels, length: word.length };
  },

  /**
   * Extracts syllables from a word using phonetic patterns.
   * @param {string} word - The input word to analyze.
   * @returns {string[]} Array of syllable strings.
   */
  extractSyllables(word) {
    const w = normalizeWord(word);
    if (!w) return [];
    const matches = w.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy]*$|[^aeiouy](?=[^aeiouy]))?/gi);
    return matches || [w];
  },

  /**
   * Calculates phonetic weight based on consonant hardness.
   * Hard consonants (+2), soft consonants (-1), sibilants (+0.5).
   * @param {string} word - The input word to analyze.
   * @returns {number} Normalized phonetic weight per character.
   */
  getPhoneticWeight(word) {
    const w = word.toLowerCase();
    let weight = 0;
    for (const ch of w) {
      if (/[kgdtbp]/.test(ch)) weight += 2;
      else if (/[lmnrswy]/.test(ch)) weight -= 1;
      else if (/[szfvh]/.test(ch)) weight += 0.5;
    }
    return weight / Math.max(w.length, 1);
  },

  /**
   * Mutates a word based on intensity level.
   * High intensity: truncates syllables. Mid intensity: swaps vowels. Low: adds adjective suffix.
   * @param {string} word - The input word to mutate.
   * @param {number} intensity - Mutation intensity (0-1).
   * @returns {string} The mutated word.
   */
  mutate(word, intensity) {
    const syls = this.extractSyllables(word);
    if (syls.length < 1) return word;
    if (intensity > HIGH_INTENSITY_THRESHOLD && syls.length > 1) {
      const half = Math.ceil(syls.length / 2);
      return getRng().chance(SYLLABLE_BLEND_CHANCE)
        ? syls.slice(0, half).join('')
        : syls.slice(-half).join('');
    }
    if (intensity > MID_INTENSITY_THRESHOLD) {
      let result = '';
      let swapped = false;
      for (const ch of word.toLowerCase()) {
        if (!swapped && VOWEL_SWAP_MAP[ch] && getRng().chance(VOWEL_SWAP_CHANCE)) {
          result += VOWEL_SWAP_MAP[ch];
          swapped = true;
        } else {
          result += ch;
        }
      }
      return result;
    }
    const suffix = getRng().pick(SUFFIXES_ADJ);
    const stem = normalizeStem(word.toLowerCase().replace(/[eiy]$/, ''), word.toLowerCase());
    return stem + suffix;
  },

  /**
   * Generates a new word from phonetic components.
   * @param {{consonants: string, vowels: string, length: number}|null} skeleton - Optional skeleton to guide generation.
   * @param {{complexity: number}} pressures - Generation pressures affecting complexity.
   * @returns {string} Generated word.
   */
  generateWord(skeleton, pressures) {
    let onset = getRng().pick(CONSONANT_ONSETS);
    let nucleus = getRng().pick(VOWEL_NUCLEI);
    let coda = getRng().chance(CODA_CHANCE) ? getRng().pick(CONSONANT_CODAS) : '';
    let word = onset + nucleus + coda;
    if (skeleton && skeleton.consonants.length > 1) {
      const skelChars = skeleton.consonants.split('');
      if (getRng().chance(SYLLABLE_BLEND_CHANCE) && skelChars.length > 0) {
        onset = skelChars[0] + (skelChars[1] || '');
        word = onset + nucleus + coda;
      }
    }
    if (pressures.complexity > COMPLEXITY_THRESHOLD) {
      word += getRng().pick(VOWEL_NUCLEI) + getRng().pick(CONSONANT_CODAS);
    }
    return word;
  },

  /**
   * Derives a new word from a base word using morphological transformations.
   * @param {string} baseWord - The base word to transform.
   * @param {string} type - Derivation type: 'noun', 'verb', 'adj', 'intensify', 'blend', 'echo'.
   * @param {{complexity: number, tension?: number}} pressures - Generation pressures.
   * @returns {string} Derived word.
   */
  derive(baseWord, type, pressures) {
    const base = normalizeWord(baseWord);
    if (!base) return this.generateWord(null, pressures);
    switch (type) {
      case 'noun': {
        const suffix = getRng().pick(SUFFIXES_NOUN);
        const stem = normalizeStem(base.replace(/[eiy]$/, '').replace(/(.)\1$/, '$1'), base);
        return stem + suffix;
      }
      case 'verb': {
        const suffix = getRng().pick(SUFFIXES_VERB);
        const stem = normalizeStem(base.replace(/[eiy]$/, ''), base);
        return stem + suffix;
      }
      case 'adj': {
        const suffix = getRng().pick(SUFFIXES_ADJ);
        const stem = normalizeStem(base.replace(/(?:ness|ment|tion|ing|ous|ful)$/, ''), base);
        return stem + suffix;
      }
      case 'intensify': return getRng().pick(PREFIXES_INTENSIFY) + base;
      case 'blend': {
        const half = Math.ceil(base.length / 2);
        const graft = this.generateWord(this.extractSkeleton(base), pressures);
        return base.slice(0, half) + graft.slice(Math.floor(graft.length / 3));
      }
      case 'echo': return this.mutate(base, pressures.tension || 0.3);
      default: return base;
    }
  },

  /**
   * Blends two words by combining their syllables.
   * @param {string} word1 - First word to blend.
   * @param {string} word2 - Second word to blend.
   * @returns {string} Blended word.
   */
  blendWords(word1, word2) {
    const s1 = this.extractSyllables(word1);
    const s2 = this.extractSyllables(word2);
    if (s1.length === 0 || s2.length === 0) return normalizeWord(word1 || word2);
    const cutpoint1 = Math.ceil(s1.length / 2);
    const cutpoint2 = Math.floor(s2.length / 2);
    return s1.slice(0, cutpoint1).join('') + s2.slice(cutpoint2).join('');
  },

  /**
   * Converts a word to verb form by removing common endings and adding 's'.
   * @param {string} word - The word to verbify.
   * @returns {string} Verb form of the word.
   */
  verbify(word) {
    const normalized = normalizeWord(word);
    const stem = normalizeStem(normalized.replace(/(?:es|s|e)$/, ''), normalized);
    return stem + 's';
  }
};
