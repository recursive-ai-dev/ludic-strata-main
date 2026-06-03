/**
 * Common English stop words to filter out during text processing.
 * All words are lowercase - callers should normalize case before checking.
 * Frozen to prevent accidental modifications.
 */
export const STOP_WORDS = Object.freeze(new Set([
  'a', 'about', 'after', 'also', 'an', 'and', 'are', 'as', 'at',
  'be', 'been', 'being', 'but', 'by', 'can', 'could', 'did', 'do',
  'does', 'for', 'from', 'had', 'has', 'have', 'he', 'her', 'him',
  'his', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'just', 'may',
  'me', 'might', 'my', 'no', 'not', 'of', 'on', 'or', 'our', 'out',
  'over', 'shall', 'she', 'so', 'than', 'that', 'the', 'their', 'them',
  'then', 'these', 'they', 'this', 'those', 'to', 'too', 'us', 'very',
  'was', 'we', 'were', 'what', 'when', 'where', 'which', 'who', 'why',
  'will', 'with', 'would', 'you', 'your'
]));
