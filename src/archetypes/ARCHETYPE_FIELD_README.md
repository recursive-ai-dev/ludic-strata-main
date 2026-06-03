# ArchetypeField System Documentation

## Overview

The **ArchetypeField** is a sophisticated archetype management system that serves as the narrative heart of the Ludic Strata Engine. It maps pressure vectors and stratum contexts to mythic archetypes, providing thematic coherence and narrative direction to the generative text system.

## 🎯 Core Features

### 🏛️ **Mythic Archetype System**
- **7 Predefined Archetypes**: descent, threshold, return, wound, vow, omen, dissolution
- **Rich Metadata**: Each archetype includes fingerprint, pattern families, and thematic phrases
- **Dynamic Selection**: Intelligent archetype activation based on pressure signatures

### 🔄 **Enhanced Blending System**
- **Smooth Transitions**: Seamlessly blend between archetypes for nuanced narratives
- **Weighted Combinations**: Create hybrid archetypes with combined characteristics
- **Context-Aware Blending**: Automatic blending when secondary archetypes reach threshold

### 📖 **Narrative Arc Tracking**
- **Long-Term Memory**: Tracks archetype history for story development (100-entry limit)
- **Arc Phase Detection**: Automatically detects narrative phases (beginning, rising, climax, falling, resolution)
- **Context-Aware Activation**: Modifies pressure vectors based on narrative context

### 🎨 **Dynamic Pattern Weighting**
- **Usage-Based Decay**: Prevents pattern repetition through exponential decay
- **Contextual Weighting**: Adjusts pattern selection based on pressure and narrative context
- **Phase-Based Selection**: Different narrative phases favor different pattern families

### 🔍 **Quality Assurance**
- **Comprehensive Validation**: Validates archetype definitions for quality and uniqueness
- **System Health Monitoring**: Tracks archetype diversity and pattern coverage
- **Safe Archetype Addition**: Built-in validation for new archetype definitions

## 🏗️ Architecture

### Core Components

```mermaid
graph TB
    A[Pressure Vectors] --> B[ArchetypeField]
    C[Stratum Context] --> B
    B --> D[Activation Algorithm]
    D --> E[Primary Archetype]
    D --> F[Secondary Archetype]
    
    B --> G[Blending System]
    G --> H[Blended Archetype]
    
    B --> I[Narrative Arc]
    I --> J[Context Modifiers]
    
    B --> K[Pattern Weighting]
    K --> L[Weighted Patterns]
    
    B --> M[Validation System]
    M --> N[Health Metrics]
```

### Data Flow

1. **Input Processing**: Pressure vectors and stratum context are analyzed
2. **Archetype Activation**: Primary and secondary archetypes are selected
3. **Blending Decision**: Secondary archetype strength determines blending
4. **Context Enhancement**: Narrative arc and pattern weighting are applied
5. **Output Generation**: Enhanced archetype data is returned for emission

## 📚 API Reference

### Core Methods

#### `activate(pressures, stratum)`
Activates the most suitable archetype based on pressure vectors and stratum context.

**Parameters:**
- `pressures` (Object): Pressure vector with keys matching fingerprint dimensions
- `stratum` (Object, optional): Stratum context with primary stratum name

**Returns:**
```javascript
{
  primary: string,           // Primary archetype ID
  primaryScore: number,      // Primary archetype score
  secondary: string,         // Secondary archetype ID
  secondaryScore: number,    // Secondary archetype score
  blend: number,            // Blend ratio (0.0 to 1.0)
  archetype: Object,        // Primary archetype object
  allScores: Array          // All archetype scores
}
```

#### `getBlendedArchetype(pressures, stratum, blendThreshold)`
Gets a blended archetype activation with smooth transitions between archetypes.

**Parameters:**
- `pressures` (Object): Pressure vector
- `stratum` (Object, optional): Stratum context
- `blendThreshold` (number, default: 0.3): Minimum blend ratio to trigger blending

