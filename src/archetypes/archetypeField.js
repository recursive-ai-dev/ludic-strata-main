import { getRng } from '../prng/rngInstance.js';

/**
 * Manages archetype selection based on pressure vectors and stratum affinities.
 * Archetypes represent thematic patterns with fingerprints, pattern families, and associated phrases.
 */
export class ArchetypeField {
  /**
 * Initializes the archetype field with predefined archetypes.
 */
  constructor() {
    this.archetypes = [
      {
        id: 'descent',
        fingerprint: { exploration: -0.2, aggression: 0.3, contemplation: 0.5, resistance: -0.1, attachment: 0.4, entropy: 0.2, velocity: -0.3, weight: 0.8 },
        patternFamilies: ['flow_dissolve','attach_wound','compound_breath','surreal_drift','declare_state'],
        phrases: ['downward','beneath','under the floor of the world','where the light does not reach','into the deep','toward the root']
      },
      {
        id: 'threshold',
        fingerprint: { exploration: 0.7, aggression: 0.1, contemplation: 0.3, resistance: 0.2, attachment: -0.2, entropy: 0.3, velocity: 0.1, weight: 0.2 },
        patternFamilies: ['question_open','question_conditional','declare_emergence','compound_dual','fragment_echo'],
        phrases: ['at the edge','on the seam','between one thing and another','the door that is also a wall','a liminal','the threshold']
      },
      {
        id: 'return',
        fingerprint: { exploration: -0.1, aggression: -0.2, contemplation: 0.4, resistance: -0.3, attachment: 0.7, entropy: -0.2, velocity: -0.1, weight: 0.4 },
        patternFamilies: ['attach_return','attach_echo','flow_accrete','declare_being','compound_cascade'],
        phrases: ['again','as before','the same','returning','the old shape','once more','what was is again']
      },
      {
        id: 'wound',
        fingerprint: { exploration: -0.3, aggression: 0.2, contemplation: 0.3, resistance: 0.3, attachment: 0.5, entropy: 0.1, velocity: -0.2, weight: 0.9 },
        patternFamilies: ['attach_wound','negate_void','fragment_stark','declare_state','flow_dissolve'],
        phrases: ['the cut that does not close','the absence that presses','still bleeding','unhealed','a hollow where','what was taken']
      },
      {
        id: 'vow',
        fingerprint: { exploration: 0.1, aggression: 0.6, contemplation: 0.2, resistance: 0.5, attachment: 0.5, entropy: -0.3, velocity: 0.3, weight: 0.6 },
        patternFamilies: ['imperative_command','imperative_warning','fragment_stark','negate_refusal','declare_being'],
        phrases: ['the promise made','the oath','what was sworn','bound by','the pact','bear witness','the binding']
      },
      {
        id: 'omen',
        fingerprint: { exploration: 0.4, aggression: 0.1, contemplation: 0.4, resistance: 0.2, attachment: 0.1, entropy: 0.5, velocity: 0.1, weight: 0.4 },
        patternFamilies: ['imperative_warning','surreal_juxtapose','question_rhetorical','fragment_rupture','declare_emergence'],
        phrases: ['the sign','a warning','something coming','the shape of what will be','read the sky','the signs gather','portent']
      },
      {
        id: 'dissolution',
        fingerprint: { exploration: 0.2, aggression: -0.1, contemplation: 0.1, resistance: 0.1, attachment: -0.5, entropy: 0.9, velocity: 0.2, weight: -0.3 },
        patternFamilies: ['surreal_juxtapose','surreal_paradox','surreal_drift','negate_inversion','fragment_rupture'],
        phrases: ['unbinding','the edges blur','coming apart','no longer one thing','falling through itself','the form lets go']
      }
    ];
    this.history = [];
    this.lastActivation = null;
    this._lastPressures = null;
    
    // Improvement 1: Enhanced Archetype Blending System
    this.blendThreshold = 0.3;
    
    // Improvement 2: Archetype Memory and Narrative Arc Tracking
    this.narrativeArc = {
      archetypeHistory: [],
      dominantArchetypes: new Map(),
      arcPhase: 'beginning',
      arcProgress: 0
    };
    
    // Improvement 3: Dynamic Pattern Family Weighting
    this.patternUsage = new Map();
    this.contextualPatternWeights = new Map();
    
    // Improvement 4: Archetype Validation and Quality Assurance
    this.validationCache = new Map();
  }

