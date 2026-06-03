/**
 * Plugin Registry System
 * Allows dynamic extension of the engine with new words, patterns, archetypes, etc.
 * Plugins can be registered at runtime and the engine will automatically incorporate them.
 */
const PHONETIC_TYPES = Object.freeze({
  ONSETS: 'onsets',
  NUCLEI: 'nuclei',
  CODAS: 'codas',
  SUFFIXES_NOUN: 'suffixesNoun',
  SUFFIXES_VERB: 'suffixesVerb',
  SUFFIXES_ADJ: 'suffixesAdj',
  PREFIXES_INTENSIFY: 'prefixesIntensify'
});

export class PluginRegistry {
  constructor(logger = console) {
    this.plugins = new Map();
    this.patternFamilies = new Map();
    this.archetypes = new Map();
    this.phoneticExtensions = {
      onsets: new Set(),
      nuclei: new Set(),
      codas: new Set(),
      suffixesNoun: new Set(),
      suffixesVerb: new Set(),
      suffixesAdj: new Set(),
      prefixesIntensify: new Set()
    };
    this.customClassifiers = new Map();
    this.wordTransformers = new Map();
    this.logger = logger;
  }

  /**
   * Register a plugin with the engine
   * @param {Object} plugin - Plugin definition
   * @param {string} plugin.name - Unique plugin name
   * @param {string} plugin.version - Plugin version
   * @param {Function} [plugin.init] - Initialization function
   * @param {Function} [plugin.cleanup] - Cleanup function
   * @returns {boolean} True if registered successfully, false otherwise
   * @throws {TypeError} If plugin is invalid or missing required fields
   */
  register(plugin) {
    if (!plugin || typeof plugin !== 'object') {
      throw new TypeError('Plugin must be an object');
    }
    if (typeof plugin.name !== 'string' || !plugin.name.trim()) {
      throw new TypeError('Plugin must have a non-empty string name');
    }
    if (typeof plugin.version !== 'string' || !plugin.version.trim()) {
      throw new TypeError('Plugin must have a non-empty string version');
    }
    if (this.plugins.has(plugin.name)) {
      this.logger.warn(`Plugin "${plugin.name}" is already registered. Skipping.`);
      return false;
    }

    this.plugins.set(plugin.name, {
      ...plugin,
      registeredAt: Date.now()
    });

    if (plugin.init && typeof plugin.init === 'function') {
      try {
        plugin.init(this);
      } catch (error) {
        this.plugins.delete(plugin.name);
        this.logger.error(`Plugin "${plugin.name}" initialization failed:`, error);
        throw error;
      }
    }

    this.logger.log(`Plugin "${plugin.name}" v${plugin.version} registered successfully.`);
    return true;
  }

  /**
   * Unregister a plugin
   * @param {string} name - Plugin name
   * @returns {boolean} True if unregistered successfully, false if not found
   */
  unregister(name) {
    if (typeof name !== 'string' || !name.trim()) {
      throw new TypeError('Plugin name must be a non-empty string');
    }

    const plugin = this.plugins.get(name);
    if (!plugin) return false;

    if (plugin.cleanup && typeof plugin.cleanup === 'function') {
      try {
        plugin.cleanup(this);
      } catch (error) {
        this.logger.error(`Plugin "${name}" cleanup failed:`, error);
      }
    }

    this.plugins.delete(name);
    this.logger.log(`Plugin "${name}" unregistered.`);
    return true;
  }

  /**
   * Add a custom pattern family
   * @param {string} familyName - Pattern family name
   * @param {Object} patterns - Pattern definitions
   * @returns {void}
   * @throws {TypeError} If parameters are invalid
   */
  addPatternFamily(familyName, patterns) {
    if (typeof familyName !== 'string' || !familyName.trim()) {
      throw new TypeError('Pattern family name must be a non-empty string');
    }
    if (!patterns || typeof patterns !== 'object') {
      throw new TypeError('Patterns must be an object');
    }
    this.patternFamilies.set(familyName, patterns);
  }

