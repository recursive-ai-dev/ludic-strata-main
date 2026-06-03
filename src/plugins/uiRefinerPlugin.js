/**
 * UI Refiner Plugin
 * 
 * Integrates the Visually Grounded UI Refiner with the Ludic Strata Engine plugin system.
 * This plugin adds UI refinement capabilities to the engine, allowing it to analyze
 * and improve HTML/CSS code through visual feedback loops.
 */

import { getRng } from '../prng/rngInstance.js';
import { pluginRegistry } from './pluginRegistry.js';
import { VisuallyGroundedUIRefiner } from '../ui/visuallyGroundedUIRefiner.js';

const pick = (items) => getRng().pick(items);
const isUiTerm = (word) => {
  if (typeof word !== 'string') return false;
  const uiTerms = new Set([
    'button', 'input', 'form', 'container', 'layout', 'responsive',
    'contrast', 'typography', 'spacing', 'margin', 'padding',
    'color', 'background', 'border', 'shadow', 'animation',
    'flexbox', 'grid', 'position', 'display', 'visibility'
  ]);
  return uiTerms.has(word.toLowerCase());
};

/**
 * UI Refiner Plugin Definition
 * 
 * This plugin extends the Ludic Strata Engine with UI code refinement capabilities.
 * It adds new word classifiers for UI-related terms and provides access to the
 * Visually Grounded UI Refiner system.
 */
export const uiRefinerPlugin = {
  name: 'ui-refiner',
  version: '1.0.0',
  
  /**
   * Initialize the plugin
   * @param {PluginRegistry} registry - The plugin registry instance
   */
  init(registry) {
    console.log('Initializing UI Refiner Plugin...');
    
    // Add UI-related word classifiers
    registry.addClassifier('ui-terms', (word) => {
      const uiTerms = [
        'button', 'input', 'form', 'container', 'layout', 'responsive',
        'contrast', 'typography', 'spacing', 'margin', 'padding',
        'color', 'background', 'border', 'shadow', 'animation',
        'flexbox', 'grid', 'position', 'display', 'visibility'
      ];
      return uiTerms.includes(word.toLowerCase());
    });
    
    registry.addClassifier('css-properties', (word) => {
      const cssProps = [
        'font-size', 'font-weight', 'line-height', 'text-align',
        'margin', 'padding', 'border', 'background-color', 'color',
        'display', 'flex', 'grid', 'position', 'z-index',
        'opacity', 'transform', 'transition', 'animation'
      ];
      return cssProps.includes(word.toLowerCase());
    });
    
    registry.addClassifier('html-elements', (word) => {
      const htmlElements = [
        'div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'button', 'input', 'form', 'a', 'img', 'section', 'article',
        'header', 'footer', 'nav', 'main', 'aside', 'ul', 'li', 'ol'
      ];
      return htmlElements.includes(word.toLowerCase());
    });
    
    // Add word transformers for UI terms
    registry.addWordTransformer('ui-enhancement', (word, context) => {
      // Transform basic UI terms into more sophisticated versions
      const transformations = {
        'button': 'cta-button',
        'input': 'form-input',
        'container': 'content-container',
        'layout': 'responsive-layout',
        'form': 'interactive-form'
      };
      
      if (transformations[word.toLowerCase()]) {
        return transformations[word.toLowerCase()];
      }
      
      // Add UI suffixes for certain words
      if (context && context.includes('ui-terms')) {
        return word + '-element';
      }
      
      return word;
    });
    
    // Add pattern families for UI-related emissions
    registry.addPatternFamily('ui-patterns', {
      'ui-suggestion': function(words) {
        const uiWords = (Array.isArray(words) ? words : []).filter(w => isUiTerm(w));
        if (uiWords.length === 0) return null;
        
        const suggestions = [
          `Consider improving the ${uiWords[0]} for better user experience.`,
          `The ${uiWords[0]} could benefit from enhanced accessibility.`,
          `Optimize the ${uiWords[0]} for responsive design.`,
          `Review the ${uiWords[0]} for performance improvements.`
        ];
        
        return pick(suggestions);
      },
      
      'design-principle': function(words) {
        const principles = [
          'Consistency in design creates familiarity.',
          'Hierarchy guides user attention effectively.',
          'Whitespace improves readability and focus.',
          'Contrast enhances visual impact and accessibility.',
          'Alignment creates order and professional appearance.',
          'Proximity groups related elements intuitively.'
        ];
        
        return pick(principles);
      },
      
      'refinement-suggestion': function(words) {
        const suggestions = [
          'Apply consistent spacing using a modular scale.',
          'Ensure adequate color contrast for accessibility compliance.',
          'Use semantic HTML for better SEO and accessibility.',
          'Implement responsive design with mobile-first approach.',
          'Optimize images and assets for faster loading.',
          'Consider user flow and interaction patterns.',
          'Test across different devices and screen sizes.',
          'Validate HTML and CSS for standards compliance.'
        ];
        
        return pick(suggestions);
      }
    });
    
    // Add custom archetypes for UI refinement
    registry.addArchetype({
      id: 'ui-refiner',
      fingerprint: {
        exploration: 0.8,
        aggression: 0.3,
        contemplation: 0.9,
        resistance: 0.2,
        attachment: 0.6,
        entropy: 0.4,
        velocity: 0.5,
        weight: 0.7
      },
      patternFamilies: ['ui-patterns'],
      phrases: [
        'The interface requires refinement.',
        'Visual harmony is disrupted.',
        'User experience can be enhanced.',
        'Design consistency is needed.',
        'Accessibility improvements suggested.',
        'Performance optimization required.',
        'Responsive behavior needs attention.',
        'Code quality demands improvement.'
      ]
    });
    
    console.log('UI Refiner Plugin initialized successfully.');
  },
  
  /**
   * Cleanup function called when plugin is unregistered
   * @param {PluginRegistry} registry - The plugin registry instance
   */
  cleanup(registry) {
    console.log('Cleaning up UI Refiner Plugin...');
    
    // Remove custom classifiers
    registry.customClassifiers.delete('ui-terms');
    registry.customClassifiers.delete('css-properties');
    registry.customClassifiers.delete('html-elements');
    
    // Remove word transformers
    registry.wordTransformers.delete('ui-enhancement');
    
    // Remove pattern families
    registry.patternFamilies.delete('ui-patterns');
    
    // Remove archetypes
    registry.archetypes.delete('ui-refiner');
    
    console.log('UI Refiner Plugin cleaned up.');
  }
};

