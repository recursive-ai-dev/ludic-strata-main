/**
 * UI Refiner Configuration System
 * 
 * Provides configuration options for the Visually Grounded UI Refiner,
 * allowing users to customize target heuristics, iteration limits, and
 * other refinement parameters.
 */

/**
 * Default configuration for the Visually Grounded UI Refiner
 */
export const DEFAULT_CONFIG = {
  // Target design heuristics
  targetHeuristic: "Modern minimalist, highly accessible, responsive",
  
  // Refinement process settings
  maxIterations: 4,
  approvalThreshold: 0.95, // Minimum score for approval (0-1)
  
  // Visual rendering settings
  viewport: {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    isMobile: false
  },
  
  // Analysis settings
  analysis: {
    checkContrast: true,
    checkTypography: true,
    checkSpacing: true,
    checkAccessibility: true,
    checkResponsive: true,
    checkModernPatterns: true,
    checkPerformance: true
  },
  
  // Improvement settings
  improvements: {
    autoFontSize: true,
    autoContrast: true,
    autoSpacing: true,
    autoAccessibility: true,
    autoModernPatterns: true,
    preserveOriginalStructure: true
  },
  
  // UI-specific settings
  uiSettings: {
    colorPalette: {
      primary: '#007bff',
      secondary: '#6c757d',
      success: '#28a745',
      danger: '#dc3545',
      warning: '#ffc107',
      info: '#17a2b8'
    },
    spacingScale: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64],
    typographyScale: [12, 14, 16, 18, 20, 24, 32, 40, 48, 64],
    borderRadius: 4,
    shadowDepth: 2
  },
  
  // Plugin integration settings
  pluginSettings: {
    enableUiClassifiers: true,
    enableWordTransformers: true,
    enablePatternFamilies: true,
    enableCustomArchetypes: true
  }
};

/**
 * Configuration Manager for UI Refiner
 * 
 * Manages configuration settings and provides methods to update and retrieve
 * configuration values. Supports local storage persistence.
 */
export class UIRefinerConfig {
  constructor() {
    this.config = { ...DEFAULT_CONFIG };
    this.loadFromStorage();
  }
  
