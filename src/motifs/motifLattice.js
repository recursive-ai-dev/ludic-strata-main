import { Morphology } from '../morphology/morphology.js';
import { WordClassifier } from '../classification/wordClassifier.js';
import { getRng } from '../prng/rngInstance.js';

export class MotifLattice {
  static MIN_WORD_LENGTH = 3;
  static VERB_DERIVE_CHANCE = 0.4;
  static BLEND_DERIVE_CHANCE = 0.3;
  static MUTATION_ENTROPY_THRESHOLD = 0.4;
  static RECENT_CONNECTION_WINDOW = 20;
  static LOCAL_CONNECTION_WINDOW = 4;
  static CONNECTION_MULTIPLIER = 3;
  static MIN_MOTIFS_FOR_SKELETON = 20;
  static NEW_MOTIF_WINDOW = 10;
  static OLD_MOTIF_SAMPLE_SIZE = 50;
  static MIN_SKELETON_LENGTH = 1;
  static WEIGHT_DECAY = 0.85;
  static PHONETIC_WEIGHT_FACTOR = 0.3;
  static AGE_WEIGHT_FACTOR = 0.1;
  static AGE_DIVISOR = 100000;
  static TOP_N_MIN = 5;
  static TOP_N_PERCENT = 0.3;
  static NEIGHBOR_LIMIT = 5;
  static FALLBACK_LIMIT = 10;
  static MIN_CONTENT_SIZE = 5;

  // Enhanced Memory System Constants
  static SHORT_TERM_DECAY_RATE = 0.95;
  static MEDIUM_TERM_DECAY_RATE = 0.995;
  static LONG_TERM_THRESHOLD = 100;
  static THEMATIC_WINDOW = 50;
  static CONTEXT_WINDOW = 20;
  static PATTERN_RECOGNITION_THRESHOLD = 3;

  constructor() {
    this.motifs = new Map();
    this.connections = new Map();
    this.fragmentPool = new Set();
    this.motifCounter = 0;
    this.maxMotifs = 500;

    // Enhanced Memory System
    this.shortTermMemory = new Map(); // Recently used motifs with decay
    this.mediumTermMemory = new Map(); // Patterns across emissions
    this.longTermMemory = new Map(); // Thematic consistency tracking
    this.emissionHistory = []; // Track emission context
    this.thematicClusters = new Map(); // Group related motifs
    this.contextualWeights = new Map(); // Context-aware weights
  }

