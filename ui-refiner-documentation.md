# Visually Grounded UI Refiner Documentation

## Overview

The Visually Grounded UI Refiner is an autonomous system that uses a SELF-REFINE loop to automatically improve UI code through visual feedback. It combines headless browser rendering, Vision Language Model (VLM) critique, and Large Language Model (LLM) refinement to iteratively enhance HTML/CSS code quality.

## Architecture

### Core Components

1. **VisuallyGroundedUIRefiner** (`src/ui/visuallyGroundedUIRefiner.js`)
   - Main orchestrator class that manages the refinement loop
   - Handles rendering, critique, and refinement phases
   - Integrates with the Ludic Strata Engine

2. **UIRefinerConfig** (`src/ui/uiRefinerConfig.js`)
   - Configuration management system
   - Supports presets and custom configurations
   - Local storage persistence

3. **UIRefinerPlugin** (`src/plugins/uiRefinerPlugin.js`)
   - Plugin integration with the Ludic Strata Engine
   - Adds UI-specific word classifiers and pattern families
   - Extends the base refiner with plugin-aware features

4. **Renderer Integration** (`src/ui/renderer.js`)
   - UI controls and panel management
   - Real-time status updates
   - Code preview and application features

## How It Works

### The SELF-REFINE Loop

The system operates through a four-phase loop:

1. **Render Phase**: The current HTML/CSS code is rendered in a headless browser
2. **Capture Phase**: A screenshot is taken and encoded as base64
3. **Critique Phase**: The visual output is analyzed against target heuristics
4. **Refinement Phase**: Specific improvements are applied to the code

### Detailed Process

```mermaid
graph TD
    A[Initial Code] --> B[Render in Browser]
    B --> C[Capture Screenshot]
    C --> D[VLM Analysis]
    D --> E{Approved?}
    E -->|No| F[LLM Refinement]
    F --> B
    E -->|Yes| G[Final Code]
```

## Configuration

### Default Configuration

```javascript
const DEFAULT_CONFIG = {
  targetHeuristic: "Modern minimalist, highly accessible, responsive",
  maxIterations: 4,
  approvalThreshold: 0.95,
  viewport: { width: 1280, height: 800 },
  analysis: {
    checkContrast: true,
    checkTypography: true,
    checkSpacing: true,
    checkAccessibility: true,
    checkResponsive: true,
    checkModernPatterns: true,
    checkPerformance: true
  },
  improvements: {
    autoFontSize: true,
    autoContrast: true,
    autoSpacing: true,
    autoAccessibility: true,
    autoModernPatterns: true,
    preserveOriginalStructure: true
  }
};
```

### Presets

The system includes several predefined presets:

- **Accessibility**: WCAG 2.1 AA compliant, semantic HTML focus
- **Modern**: Flat design, micro-interactions, modern patterns
- **Performance**: Minimal CSS, optimized assets
- **Corporate**: Professional design, brand consistency

### Custom Configuration

```javascript
import { uiRefinerConfig, applyPreset } from './uiRefinerConfig.js';

// Apply a preset
applyPreset('accessibility');

// Custom configuration
uiRefinerConfig.updateConfig({
  targetHeuristic: "Your custom design principles",
  maxIterations: 6,
  analysis: {
    checkContrast: true,
    checkTypography: false
  }
});

// Create custom config based on preset
import { createCustomConfig } from './uiRefinerConfig.js';
const customConfig = createCustomConfig('modern', {
  targetHeuristic: "Your specific requirements"
});
```

## Usage

### Basic Usage

```javascript
import { VisuallyGroundedUIRefiner } from './ui/visuallyGroundedUIRefiner.js';

const refiner = new VisuallyGroundedUIRefiner({
  targetHeuristic: "Modern minimalist, highly accessible, responsive",
  maxIterations: 4
});

const initialCode = `
<!DOCTYPE html>
<html>
<head>
    <title>Example</title>
    <style>
        body { font-family: Arial; }
        .button { background: blue; color: white; }
    </style>
</head>
<body>
    <button class="button">Click me</button>
</body>
</html>
`;

const refinedCode = await refiner.executeMassiveImprovement(initialCode);
console.log(refinedCode);
```

### Integration with Ludic Strata Engine

```javascript
import { VisuallyGroundedUIRefiner } from './ui/visuallyGroundedUIRefiner.js';
import { uiRefinerConfig } from './ui/uiRefinerConfig.js';

// Create refiner with engine integration
const refiner = new VisuallyGroundedUIRefiner({
  engine: ludicStrataEngine,
  config: uiRefinerConfig
});

// Execute refinement
const result = await refiner.executeMassiveImprovement(htmlCode);
```