/**
 * Enhanced Visually Grounded UI Refiner with Plugin Integration
 * 
 * Extends the base VisuallyGroundedUIRefiner to work seamlessly with the
 * Ludic Strata Engine plugin system and provide additional UI-specific features.
 */
export class PluginAwareUIRefiner extends VisuallyGroundedUIRefiner {
  /**
   * Initialize the plugin-aware UI refiner
   * @param {Object} options - Configuration options
   * @param {Object} options.engine - Ludic Strata Engine instance
   * @param {PluginRegistry} options.pluginRegistry - Plugin registry instance
   */
  constructor(options = {}) {
    super(options);
    this.pluginRegistry = options.pluginRegistry || pluginRegistry;
    this.uiClassifiers = new Set(['ui-terms', 'css-properties', 'html-elements']);
    this.uiTransformers = new Set(['ui-enhancement']);
  }
  
  /**
   * Enhanced code analysis that leverages plugin system
   * @param {string} code - HTML/CSS code to analyze
   * @returns {Object} Enhanced analysis results
   */
  parseAndAnalyzeCode(code) {
    const baseAnalysis = super.parseAndAnalyzeCode(code);
    
    // Use plugin system to enhance analysis
    const customClassifiers = this.pluginRegistry.getCustomClassifiers();
    const uiWords = [];
    
    // Extract words from code and classify them
    const codeWords = code.match(/\b[a-zA-Z][a-zA-Z0-9-]*\b/g) || [];
    
    codeWords.forEach(word => {
      this.uiClassifiers.forEach(classifierName => {
        const classifier = customClassifiers.get(classifierName);
        if (classifier && classifier(word)) {
          uiWords.push(word);
        }
      });
    });
    
    // Add UI-specific analysis
    const uiAnalysis = {
      uiWordCount: uiWords.length,
      uiWordDensity: uiWords.length / codeWords.length,
      uiTerms: uiWords,
      modernPatterns: this.detectModernPatterns(code),
      accessibilityIssues: this.detectAccessibilityIssues(code),
      performanceIssues: this.detectPerformanceIssues(code)
    };
    
    return {
      ...baseAnalysis,
      ...uiAnalysis
    };
  }
  
