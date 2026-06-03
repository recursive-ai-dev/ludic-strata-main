/**
 * Plugin Loader
 * Manages plugin registration for the engine
 * Plugins should be explicitly imported and registered
 * 
 * @typedef {Object} Plugin
 * @property {string} name - Unique plugin identifier
 * @property {string} version - Plugin version string
 * @property {Function} [init] - Initialization function called on registration
 * @property {Function} [cleanup] - Cleanup function called on unregistration
 */
import { pluginRegistry } from './pluginRegistry.js';

const PLUGIN_NAME_REGEX = /^[a-zA-Z0-9_-]+$/;

export class PluginLoader {
  constructor() {
    this.loadedPlugins = new Map();
  }

  /**
   * Validate plugin structure
   * @private
   * @param {Plugin} plugin - Plugin to validate
   * @returns {{valid: boolean, error: string|null}}
   */
  _validatePlugin(plugin) {
    if (!plugin || typeof plugin !== 'object') {
      return { valid: false, error: 'Plugin must be an object' };
    }
    if (!plugin.name || typeof plugin.name !== 'string') {
      return { valid: false, error: 'Plugin must have a valid name string' };
    }
    if (!PLUGIN_NAME_REGEX.test(plugin.name)) {
      return { valid: false, error: 'Plugin name contains invalid characters (only alphanumeric, underscore, and hyphen allowed)' };
    }
    if (!plugin.version || typeof plugin.version !== 'string') {
      return { valid: false, error: 'Plugin must have a valid version string' };
    }
    if (plugin.init && typeof plugin.init !== 'function') {
      return { valid: false, error: 'Plugin init must be a function if provided' };
    }
    if (plugin.cleanup && typeof plugin.cleanup !== 'function') {
      return { valid: false, error: 'Plugin cleanup must be a function if provided' };
    }
    return { valid: true, error: null };
  }

  /**
   * Register a plugin directly
   * @param {Plugin} plugin - Plugin object with name, version, init, cleanup
   * @returns {boolean} True if registration succeeded, false otherwise
   * @throws {Error} If plugin validation fails or registry throws
   */
  registerPlugin(plugin) {
    const validation = this._validatePlugin(plugin);
    if (!validation.valid) {
      console.error(`Plugin registration failed: ${validation.error}`);
      return false;
    }

    if (this.loadedPlugins.has(plugin.name)) {
      console.warn(`Plugin "${plugin.name}" is already loaded in this loader`);
      return false;
    }

    try {
      const success = pluginRegistry.register(plugin);
      if (success) {
        this.loadedPlugins.set(plugin.name, plugin);
      }
      return success;
    } catch (error) {
      console.error(`Failed to register plugin "${plugin.name}":`, error);
      return false;
    }
  }

  /**
   * Unregister a plugin by name
   * @param {string} name - Plugin name
   * @returns {boolean} True if unregistration succeeded, false otherwise
   */
  unregisterPlugin(name) {
    if (typeof name !== 'string' || !name.trim()) {
      console.error('Plugin name must be a non-empty string');
      return false;
    }

    const plugin = this.loadedPlugins.get(name);
    if (!plugin) {
      console.warn(`Plugin "${name}" is not loaded`);
      return false;
    }

    try {
      const success = pluginRegistry.unregister(name);
      if (success) {
        this.loadedPlugins.delete(name);
      }
      return success;
    } catch (error) {
      console.error(`Failed to unregister plugin "${name}":`, error);
      return false;
    }
  }

  /**
   * Get list of loaded plugin names
   * @returns {string[]} Array of plugin names
   */
  getLoadedPlugins() {
    return Array.from(this.loadedPlugins.keys());
  }

  /**
   * Check if a plugin is loaded
   * @param {string} name - Plugin name
   * @returns {boolean} True if plugin is loaded
   */
  hasPlugin(name) {
    return this.loadedPlugins.has(name);
  }

  /**
   * Get a loaded plugin by name
   * @param {string} name - Plugin name
   * @returns {Plugin|undefined} Plugin object or undefined if not found
   */
  getPlugin(name) {
    return this.loadedPlugins.get(name);
  }

  /**
   * Get the count of loaded plugins
   * @returns {number} Number of loaded plugins
   */
  getPluginCount() {
    return this.loadedPlugins.size;
  }

  /**
   * Unregister all loaded plugins
   * @returns {number} Number of plugins successfully unregistered
   */
  unregisterAll() {
    let count = 0;
    for (const name of this.loadedPlugins.keys()) {
      if (this.unregisterPlugin(name)) {
        count++;
      }
    }
    return count;
  }
}

export const pluginLoader = new PluginLoader();
