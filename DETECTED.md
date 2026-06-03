# Detected Fractures

- `src/ui/visuallyGroundedUIRefiner.js:28` [PATCHED]
  - Fracture Type: Structural
  - Affected Chain: `Renderer.showRefinerPanel()` -> `startRefinement()` -> `VisuallyGroundedUIRefiner.constructor`
  - Issue: `new Renderer()` was called without required `engine` argument; now instantiated with `this.engine`.
  - Risk Level: Structural

- `src/plugins/uiRefinerPlugin.js:86` [PATCHED]
  - Fracture Type: Contract / Local
  - Affected Chain: `PluginRegistry.addPatternFamily()` -> `EmissionGate._applyPluginExtensions()` -> `EmissionGate.emit()` -> custom UI pattern functions
  - Issue: pattern functions relied on `this.isUiTerm` and `this.pick`; now they use module-local helpers and `getRng()`.
  - Risk Level: Local

- `src/archetypes/archetypeField.js:695` [PATCHED]
  - Fracture Type: Broken Contract
  - Affected Chain: `ArchetypeField.getSystemHealth()`
  - Issue: referenced `this.sentencePatterns` which is not defined in `ArchetypeField`; health coverage now defaults safely.
  - Risk Level: Local

- `src/engine/ludicStrataEngine.js:57`
  - Fracture Type: Dead Code / Structural Note
  - Affected Chain: `_applyPluginExtensions()` phonetic extension handling
  - Issue: comment notes phonetic extension would require updating constants module; current implementation does nothing for `phoneticExts`.
  - Risk Level: Trivial

- `src/plugins/pluginRegistry.js:22`
  - Fracture Type: Dangling Node
  - Affected Chain: `PluginRegistry.getPhoneticExtensions()` -> `LudicStrataEngine._applyPluginExtensions()`
  - Issue: phonetic primitive extensions are collected but never actually pushed into `CONSONANT_ONSETS` / phonetic constants.
  - Risk Level: Local
