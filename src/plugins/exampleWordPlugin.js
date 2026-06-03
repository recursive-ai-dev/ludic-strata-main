/**
 * Example Word Plugin
 * Demonstrates how to extend the engine with custom words, patterns, and archetypes
 * This plugin automatically loads when the engine initializes
 */
import { pluginRegistry } from './pluginRegistry.js';

const NATURE_WORDS = new Set(['leaf', 'root', 'bloom', 'seed', 'branch', 'trunk']);

export const exampleWordPlugin = {
  name: 'example-word-extension',
  version: '1.0.0',
  
  /**
   * Initialize the plugin by extending the registry with custom phonetics,
   * patterns, archetypes, and word transformers
   * @param {Object} registry - The plugin registry to extend
   * @throws {Error} If registry is invalid or required methods are missing
   */
  init(registry) {
    if (!registry || typeof registry.extendPhonetics !== 'function' ||
        typeof registry.addPatternFamily !== 'function' ||
        typeof registry.addArchetype !== 'function' ||
        typeof registry.addWordTransformer !== 'function') {
      throw new Error('Invalid registry: missing required methods');
    }

    try {
      registry.extendPhonetics('onsets', ['zh', 'kh', 'gh', 'th']);
      registry.extendPhonetics('suffixesNoun', ['scape', 'fall']);
      registry.extendPhonetics('suffixesAdj', ['born', 'lit', 'worn']);

      registry.addPatternFamily('custom_nature', {
        nature_bloom: (words) => `The ${words[0]} blooms ${words[1] ? `with ${words[1]}` : 'in silence'}.`,
        nature_wither: (words) => `${words[0]} withers, ${words[1] ? `leaving only ${words[1]}` : 'becoming dust'}.`
      });
    
      registry.addArchetype({
        id: 'growth',
        fingerprint: {
          exploration: 0.5, aggression: 0.1, contemplation: 0.6, resistance: -0.2,
          attachment: 0.7, entropy: 0.2, velocity: 0.3, weight: 0.5
        },
        patternFamilies: ['custom_nature', 'flow_accrete', 'declare_being'],
        phrases: ['growing', 'unfolding', 'reaching upward', 'taking root', 'blooming']
      });

      registry.addWordTransformer('nature_transform', (word) =>
        NATURE_WORDS.has(word.toLowerCase()) ? `${word}ing` : word
      );
    } catch (error) {
      console.error('Failed to initialize example word plugin:', error);
      throw error;
    }
  },

  /**
   * Clean up plugin resources
   * @param {Object} registry - The plugin registry
   */
  cleanup(registry) {
    if (registry) {
      console.log('Example Word Plugin cleaned up');
    }
  }
};

pluginRegistry.register(exampleWordPlugin);