  /**
   * Load configuration from localStorage
   */
  loadFromStorage() {
    try {
      const saved = localStorage.getItem('ui-refiner-config');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.config = { ...this.config, ...parsed };
      }
    } catch (error) {
      console.warn('Failed to load UI Refiner config from storage:', error);
    }
  }
  
  /**
   * Save configuration to localStorage
   */
  saveToStorage() {
    try {
      localStorage.setItem('ui-refiner-config', JSON.stringify(this.config));
    } catch (error) {
      console.warn('Failed to save UI Refiner config to storage:', error);
    }
  }
  
  /**
   * Get current configuration
   * @returns {Object} Current configuration object
   */
  getConfig() {
    return { ...this.config };
  }
  
  /**
   * Update configuration with new values
   * @param {Object} updates - Configuration updates
   * @returns {Object} Updated configuration
   */
  updateConfig(updates) {
    this.config = { ...this.config, ...updates };
    this.saveToStorage();
    return this.getConfig();
  }
  
  /**
   * Reset configuration to defaults
   * @returns {Object} Default configuration
   */
  resetToDefaults() {
    this.config = { ...DEFAULT_CONFIG };
    this.saveToStorage();
    return this.getConfig();
  }
  
  /**
   * Set target heuristic
   * @param {string} heuristic - Target design heuristic
   * @returns {Object} Updated configuration
   */
  setTargetHeuristic(heuristic) {
    return this.updateConfig({ targetHeuristic: heuristic });
  }
  
  /**
   * Set maximum iterations
   * @param {number} maxIterations - Maximum number of refinement iterations
   * @returns {Object} Updated configuration
   */
  setMaxIterations(maxIterations) {
    return this.updateConfig({ maxIterations: Math.max(1, Math.min(10, maxIterations)) });
  }
  
  /**
   * Set approval threshold
   * @param {number} threshold - Approval threshold (0-1)
   * @returns {Object} Updated configuration
   */
  setApprovalThreshold(threshold) {
    return this.updateConfig({ approvalThreshold: Math.max(0, Math.min(1, threshold)) });
  }
  
  /**
   * Set viewport configuration
   * @param {Object} viewport - Viewport settings
   * @returns {Object} Updated configuration
   */
  setViewport(viewport) {
    return this.updateConfig({ viewport: { ...this.config.viewport, ...viewport } });
  }
  
  /**
   * Enable or disable specific analysis checks
   * @param {string} check - Analysis check name
   * @param {boolean} enabled - Whether to enable the check
   * @returns {Object} Updated configuration
   */
  setAnalysisCheck(check, enabled) {
    const analysis = { ...this.config.analysis };
    if (analysis.hasOwnProperty(check)) {
      analysis[check] = enabled;
      return this.updateConfig({ analysis });
    }
    return this.getConfig();
  }
  
  /**
   * Enable or disable specific improvements
   * @param {string} improvement - Improvement name
   * @param {boolean} enabled - Whether to enable the improvement
   * @returns {Object} Updated configuration
   */
  setImprovement(improvement, enabled) {
    const improvements = { ...this.config.improvements };
    if (improvements.hasOwnProperty(improvement)) {
      improvements[improvement] = enabled;
      return this.updateConfig({ improvements });
    }
    return this.getConfig();
  }
  
  /**
   * Update UI settings
   * @param {Object} uiSettings - UI settings updates
   * @returns {Object} Updated configuration
   */
  updateUISettings(uiSettings) {
    return this.updateConfig({ 
      uiSettings: { ...this.config.uiSettings, ...uiSettings } 
    });
  }
  
  /**
   * Update color palette
   * @param {Object} colors - Color palette updates
   * @returns {Object} Updated configuration
   */
  updateColorPalette(colors) {
    return this.updateConfig({
      uiSettings: {
        ...this.config.uiSettings,
        colorPalette: { ...this.config.uiSettings.colorPalette, ...colors }
      }
    });
  }
  
  /**
   * Update spacing scale
   * @param {Array<number>} scale - New spacing scale
   * @returns {Object} Updated configuration
   */
  updateSpacingScale(scale) {
    return this.updateConfig({
      uiSettings: {
        ...this.config.uiSettings,
        spacingScale: Array.isArray(scale) ? scale : this.config.uiSettings.spacingScale
      }
    });
  }
  
  /**
   * Update typography scale
   * @param {Array<number>} scale - New typography scale
   * @returns {Object} Updated configuration
   */
  updateTypographyScale(scale) {
    return this.updateConfig({
      uiSettings: {
        ...this.config.uiSettings,
        typographyScale: Array.isArray(scale) ? scale : this.config.uiSettings.typographyScale
      }
    });
  }
  
  /**
   * Export current configuration
   * @returns {string} JSON string of current configuration
   */
  exportConfig() {
    return JSON.stringify(this.config, null, 2);
  }
  
  /**
   * Import configuration from JSON
   * @param {string} configJson - JSON string of configuration
   * @returns {Object} Updated configuration
   */
  importConfig(configJson) {
    try {
      const parsed = JSON.parse(configJson);
      this.config = { ...DEFAULT_CONFIG, ...parsed };
      this.saveToStorage();
      return this.getConfig();
    } catch (error) {
      console.error('Failed to import configuration:', error);
      throw new Error('Invalid configuration JSON');
    }
  }
  
  /**
   * Get analysis settings
   * @returns {Object} Analysis settings
   */
  getAnalysisSettings() {
    return { ...this.config.analysis };
  }
  
  /**
   * Get improvement settings
   * @returns {Object} Improvement settings
   */
  getImprovementSettings() {
    return { ...this.config.improvements };
  }
  
  /**
   * Get UI settings
   * @returns {Object} UI settings
   */
  getUISettings() {
    return { ...this.config.uiSettings };
  }
  
  /**
   * Get plugin settings
   * @returns {Object} Plugin settings
   */
  getPluginSettings() {
    return { ...this.config.pluginSettings };
  }
  
  /**
   * Check if a specific analysis is enabled
   * @param {string} check - Analysis check name
   * @returns {boolean} Whether the analysis is enabled
   */
  isAnalysisEnabled(check) {
    return this.config.analysis[check] === true;
  }
  
  /**
   * Check if a specific improvement is enabled
   * @param {string} improvement - Improvement name
   * @returns {boolean} Whether the improvement is enabled
   */
  isImprovementEnabled(improvement) {
    return this.config.improvements[improvement] === true;
  }
  
  /**
   * Check if plugin feature is enabled
   * @param {string} feature - Plugin feature name
   * @returns {boolean} Whether the plugin feature is enabled
   */
  isPluginFeatureEnabled(feature) {
    return this.config.pluginSettings[feature] === true;
  }
}