### Plugin Integration

The system automatically registers the UI Refiner Plugin when imported:

```javascript
import './plugins/uiRefinerPlugin.js'; // Auto-registers plugin

// The plugin adds:
// - UI-related word classifiers
// - CSS property detection
// - HTML element recognition
// - UI-specific pattern families
// - Custom archetypes for UI refinement
```

## Features

### Code Analysis

The system analyzes code for:

- **Contrast Issues**: Text/background color combinations
- **Typography Hierarchy**: Heading structure and font sizes
- **Spacing Consistency**: Margin and padding standardization
- **Accessibility**: ARIA attributes, alt text, semantic HTML
- **Responsive Design**: Viewport meta tags, media queries
- **Modern Patterns**: CSS Grid, Flexbox, modern CSS features
- **Performance**: Inline styles, image optimization, selector efficiency

### Automatic Improvements

The system can automatically apply:

- **Font Size Adjustments**: Standardize typography scales
- **Contrast Enhancement**: Improve color combinations
- **Spacing Standardization**: Apply consistent spacing
- **Accessibility Fixes**: Add missing attributes and labels
- **Modern Pattern Addition**: CSS Grid, Flexbox, responsive design
- **Performance Optimizations**: Remove inline styles, optimize selectors

### Visual Feedback

- **Screenshot Capture**: High-quality visual representation
- **Real-time Status**: Progress updates during refinement
- **Before/After Comparison**: Side-by-side code comparison
- **Issue Highlighting**: Visual indicators for problems

## UI Integration

### Controls

The system adds a "Refiner" button to the control cluster that opens a comprehensive panel with:

- **Target Heuristic Input**: Customize design principles
- **Code Editor**: Large textarea for HTML/CSS input
- **Example Loader**: Pre-loaded example code
- **Start Button**: Begin the refinement process
- **Results Display**: Refined code output
- **Action Buttons**: Copy results, apply to page

### Status Updates

Real-time status updates appear in the top-right corner showing:
- Current iteration number
- Approval status
- Specific critique feedback
- Progress indicators

## Advanced Features

### Plugin-Aware Analysis

The enhanced refiner leverages the plugin system for:

- **Custom Classifiers**: UI-specific word recognition
- **Pattern Families**: UI-related emission patterns
- **Word Transformers**: Semantic UI term enhancement
- **Custom Archetypes**: UI refinement archetypes

### Configuration Persistence

- **Local Storage**: Automatic saving and loading
- **Export/Import**: JSON configuration sharing
- **Preset Management**: Save and load custom presets
- **Version Control**: Configuration versioning support

### Error Handling

- **Graceful Degradation**: Fallback rendering when browser fails
- **Partial Analysis**: Continue with available analysis components
- **User Feedback**: Clear error messages and suggestions
- **Recovery Options**: Retry mechanisms and alternative approaches

## Best Practices

### Code Input

1. **Complete HTML**: Include full HTML structure with head and body
2. **Valid CSS**: Ensure CSS syntax is correct
3. **Semantic Structure**: Use semantic HTML elements
4. **Accessibility**: Include alt text and ARIA attributes where appropriate

### Configuration

1. **Clear Heuristics**: Define specific, actionable design principles
2. **Appropriate Iterations**: Balance quality with performance (3-6 iterations typical)
3. **Selective Analysis**: Enable only relevant analysis checks
4. **Custom Presets**: Create presets for different project types

### Integration

1. **Engine Synchronization**: Keep refiner and engine states in sync
2. **UI Updates**: Provide real-time feedback to users
3. **Error Handling**: Implement robust error handling and user feedback
4. **Performance Monitoring**: Monitor refinement time and resource usage

## Troubleshooting

### Common Issues

1. **Rendering Failures**: Check browser compatibility and iframe permissions
2. **Analysis Errors**: Verify code syntax and structure
3. **Performance Issues**: Reduce iteration count or disable heavy analysis
4. **Plugin Conflicts**: Check for plugin registration order and dependencies

### Debug Mode

Enable debug logging for detailed information:

```javascript
// Add debug logging to the refiner
const refiner = new VisuallyGroundedUIRefiner({
  debug: true,
  // ... other options
});
```

### Performance Optimization

1. **Limit Iterations**: Use fewer iterations for simple code
2. **Selective Analysis**: Disable unnecessary analysis checks
3. **Code Size**: Process smaller code chunks when possible
4. **Caching**: Cache analysis results for repeated operations

## API Reference