  /**
 * Activates the most suitable archetype based on pressure vectors and optional stratum context.
 * @param {Object} pressures - Pressure vector with keys matching fingerprint dimensions
 * @param {Object} [stratum] - Optional stratum context with primary stratum name
 * @returns {Object} Activation result with primary/secondary archetypes and scores
 */
  activate(pressures, stratum) {
    if (!pressures || typeof pressures !== 'object') {
      pressures = {};
    }
    const scored = this.archetypes.map(a => {
      let score = 0;
      for (const key in a.fingerprint) {
        const fpVal = a.fingerprint[key];
        const pressVal = pressures[key] || 0;
        if (fpVal >= 0) score += fpVal * pressVal;
        else score += Math.abs(fpVal) * (1 - pressVal);
      }
      if (stratum) {
        const aff = this._stratumAffinity(a.id, stratum.primary);
        score += aff * 0.3;
      }
      if (this.lastActivation && this.lastActivation.id === a.id) score += 0.08;
      return { id: a.id, score, archetype: a };
    });

    scored.sort((x, y) => {
      if (y.score !== x.score) return y.score - x.score;
      return x.id.localeCompare(y.id);
    });

    const dominant = scored[0];
    const secondary = scored[1];
    const activation = {
      primary: dominant.id,
      primaryScore: dominant.score,
      secondary: secondary.id,
      secondaryScore: secondary.score,
      blend: secondary.score / Math.max(dominant.score, 0.01),
      archetype: dominant.archetype,
      allScores: scored.map(s => ({ id: s.id, score: +s.score.toFixed(3) }))
    };

    this.lastActivation = activation;
    this.history.push({ primary: activation.primary, score: activation.primaryScore });
    if (this.history.length > 40) this.history.shift();

    return activation;
  }

  /**
 * Calculates affinity between an archetype and a stratum.
 * @private
 * @param {string} archetypeId - ID of the archetype
 * @param {string} stratumName - Name of the stratum
 * @returns {number} Affinity score between 0 and 1
 */
  _stratumAffinity(archetypeId, stratumName) {
    const map = {
      seeker:    { threshold: 1.0, omen: 0.6, return: 0.2 },
      striker:   { vow: 1.0, wound: 0.5, omen: 0.4 },
      witness:   { return: 0.9, descent: 0.7, threshold: 0.4 },
      dissenter: { dissolution: 1.0, wound: 0.6, omen: 0.3 },
      binder:    { return: 1.0, wound: 0.8, vow: 0.6 },
      drifter:   { dissolution: 0.9, threshold: 0.5, descent: 0.3 }
    };
    return (map[stratumName] && map[stratumName][archetypeId]) || 0;
  }

  /**
 * Gets a random phrase associated with an archetype.
 * @param {string} archetypeId - ID of the archetype
 * @returns {string} A random phrase from the archetype's phrase list
 */
  getPhrase(archetypeId) {
    const a = this.archetypes.find(x => x.id === archetypeId);
    if (!a) return '';
    return getRng().pick(a.phrases);
  }

  /**
 * Gets the full archetype object by ID.
 * @param {string} archetypeId - ID of the archetype
 * @returns {Object|null} The archetype object or null if not found
 */
  getArchetype(archetypeId) {
    return this.archetypes.find(x => x.id === archetypeId) || null;
  }

  /**
 * Gets the preferred pattern families for an archetype.
 * @param {string} archetypeId - ID of the archetype
 * @returns {string[]} Array of pattern family names
 */
  getPreferredPatterns(archetypeId) {
    const a = this.archetypes.find(x => x.id === archetypeId);
    return a ? a.patternFamilies : [];
  }

  /**
 * Serializes the current state for persistence.
 * @returns {Object} Serialized state with history and last activation
 */
  serialize() {
    return {
      history: this.history.slice(),
      lastActivation: this.lastActivation
    };
  }

  /**
 * Restores state from serialized data.
 * @param {Object} data - Serialized state object
 */
  deserialize(data) {
    if (!data) return;
    this.history = Array.isArray(data.history) ? data.history.slice() : [];
    this.lastActivation = data.lastActivation || null;
  }

  /**
 * Resets the field state by clearing history and last activation.
 */
  reset() {
    this.history = [];
    this.lastActivation = null;
    this.narrativeArc = {
      archetypeHistory: [],
      dominantArchetypes: new Map(),
      arcPhase: 'beginning',
      arcProgress: 0
    };
    this.patternUsage = new Map();
    this.contextualPatternWeights = new Map();
    this.validationCache = new Map();
  }