/**
 * Predefined configuration presets for common use cases
 */
export const CONFIG_PRESETS = {
  /**
   * Accessibility-focused configuration
   */
  accessibility: {
    targetHeuristic: "WCAG 2.1 AA compliant, highly accessible, semantic HTML",
    maxIterations: 5,
    approvalThreshold: 0.98,
    analysis: {
      checkContrast: true,
      checkTypography: true,
      checkSpacing: true,
      checkAccessibility: true,
      checkResponsive: true,
      checkModernPatterns: false,
      checkPerformance: true
    },
    improvements: {
      autoFontSize: true,
      autoContrast: true,
      autoSpacing: true,
      autoAccessibility: true,
      autoModernPatterns: false,
      preserveOriginalStructure: true
    },
    uiSettings: {
      colorPalette: {
        primary: '#0056b3',
        secondary: '#495057',
        success: '#155724',
        danger: '#721c24',
        warning: '#856404',
        info: '#0c5460'
      },
      spacingScale: [8, 16, 24, 32, 48, 64, 96],
      typographyScale: [14, 16, 18, 20, 24, 32, 40, 48],
      borderRadius: 0, // Reduce visual complexity
      shadowDepth: 0  // Reduce visual complexity
    }
  },
  
  /**
   * Modern design configuration
   */
  modern: {
    targetHeuristic: "Modern minimalist, flat design, micro-interactions",
    maxIterations: 4,
    approvalThreshold: 0.95,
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
      preserveOriginalStructure: false
    },
    uiSettings: {
      colorPalette: {
        primary: '#2563eb',
        secondary: '#64748b',
        success: '#16a34a',
        danger: '#dc2626',
        warning: '#d97706',
        info: '#0ea5e9'
      },
      spacingScale: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64],
      typographyScale: [12, 14, 16, 18, 20, 24, 32, 40, 48, 64],
      borderRadius: 8,
      shadowDepth: 4
    }
  },
  
  /**
   * Performance-focused configuration
   */
  performance: {
    targetHeuristic: "High performance, minimal CSS, optimized assets",
    maxIterations: 3,
    approvalThreshold: 0.90,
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
      autoFontSize: false,
      autoContrast: false,
      autoSpacing: false,
      autoAccessibility: false,
      autoModernPatterns: false,
      preserveOriginalStructure: true
    },
    uiSettings: {
      colorPalette: {
        primary: '#333333',
        secondary: '#666666',
        success: '#228b22',
        danger: '#b22222',
        warning: '#daa520',
        info: '#4169e1'
      },
      spacingScale: [8, 16, 24, 32],
      typographyScale: [14, 16, 18, 20, 24],
      borderRadius: 2,
      shadowDepth: 1
    }
  },
  
  /**
   * Corporate/business configuration
   */
  corporate: {
    targetHeuristic: "Professional corporate design, brand consistency, trust",
    maxIterations: 4,
    approvalThreshold: 0.96,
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
    },
    uiSettings: {
      colorPalette: {
        primary: '#1f2937',
        secondary: '#6b7280',
        success: '#059669',
        danger: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
      },
      spacingScale: [8, 16, 24, 32, 48, 64],
      typographyScale: [14, 16, 18, 20, 24, 32, 40],
      borderRadius: 6,
      shadowDepth: 2
    }
  }
};

/**
 * Global configuration instance
 */
export const uiRefinerConfig = new UIRefinerConfig();

/**
 * Apply a predefined preset to the configuration
 * @param {string} presetName - Name of the preset to apply
 * @returns {Object} Updated configuration
 */
export function applyPreset(presetName) {
  const preset = CONFIG_PRESETS[presetName];
  if (!preset) {
    throw new Error(`Unknown preset: ${presetName}`);
  }
  
  return uiRefinerConfig.updateConfig(preset);
}

/**
 * Get available presets
 * @returns {Array<string>} Array of available preset names
 */
export function getAvailablePresets() {
  return Object.keys(CONFIG_PRESETS);
}

/**
 * Create a custom configuration based on a preset
 * @param {string} presetName - Base preset name
 * @param {Object} customizations - Custom configuration overrides
 * @returns {Object} Custom configuration
 */
export function createCustomConfig(presetName, customizations = {}) {
  const preset = CONFIG_PRESETS[presetName] || DEFAULT_CONFIG;
  return { ...preset, ...customizations };
}