  absorb(analysis, pressures) {
    if (!analysis?.contentWords || analysis.contentWords.length === 0) return;
    if (!pressures) return;

    const words = analysis.contentWords;
    const now = Date.now();

    words.forEach(word => {
      if (word.length < MotifLattice.MIN_WORD_LENGTH) return;
      const cls = WordClassifier.classify(word, getRng());
      const valence = WordClassifier.getValence(word);

      const derivatives = [];
      derivatives.push({ form: word, type: 'echo', cls });
      derivatives.push({ form: Morphology.derive(word, 'noun', pressures), type: 'noun-derive', cls: 'noun' });
      derivatives.push({ form: Morphology.derive(word, 'adj', pressures), type: 'adj-derive', cls: 'adjective' });
      if (getRng().chance(MotifLattice.VERB_DERIVE_CHANCE)) derivatives.push({ form: Morphology.derive(word, 'verb', pressures), type: 'verb-derive', cls: 'verb' });
      if (getRng().chance(MotifLattice.BLEND_DERIVE_CHANCE)) derivatives.push({ form: Morphology.derive(word, 'blend', pressures), type: 'blend', cls: 'noun' });
      if (pressures.entropy > MotifLattice.MUTATION_ENTROPY_THRESHOLD) derivatives.push({ form: Morphology.derive(word, 'echo', pressures), type: 'mutation', cls });

      derivatives.forEach(d => {
        const id = this.motifCounter++;
        this.motifs.set(id, {
          word: d.form, origin: word, type: d.type, cls: d.cls,
          valence, phoneticWeight: Morphology.getPhoneticWeight(d.form),
          weight: 1, lastUsed: 0, created: now
        });
        this.fragmentPool.add(id);
      });
    });

    const recentIds = [...this.fragmentPool].slice(-MotifLattice.RECENT_CONNECTION_WINDOW);
    for (let i = 1; i < recentIds.length; i++) {
      this.ensureConnection(recentIds[i - 1], recentIds[i]);
    }

    const currentIds = [...this.fragmentPool].slice(-words.length * MotifLattice.CONNECTION_MULTIPLIER);
    for (let i = 0; i < currentIds.length; i++) {
      for (let j = i + 1; j < Math.min(i + MotifLattice.LOCAL_CONNECTION_WINDOW, currentIds.length); j++) {
        this.ensureConnection(currentIds[i], currentIds[j]);
      }
    }

    if (this.motifs.size > MotifLattice.MIN_MOTIFS_FOR_SKELETON) {
      const newMotifs = [...this.motifs.entries()].slice(-MotifLattice.NEW_MOTIF_WINDOW);
      const allOld = [...this.motifs.entries()].slice(0, -MotifLattice.NEW_MOTIF_WINDOW);
      const sampleSize = Math.min(MotifLattice.OLD_MOTIF_SAMPLE_SIZE, allOld.length);
      const oldMotifs = getRng().shuffle(allOld).slice(0, sampleSize);
      newMotifs.forEach(([newId, newMotif]) => {
        const newSkeleton = Morphology.extractSkeleton(newMotif.word).consonants;
        oldMotifs.forEach(([oldId, oldMotif]) => {
          const oldSkeleton = Morphology.extractSkeleton(oldMotif.word).consonants;
          if (newSkeleton.length > MotifLattice.MIN_SKELETON_LENGTH && 
              oldSkeleton.length > MotifLattice.MIN_SKELETON_LENGTH && 
              (newSkeleton[0] === oldSkeleton[0] || newSkeleton.at(-1) === oldSkeleton.at(-1))) {
            this.ensureConnection(newId, oldId);
          }
        });
      });
    }

    if (this.motifs.size > this.maxMotifs) {
      const sorted = [...this.motifs.entries()].sort((a, b) => a[1].weight - b[1].weight);
      const toRemove = sorted.slice(0, sorted.length - this.maxMotifs);
      toRemove.forEach(([id]) => {
        this.motifs.delete(id);
        this.connections.delete(id);
        this.fragmentPool.delete(id);
      });
    }

    // Update enhanced memory system
    this._updateMemorySystem(analysis, pressures);
  }

  /**
   * Enhanced memory system that tracks motifs across different time scales
   * @private
   */
  _updateMemorySystem(analysis, pressures) {
    const now = Date.now();
    const currentWords = analysis.contentWords;

    // 1. Short-term memory: Track recently used motifs with exponential decay
    this._updateShortTermMemory(currentWords, now);

    // 2. Medium-term memory: Recognize patterns across emissions
    this._updateMediumTermMemory(currentWords, pressures, now);

    // 3. Long-term memory: Track thematic consistency
    this._updateLongTermMemory(currentWords, now);

    // 4. Contextual weighting: Adjust motif selection based on context
    this._updateContextualWeights(currentWords, pressures, now);

    // 5. Thematic clustering: Group related motifs for better coherence
    this._updateThematicClusters(currentWords, now);

    // 6. Decay old memories to prevent memory bloat
    this._decayMemories(now);
  }

  /**
   * Updates short-term memory with recent motif usage
   * @private
   */
  _updateShortTermMemory(words, timestamp) {
    words.forEach(word => {
      if (word.length < MotifLattice.MIN_WORD_LENGTH) return;
      
      if (this.shortTermMemory.has(word)) {
        const entry = this.shortTermMemory.get(word);
        entry.count++;
        entry.lastUsed = timestamp;
        entry.weight = Math.min(entry.weight * 1.2, 2.0); // Boost recent usage
      } else {
        this.shortTermMemory.set(word, {
          count: 1,
          lastUsed: timestamp,
          weight: 1.0,
          origin: 'short-term'
        });
      }
    });
  }

  /**
   * Updates medium-term memory to recognize patterns across emissions
   * @private
   */
  _updateMediumTermMemory(words, pressures, timestamp) {
    // Track word combinations and patterns
    const patternKey = words.slice(0, 3).join('_'); // Simple n-gram pattern
    
    if (this.mediumTermMemory.has(patternKey)) {
      const entry = this.mediumTermMemory.get(patternKey);
      entry.count++;
      entry.lastSeen = timestamp;
      entry.pressureContext = pressures;
    } else {
      this.mediumTermMemory.set(patternKey, {
        words: words.slice(0, 3),
        count: 1,
        firstSeen: timestamp,
        lastSeen: timestamp,
        pressureContext: pressures,
        significance: 0
      });
    }

    // Update pattern significance based on frequency
    this.mediumTermMemory.forEach((entry, key) => {
      entry.significance = Math.log(entry.count + 1) * (timestamp - entry.firstSeen) / 1000;
    });
  }