  // ========================================
  // IMPROVEMENT 1: Enhanced Archetype Blending System
  // ========================================

  /**
   * Gets a blended archetype activation with smooth transitions between archetypes.
   * @param {Object} pressures - Pressure vector
   * @param {Object} [stratum] - Optional stratum context
   * @param {number} [blendThreshold=0.3] - Minimum blend ratio to trigger blending
   * @returns {Object} Enhanced activation with blending information
   */
  getBlendedArchetype(pressures, stratum, blendThreshold = 0.3) {
    const activation = this.activate(pressures, stratum);
    
    // If secondary archetype is strong enough, create a blend
    if (activation.blend > blendThreshold) {
      const primary = activation.archetype;
      const secondary = this.getArchetype(activation.secondary);
      
      return {
        ...activation,
        isBlended: true,
        blendedArchetype: this._createArchetypeBlend(primary, secondary, activation.blend),
        blendDetails: {
          primaryWeight: 1 - activation.blend,
          secondaryWeight: activation.blend,
          dominant: activation.primary,
          secondary: activation.secondary
        }
      };
    }
    
    return { ...activation, isBlended: false };
  }

  /**
   * Creates a blended archetype from two archetypes.
   * @private
   * @param {Object} primary - Primary archetype
   * @param {Object} secondary - Secondary archetype
   * @param {number} blendRatio - Blend ratio (0 to 1)
   * @returns {Object} Blended archetype
   */
  _createArchetypeBlend(primary, secondary, blendRatio) {
    // Blend fingerprints
    const blendedFingerprint = {};
    for (const key in primary.fingerprint) {
      blendedFingerprint[key] = primary.fingerprint[key] * (1 - blendRatio) + 
                               secondary.fingerprint[key] * blendRatio;
    }
    
    // Combine pattern families (prioritize primary)
    const patternFamilies = [...new Set([
      ...primary.patternFamilies,
      ...secondary.patternFamilies
    ])];
    
    // Combine phrases with weighted selection
    const phrases = [
      ...primary.phrases.slice(0, Math.ceil(primary.phrases.length * (1 - blendRatio))),
      ...secondary.phrases.slice(0, Math.ceil(secondary.phrases.length * blendRatio))
    ];
    
    return {
      id: `${primary.id}-${secondary.id}-blend`,
      fingerprint: blendedFingerprint,
      patternFamilies,
      phrases
    };
  }

  // ========================================
  // IMPROVEMENT 2: Archetype Memory and Narrative Arc Tracking
  // ========================================

  /**
   * Updates the narrative arc with current archetype activation.
   * @param {string} archetypeId - ID of the activated archetype
   */
  updateNarrativeArc(archetypeId) {
    this.narrativeArc.archetypeHistory.push({
      archetype: archetypeId,
      timestamp: Date.now(),
      pressureSnapshot: this._lastPressures
    });
    
    // Maintain history length
    if (this.narrativeArc.archetypeHistory.length > 100) {
      this.narrativeArc.archetypeHistory.shift();
    }
    
    // Update dominance tracking
    const count = (this.narrativeArc.dominantArchetypes.get(archetypeId) || 0) + 1;
    this.narrativeArc.dominantArchetypes.set(archetypeId, count);
    
    // Update arc phase based on history patterns
    this._updateArcPhase();
  }

  /**
   * Gets narrative context based on recent archetype history.
   * @returns {Object} Narrative context with phase and tension modifier
   */
  _getNarrativeContext() {
    const history = this.narrativeArc.archetypeHistory;
    if (history.length < 5) return { phase: 'beginning', tension: 0.1 };
    
    // Analyze recent archetype patterns
    const recent = history.slice(-10);
    const archetypeCounts = new Map();
    recent.forEach(entry => {
      archetypeCounts.set(entry.archetype, (archetypeCounts.get(entry.archetype) || 0) + 1);
    });
    
    // Determine narrative phase
    const mostRecent = recent[recent.length - 1]?.archetype;
    const diversity = archetypeCounts.size;
    const consistency = Math.max(...archetypeCounts.values()) / recent.length;
    
    let phase = 'beginning';
    let tensionModifier = 0;
    
    if (diversity >= 4) phase = 'climax';
    else if (consistency > 0.7) phase = 'falling';
    else if (recent.length > 20) phase = 'resolution';
    else phase = 'rising';
    
    // Calculate tension based on phase
    switch(phase) {
      case 'beginning': tensionModifier = 0.1; break;
      case 'rising': tensionModifier = 0.3; break;
      case 'climax': tensionModifier = 0.6; break;
      case 'falling': tensionModifier = 0.4; break;
      case 'resolution': tensionModifier = 0.2; break;
    }
    
    return { phase, tensionModifier, dominantArchetype: mostRecent };
  }

