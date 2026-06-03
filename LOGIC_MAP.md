# Logic Map

## Overview
This repository is a browser/electron JS application that uses a seeded RNG to drive a Ludic Strata engine. The engine ingests text, accumulates pressures, stratifies behavior, manages tension, absorbs motifs, and emits prose back to the UI.

---

## electron-main.js
- imports: `electron`, `path`, `url`
- creates native BrowserWindow
- loads `index.html`
- app lifecycle: `ready`, `window-all-closed`, `activate`
- side effects: native desktop window startup

---

## src/index.js
- imports: `SeededRNG`, `setRng`, `parseSeedFromURL`, `generateFreshSeed`, `prefersReducedMotion`, `LudicStrataEngine`, `Renderer`, `exampleWordPlugin`
- logic:
  - bootstrap seed from URL or generate fresh seed
  - instantiate deterministic RNG
  - register global RNG instance
  - create `LudicStrataEngine` with `exampleWordPlugin`
  - lazy-create `Renderer` on first UI interaction
  - DOM wiring: seed preview, begin button, overlay, world view, enter key binds
- outputs: `BOOT_SEED`, `rng`, `engine`, `renderer`
- side effects: engine/plugin initialization, DOM event listeners

---

## src/prng/seededRNG.js
- provides `SeededRNG` class
- inputs: numeric seed
- transforms: linear congruential generator state management
- outputs: deterministic random values, `pick`, `range`, `intRange`, `shuffle`, `chance`, `weightedPick`
- contracts: numeric inputs, finite numbers, arrays for selection
- side effects: `this.state` mutation only

## src/prng/rngInstance.js
- provides global RNG singleton
- inputs: `setRng(rng)` bootstrap
- outputs: `getRng()` returns set instance or fallback RNG
- side effects: console warning only on fallback use
- dependency: `SeededRNG`

---

## src/constants/seed.js
- parses seed from URL hash/search
- generates fresh time-based seed
- determines reduced-motion preference
- outputs: validated seed or null, boolean preference
- dependency: `window` environment

## src/constants/phonetic.js
- exports phonetic primitives
- no control flow except data definitions

## src/constants/stopWords.js
- exports frozen set of stop words

---

## src/engine/ludicStrataEngine.js
- imports many engine subsystems and plugin registry
- constructor builds subsystems:
  - `SignalAccretionUnit`
  - `PreferenceStratifier`
  - `TensionReservoir`
  - `MotifLattice`
  - `EmissionGate`
  - `EntropyClamp`
  - `ArchetypeField`
  - `TraceRecorder`
- plugin wiring:
  - `loadPlugins(options.plugins)` registers plugin objects into global registry
  - `_applyPluginExtensions()` merges phonetic extensions, archetypes, patterns
- primary flows:
  - `process(input)` -> `_processInput(input)` -> `shouldEmit()` -> emit or trace no emission -> response
  - `processFirst(input)` -> force emission on first input
  - `forceEmit(input)` -> force emission by raising tension and reusing last state
- state management:
  - `getState()`, `exportSession()`, `importSession(data)`, `reset()`
- helper chains:
  - `_processInput(input)` -> `sau.ingest()` -> `lattice.absorb()` -> `stratifier.stratify()` -> `reservoir.accumulate()` -> `archetypes.activateWithNarrativeContext()` -> `clamp.getStoredDirective()`
  - `_buildTraceEntry(...)` -> composed trace record
  - `_buildResponse(...)`

---

## src/pressure/signalAccretionUnit.js
- core input analyzer
- inputs: string text
- transforms: tokenization, word cleaning, feature extraction, pressure decay, pressure accretion
- outputs: analysis object, updated pressure vector
- dependencies: `WordClassifier`
- side effects: internal `history`, `wordFrequency`, `inputTimestamps`
- exported helpers: `getPressures()`, `getVocabulary()`, `getRecentWords()`, `getTopWords()`, `getInputCount()`, `serialize()`, `deserialize()`

## src/pressure/preferenceStratifier.js
- computes behavioral stratum from pressures
- inputs: pressure object
- transforms: weighted score against static stratum configs
- outputs: `stratum` object with primary/secondary/blend/signature
- side effects: stratum history, transition count
- contract: all required pressure fields must be numeric

---

## src/tension/tensionReservoir.js
- computes and stores tension
- inputs: pressures, stratum, emission history
- transforms: expectation/reality vectors, divergence, tension decay and accumulation
- outputs: tension value
- side effects: `history`, `expectationVector`, `realityVector`
- helpers: `shouldEmit()`, `release()`, `getTrend()`, `getThresholdProximity()`, `serialize()`, `deserialize()`

---

## src/motifs/motifLattice.js
- stores and connects motifs derived from content words
- inputs: analysis content words, pressures
- transforms: motif generation, morphology derivation, connection graph updates, memory system updates
- outputs: motif graph, selected paths for emission
- side effects: `motifs`, `connections`, `fragmentPool`, and internal memories
- key methods:
  - `absorb(analysis, pressures)`
  - `findPath(startCriteria, length, pressures, usedRecently)`
  - `ensureConnection(idA, idB)`
  - `serialize()`, `deserialize()`
