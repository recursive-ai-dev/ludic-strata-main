import { Morphology } from '../morphology/morphology.js';
import { getRng } from '../prng/rngInstance.js';

/**
 * EmissionGate manages text generation based on lattice content, pressures, and directives.
 * Uses pattern-based sentence construction with configurable thresholds and word banks.
 */
export class EmissionGate {
  static #TENSION_HIGH_THRESHOLD = 0.7;
  static #TENSION_LOW_THRESHOLD = 0.3;
  static #TENSION_MID_THRESHOLD = 0.4;
  static #PRESSURE_THRESHOLD = 0.4;
  static #ENTROPY_THRESHOLD = 0.5;
  static #ARTICLE_THE_CHANCE = 0.6;
  static #QUESTION_NOUN_CHANCE = 0.5;
  static #ARCHETYPE_PHRASE_CHANCE = 0.35;
  static #ENTROPY_MUTATE_CHANCE = 0.4;
  static #MAX_HISTORY_SIZE = 30;
  static #MAX_MOTIF_IDS = 200;
  static #MOTIF_RETENTION_COUNT = 100;
  static #MAX_PATTERN_ATTEMPTS = 10;
  static #MIN_SENTENCE_LENGTH = 2;

  constructor() {
    this.emissionHistory = [];
    this.usedMotifIds = new Set();
    this.sentencePatterns = this._buildPatternSpace();
  }

  _buildPatternSpace() {
    const gate = this;
    return {
      fragment_stark: (words) => `${words[0]}.`,
      fragment_echo: (words) => `${words[0]}${words[1] ? ' — ' + words[1] : ''}.`,
      fragment_staccato: (words) => words.slice(0, 3).join('. ') + '.',
      fragment_rupture: (words) => `${words[0]}, then ${words[1] || 'nothing'}.`,
      declare_being: (words) => `The ${words[0]} ${gate._pickFromBank('conjugate')} ${words[1] || 'here'}.`,
      declare_motion: (words) => `${gate.article(words[0])} ${words[0]} ${gate._pickFromBank('motionVerb')} ${words[1] ? 'toward ' + words[1] : 'onward'}.`,
      declare_state: (words) => `Something ${words[0]} ${gate._pickFromBank('linkingPhrase')} ${words[1] || words[0]}.`,
      declare_emergence: (words) => `From the ${words[0]}, ${words[1] || 'a shape'} ${gate._pickFromBank('emergeVerb')}.`,
      declare_quality: (words) => `It is ${words[0]}${words[1] ? ', and ' + words[1] : ''}.`,
      flow_meander: (words) => `The ${words[0]} and the ${words[1] || 'silence'} move ${words[2] ? 'through ' + words[2] : 'together'}, ${gate._pickFromBank('flowingSuffix')}.`,
      flow_accrete: (words) => `${gate.article(words[0])} ${words[0]} gathers ${words[1] || 'weight'}, ${words[2] ? 'pressing into ' + words[2] : 'slowly'}.`,
      flow_dissolve: (words) => `Where the ${words[0]} was, now only ${words[1] || 'residue'}${words[2] ? ' and ' + words[2] : ''}.`,
      question_open: (words) => `What is the ${words[0]}${words[1] ? ' of the ' + words[1] : ''}?`,
      question_conditional: (words) => `If the ${words[0]} ${gate._pickFromBank('conditionVerb')} ${words[1] || 'differently'} —`,
      question_rhetorical: (words) => `Does the ${words[0]} ${gate._pickFromBank('knowVerb')} its own ${words[1] || 'name'}?`,
      imperative_command: (words) => `${gate._pickFromBank('commandVerb')} the ${words[0]}.`,
      imperative_warning: (words) => `The ${words[0]} ${gate._pickFromBank('warningPhrase')}${words[1] ? ' the ' + words[1] : ''}.`,
      imperative_break: (words) => `${words[0].toUpperCase()}. ${words[1] ? words[1].toUpperCase() + '.' : ''}`,
      negate_refusal: (words) => `Not ${words[0]}. Not ${words[1] || 'this'}.`,
      negate_void: (words) => `There is no ${words[0]} here, only its ${words[1] || 'absence'}.`,
      negate_inversion: (words) => `The ${words[0]} un${Morphology.verbify(words[0])} itself.`,
      attach_return: (words) => `Again, the ${words[0]}. Always the ${words[0]}.`,
      attach_echo: (words) => `You said ${words[0]} and the ${words[1] || 'walls'} remembered.`,
      attach_wound: (words) => `The ${words[0]} carries the shape of ${words[1] || 'what was lost'}.`,
      compound_dual: (words) => `${gate.article(words[0])} ${words[0]} and ${gate.article(words[1] || 'void')} ${words[1] || 'void'}, ${gate._pickFromBank('compoundBridge')}.`,
      compound_cascade: (words) => {
        return words.slice(0, 4).reduce((acc, w, i) => {
          if (i === 0) return `The ${w}`;
          if (i === 1) return `${acc} becomes ${w}`;
          if (i === 2) return `${acc}, which ${gate._pickFromBank('transitionVerb')} into ${w}`;
          return `${acc}, and finally ${w}`;
        }, '') + '.';
      },
      compound_breath: (words) => `${words[0]} — ${gate._pickFromBank('pausePhrase')} — ${words[1] || words[0]}.`,
      surreal_juxtapose: (words) => `The ${words[0]} tastes of ${words[1] || 'geometry'}. ${words[2] ? 'The ' + words[2] + ' listens.' : ''}`,
      surreal_paradox: (words) => `${words[0]} is the sound the ${words[1] || 'color'} makes when it ${gate._pickFromBank('paradoxVerb')}.`,
      surreal_drift: (words) => `Between ${words[0]} and ${words[1] || words[0]}, a ${words[2] || gate.generateAbstract(words)} that ${gate._pickFromBank('driftVerb')}.`
    };
  }

