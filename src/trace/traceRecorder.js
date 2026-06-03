export class TraceRecorder {
  /**
   * @param {number} maxEntries - Maximum number of entries to retain (default: 30)
   */
  constructor(maxEntries = 30) {
    if (!Number.isInteger(maxEntries) || maxEntries < 1) {
      throw new Error('maxEntries must be a positive integer');
    }
    this.entries = [];
    this.maxEntries = maxEntries;
  }

  /**
   * Records an entry, removing oldest if capacity exceeded
   * @param {*} entry - The entry to record
   * @throws {Error} If entry is null or undefined
   */
  record(entry) {
    if (entry == null) {
      throw new Error('entry cannot be null or undefined');
    }
    this.entries.push(entry);
    if (this.entries.length > this.maxEntries) {
      this.entries.shift();
    }
  }

  /**
   * Returns a shallow copy of all recorded entries
   * @returns {Array} Copy of entries array
   */
  all() {
    return this.entries.slice();
  }

  /**
   * Clears all recorded entries
   */
  clear() {
    this.entries = [];
  }
}
