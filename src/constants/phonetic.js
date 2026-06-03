/**
 * Consonant onsets for phonetic syllable construction.
 * Sorted alphabetically for efficient lookup.
 */
export const CONSONANT_ONSETS = [
  'b', 'br', 'cr', 'd', 'dr', 'f', 'fl', 'fr', 'g', 'gl', 'gr', 'h', 'j', 'k',
  'kn', 'l', 'm', 'n', 'p', 'pl', 'pr', 'qu', 'r', 's', 'sc', 'sh', 'sk',
  'sl', 'sm', 'sn', 'sp', 'st', 'str', 'sw', 't', 'th', 'tr', 'tw', 'v', 'w',
  'wr', 'z'
];

/**
 * Vowel nuclei for phonetic syllable construction.
 * Sorted alphabetically by length then character.
 */
export const VOWEL_NUCLEI = [
  'a', 'e', 'i', 'o', 'u', 'ai', 'au', 'ea', 'ee', 'ei', 'ie', 'oa', 'oo',
  'oi', 'ou'
];

/**
 * Consonant codas for phonetic syllable construction.
 * Sorted alphabetically for efficient lookup.
 */
export const CONSONANT_CODAS = [
  'b', 'ck', 'd', 'dge', 'ft', 'g', 'gh', 'ght', 'k', 'l', 'll', 'lk', 'lt',
  'm', 'mp', 'n', 'nd', 'ng', 'nk', 'nt', 'p', 'r', 'rb', 'rd', 'rk', 'rl',
  'rm', 'rn', 'rp', 'rs', 'rt', 'rv', 's', 'sh', 'sk', 'sp', 'ss', 'st',
  't', 'th', 'tch', 'x', 'z'
];

/**
 * Common noun suffixes for word generation.
 * Sorted alphabetically for efficient lookup.
 */
export const SUFFIXES_NOUN = [
  'age', 'ance', 'deep', 'dom', 'dream', 'drift', 'ence', 'ery', 'fall',
  'glow', 'hold', 'ism', 'ist', 'ity', 'light', 'ling', 'mark', 'ment',
  'ness', 'root', 'scape', 'shade', 'ship', 'song', 'span', 'sion', 'tion',
  'ure', 'wake', 'well'
];

/**
 * Common verb suffixes for word generation.
 * Sorted alphabetically for efficient lookup.
 */
export const SUFFIXES_VERB = ['ed', 'ens', 'ify', 'ing', 'ize', 'ling'];

/**
 * Common adjective suffixes for word generation.
 * Sorted alphabetically for efficient lookup.
 */
export const SUFFIXES_ADJ = [
  'bound', 'born', 'cold', 'dark', 'deep', 'dim', 'ful', 'ish', 'less',
  'like', 'lit', 'lost', 'new', 'old', 'ous', 'raw', 'still', 'thin', 'vast',
  'ward', 'worn', 'ive'
];

/**
 * Intensifying prefixes for word modification.
 * Sorted alphabetically for efficient lookup.
 */
export const PREFIXES_INTENSIFY = [
  'after', 'beneath', 'between', 'beyond', 'dis', 'ever', 'fore', 'half',
  'mis', 'never', 'out', 'over', 're', 'self', 'under', 'un', 'within',
  'without'
];