  /**
   * Updates the narrative arc phase based on recent history.
   * @private
   */
  _updateArcPhase() {
    const context = this._getNarrativeContext();
    this.narrativeArc.arcPhase = context.phase;
    
    // Update progress (0.0 to 1.0)
    const totalHistory = this.narrativeArc.archetypeHistory.length;
    if (totalHistory > 0) {
      this.narrativeArc.arcProgress = Math.min(1.0, totalHistory / 50);
    }
  }

  /**
   * Activates archetype with narrative context awareness.
   * @param {Object} pressures - Pressure vector
   * @param {Object} [stratum] - Optional stratum context
   * @returns {Object} Activation with narrative context
   */
  activateWithNarrativeContext(pressures, stratum) {
    const activation = this.activate(pressures, stratum);
    const context = this._getNarrativeContext();
    
    // Apply narrative context modifiers
    const modifiedPressures = { ...pressures };
    if (context.phase === 'climax') {
      modifiedPressures.aggression *= 1.2;
      modifiedPressures.entropy *= 1.1;
    } else if (context.phase === 'resolution') {
      modifiedPressures.contemplation *= 1.2;
      modifiedPressures.attachment *= 1.1;
    }
    
    const contextualActivation = this.activate(modifiedPressures, stratum);
    this._lastPressures = pressures;
    this.updateNarrativeArc(contextualActivation.primary);
    
    return {
      ...contextualActivation,
      narrativeContext: context,
      arcProgress: this.narrativeArc.arcProgress
    };
  }

  /**
   * Gets the current narrative arc state.
   * @returns {Object} Narrative arc information
   */
  getNarrativeArc() {
    return {
      ...this.narrativeArc,
      dominantArchetypes: Object.fromEntries(this.narrativeArc.dominantArchetypes)
    };
  }

  // ========================================
  // IMPROVEMENT 3: Dynamic Pattern Family Weighting
  // ========================================

  /**
   * Gets weighted pattern families based on context and usage patterns.
   * @param {string} archetypeId - ID of the archetype
   * @param {Object} [context] - Contextual information
   * @returns {string[]} Weighted pattern families sorted by priority
   */
  getWeightedPatternFamilies(archetypeId, context = {}) {
    const archetype = this.getArchetype(archetypeId);
    if (!archetype) return [];
    
    const baseFamilies = archetype.patternFamilies;
    const weights = new Map();
    
    // Base weights from archetype definition
    baseFamilies.forEach((family, index) => {
      weights.set(family, 1.0);
    });
    
    // Apply usage-based weighting
    baseFamilies.forEach(family => {
      const usage = this.patternUsage.get(family);
      if (usage) {
        // Decay factor for overuse
        const decay = Math.exp(-(Date.now() - usage.lastUsed) / (1000 * 60 * 10)); // 10 minute half-life
        const overusePenalty = Math.max(0, 1 - (usage.count / 20)); // Penalty after 20 uses
        weights.set(family, weights.get(family) * decay * overusePenalty);
      }
    });
    
    // Apply contextual weighting
    if (context.pressures) {
      const pressureKey = this._generatePressureKey(context.pressures);
      const contextualWeights = this.contextualPatternWeights.get(pressureKey);
      if (contextualWeights) {
        Object.entries(contextualWeights).forEach(([family, weight]) => {
          if (weights.has(family)) {
            weights.set(family, weights.get(family) * weight);
          }
        });
      }
    }
    
    // Apply narrative context weighting
    if (context.narrativePhase) {
      const phaseWeights = this._getPhasePatternWeights(context.narrativePhase);
      baseFamilies.forEach(family => {
        if (phaseWeights[family]) {
          weights.set(family, weights.get(family) * phaseWeights[family]);
        }
      });
    }
    
    // Sort by weight and return
    return Array.from(weights.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([family]) => family);
  }

