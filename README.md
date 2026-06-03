# Ludic Strata Engine

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)

> A synthetic pressure system where content is thermodynamic exhaust.

**Ludic Strata Engine** is an interactive narrative engine that processes your input through a pressure-based system, generating emergent text responses. It combines deterministic generative algorithms with mythic archetypes to create unique, reproducible narrative experiences.

## 📖 Table of Contents

- [✨ Features](#-features)
- [🚀 Quick Start](#-quick-start)
- [📦 Installation](#-installation)
- [⚙️ Development](#️-development)
- [🏗️ Architecture](#️-architecture)
- [🔌 Plugin System](#-plugin-system)
- [🎮 Usage](#-usage)
- [🛠️ Technology Stack](#️-technology-stack)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

## ✨ Features

- **🎲 Deterministic seeding**: Same seed + same inputs = identical output (bit for bit)
- **🏛️ Archetypal resonance**: Maps pressure signatures to narrative archetypes (descent, threshold, return, wound, vow, omen, dissolution)
- **🔍 Explainability trace**: View the engine's decision-making process in real-time
- **⚡ Tension-modulated streaming**: Typewriter effect that responds to narrative tension
- **💾 Session export/import**: Save and restore complete engine states
- **🔌 Extensible plugin system**: Customize phonetics, patterns, archetypes, and more

## 🚀 Quick Start

1. Clone the repository:
```bash
git clone https://github.com/yourusername/ludic-strata.git
cd ludic-strata
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

4. Start the development server:
```bash
npm run dev
```

5. Open `http://localhost:8080` in your browser

## 📦 Installation

### Prerequisites

- Node.js >= 18.0.0
- npm (comes with Node.js)
- Python 3 (for the development server)

### Install Dependencies

```bash
npm install
```

### Build for Production

```bash
npm run build
```

This creates a minified bundle in `dist/bundle.js` with a source map for debugging.

## ⚙️ Development

### Running Locally

```bash
npm run dev
# or
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

### Build Scripts

- `npm run build` - Create minified production bundle
- `npm run build:dev` - Create unminified development bundle
- `npm run watch` - Watch for changes and rebuild automatically
- `npm run clean` - Remove built files

### File Structure

- `index.html` - Main HTML structure
- `styles.css` - All styling (dark theme, animations, responsive design)
- `src/` - Modular source code
  - `constants/` - Stop words, phonetic primitives, seed utilities
  - `prng/` - Seeded PRNG class
  - `morphology/` - Word analysis and generation
  - `classification/` - Word classification
  - `archetypes/` - Archetype field mapping
  - `pressure/` - Signal accretion and preference stratification
  - `tension/` - Tension reservoir
  - `motifs/` - Motif lattice graph
  - `entropy/` - Entropy clamp
  - `emission/` - Emission gate and sentence patterns
  - `trace/` - Trace recorder
  - `engine/` - LudicStrataEngine orchestrator
  - `ui/` - Renderer class
  - `plugins/` - Plugin system for extensibility
- `dist/` - Bundled production build

## Plugin System

The engine includes a plugin system for dynamic extensibility. Plugins can extend:

- **Phonetic primitives** - Add custom onsets, nuclei, codas, suffixes
- **Pattern families** - Add custom sentence pattern families
- **Archetypes** - Add custom narrative archetypes
- **Word transformers** - Add custom word transformation functions
- **Classifiers** - Add custom word classification rules

### Creating a Plugin

```javascript
import { pluginRegistry } from './plugins/pluginRegistry.js';

export const myCustomPlugin = {
  name: 'my-custom-plugin',
  version: '1.0.0',
  
  init(registry) {
    // Extend phonetics
    registry.extendPhonetics('onsets', ['zh', 'kh']);
    
    // Add custom pattern family
    registry.addPatternFamily('custom_family', {
      custom_pattern: function(words) {
        return `Custom pattern with ${words[0]}.`;
      }
    });
    
    // Add custom archetype
    registry.addArchetype({
      id: 'custom_archetype',
      fingerprint: { exploration: 0.5, aggression: 0.2, /* ... */ },
      patternFamilies: ['custom_family'],
      phrases: ['custom phrase 1', 'custom phrase 2']
    });
  },
  
  cleanup(registry) {
    // Cleanup logic if needed
  }
};
```

### Loading a Plugin

Import and register the plugin in `src/index.js`:

```javascript
import { myCustomPlugin } from './plugins/myCustomPlugin.js';

export const engine = new LudicStrataEngine({
  plugins: [myCustomPlugin]
});
```

## Features

### Keyboard shortcuts

- `T` - Toggle Trace Panel
- `S` - Toggle Session Panel
- `Space` - Skip current streaming animation
- `Escape` - Close panels / unfocus input

### URL seeding

Boot with a specific seed by appending `#seed=NUMBER` to the URL:

```
http://localhost:8080/#seed=123456789
```

### Session management

Use the Session panel (press `S`) to:
- Copy the current seed
- Copy a shareable URL with seed
- Export full session state as JSON
- Import a previously exported session
- Reset the current session (preserves seed)

## 🏗️ Architecture

The engine consists of several interconnected systems:

1. **Signal Accretion Unit** - Analyzes input and builds pressure vectors
2. **Preference Stratifier** - Maps pressures to narrative strata (seeker, striker, witness, dissenter, binder, drifter)
3. **Archetype Field** - Maps pressure signatures to mythic archetypes
4. **Motif Lattice** - Builds a graph of word derivatives and connections
5. **Tension Reservoir** - Accumulates pressure and triggers emissions
6. **Entropy Clamp** - Maintains output diversity
7. **Emission Gate** - Generates text using pattern-based sentence construction

## 🛠️ Technology Stack

- **Build Tool**: esbuild - Fast JavaScript bundler
- **Runtime**: Vanilla JavaScript (ES Modules)
- **Styling**: Custom CSS with dark theme and animations
- **PRNG**: Custom seeded random number generator for deterministic output
- **Architecture**: Modular ES6 modules with clear separation of concerns

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Build and test (`npm run build && npm run dev`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Code Style

- Use ES6+ features
- Follow existing code structure and naming conventions
- Add comments for complex logic
- Ensure all modules are properly exported/imported

### Plugin Development

When creating plugins:
- Follow the plugin interface defined in `src/plugins/pluginRegistry.js`
- Include clear documentation for your plugin
- Test with various seeds and inputs
- Consider adding examples to the plugin file

## 📧 Contact & Support

- **Issues**: Report bugs and request features via GitHub Issues
- **Discussions**: Use GitHub Discussions for questions and ideas
- **License**: MIT License - see LICENSE file for details

## 📄 License

MIT