**Returns:**
```javascript
{
  ...activation,           // Standard activation data
  isBlended: boolean,     // Whether blending occurred
  blendedArchetype: Object, // Blended archetype object
  blendDetails: Object     // Blending information
}
```

#### `activateWithNarrativeContext(pressures, stratum)`
Activates archetype with narrative context awareness.

**Returns:**
```javascript
{
  ...activation,           // Standard activation data
  narrativeContext: Object, // Narrative phase and modifiers
  arcProgress: number      // Narrative arc progress (0.0 to 1.0)
}
```

### Enhanced Methods

#### `getWeightedPatternFamilies(archetypeId, context)`
Gets weighted pattern families based on context and usage patterns.

**Parameters:**
- `archetypeId` (string): ID of the archetype
- `context` (Object, optional): Contextual information

**Returns:** `string[]` - Weighted pattern families sorted by priority

#### `validateArchetype(archetype)`
Validates an archetype definition.

**Returns:**
```javascript
{
  isValid: boolean,       // Whether archetype is valid
  errors: string[],       // Validation errors
  warnings: string[]      // Quality warnings
}
```

#### `getSystemHealth()`
Gets system health metrics.

**Returns:**
```javascript
{
  archetypes: {
    count: number,
    valid: number,
    warnings: number,
    errors: number
  },
  patterns: {
    coverage: number,     // Pattern coverage percentage
    diversity: number     // Archetype diversity score
  }
}
```

### Utility Methods

#### `getPhrase(archetypeId)`
Gets a random phrase associated with an archetype.

#### `getArchetype(archetypeId)`
Gets the full archetype object by ID.

#### `getPreferredPatterns(archetypeId)`
Gets the preferred pattern families for an archetype.

#### `getNarrativeArc()`
Gets the current narrative arc state.

#### `addArchetype(archetype)`
Safely adds a new archetype with validation.

## 🎨 Archetype Definitions

### Standard Archetype Structure

```javascript
{
  id: 'archetype_id',           // Unique identifier
  fingerprint: {               // Pressure vector (values -1 to 1)
    exploration: number,
    aggression: number,
    contemplation: number,
    resistance: number,
    attachment: number,
    entropy: number,
    velocity: number,
    weight: number
  },
  patternFamilies: string[],   // Preferred pattern families
  phrases: string[]            // Thematic phrases
}
```

### Predefined Archetypes

#### **Descent** 🌑
- **Theme**: Downward movement, depths, hidden places
- **Fingerprint**: High contemplation, attachment, weight
- **Patterns**: flow_dissolve, attach_wound, compound_breath, surreal_drift, declare_state
- **Phrases**: "downward", "beneath", "under the floor of the world"

#### **Threshold** 🚪
- **Theme**: Boundaries, transitions, liminal spaces
- **Fingerprint**: High exploration, moderate contemplation
- **Patterns**: question_open, question_conditional, declare_emergence, compound_dual, fragment_echo
- **Phrases**: "at the edge", "on the seam", "between one thing and another"

#### **Return** 🔄
- **Theme**: Cycles, repetition, coming back
- **Fingerprint**: High attachment, contemplation
- **Patterns**: attach_return, attach_echo, flow_accrete, declare_being, compound_cascade
- **Phrases**: "again", "as before", "the same"

#### **Wound** 💔
- **Theme**: Injury, absence, loss
- **Fingerprint**: High attachment, aggression, resistance
- **Patterns**: attach_wound, negate_void, fragment_stark, declare_state, flow_dissolve
- **Phrases**: "the cut that does not close", "the absence that presses"

#### **Vow** 🤝
- **Theme**: Promises, commitments, binding
- **Fingerprint**: High aggression, resistance, attachment
- **Patterns**: imperative_command, imperative_warning, fragment_stark, negate_refusal, declare_being
- **Phrases**: "the promise made", "the oath", "what was sworn"