  /**
   * Records pattern usage for dynamic weighting.
   * @param {string} patternName - Name of the pattern used
   */
  recordPatternUsage(patternName) {
    const usage = this.patternUsage.get(patternName) || { count: 0, lastUsed: 0, weight: 1.0 };
    usage.count++;
    usage.lastUsed = Date.now();
    this.patternUsage.set(patternName, usage);
  }

  /**
   * Generates a key for pressure-based contextual weighting.
   * @private
   * @param {Object} pressures - Pressure vector
   * @returns {string} Pressure key
   */
  _generatePressureKey(pressures) {
    const keys = ['exploration', 'aggression', 'contemplation', 'resistance', 'attachment', 'entropy', 'velocity', 'weight'];
    return keys.map(k => Math.round(pressures[k] * 10)).join('-');
  }

  /**
   * Gets pattern weights based on narrative phase.
   * @private
   * @param {string} phase - Narrative phase
   * @returns {Object} Pattern weights for the phase
   */
  _getPhasePatternWeights(phase) {
    const weights = {
      'fragment_stark': 1.0, 'fragment_echo': 1.0, 'fragment_staccato': 1.0, 'fragment_rupture': 1.0,
      'declare_being': 1.0, 'declare_motion': 1.0, 'declare_state': 1.0, 'declare_emergence': 1.0, 'declare_quality': 1.0,
      'flow_meander': 1.0, 'flow_accrete': 1.0, 'flow_dissolve': 1.0,
      'question_open': 1.0, 'question_conditional': 1.0, 'question_rhetorical': 1.0,
      'imperative_command': 1.0, 'imperative_warning': 1.0, 'imperative_break': 1.0,
      'negate_refusal': 1.0, 'negate_void': 1.0, 'negate_inversion': 1.0,
      'attach_return': 1.0, 'attach_echo': 1.0, 'attach_wound': 1.0,
      'compound_dual': 1.0, 'compound_cascade': 1.0, 'compound_breath': 1.0,
      'surreal_juxtapose': 1.0, 'surreal_paradox': 1.0, 'surreal_drift': 1.0
    };
    
    switch(phase) {
      case 'beginning':
        weights.question_open = 1.5;
        weights.declare_being = 1.3;
        break;
      case 'rising':
        weights.flow_meander = 1.4;
        weights.question_conditional = 1.3;
        break;
      case 'climax':
        weights.fragment_stark = 1.6;
        weights.imperative_command = 1.5;
        weights.surreal_paradox = 1.4;
        break;
      case 'falling':
        weights.attach_return = 1.5;
        weights.declare_state = 1.3;
        break;
      case 'resolution':
        weights.flow_dissolve = 1.4;
        weights.declare_quality = 1.3;
        break;
    }
    
    return weights;
  }

  // ========================================
  // IMPROVEMENT 4: Archetype Validation and Quality Assurance
  // ========================================

  /**
   * Validates an archetype definition.
   * @param {Object} archetype - Archetype to validate
   * @returns {Object} Validation result with errors and warnings
   */
  validateArchetype(archetype) {
    const cacheKey = JSON.stringify(archetype);
    if (this.validationCache.has(cacheKey)) {
      return this.validationCache.get(cacheKey);
    }
    
    const errors = [];
    
    // Check required fields
    if (!archetype.id || typeof archetype.id !== 'string') {
      errors.push('Archetype must have a string id');
    }
    
    if (!archetype.fingerprint || typeof archetype.fingerprint !== 'object') {
      errors.push('Archetype must have a fingerprint object');
    } else {
      const requiredKeys = ['exploration', 'aggression', 'contemplation', 'resistance', 'attachment', 'entropy', 'velocity', 'weight'];
      requiredKeys.forEach(key => {
        if (typeof archetype.fingerprint[key] !== 'number' || archetype.fingerprint[key] < -1 || archetype.fingerprint[key] > 1) {
          errors.push(`Fingerprint.${key} must be a number between -1 and 1`);
        }
      });
    }
    
    if (!Array.isArray(archetype.patternFamilies)) {
      errors.push('Archetype must have an array of patternFamilies');
    }
    
    if (!Array.isArray(archetype.phrases)) {
      errors.push('Archetype must have an array of phrases');
    }
    
    // Check fingerprint uniqueness
    const allFingerprints = this.archetypes.map(a => a.fingerprint);
    const currentFingerprint = archetype.fingerprint;
    let uniquenessScore = 0;
    
    allFingerprints.forEach(fp => {
      if (fp === currentFingerprint) return; // Skip self
      const distance = this._calculateFingerprintDistance(fp, currentFingerprint);
      if (distance < 0.3) {
        uniquenessScore++;
      }
    });
    
    if (uniquenessScore > 0) {
      errors.push(`Archetype fingerprint is too similar to existing archetypes (score: ${uniquenessScore})`);
    }
    
    const result = {
      isValid: errors.length === 0,
      errors,
      warnings: this._generateArchetypeWarnings(archetype)
    };
    
    // Cache result
    this.validationCache.set(cacheKey, result);
    return result;
  }