  /**
   * Add a custom archetype
   * @param {Object} archetype - Archetype definition
   * @param {string} archetype.id - Unique archetype identifier
   * @returns {void}
   * @throws {TypeError} If archetype is invalid or missing id
   */
  addArchetype(archetype) {
    if (!archetype || typeof archetype !== 'object') {
      throw new TypeError('Archetype must be an object');
    }
    if (typeof archetype.id !== 'string' || !archetype.id.trim()) {
      throw new TypeError('Archetype must have a non-empty string id');
    }
    this.archetypes.set(archetype.id, archetype);
  }

  /**
   * Extend phonetic primitives
   * @param {string} type - Type of primitive (use PHONETIC_TYPES constants)
   * @param {Array<string>} items - Items to add
   * @returns {boolean} True if extended successfully, false otherwise
   * @throws {TypeError} If parameters are invalid
   */
  extendPhonetics(type, items) {
    if (typeof type !== 'string' || !type.trim()) {
      throw new TypeError('Phonetic type must be a non-empty string');
    }
    if (!Array.isArray(items)) {
      throw new TypeError('Items must be an array');
    }

    const target = this.phoneticExtensions[type];
    if (!target) {
      this.logger.warn(`Unknown phonetic type: ${type}`);
      return false;
    }
    items.forEach(item => {
      if (typeof item === 'string' && item.trim()) {
        target.add(item);
      }
    });
    return true;
  }

  /**
   * Add a custom word classifier
   * @param {string} name - Classifier name
   * @param {Function} classifier - Classification function
   * @returns {void}
   * @throws {TypeError} If parameters are invalid
   */
  addClassifier(name, classifier) {
    if (typeof name !== 'string' || !name.trim()) {
      throw new TypeError('Classifier name must be a non-empty string');
    }
    if (typeof classifier !== 'function') {
      throw new TypeError('Classifier must be a function');
    }
    this.customClassifiers.set(name, classifier);
  }

  /**
   * Add a custom word transformer
   * @param {string} name - Transformer name
   * @param {Function} transformer - Transformation function
   * @returns {void}
   * @throws {TypeError} If parameters are invalid
   */
  addWordTransformer(name, transformer) {
    if (typeof name !== 'string' || !name.trim()) {
      throw new TypeError('Transformer name must be a non-empty string');
    }
    if (typeof transformer !== 'function') {
      throw new TypeError('Transformer must be a function');
    }
    this.wordTransformers.set(name, transformer);
  }

  /**
   * Get all registered pattern families
   * @returns {Map} Copy of pattern families map
   */
  getPatternFamilies() {
    return new Map(this.patternFamilies);
  }

  /**
   * Get all registered archetypes
   * @returns {Map} Copy of archetypes map
   */
  getArchetypes() {
    return new Map(this.archetypes);
  }

  /**
   * Get phonetic extensions
   * @returns {Object} Copy of phonetic extensions object with new Set instances
   */
  getPhoneticExtensions() {
    const copy = {};
    for (const [key, value] of Object.entries(this.phoneticExtensions)) {
      copy[key] = new Set(value);
    }
    return copy;
  }

  /**
   * Get custom classifiers
   * @returns {Map} Copy of custom classifiers map
   */
  getCustomClassifiers() {
    return new Map(this.customClassifiers);
  }

  /**
   * Get custom word transformers
   * @returns {Map} Copy of custom word transformers map
   */
  getWordTransformers() {
    return new Map(this.wordTransformers);
  }

  /**
   * List all registered plugins
   * @returns {Array<Object>} Array of plugin info objects with name, version, and registeredAt
   */
  listPlugins() {
    return Array.from(this.plugins.entries()).map(([name, plugin]) => ({
      name,
      version: plugin.version,
      registeredAt: plugin.registeredAt
    }));
  }

  /**
   * Check if a plugin is registered
   * @param {string} name - Plugin name
   * @returns {boolean} True if plugin is registered, false otherwise
   */
  hasPlugin(name) {
    if (typeof name !== 'string' || !name.trim()) {
      return false;
    }
    return this.plugins.has(name);
  }
}

// Global plugin registry instance
export const pluginRegistry = new PluginRegistry();

// Export phonetic type constants for external use
export { PHONETIC_TYPES };
