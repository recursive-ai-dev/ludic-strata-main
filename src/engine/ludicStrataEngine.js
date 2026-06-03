import { SignalAccretionUnit } from '../pressure/signalAccretionUnit.js';
import { PreferenceStratifier } from '../pressure/preferenceStratifier.js';
import { TensionReservoir } from '../tension/tensionReservoir.js';
import { MotifLattice } from '../motifs/motifLattice.js';
import { EmissionGate } from '../emission/emissionGate.js';
import { EntropyClamp } from '../entropy/entropyClamp.js';
import { ArchetypeField } from '../archetypes/archetypeField.js';
import { TraceRecorder } from '../trace/traceRecorder.js';
import { pluginRegistry } from '../plugins/pluginRegistry.js';

const RELEASE_FACTOR = 0.4;
const FORCE_EMIT_TENSION = 0.5;
const FORCE_EMIT_THRESHOLD_MARGIN = 0.1;
const MAX_INPUT_HISTORY = 50;
const MAX_TRACE_ENTRIES = 15;

export class LudicStrataEngine {
  constructor(options = {}) {
    this.sau = new SignalAccretionUnit();
    this.stratifier = new PreferenceStratifier();
    this.reservoir = new TensionReservoir();
    this.lattice = new MotifLattice();
    this.gate = new EmissionGate();
    this.clamp = new EntropyClamp();
    this.archetypes = new ArchetypeField();
    this.trace = new TraceRecorder();
    this.totalEmissions = 0;
    this.turnNumber = 0;
    this._lastPressures = null;
    this._lastStratum = null;
    this._lastTension = 0;
    this._lastArchetype = null;
    this.pluginRegistry = pluginRegistry;
    
    // Initialize with plugin extensions if provided
    if (options.plugins) {
      this.loadPlugins(options.plugins);
    }
  }
  
  /**
   * Load plugins into the engine
   * @param {Array} plugins - Array of plugin objects
   */
  loadPlugins(plugins) {
    plugins.forEach(plugin => {
      this.pluginRegistry.register(plugin);
    });
    this._applyPluginExtensions();
  }
  
  /**
   * Apply plugin extensions to engine subsystems
   */
  _applyPluginExtensions() {
    // Apply phonetic extensions to Morphology
    const phoneticExts = this.pluginRegistry.getPhoneticExtensions();
    if (phoneticExts.onsets.size > 0) {
      // Extend CONSONANT_ONSETS (would need to update constants module)
    }
    
    // Apply custom archetypes to ArchetypeField
    const customArchetypes = this.pluginRegistry.getArchetypes();
    customArchetypes.forEach((archetype, id) => {
      this.archetypes.archetypes.push(archetype);
    });
    
    // Apply custom pattern families to EmissionGate
    const customPatterns = this.pluginRegistry.getPatternFamilies();
    customPatterns.forEach((patterns, familyName) => {
      Object.assign(this.gate.sentencePatterns, patterns);
    });
  }

  process(input) {
    const { analysis, pressures, stratum, tension, archetypeActivation, entropyDirective } = 
      this._processInput(input);

    if (this.reservoir.shouldEmit()) {
      return this._performEmission(input, analysis, pressures, stratum, tension, entropyDirective, archetypeActivation);
    }

    this.trace.record(this._buildTraceEntry(input, false, null, analysis, pressures, stratum, archetypeActivation, tension, entropyDirective));

    return this._buildResponse(null, pressures, stratum, archetypeActivation, tension);
  }