  /**
   * Updates long-term memory for thematic consistency
   * @private
   */
  _updateLongTermMemory(words, timestamp) {
    words.forEach(word => {
      if (word.length < MotifLattice.MIN_WORD_LENGTH) return;
      
      const valence = WordClassifier.getValence(word);
      const cls = WordClassifier.classify(word, getRng());

      if (this.longTermMemory.has(word)) {
        const entry = this.longTermMemory.get(word);
        entry.frequency++;
        entry.lastSeen = timestamp;
        entry.valenceHistory.push(valence);
        entry.classHistory.push(cls);
      } else {
        this.longTermMemory.set(word, {
          frequency: 1,
          firstSeen: timestamp,
          lastSeen: timestamp,
          valenceHistory: [valence],
          classHistory: [cls],
          thematicWeight: 0,
          stability: 0
        });
      }

      // Calculate thematic weight and stability
      const entry = this.longTermMemory.get(word);
      entry.thematicWeight = Math.log(entry.frequency + 1);
      entry.stability = entry.valenceHistory.length > 5 ? 
        1 - (Math.max(...entry.valenceHistory) - Math.min(...entry.valenceHistory)) : 0.5;
    });
  }

  /**
   * Updates contextual weights for better word selection
   * @private
   */
  _updateContextualWeights(words, pressures, timestamp) {
    // Create context signature based on current pressures and recent words
    const contextSignature = this._createContextSignature(pressures, words);
    
    words.forEach(word => {
      if (word.length < MotifLattice.MIN_WORD_LENGTH) return;
      
      const key = `${word}_${contextSignature}`;
      
      if (this.contextualWeights.has(key)) {
        const entry = this.contextualWeights.get(key);
        entry.weight = Math.min(entry.weight * 1.1, 3.0);
        entry.lastUsed = timestamp;
      } else {
        this.contextualWeights.set(key, {
          word,
          context: contextSignature,
          weight: 1.0,
          lastUsed: timestamp
        });
      }
    });
  }