### VisuallyGroundedUIRefiner

#### Constructor

```typescript
constructor(options: {
  targetHeuristic?: string,
  maxIterations?: number,
  engine?: LudicStrataEngine,
  config?: UIRefinerConfig
})
```

#### Methods

- `executeMassiveImprovement(initialCode: string): Promise<string>`
- `renderAndCapture(htmlContent: string): Promise<string>`
- `analyzeCode(currentCode: string): Object`
- `refineCode(currentCode: string, critique: string): string`
- `getStatus(): Object`

### UIRefinerConfig

#### Methods

- `getConfig(): Object`
- `updateConfig(updates: Object): Object`
- `setTargetHeuristic(heuristic: string): Object`
- `setMaxIterations(maxIterations: number): Object`
- `setAnalysisCheck(check: string, enabled: boolean): Object`
- `exportConfig(): string`
- `importConfig(configJson: string): Object`

### Plugin System

#### UI Classifiers

- `ui-terms`: UI-related terminology
- `css-properties`: CSS property names
- `html-elements`: HTML element names

#### Pattern Families

- `ui-suggestion`: UI improvement suggestions
- `design-principle`: Design principle statements
- `refinement-suggestion`: Specific refinement advice

#### Word Transformers

- `ui-enhancement`: UI term enhancement

## Examples

### Basic Refinement

```javascript
const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Simple Page</title>
    <style>
        body { font-family: Arial; }
        .container { width: 100%; }
        .button { background: #007bff; color: white; }
    </style>
</head>
<body>
    <div class="container">
        <button class="button">Click Me</button>
    </div>
</body>
</html>
`;

const refiner = new VisuallyGroundedUIRefiner();
const result = await refiner.executeMassiveImprovement(html);
console.log(result);
```

### Custom Configuration

```javascript
import { uiRefinerConfig, applyPreset } from './uiRefinerConfig.js';

// Apply accessibility preset
applyPreset('accessibility');

// Customize further
uiRefinerConfig.updateConfig({
  targetHeuristic: "WCAG 2.1 AA compliant, semantic HTML, keyboard accessible",
  maxIterations: 5,
  analysis: {
    checkContrast: true,
    checkAccessibility: true,
    checkTypography: false
  }
});

const refiner = new VisuallyGroundedUIRefiner({
  config: uiRefinerConfig
});
```

### Plugin Integration

```javascript
import { VisuallyGroundedUIRefiner } from './ui/visuallyGroundedUIRefiner.js';
import { PluginAwareUIRefiner } from './plugins/uiRefinerPlugin.js';

// Use plugin-aware refiner
const refiner = new PluginAwareUIRefiner({
  engine: ludicStrataEngine,
  pluginRegistry: pluginRegistry
});

// Leverage plugin features
const analysis = refiner.parseAndAnalyzeCode(htmlCode);
console.log('UI terms found:', analysis.uiTerms);
console.log('Modern patterns:', analysis.modernPatterns);
console.log('Accessibility issues:', analysis.accessibilityIssues);
```

## Future Enhancements

### Planned Features

1. **Advanced VLM Integration**: Direct integration with vision language models
2. **Real-time Preview**: Live preview during refinement process
3. **Multi-format Support**: Support for React, Vue, Angular components
4. **Performance Metrics**: Detailed performance analysis and optimization
5. **Accessibility Testing**: Automated accessibility testing integration
6. **Design System Integration**: Integration with design tokens and systems

### Extension Points

The system is designed to be extensible:

- **Custom Analyzers**: Add new analysis modules
- **Custom Transformers**: Implement custom code transformation logic
- **Custom Presets**: Create and share configuration presets
- **Plugin Extensions**: Extend the plugin system with new capabilities

## Contributing

### Development Setup

1. Clone the repository
2. Install dependencies: `npm install`
3. Build the project: `npm run build`
4. Start development server: `npm run dev`

### Code Style

- Follow existing ES6+ patterns
- Use JSDoc for documentation
- Maintain consistent naming conventions
- Include comprehensive error handling

### Testing

- Unit tests for individual components
- Integration tests for the complete loop
- Performance tests for large codebases
- Browser compatibility testing

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:

1. Check the troubleshooting section
2. Review the examples and API documentation
3. Examine the source code and comments
4. Create an issue with detailed reproduction steps

## Changelog

### Version 1.0.0

- Initial release of Visually Grounded UI Refiner
- Core SELF-REFINE loop implementation
- Configuration system with presets
- Plugin integration with Ludic Strata Engine
- UI controls and real-time status updates
- Comprehensive code analysis and improvement features