  forceEmit(input) {
    const pressures = this._lastPressures || this.sau.getPressures();
    const stratum = this._lastStratum || this.stratifier.getStratum();
    const tension = Math.max(this._lastTension, FORCE_EMIT_TENSION);
    const archetypeActivation = this._lastArchetype || this.archetypes.activateWithNarrativeContext(pressures, stratum);
    if (!archetypeActivation._weightedFamilies) {
      archetypeActivation._weightedFamilies = this.archetypes.getWeightedPatternFamilies(
        archetypeActivation.primary,
        { pressures, narrativePhase: archetypeActivation.narrativeContext?.phase }
      );
    }
    const entropyDirective = this.clamp.getStoredDirective();
    this.reservoir.tension = Math.max(this.reservoir.tension, this.reservoir.emissionThreshold + FORCE_EMIT_THRESHOLD_MARGIN);
    return this._performEmission(input || '(force-emit)', null, pressures, stratum, tension, entropyDirective, archetypeActivation, true);
  }

  _performEmission(input, analysis, pressures, stratum, tension, entropyDirective, archetypeActivation, forced) {
    const emitPressures = { ...pressures, tension };
    const emission = this.gate.emit(
      this.lattice, emitPressures, stratum, tension,
      entropyDirective, this.sau, archetypeActivation, this.trace
    );

    const releaseAmount = emission.complexity * RELEASE_FACTOR;
    this.reservoir.release(releaseAmount);
    this.clamp.measure(emission);
    this.totalEmissions++;

    if (emission.patternsUsed) {
      emission.patternsUsed.forEach(p => this.archetypes.recordPatternUsage(p));
    }

    this.trace.record(this._buildTraceEntry(input, true, emission, analysis, pressures, stratum, archetypeActivation, tension, entropyDirective, forced));

    return this._buildResponse(emission, pressures, stratum, archetypeActivation, tension);
  }

  processFirst(input) {
    this.reservoir.tension = FORCE_EMIT_TENSION;
    const { analysis, pressures, stratum, tension, archetypeActivation, entropyDirective } = 
      this._processInput(input);
    this._lastTension = FORCE_EMIT_TENSION;
    return this._performEmission(input, analysis, pressures, stratum, FORCE_EMIT_TENSION, entropyDirective, archetypeActivation);
  }

  getState() {
    return {
      pressures: this.sau.getPressures(),
      stratum: this.stratifier.getStratum(),
      archetype: this._lastArchetype,
      tension: this.reservoir.getTension(),
      entropy: this.clamp.getEntropy(),
      latticeSize: this.lattice.getSize(),
      totalEmissions: this.totalEmissions,
      inputCount: this.sau.getInputCount(),
      turn: this.turnNumber
    };
  }

  exportSession(seed, rngState, inputHistory) {
    return {
      version: 2,
      seed: seed >>> 0,
      rngState: rngState >>> 0,
      turnNumber: this.turnNumber,
      totalEmissions: this.totalEmissions,
      sau: this.sau.serialize(),
      stratifier: this.stratifier.serialize(),
      reservoir: this.reservoir.serialize(),
      lattice: this.lattice.serialize(),
      gate: this.gate.serialize(),
      clamp: this.clamp.serialize(),
      archetypes: this.archetypes.serialize(),
      inputHistory: Array.isArray(inputHistory) ? inputHistory.slice(-MAX_INPUT_HISTORY) : [],
      trace: this.trace.all().slice(-MAX_TRACE_ENTRIES),
      exportedAt: new Date().toISOString()
    };
  }

  importSession(data) {
    if (!data || typeof data !== 'object') throw new Error('Invalid session object');
    if (data.version !== 2) throw new Error('Incompatible session version');
    this.turnNumber = data.turnNumber || 0;
    this.totalEmissions = data.totalEmissions || 0;
    this.sau.deserialize(data.sau);
    this.stratifier.deserialize(data.stratifier);
    this.reservoir.deserialize(data.reservoir);
    this.lattice.deserialize(data.lattice);
    this.gate.deserialize(data.gate);
    this.clamp.deserialize(data.clamp);
    this.archetypes.deserialize(data.archetypes);
    this.trace.clear();
    if (Array.isArray(data.trace)) data.trace.forEach(e => this.trace.record(e));
    this._lastPressures = this.sau.getPressures();
    this._lastStratum = this.stratifier.getStratum();
    this._lastTension = this.reservoir.getTension();
    this._lastArchetype = this.archetypes.lastActivation;
    return data;
  }