  /**
   * Detect modern CSS/HTML patterns
   * @param {string} code - HTML/CSS code
   * @returns {Array} List of modern patterns detected
   */
  detectModernPatterns(code) {
    const patterns = [];
    
    // Check for modern CSS features
    if (code.includes('grid')) patterns.push('CSS Grid');
    if (code.includes('flex')) patterns.push('Flexbox');
    if (code.includes('transform')) patterns.push('CSS Transforms');
    if (code.includes('transition')) patterns.push('CSS Transitions');
    if (code.includes('media')) patterns.push('Media Queries');
    if (code.includes('rem')) patterns.push('REM units');
    if (code.includes('vh') || code.includes('vw')) patterns.push('Viewport units');
    
    // Check for semantic HTML
    if (code.includes('<main>') || code.includes('<article>') || code.includes('<section>')) {
      patterns.push('Semantic HTML');
    }
    
    // Check for accessibility features
    if (code.includes('aria-') || code.includes('role=')) {
      patterns.push('ARIA attributes');
    }
    
    return patterns;
  }
  
  /**
   * Detect accessibility issues
   * @param {string} code - HTML/CSS code
   * @returns {Array} List of accessibility issues
   */
  detectAccessibilityIssues(code) {
    const issues = [];
    
    // Check for missing alt attributes
    const imgTags = code.match(/<img[^>]*>/g) || [];
    imgTags.forEach(img => {
      if (!img.includes('alt=')) {
        issues.push('Missing alt attribute on image');
      }
    });
    
    // Check for form labels
    const inputTags = code.match(/<input[^>]*>/g) || [];
    inputTags.forEach(input => {
      if (!input.includes('type="hidden"') && !code.includes('for=')) {
        issues.push('Form input missing label');
      }
    });
    
    // Check for color contrast issues (simplified)
    if (code.includes('color:#000') && code.includes('background:#fff')) {
      // This is a simplified check - real implementation would be more sophisticated
    }
    
    // Check for keyboard navigation
    if (code.includes('tabindex="-1"')) {
      issues.push('Elements may not be keyboard accessible');
    }
    
    return issues;
  }
  