- dependencies: `Morphology`, `WordClassifier`, `getRng`
- memory systems: short-term, medium-term, long-term, contextual weights, thematic clusters

---

## src/emission/emissionGate.js
- generates emissions from motif lattice and engine state
- inputs: lattice, pressures, stratum, tension, entropyDirective, SAU, archetypeActivation
- transforms: pattern selection, path finding, sentence construction, optional entropy mutation, archetype phrase injection
- outputs: emission object with text, complexity, patternsUsed, breakdown
- side effects: emission history, used motif ids
- helper flows:
  - `selectPatterns(...)`
  - `emit(...)` -> `findPath` -> apply patterns -> compose text
  - `emitBootstrap(...)`
- dependencies: `Morphology`, `getRng`
- contract: pattern functions must return strings when called without binding

---

## src/entropy/entropyClamp.js
- tracks recent emissions to regulate entropy
- inputs: emission object
- transforms: unique ratio, length variance, current entropy, directive
- outputs: entropy value and directive
- side effects: `recentEmissions`, `currentEntropy`, `lastDirective`
- helpers: `serialize()`, `deserialize()`

---

## src/archetypes/archetypeField.js
- manages archetype activations and narrative context
- inputs: pressures, optional stratum
- transforms: archetype scoring, blend, narrative arc updates, pattern weighting
- outputs: activation objects, weighted pattern families, system health
- side effects: archetype history, last activation, narrative arc state, pattern usage maps
- key flows:
  - `activate(pressures, stratum)`
  - `activateWithNarrativeContext(pressures, stratum)`
  - `getWeightedPatternFamilies(archetypeId, context)`
  - `validateArchetype(archetype)`

---

## src/trace/traceRecorder.js
- simple bounded recorder
- inputs: entries
- outputs: immutable copies of entries
- side effects: `entries`
- contract: rejects null/undefined entries

---

## src/ui/renderer.js
- connects engine to DOM
- inputs: `engine` instance, file elements, user input events
- transforms: user input -> engine results -> streaming UI output, HUD updates, trace/session panel
- outputs: DOM updates and session JSON
- side effects: DOM mutation, timers, clipboard, confirm dialogs
- key methods:
  - `handleInput(text)`
  - `renderEmission(result)`
  - `addSubThreshold(result)`
  - `updateHUD(result)`
  - `toggleTrace()`, `toggleSession()`
  - `exportSession()`, `importSession()`
  - `resetSession()`
  - UI refiner integration via `showRefinerPanel()` and refinement lifecycle

---

## src/ui/uiRefinerConfig.js
- configuration container for UI refiner
- inputs: local storage, update calls
- outputs: config object
- side effects: localStorage reads/writes

## src/ui/visuallyGroundedUIRefiner.js
- self-refinement loop for HTML/CSS code
- inputs: code, target heuristic, max iterations
- transforms: render content, analyze code, generate critique, apply improvements
- outputs: refined code, status objects
- side effects: temp iframes/canvas, engine renderer status updates
- dependency: `Renderer`, `uiRefinerConfig`
- contract issue: constructor creates `new Renderer()` without engine argument

---

## src/plugins/pluginRegistry.js
- central plugin extension registry
- inputs: plugin objects, pattern families, archetypes, phonetic extensions, classifiers, transformers
- outputs: registry state, copy accessors
- side effects: plugin registration side effects, plugin init/cleanup
- contract: plugin families are merged into engine sentence patterns by `LudicStrataEngine`

## src/plugins/pluginLoader.js
- wrapper around `pluginRegistry`
- adds validation before registration
- manages explicit loader-local plugin lifecycle

## src/plugins/exampleWordPlugin.js
- example plugin registered on import
- extends phonetics and pattern families
- adds new custom archetype
- side effects: plugin registration at module import

## src/plugins/uiRefinerPlugin.js
- UI plugin registered on import if module loaded
- adds classifiers, transformers, pattern family, archetype
- potential pattern invocation bug due to unbound `this` in pattern functions

---

## src/classification/wordClassifier.js
- word category heuristics
- outputs: classification category, emotional valence, content-word flag
- dependencies: stop words, global RNG

## src/morphology/morphology.js
- phonetic word derivation utilities
- outputs: mutated/derived words, skeletons, syllables, verbs
- dependencies: phonetic constants, RNG

---

## Cross-Script Dangling Nodes
- `EmissionGate` depends on `Morphology.*`, `getRng()`, `MotifLattice.findPath`, and plugin pattern families.
- `LudicStrataEngine` depends on `pluginRegistry` custom archetypes/patterns and engine subsystem serialization contracts.
- `Renderer` depends on `engine.state`, `getRng()`, DOM elements, and `VisuallyGroundedUIRefiner`.
- `VisuallyGroundedUIRefiner` depends on `Renderer` and `uiRefinerConfig` but creates a `Renderer` without engine.
- `PluginRegistry` pattern families are invoked by `EmissionGate` without binding context, so functions must not rely on `this`.

---

## Notes
- `dist/bundle.js` is a generated artifact; not analyzed as source.
- `src/plugins/uiRefinerPlugin.js` and `src/ui/visuallyGroundedUIRefiner.js` represent the most fragile cross-script integration points.