#### **Omen** 🔮
- **Theme**: Signs, warnings, portents
- **Fingerprint**: High exploration, contemplation, entropy
- **Patterns**: imperative_warning, surreal_juxtapose, question_rhetorical, fragment_rupture, declare_emergence
- **Phrases**: "the sign", "a warning", "something coming"

#### **Dissolution** 🌫️
- **Theme**: Breaking down, unbinding, chaos
- **Fingerprint**: High entropy, negative attachment
- **Patterns**: surreal_juxtapose, surreal_paradox, surreal_drift, negate_inversion, fragment_rupture
- **Phrases**: "unbinding", "the edges blur", "coming apart"

## 🔄 Usage Patterns

### Basic Activation

```javascript
import { ArchetypeField } from './archetypeField.js';

const archetypeField = new ArchetypeField();

// Basic archetype activation
const pressures = {
  exploration: 0.7,
  aggression: 0.3,
  contemplation: 0.5,
  resistance: 0.2,
  attachment: 0.4,
  entropy: 0.3,
  velocity: 0.1,
  weight: 0.6
};

const activation = archetypeField.activate(pressures);
console.log(`Primary: ${activation.primary}`);
console.log(`Secondary: ${activation.secondary}`);
console.log(`Blend ratio: ${activation.blend}`);
```

### Enhanced Blending

```javascript
// Get blended archetype with custom threshold
const blended = archetypeField.getBlendedArchetype(pressures, stratum, 0.4);

if (blended.isBlended) {
  console.log(`Blended archetype: ${blended.blendedArchetype.id}`);
  console.log(`Primary weight: ${blended.blendDetails.primaryWeight}`);
  console.log(`Secondary weight: ${blended.blendDetails.secondaryWeight}`);
  
  // Use blended pattern families
  const patterns = blended.blendedArchetype.patternFamilies;
  console.log(`Available patterns: ${patterns.join(', ')}`);
}
```

### Narrative Context

```javascript
// Activate with narrative context
const contextual = archetypeField.activateWithNarrativeContext(pressures, stratum);

console.log(`Narrative phase: ${contextual.narrativeContext.phase}`);
console.log(`Tension modifier: ${contextual.narrativeContext.tensionModifier}`);
console.log(`Arc progress: ${contextual.arcProgress}`);

// Get current narrative arc
const arc = archetypeField.getNarrativeArc();
console.log(`Dominant archetypes:`, arc.dominantArchetypes);
```

### Dynamic Patterns

```javascript
// Get weighted pattern families
const weightedPatterns = archetypeField.getWeightedPatternFamilies('threshold', {
  pressures,
  narrativePhase: 'climax'
});

console.log(`Weighted patterns: ${weightedPatterns.join(', ')}`);

// Record pattern usage
archetypeField.recordPatternUsage('fragment_stark');
```

### Validation and Quality

```javascript
// Validate a new archetype
const newArchetype = {
  id: 'custom_archetype',
  fingerprint: { /* fingerprint data */ },
  patternFamilies: ['custom_family'],
  phrases: ['custom phrases']
};

const validation = archetypeField.validateArchetype(newArchetype);
if (validation.isValid) {
  console.log('Archetype is valid!');
} else {
  console.log('Validation errors:', validation.errors);
  console.log('Warnings:', validation.warnings);
}

// Add archetype safely
const success = archetypeField.addArchetype(newArchetype);
if (success) {
  console.log('Archetype added successfully!');
}

// Check system health
const health = archetypeField.getSystemHealth();
console.log(`System health: ${health.archetypes.valid}/${health.archetypes.count} valid archetypes`);
```

## 🔧 Integration with Ludic Strata Engine

### Engine Integration

```javascript
// In LudicStrataEngine.process()
const archetypeActivation = this.archetypes.activate(pressures, stratum);

// Enhanced integration with blending
const blendedActivation = this.archetypes.getBlendedArchetype(pressures, stratum);

// Context-aware integration
const contextualActivation = this.archetypes.activateWithNarrativeContext(pressures, stratum);

// Pattern weighting integration
const weightedPatterns = this.archetypes.getWeightedPatternFamilies(
  contextualActivation.primary,
  {
    pressures,
    narrativePhase: contextualActivation.narrativeContext.phase
  }
);
```