  /**
   * Creates a context signature for current state
   * @private
   */
  _createContextSignature(pressures, words) {
    const pressureSignature = Object.entries(pressures)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}:${Math.round(value * 10)}`)
      .join('_');
    
    const wordSignature = words.slice(0, 3).join('_');
    
    return `${pressureSignature}_${wordSignature}`;
  }

  /**
   * Updates thematic clusters for better coherence
   * @private
   */
  _updateThematicClusters(words, timestamp) {
    words.forEach(word => {
      if (word.length < MotifLattice.MIN_WORD_LENGTH) return;
      
      // Find similar words based on phonetic and semantic features
      const similarWords = this._findSimilarWords(word);
      
      // Create or update thematic cluster
      const clusterId = this._getClusterId(word);
      
      if (!this.thematicClusters.has(clusterId)) {
        this.thematicClusters.set(clusterId, {
          words: new Set(),
          cohesion: 0,
          lastUpdated: timestamp
        });
      }
      
      const cluster = this.thematicClusters.get(clusterId);
      cluster.words.add(word);
      similarWords.forEach(similar => cluster.words.add(similar));
      cluster.lastUpdated = timestamp;
      
      // Calculate cluster cohesion
      cluster.cohesion = this._calculateClusterCohesion(cluster.words);
    });
  }

  /**
   * Finds words similar to the given word
   * @private
   */
  _findSimilarWords(word) {
    const similar = [];
    const skeleton = Morphology.extractSkeleton(word);
    
    // Look for words with similar phonetic structure
    for (const [id, motif] of this.motifs.entries()) {
      const motifSkeleton = Morphology.extractSkeleton(motif.word);
      if (motif.word !== word && 
          (skeleton.consonants === motifSkeleton.consonants || 
           skeleton.vowels === motifSkeleton.vowels)) {
        similar.push(motif.word);
      }
    }
    
    return similar.slice(0, 5); // Limit to top 5 similar words
  }

  /**
   * Gets cluster ID for a word
   * @private
   */
  _getClusterId(word) {
    // Simple clustering based on first letter and word length
    return `${word[0]}_${word.length}`;
  }

  /**
   * Calculates cluster cohesion score
   * @private
   */
  _calculateClusterCohesion(words) {
    if (words.size < 2) return 1.0;
    
    let totalSimilarity = 0;
    const wordArray = Array.from(words);
    
    for (let i = 0; i < wordArray.length; i++) {
      for (let j = i + 1; j < wordArray.length; j++) {
        totalSimilarity += this._wordSimilarity(wordArray[i], wordArray[j]);
      }
    }
    
    const maxSimilarity = (wordArray.length * (wordArray.length - 1)) / 2;
    return maxSimilarity > 0 ? totalSimilarity / maxSimilarity : 1.0;
  }

  /**
   * Calculates similarity between two words
   * @private
   */
  _wordSimilarity(word1, word2) {
    const skeleton1 = Morphology.extractSkeleton(word1);
    const skeleton2 = Morphology.extractSkeleton(word2);
    
    // Simple similarity based on shared consonants and vowels
    const consonantMatch = skeleton1.consonants === skeleton2.consonants ? 1 : 0;
    const vowelMatch = skeleton1.vowels === skeleton2.vowels ? 1 : 0;
    
    return (consonantMatch + vowelMatch) / 2;
  }

  /**
   * Decays old memories to prevent memory bloat
   * @private
   */
  _decayMemories(timestamp) {
    // Decay short-term memory
    for (const [word, entry] of this.shortTermMemory.entries()) {
      const age = timestamp - entry.lastUsed;
      if (age > 60000) { // 1 minute decay
        entry.weight *= MotifLattice.SHORT_TERM_DECAY_RATE;
        if (entry.weight < 0.1) {
          this.shortTermMemory.delete(word);
        }
      }
    }

    // Decay medium-term memory
    for (const [pattern, entry] of this.mediumTermMemory.entries()) {
      const age = timestamp - entry.lastSeen;
      if (age > 300000) { // 5 minutes decay
        entry.significance *= MotifLattice.MEDIUM_TERM_DECAY_RATE;
        if (entry.significance < 0.1) {
          this.mediumTermMemory.delete(pattern);
        }
      }
    }

    // Clean up old thematic clusters
    for (const [clusterId, cluster] of this.thematicClusters.entries()) {
      const age = timestamp - cluster.lastUpdated;
      if (age > 600000) { // 10 minutes
        this.thematicClusters.delete(clusterId);
      }
    }
  }

  findPath(startCriteria, length, pressures, usedRecently) {
    const candidates = [...this.motifs.entries()].filter(([id, m]) => {
      if (usedRecently.has(id)) return false;
      if (startCriteria.cls && m.cls !== startCriteria.cls) return false;
      if (startCriteria.valenceSign !== undefined) {
        if (startCriteria.valenceSign > 0 && m.valence <= 0) return false;
        if (startCriteria.valenceSign < 0 && m.valence >= 0) return false;
      }
      return true;
    });

    if (candidates.length === 0) {
      const any = [...this.motifs.entries()].filter(([id]) => !usedRecently.has(id));
      if (any.length === 0) return [];
      candidates.push(...any);
    }

    const weighted = candidates.map(([id, motif]) => {
      let score = motif.weight;
      score += (1 - Math.abs(motif.phoneticWeight - pressures.aggression)) * MotifLattice.PHONETIC_WEIGHT_FACTOR;
      score += (Date.now() - motif.created) / MotifLattice.AGE_DIVISOR * MotifLattice.AGE_WEIGHT_FACTOR;
      
      // Enhanced memory system scoring
      score += this._calculateMemoryScore(motif.word, pressures);
      score += this._calculateContextScore(motif.word, pressures);
      score += this._calculateThematicScore(motif.word, pressures);
      
      return { id, motif, score };
    });

    weighted.sort((a, b) => b.score - a.score);
    const topN = weighted.slice(0, Math.max(MotifLattice.TOP_N_MIN, Math.floor(weighted.length * MotifLattice.TOP_N_PERCENT)));
    const start = getRng().pick(topN);
    if (!start) return [];

    const path = [start];
    let current = start.id;
    for (let step = 1; step < length; step++) {
      const neighbors = this.connections.get(current);
      if (!neighbors || neighbors.size === 0) {
        const fallback = [...this.motifs.entries()]
          .filter(([id]) => !usedRecently.has(id) && !path.some(p => p.id === id))
          .map(([id, motif]) => ({ id, motif, score: motif.weight }));
        if (fallback.length === 0) break;
        const pick = getRng().pick(fallback.slice(0, MotifLattice.FALLBACK_LIMIT));
        path.push(pick);
        current = pick.id;
        continue;
      }

      const neighborList = [...neighbors]
        .filter(neighborId => !usedRecently.has(neighborId) && !path.some(p => p.id === neighborId) && this.motifs.has(neighborId))
        .map(neighborId => ({ id: neighborId, motif: this.motifs.get(neighborId), score: this.motifs.get(neighborId).weight }));

      if (neighborList.length === 0) break;
      const pick = getRng().pick(neighborList.slice(0, MotifLattice.NEIGHBOR_LIMIT));
      path.push(pick);
      current = pick.id;
    }

    const updateNow = Date.now();
    path.forEach(({ id }) => {
      const motif = this.motifs.get(id);
      if (motif) { motif.lastUsed = updateNow; motif.weight *= MotifLattice.WEIGHT_DECAY; }
      usedRecently.add(id);
    });

    return path;
  }

  getSize() { return this.motifs.size; }
  hasContent() { return this.motifs.size > MotifLattice.MIN_CONTENT_SIZE; }

  serialize() {
    return {
      motifs: [...this.motifs.entries()],
      connections: [...this.connections.entries()].map(([key, value]) => [key, [...value]]),
      fragmentPool: [...this.fragmentPool],
      motifCounter: this.motifCounter,
      shortTermMemory: [...this.shortTermMemory.entries()],
      mediumTermMemory: [...this.mediumTermMemory.entries()],
      longTermMemory: [...this.longTermMemory.entries()].map(([k, v]) => [k, { ...v, valenceHistory: v.valenceHistory.slice(-20), classHistory: v.classHistory.slice(-20) }]),
      emissionHistory: this.emissionHistory.slice(-50),
      thematicClusters: [...this.thematicClusters.entries()].map(([k, v]) => [k, { ...v, words: [...v.words] }]),
      contextualWeights: [...this.contextualWeights.entries()]
    };
  }

  deserialize(data) {
    if (!data) return;
    if (Array.isArray(data.motifs)) this.motifs = new Map(data.motifs);
    if (Array.isArray(data.connections)) {
      this.connections = new Map();
      data.connections.forEach(([key, arr]) => this.connections.set(key, new Set(arr)));
    }
    if (Array.isArray(data.fragmentPool)) this.fragmentPool = new Set(data.fragmentPool);
    if (typeof data.motifCounter === 'number') this.motifCounter = data.motifCounter;
    if (Array.isArray(data.shortTermMemory)) this.shortTermMemory = new Map(data.shortTermMemory);
    if (Array.isArray(data.mediumTermMemory)) this.mediumTermMemory = new Map(data.mediumTermMemory);
    if (Array.isArray(data.longTermMemory)) this.longTermMemory = new Map(data.longTermMemory);
    if (Array.isArray(data.emissionHistory)) this.emissionHistory = data.emissionHistory.slice();
    if (Array.isArray(data.thematicClusters)) {
      this.thematicClusters = new Map();
      data.thematicClusters.forEach(([k, v]) => this.thematicClusters.set(k, { ...v, words: new Set(v.words) }));
    }
    if (Array.isArray(data.contextualWeights)) this.contextualWeights = new Map(data.contextualWeights);
  }

  ensureConnection(idA, idB) {
    if (!this.connections.has(idA)) this.connections.set(idA, new Set());
    if (!this.connections.has(idB)) this.connections.set(idB, new Set());
    this.connections.get(idA).add(idB);
    this.connections.get(idB).add(idA);
  }

  /**
   * Calculates memory-based score for a motif
   * @private
   */
  _calculateMemoryScore(word, pressures) {
    let score = 0;

    // Short-term memory boost
    if (this.shortTermMemory.has(word)) {
      const entry = this.shortTermMemory.get(word);
      const recency = Math.max(0, 1 - (Date.now() - entry.lastUsed) / 60000);
      score += entry.weight * recency * 0.3;
    }

    // Medium-term pattern recognition
    const patternKey = this._getCurrentPatternKey();
    if (this.mediumTermMemory.has(patternKey)) {
      const entry = this.mediumTermMemory.get(patternKey);
      if (entry.words.includes(word)) {
        score += entry.significance * 0.2;
      }
    }

    // Long-term thematic consistency
    if (this.longTermMemory.has(word)) {
      const entry = this.longTermMemory.get(word);
      score += entry.thematicWeight * 0.15;
      score += entry.stability * 0.1;
    }

    return score;
  }

  /**
   * Calculates context-aware score for a motif
   * @private
   */
  _calculateContextScore(word, pressures) {
    let score = 0;

    // Contextual weight based on current pressure state
    const contextSignature = this._createContextSignature(pressures, []);
    const contextKey = `${word}_${contextSignature}`;
    
    if (this.contextualWeights.has(contextKey)) {
      const entry = this.contextualWeights.get(contextKey);
      const recency = Math.max(0, 1 - (Date.now() - entry.lastUsed) / 300000);
      score += entry.weight * recency * 0.25;
    }

    // Pressure-specific context
    const pressureContext = this._getPressureContext(pressures);
    const pressureContextKey = `${word}_${pressureContext}`;
    if (this.contextualWeights.has(pressureContextKey)) {
      const entry = this.contextualWeights.get(pressureContextKey);
      const recency = Math.max(0, 1 - (Date.now() - entry.lastUsed) / 300000);
      score += entry.weight * recency * 0.1;
    }

    return score;
  }

  /**
   * Calculates thematic consistency score for a motif
   * @private
   */
  _calculateThematicScore(word, pressures) {
    let score = 0;

    // Thematic cluster cohesion
    const clusterId = this._getClusterId(word);
    if (this.thematicClusters.has(clusterId)) {
      const cluster = this.thematicClusters.get(clusterId);
      score += cluster.cohesion * 0.2;
    }

    // Thematic consistency with recent emissions
    const recentThemes = this._getRecentThemes();
    if (recentThemes.includes(word)) {
      score += 0.15;
    }

    // Valence consistency
    const wordValence = WordClassifier.getValence(word);
    const pressureValence = this._getPressureValence(pressures);
    if (wordValence !== 0 && pressureValence !== 0) {
      const valenceMatch = (wordValence > 0 && pressureValence > 0) || (wordValence < 0 && pressureValence < 0);
      if (valenceMatch) {
        score += 0.1;
      }
    }

    return score;
  }

  /**
   * Gets current pattern key for context
   * @private
   */
  _getCurrentPatternKey() {
    // Use last few words from emission history
    const recentWords = this.emissionHistory.slice(-3).map(e => e.word || e.text || e.sentence || '').filter(Boolean);
    return recentWords.join('_');
  }

  /**
   * Gets pressure context signature
   * @private
   */
  _getPressureContext(pressures) {
    const dominantPressure = Object.entries(pressures)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'neutral';
    return `pressure_${dominantPressure}`;
  }

  /**
   * Gets recent thematic words
   * @private
   */
  _getRecentThemes() {
    const recent = this.emissionHistory.slice(-10);
    const themes = new Set();
    recent.forEach(entry => {
      if (entry.word) themes.add(entry.word);
    });
    return Array.from(themes);
  }

  /**
   * Gets pressure valence based on current state
   * @private
   */
  _getPressureValence(pressures) {
    // Simple heuristic: aggression and resistance tend to be negative,
    // exploration and contemplation tend to be positive
    const positivePressures = pressures.exploration + pressures.contemplation;
    const negativePressures = pressures.aggression + pressures.resistance;
    return positivePressures - negativePressures;
  }

  /**
   * Gets memory statistics for debugging
   * @public
   */
  getMemoryStats() {
    return {
      shortTermSize: this.shortTermMemory.size,
      mediumTermSize: this.mediumTermMemory.size,
      longTermSize: this.longTermMemory.size,
      thematicClusters: this.thematicClusters.size,
      contextualWeights: this.contextualWeights.size,
      totalMotifs: this.motifs.size
    };
  }

  /**
   * Clears all enhanced memory (for testing/reset)
   * @public
   */
  clearMemory() {
    this.shortTermMemory.clear();
    this.mediumTermMemory.clear();
    this.longTermMemory.clear();
    this.emissionHistory = [];
    this.thematicClusters.clear();
    this.contextualWeights.clear();
  }
}