  /**
   * Detect performance issues
   * @param {string} code - HTML/CSS code
   * @returns {Array} List of performance issues
   */
  detectPerformanceIssues(code) {
    const issues = [];
    
    // Check for inline styles (anti-pattern)
    if (code.includes('style=')) {
      issues.push('Inline styles detected - consider external CSS');
    }
    
    // Check for large images without optimization hints
    if (code.includes('<img') && !code.includes('loading="lazy"')) {
      issues.push('Images may benefit from lazy loading');
    }
    
    // Check for excessive CSS selectors
    const selectorCount = (code.match(/[.#][a-zA-Z][a-zA-Z0-9-]*/g) || []).length;
    if (selectorCount > 50) {
      issues.push('High number of CSS selectors may impact performance');
    }
    
    return issues;
  }
  
  /**
   * Generate enhanced suggestions based on plugin analysis
   * @param {Object} analysis - Analysis results
   * @returns {Array} Enhanced suggestions
   */
  generateSpecificSuggestions(analysis) {
    const baseSuggestions = super.generateSpecificSuggestions(analysis);
    
    const enhancedSuggestions = [];
    
    // Add UI-specific suggestions
    if (analysis.uiWordDensity < 0.1) {
      enhancedSuggestions.push('Consider using more semantic UI terminology');
    }
    
    if (analysis.modernPatterns.length < 3) {
      enhancedSuggestions.push('Incorporate modern CSS patterns like Grid or Flexbox');
    }
    
    if (analysis.accessibilityIssues.length > 0) {
      enhancedSuggestions.push(`Address ${analysis.accessibilityIssues.length} accessibility issues`);
    }
    
    if (analysis.performanceIssues.length > 0) {
      enhancedSuggestions.push(`Optimize for performance: ${analysis.performanceIssues.join(', ')}`);
    }
    
    // Use plugin system to get additional suggestions
    const customTransformers = this.pluginRegistry.getWordTransformers();
    if (customTransformers.has('ui-enhancement')) {
      enhancedSuggestions.push('Apply UI enhancement transformations');
    }
    
    return [...baseSuggestions, ...enhancedSuggestions];
  }
  
  /**
   * Apply UI-specific improvements to code
   * @param {string} code - Current HTML/CSS code
   * @param {string} critique - VLM critique text
   * @returns {string} Refined code with UI improvements
   */
  refineCode(code, critique) {
    let refinedCode = super.refineCode(code, critique);
    
    // Apply UI-specific transformations
    refinedCode = this.applyUiTransformations(refinedCode);
    
    // Add modern CSS patterns if missing
    refinedCode = this.addModernPatterns(refinedCode);
    
    // Improve accessibility
    refinedCode = this.improveAccessibility(refinedCode);
    
    return refinedCode;
  }
  
  /**
   * Apply UI-specific transformations using plugin system
   * @param {string} code - HTML/CSS code
   * @returns {string} Transformed code
   */
  applyUiTransformations(code) {
    const customTransformers = this.pluginRegistry.getWordTransformers();
    const transformer = customTransformers.get('ui-enhancement');
    
    if (transformer) {
      // Apply transformations to relevant words in the code
      const codeWords = code.match(/\b[a-zA-Z][a-zA-Z0-9-]*\b/g) || [];
      
      codeWords.forEach(word => {
        const transformed = transformer(word, ['ui-terms']);
        if (transformed !== word) {
          code = code.replace(new RegExp(`\\b${word}\\b`, 'g'), transformed);
        }
      });
    }
    
    return code;
  }
  
  /**
   * Add modern CSS patterns to code
   * @param {string} code - HTML/CSS code
   * @returns {string} Code with modern patterns
   */
  addModernPatterns(code) {
    // Add CSS Grid if not present
    if (!code.includes('grid') && code.includes('.container')) {
      code = code.replace(
        /\.container\s*{/,
        '.container {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));\n  gap: 20px;'
      );
    }
    
    // Add Flexbox for buttons if not present
    if (!code.includes('flex') && code.includes('.button')) {
      code = code.replace(
        /\.button\s*{/,
        '.button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;'
      );
    }
    
    // Add responsive design if not present
    if (!code.includes('@media') && !code.includes('viewport')) {
      const viewportMeta = '<meta name="viewport" content="width=device-width, initial-scale=1.0">';
      if (code.includes('<head>')) {
        code = code.replace('<head>', `<head>\n    ${viewportMeta}`);
      }
      
      // Add basic responsive styles
      if (code.includes('body')) {
        code = code.replace(
          /body\s*{[^}]*}/,
          `body {\n  font-size: 16px;\n  line-height: 1.6;\n  max-width: 1200px;\n  margin: 0 auto;\n  padding: 0 20px;\n}`
        );
      }
    }
    
    return code;
  }
  
  /**
   * Improve accessibility of the code
   * @param {string} code - HTML/CSS code
   * @returns {string} Code with improved accessibility
   */
  improveAccessibility(code) {
    // Add alt attributes to images
    code = code.replace(
      /<img([^>]*?)>/g,
      (match, attrs) => {
        if (!attrs.includes('alt=')) {
          return `<img${attrs} alt="Descriptive image text">`;
        }
        return match;
      }
    );
    
    // Add labels to form inputs
    code = code.replace(
      /<input([^>]*?)>/g,
      (match, attrs) => {
        if (!attrs.includes('type="hidden"') && !code.includes('for=')) {
          const idMatch = attrs.match(/id="([^"]+)"/);
          const id = idMatch ? idMatch[1] : 'input-' + Math.random().toString(36).substr(2, 9);
          return `<label for="${id}">Input Label</label>\n    <input${attrs} id="${id}">`;
        }
        return match;
      }
    );
    
    // Add ARIA attributes
    if (code.includes('button') && !code.includes('aria-')) {
      code = code.replace(
        /<button([^>]*?)>/g,
        '<button$1 aria-label="Button action">'
      );
    }
    
    return code;
  }
}

// Auto-register the plugin when this module is imported
try {
  pluginRegistry.register(uiRefinerPlugin);
} catch (error) {
  console.warn('UI Refiner Plugin could not be auto-registered:', error.message);
}

export default uiRefinerPlugin;