### Emission Gate Integration

```javascript
// In EmissionGate.emit()
const patternFamilies = archetypeActivation.archetype.patternFamilies;

// Enhanced with dynamic weighting
const weightedFamilies = this.archetypes.getWeightedPatternFamilies(
  archetypeActivation.primary,
  {
    pressures: emitPressures,
    narrativePhase: stratum?.primary
  }
);

// Use weighted families for pattern selection
const selectedPattern = rng.pick(weightedFamilies);
```

## 📊 Performance Characteristics

### Time Complexity
- **Basic Activation**: O(n) where n = number of archetypes
- **Blending**: O(1) additional overhead
- **Narrative Context**: O(1) with O(m) history maintenance (m = history length)
- **Pattern Weighting**: O(k) where k = number of pattern families
- **Validation**: O(1) with caching

### Memory Usage
- **Archetype Storage**: O(n) for n archetypes
- **History Tracking**: O(100) for narrative arc, O(k) for pattern usage
- **Validation Cache**: O(n) for n archetype definitions
- **Total**: ~5-10KB typical usage

### Optimization Features
- **Validation Caching**: Prevents repeated validation of same archetypes
- **History Limits**: Prevents memory bloat with bounded history
- **Efficient Sorting**: Optimized archetype selection algorithm
- **Lazy Evaluation**: Only calculates expensive operations when needed

## 🚀 Advanced Features

### Custom Archetype Creation

```javascript
// Create a custom archetype
const customArchetype = {
  id: 'awakening',
  fingerprint: {
    exploration: 0.8,
    aggression: 0.1,
    contemplation: 0.7,
    resistance: -0.3,
    attachment: 0.2,
    entropy: 0.4,
    velocity: 0.5,
    weight: 0.3
  },
  patternFamilies: ['declare_emergence', 'question_rhetorical', 'surreal_juxtapose'],
  phrases: ['awakening', 'becoming aware', 'opening eyes', 'new understanding']
};

// Validate and add
const validation = archetypeField.validateArchetype(customArchetype);
if (validation.isValid) {
  archetypeField.addArchetype(customArchetype);
  console.log('Custom archetype added successfully!');
} else {
  console.log('Validation failed:', validation.errors);
}
```

### Narrative Arc Analysis

```javascript
// Analyze narrative progression
const arc = archetypeField.getNarrativeArc();
const history = arc.archetypeHistory;

// Analyze archetype dominance
const dominance = arc.dominantArchetypes;
const mostDominant = Object.entries(dominance)
  .sort((a, b) => b[1] - a[1])[0];

console.log(`Most dominant archetype: ${mostDominant[0]} (${mostDominant[1]} occurrences)`);

// Analyze narrative phase transitions
const transitions = history.map((entry, i) => {
  if (i === 0) return null;
  const prev = history[i - 1];
  return {
    from: prev.archetype,
    to: entry.archetype,
    time: entry.timestamp - prev.timestamp
  };
}).filter(Boolean);

console.log('Phase transitions:', transitions);
```

### Pattern Usage Analytics

```javascript
// Analyze pattern usage patterns
const usage = archetypeField.patternUsage;
const usageArray = Array.from(usage.entries())
  .map(([pattern, data]) => ({
    pattern,
    count: data.count,
    lastUsed: data.lastUsed,
    age: Date.now() - data.lastUsed
  }))
  .sort((a, b) => b.count - a.count);

console.log('Most used patterns:', usageArray.slice(0, 5));
console.log('Least used patterns:', usageArray.slice(-5));

// Check for pattern staleness
const stalePatterns = usageArray.filter(u => u.age > 60000); // 1 minute
console.log('Stale patterns:', stalePatterns.map(u => u.pattern));
```