  /**
   * Generates warnings for archetype quality issues.
   * @private
   * @param {Object} archetype - Archetype to analyze
   * @returns {Array} Array of warning messages
   */
  _generateArchetypeWarnings(archetype) {
    const warnings = [];
    
    // Check for extreme values
    Object.entries(archetype.fingerprint).forEach(([key, value]) => {
      if (Math.abs(value) > 0.8) {
        warnings.push(`Fingerprint.${key} has extreme value (${value}), consider moderating for better blending`);
      }
    });
    
    // Check pattern family coverage
    const allPatternFamilies = new Set();
    this.archetypes.forEach(a => a.patternFamilies.forEach(f => allPatternFamilies.add(f)));
    const unusedFamilies = archetype.patternFamilies.filter(f => !allPatternFamilies.has(f));
    if (unusedFamilies.length > 0) {
      warnings.push(`Unknown pattern families: ${unusedFamilies.join(', ')}`);
    }
    
    // Check phrase quality
    if (archetype.phrases.length < 3) {
      warnings.push('Consider adding more phrases for better variety');
    }
    
    return warnings;
  }

  /**
   * Calculates distance between two fingerprint vectors.
   * @private
   * @param {Object} fp1 - First fingerprint
   * @param {Object} fp2 - Second fingerprint
   * @returns {number} Euclidean distance
   */
  _calculateFingerprintDistance(fp1, fp2) {
    const keys = Object.keys(fp1);
    let sum = 0;
    keys.forEach(key => {
      sum += Math.pow((fp1[key] - fp2[key]), 2);
    });
    return Math.sqrt(sum);
  }

  /**
   * Gets system health metrics.
   * @returns {Object} Health metrics for all archetypes and patterns
   */
  getSystemHealth() {
    const health = {
      archetypes: {
        count: this.archetypes.length,
        valid: 0,
        warnings: 0,
        errors: 0
      },
      patterns: {
        coverage: 0,
        diversity: 0
      },
      performance: {
        lastActivationTime: 0,
        averageActivationTime: 0
      }
    };
    
    // Validate all archetypes
    this.archetypes.forEach(archetype => {
      const validation = this.validateArchetype(archetype);
      if (validation.isValid) {
        health.archetypes.valid++;
      } else {
        health.archetypes.errors += validation.errors.length;
      }
      health.archetypes.warnings += validation.warnings.length;
    });
    
    // Calculate pattern coverage
    const usedPatterns = new Set();
    this.archetypes.forEach(a => a.patternFamilies.forEach(f => usedPatterns.add(f)));
    // Pattern coverage cannot be computed here without access to the global pattern registry.
    health.patterns.coverage = 0;
    
    // Calculate diversity (average fingerprint distance)
    let totalDistance = 0;
    let comparisons = 0;
    for (let i = 0; i < this.archetypes.length; i++) {
      for (let j = i + 1; j < this.archetypes.length; j++) {
        totalDistance += this._calculateFingerprintDistance(
          this.archetypes[i].fingerprint,
          this.archetypes[j].fingerprint
        );
        comparisons++;
      }
    }
    health.patterns.diversity = comparisons > 0 ? totalDistance / comparisons : 0;
    
    return health;
  }

  /**
   * Serializes with validation and health metrics.
   * @returns {Object} Enhanced serialized data with validation info
   */
  serializeWithValidation() {
    const data = this.serialize();
    data.validation = {
      health: this.getSystemHealth(),
      timestamp: Date.now()
    };
    return data;
  }

  /**
   * Adds a new archetype with validation.
   * @param {Object} archetype - Archetype definition
   * @returns {boolean} True if added successfully, false otherwise
   */
  addArchetype(archetype) {
    const validation = this.validateArchetype(archetype);
    if (!validation.isValid) {
      console.warn('Archetype validation failed:', validation.errors);
      return false;
    }
    
    this.archetypes.push(archetype);
    this.validationCache.clear(); // Clear cache since archetypes changed
    return true;
  }
}