  static #WORD_BANKS = {
    conjugate: ['is', 'was', 'becomes', 'remains', 'turns'],
    motionVerb: ['moves', 'shifts', 'drifts', 'pulls', 'presses', 'bleeds', 'seeps', 'crawls', 'surges', 'spirals'],
    emergeVerb: ['emerges', 'unfolds', 'crystallizes', 'coalesces', 'surfaces', 'congeals', 'erupts', 'breathes'],
    linkingPhrase: ['resembles', 'recalls', 'mirrors', 'inhabits', 'weighs like', 'burns like', 'tastes of'],
    flowingSuffix: ['endlessly', 'without resolution', 'like old water', 'as if remembering', 'refusing nothing', 'without name', 'toward no shore'],
    conditionVerb: ['moved', 'spoke', 'fractured', 'bent', 'collapsed', 'opened', 'bled', 'turned'],
    knowVerb: ['know', 'remember', 'recognize', 'feel', 'deny', 'mourn', 'celebrate'],
    commandVerb: ['Break', 'Burn', 'Hold', 'Release', 'Name', 'Bury', 'Open', 'Seal', 'Cut', 'Feed'],
    warningPhrase: ['does not forgive', 'will not wait for', 'has already consumed', 'is hungry for', 'rejects', 'devours'],
    compoundBridge: ['bound by pressure alone', 'neither one nor the other', 'in uneasy equilibrium', 'collapsing inward', 'resonating', 'without boundary'],
    transitionVerb: ['dissolves', 'hardens', 'folds', 'bleeds', 'transmutes', 'corrodes'],
    pausePhrase: ['a breath', 'the space between', 'held pressure', 'a silence thick enough to cut', 'tension without name', 'residual heat'],
    paradoxVerb: ['forgets itself', 'becomes its opposite', 'stops moving but arrives', 'divides by zero', 'dreams of waking'],
    driftVerb: ['refuses to resolve', 'persists anyway', 'neither grows nor shrinks', 'hums at a frequency below hearing', 'waits']
  };

  _pickFromBank(name) { return getRng().pick(EmissionGate.#WORD_BANKS[name]); }

  /**
   * Generates an abstract noun from given words or fallback options.
   * @param {string[]} words - Array of words to derive from
   * @returns {string} Generated abstract noun
   */
  generateAbstract(words) {
    if (!words?.length) return getRng().pick(['residue','threshold','membrane','interval','aperture']);
    return Morphology.derive(words[0], 'noun', { complexity: 0.7 });
  }

  /**
   * Returns appropriate article (a, an, the) for a given word.
   * @param {string} word - The word to get article for
   * @returns {string} Appropriate article
   */
  article(word) {
    if (!word) return 'the';
    return getRng().chance(EmissionGate.#ARTICLE_THE_CHANCE) ? 'the' : (/^[aeiou]/i.test(word) ? 'an' : 'a');
  }

  /**
   * Selects appropriate sentence patterns based on pressures and directives.
   * @param {Object} pressures - Pressure values affecting pattern selection
   * @param {Object} stratum - Stratum information
   * @param {string} entropyDirective - Directive for entropy ('increase', 'decrease', or 'neutral')
   * @param {Object} archetypeActivation - Active archetype with pattern preferences
   * @returns {string[]} Array of pattern names
   */
  selectPatterns(pressures, stratum, entropyDirective, archetypeActivation) {
    const patterns = [];
    const p = pressures || {};
    const tension = p.tension ?? 0.5;

    if (tension > EmissionGate.#TENSION_HIGH_THRESHOLD) patterns.push('fragment_stark','fragment_echo','fragment_staccato','fragment_rupture');
    if (tension < EmissionGate.#TENSION_LOW_THRESHOLD) patterns.push('flow_meander','flow_accrete','flow_dissolve');
    if (p.exploration > EmissionGate.#PRESSURE_THRESHOLD) patterns.push('question_open','question_conditional','question_rhetorical');
    if (p.aggression > EmissionGate.#PRESSURE_THRESHOLD) patterns.push('imperative_command','imperative_warning','imperative_break');
    if (p.resistance > EmissionGate.#PRESSURE_THRESHOLD) patterns.push('negate_refusal','negate_void','negate_inversion');
    if (p.attachment > EmissionGate.#PRESSURE_THRESHOLD) patterns.push('attach_return','attach_echo','attach_wound');
    if (entropyDirective === 'increase' || p.entropy > EmissionGate.#ENTROPY_THRESHOLD) patterns.push('surreal_juxtapose','surreal_paradox','surreal_drift');

    patterns.push('compound_dual','compound_cascade','compound_breath');
    patterns.push('declare_being','declare_motion','declare_state','declare_emergence','declare_quality');

    if (archetypeActivation?._weightedFamilies) {
      archetypeActivation._weightedFamilies.forEach(name => { patterns.push(name, name, name); });
    } else if (archetypeActivation?.archetype?.patternFamilies) {
      archetypeActivation.archetype.patternFamilies.forEach(name => { patterns.push(name, name, name); });
    }

    return patterns;
  }

  /**
   * Emits text based on lattice content, pressures, and various directives.
   * @param {Object} lattice - Lattice containing motifs
   * @param {Object} pressures - Pressure values affecting emission
   * @param {Object} stratum - Stratum information
   * @param {number} tension - Tension level (0-1)
   * @param {string} entropyDirective - Directive for entropy ('increase', 'decrease', or 'neutral')
   * @param {Object} sau - Semantic analysis unit
   * @param {Object} archetypeActivation - Active archetype
   * @param {Object} recorder - Recorder for logging
   * @returns {Object} Emission object with text and metadata
   */
  emit(lattice, pressures, stratum, tension, entropyDirective, sau, archetypeActivation, recorder) {
    if (!lattice?.hasContent?.()) {
      return this.emitBootstrap(sau, pressures, archetypeActivation, recorder);
    }

    if (typeof tension !== 'number' || tension < 0 || tension > 1) {
      tension = 0.5;
    }

    const availablePatterns = this.selectPatterns(pressures, stratum, entropyDirective, archetypeActivation);

    let sentenceCount;
    if (tension > EmissionGate.#TENSION_HIGH_THRESHOLD) sentenceCount = getRng().intRange(2, 5);
    else if (tension > EmissionGate.#TENSION_MID_THRESHOLD) sentenceCount = getRng().intRange(1, 3);
    else sentenceCount = getRng().intRange(1, 2);
    if (entropyDirective === 'increase') sentenceCount = Math.max(sentenceCount, 2);
    if (entropyDirective === 'decrease') sentenceCount = Math.min(sentenceCount, 2);

    const sentences = [];
    const usedPatterns = new Set();
    const traceSentences = [];

    for (let i = 0; i < sentenceCount; i++) {
      let patternName;
      let attempts = 0;
      do {
        patternName = getRng().pick(availablePatterns);
        attempts++;
      } while (usedPatterns.has(patternName) && attempts < EmissionGate.#MAX_PATTERN_ATTEMPTS);
      usedPatterns.add(patternName);

      const patternFn = this.sentencePatterns[patternName];
      if (!patternFn) continue;

      const pathLength = getRng().intRange(2, 5);
      const startCriteria = {};
      if (patternName.startsWith('question')) startCriteria.cls = getRng().chance(EmissionGate.#QUESTION_NOUN_CHANCE) ? 'noun' : undefined;
      if (patternName.startsWith('negate')) startCriteria.valenceSign = getRng().chance(EmissionGate.#ARTICLE_THE_CHANCE) ? -1 : undefined;

      const path = lattice.findPath(startCriteria, pathLength, pressures, this.usedMotifIds);
      if (!path || path.length === 0) continue;
      const words = path.map(p => p.motif?.word).filter(Boolean);
      if (words.length === 0) continue;

      if (entropyDirective === 'increase') {
        if (getRng().chance(EmissionGate.#ENTROPY_MUTATE_CHANCE)) {
          const idx = getRng().intRange(0, words.length - 1);
          words[idx] = Morphology.mutate(words[idx], 0.8);
        }
      }

      try {
        let sentence = patternFn(words);
        if (!sentence || typeof sentence !== 'string') continue;

        if (archetypeActivation && getRng().chance(EmissionGate.#ARCHETYPE_PHRASE_CHANCE)) {
          const phrase = archetypeActivation.archetype?.phrases
            ? getRng().pick(archetypeActivation.archetype.phrases)
            : null;
          if (phrase && typeof phrase === 'string') {
            if (patternName.startsWith('question') || patternName.startsWith('fragment')) {
              sentence = `${phrase.charAt(0).toUpperCase() + phrase.slice(1)} — ${sentence.charAt(0).toLowerCase() + sentence.slice(1)}`;
            } else {
              sentence = sentence.replace(/\.$/, `, ${phrase}.`);
            }
          }
        }

        if (sentence.length > EmissionGate.#MIN_SENTENCE_LENGTH) {
          sentences.push(sentence);
          traceSentences.push({
            pattern: patternName,
            motifIds: path.map(p => p.id).filter(Boolean),
            motifWords: words,
            sentence
          });
        }
      } catch (e) {
        console.warn(`Pattern '${patternName}' failed:`, e.message);
        continue;
      }
    }

    if (sentences.length === 0) {
      return this.emitBootstrap(sau, pressures, archetypeActivation, recorder);
    }

    const text = sentences.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
    const complexity = (text.split(/\s+/).length / 50) + (text.length / 500) + (sentenceCount / 5);

    const emission = {
      text, complexity, tension,
      stratum: stratum?.primary ?? 'void',
      archetype: archetypeActivation?.primary ?? 'none',
      entropyDirective, timestamp: Date.now(),
      patternsUsed: [...usedPatterns],
      sentenceBreakdown: traceSentences
    };

    this.emissionHistory.push(emission);
    if (this.emissionHistory.length > EmissionGate.#MAX_HISTORY_SIZE) this.emissionHistory.shift();

    if (this.usedMotifIds.size > EmissionGate.#MAX_MOTIF_IDS) {
      const arr = [...this.usedMotifIds];
      this.usedMotifIds = new Set(arr.slice(-EmissionGate.#MOTIF_RETENTION_COUNT));
    }

    return emission;
  }

  /**
   * Emits bootstrap text when lattice is empty.
   * @param {Object} sau - Semantic analysis unit
   * @param {Object} pressures - Pressure values
   * @param {Object} archetypeActivation - Active archetype
   * @param {Object} recorder - Recorder for logging
   * @returns {Object} Bootstrap emission object
   */
  emitBootstrap(sau, pressures, archetypeActivation, recorder) {
    const recentWords = sau?.getRecentWords?.(10) ?? [];
    if (recentWords.length === 0) {
      return {
        text: 'The void listens. It has no words yet — only pressure.',
        complexity: 0.2, tension: 0.1, stratum: 'void',
        archetype: archetypeActivation?.primary ?? 'none',
        entropyDirective: 'neutral', timestamp: Date.now(),
        patternsUsed: ['__bootstrap__'],
        sentenceBreakdown: [{ pattern: '__bootstrap__', motifIds: [], motifWords: [], sentence: 'The void listens. It has no words yet — only pressure.' }],
        bootstrap: true
      };
    }

    const transformed = recentWords.map(w => {
      if (getRng().chance(0.3)) return Morphology.derive(w, 'noun', pressures);
      if (getRng().chance(0.3)) return Morphology.derive(w, 'adj', pressures);
      return w;
    });

    const fragments = [];
    if (transformed.length >= 2) {
      fragments.push(`${this.article(transformed[0])} ${transformed[0]} and ${this.article(transformed[1])} ${transformed[1]}`);
      if (transformed[2]) fragments.push(`something ${transformed[2]} stirs`);
    } else {
      fragments.push(`${transformed[0]} — the first pressure`);
    }

    const text = fragments.join('. ') + '.';
    const emission = {
      text: text.charAt(0).toUpperCase() + text.slice(1),
      complexity: 0.15, tension: 0.15, stratum: 'void',
      archetype: archetypeActivation?.primary ?? 'none',
      entropyDirective: 'neutral', timestamp: Date.now(), bootstrap: true,
      patternsUsed: ['__bootstrap__'],
      sentenceBreakdown: [{ pattern: '__bootstrap__', motifIds: [], motifWords: transformed, sentence: text }]
    };
    this.emissionHistory.push(emission);
    return emission;
  }

  /**
   * Returns the emission history.
   * @returns {Array} Array of emission objects
   */
  getHistory() { return this.emissionHistory; }

  /**
   * Serializes the gate state for persistence.
   * @returns {Object} Serialized state
   */
  serialize() {
    return {
      emissionHistory: this.emissionHistory.slice(-10),
      usedMotifIds: [...this.usedMotifIds]
    };
  }

  /**
   * Deserializes and restores gate state.
   * @param {Object} data - Serialized state data
   */
  deserialize(data) {
    if (!data) return;
    if (Array.isArray(data.emissionHistory)) this.emissionHistory = data.emissionHistory.slice();
    if (Array.isArray(data.usedMotifIds)) this.usedMotifIds = new Set(data.usedMotifIds);
  }
}