## 🛠️ Troubleshooting

### Common Issues

#### **Archetype Not Found**
```javascript
// Problem: getArchetype() returns null
const archetype = archetypeField.getArchetype('nonexistent');

// Solution: Check if archetype exists
if (!archetype) {
  console.log('Available archetypes:', archetypeField.archetypes.map(a => a.id));
}
```

#### **Validation Errors**
```javascript
// Problem: addArchetype() fails
const result = archetypeField.addArchetype(invalidArchetype);
if (!result) {
  const validation = archetypeField.validateArchetype(invalidArchetype);
  console.log('Validation errors:', validation.errors);
}

// Common validation issues:
// - Missing required fields (id, fingerprint, patternFamilies, phrases)
// - Invalid fingerprint values (must be -1 to 1)
// - Duplicate or too-similar fingerprints
// - Unknown pattern families
```

#### **Performance Issues**
```javascript
// Problem: Slow activation
// Solution: Check for excessive history or validation cache misses

// Clear validation cache if archetypes haven't changed
archetypeField.validationCache.clear();

// Reset narrative arc if not needed
archetypeField.reset();

// Monitor performance
const start = performance.now();
const activation = archetypeField.activate(pressures);
const duration = performance.now() - start;
console.log(`Activation took ${duration.toFixed(2)}ms`);
```

### Debugging Tools

```javascript
// Get detailed system information
const health = archetypeField.getSystemHealth();
console.log('System health:', health);

// Get narrative context details
const contextual = archetypeField.activateWithNarrativeContext(pressures);
console.log('Narrative context:', contextual.narrativeContext);

// Get detailed activation scores
const activation = archetypeField.activate(pressures);
console.log('All scores:', activation.allScores);

// Check pattern weighting
const weighted = archetypeField.getWeightedPatternFamilies('threshold');
console.log('Weighted patterns:', weighted);
```

## 📈 Best Practices

### Archetype Design

1. **Fingerprint Balance**: Ensure fingerprints have meaningful variation across dimensions
2. **Pattern Family Coverage**: Use diverse pattern families for each archetype
3. **Phrase Variety**: Include 5-10 phrases for good variety
4. **Uniqueness**: Maintain sufficient fingerprint distance from existing archetypes

### Performance Optimization

1. **Reuse Objects**: Reuse pressure objects when possible
2. **Batch Operations**: Process multiple activations together when possible
3. **Monitor History**: Clear narrative arc when not needed
4. **Cache Results**: Cache expensive calculations for repeated use

### Integration Patterns

1. **Graceful Degradation**: Handle cases where archetypes return null
2. **Error Handling**: Always check validation results before adding archetypes
3. **Context Awareness**: Use narrative context for richer responses
4. **Pattern Variety**: Leverage dynamic pattern weighting for variety

## 🤝 Contributing

### Adding New Features

1. **Maintain Backward Compatibility**: Never break existing API
2. **Add Tests**: Include comprehensive test coverage
3. **Update Documentation**: Keep this README current
4. **Performance First**: Optimize for speed and memory efficiency

### Code Style

1. **Follow Existing Patterns**: Match current code style and structure
2. **Add JSDoc Comments**: Document all public methods and complex logic
3. **Use Private Methods**: Mark internal methods with underscore prefix
4. **Error Handling**: Include appropriate error handling and validation

## 📄 License

This system is part of the Ludic Strata Engine and follows the same license terms.

## 🆘 Support

For issues, questions, or contributions:

- **GitHub Issues**: Report bugs and request features
- **Documentation**: This README contains comprehensive usage information
- **Code Comments**: Extensive inline documentation for implementation details
- **Examples**: See usage examples throughout this documentation

---

**Note**: This documentation covers the enhanced ArchetypeField system with all 4 backward-compatible improvements implemented. The system maintains full compatibility with existing code while providing powerful new capabilities for narrative generation.