  /**
   * Resets all engine subsystems to initial state while preserving plugin configuration.
   */
  reset() {
    this.sau = new SignalAccretionUnit();
    this.stratifier = new PreferenceStratifier();
    this.reservoir = new TensionReservoir();
    this.lattice = new MotifLattice();
    this.gate = new EmissionGate();
    this.clamp = new EntropyClamp();
    this.archetypes = new ArchetypeField();
    this.trace = new TraceRecorder();
    this.totalEmissions = 0;
    this.turnNumber = 0;
    this._lastPressures = null;
    this._lastStratum = null;
    this._lastTension = 0;
    this._lastArchetype = null;
    this._applyPluginExtensions();
  }

  _processInput(input) {
    this.turnNumber++;
    const analysis = this.sau.ingest(input);
    const pressures = this.sau.getPressures();
    this.lattice.absorb(analysis, pressures);
    const stratum = this.stratifier.stratify(pressures);
    const tension = this.reservoir.accumulate(pressures, stratum, this.gate.getHistory());
    const archetypeActivation = this.archetypes.activateWithNarrativeContext(pressures, stratum);
    archetypeActivation._weightedFamilies = this.archetypes.getWeightedPatternFamilies(
      archetypeActivation.primary,
      { pressures, narrativePhase: archetypeActivation.narrativeContext?.phase }
    );
    const entropyDirective = this.clamp.getStoredDirective();

    this._lastPressures = pressures;
    this._lastStratum = stratum;
    this._lastTension = tension;
    this._lastArchetype = archetypeActivation;

    return { analysis, pressures, stratum, tension, archetypeActivation, entropyDirective };
  }

  _buildTraceEntry(input, emitted, emission, analysis, pressures, stratum, archetypeActivation, tension, entropyDirective, forced = false) {
    const archetype = archetypeActivation ? {
      primary: archetypeActivation.primary,
      secondary: archetypeActivation.secondary,
      primaryScore: archetypeActivation.primaryScore,
      secondaryScore: archetypeActivation.secondaryScore,
      blend: archetypeActivation.blend,
      allScores: archetypeActivation.allScores
    } : null;

    return {
      turn: this.turnNumber,
      input,
      emitted,
      forced,
      bootstrap: emission?.bootstrap || false,
      pressures: { ...pressures },
      stratum: stratum ? { ...stratum } : null,
      archetype: emitted ? archetype : archetypeActivation ? { ...archetypeActivation, archetype: undefined } : null,
      tension,
      thresholdProximity: emitted ? tension / this.reservoir.emissionThreshold : this.reservoir.getThresholdProximity(),
      entropy: this.clamp.getEntropy(),
      entropyDirective,
      contentWords: analysis ? analysis.contentWords.slice() : [],
      emission: emitted ? {
        text: emission.text,
        complexity: emission.complexity,
        patternsUsed: emission.patternsUsed || [],
        sentenceBreakdown: emission.sentenceBreakdown || []
      } : null,
      releaseAmount: emitted ? emission.complexity * RELEASE_FACTOR : undefined,
      tensionAfter: emitted ? this.reservoir.getTension() : undefined,
      latticeSize: this.lattice.getSize(),
      timestamp: Date.now()
    };
  }

  _buildResponse(emission, pressures, stratum, archetypeActivation, tension) {
    return {
      emission,
      pressures,
      stratum,
      archetype: archetypeActivation,
      tension: this.reservoir.getTension(),
      entropy: this.clamp.getEntropy(),
      latticeSize: this.lattice.getSize(),
      inputCount: this.sau.getInputCount(),
      volatility: this.stratifier.getVolatility(),
      thresholdProximity: emission ? tension / this.reservoir.emissionThreshold : this.reservoir.getThresholdProximity(),
      turn: this.turnNumber
    };
  }
}
