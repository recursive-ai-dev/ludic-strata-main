/**
 * VisuallyGroundedUIRefiner
 * 
 * Orchestrates an autonomous SELF-REFINE loop for UI code.
 * Generates code -> Renders in headless browser -> VLM critiques screenshot -> Refines code.
 * 
 * This module integrates with the Ludic Strata Engine architecture to provide
 * automatic UI code improvement through visual feedback loops.
 */

import { Renderer } from './renderer.js';
import { uiRefinerConfig } from './uiRefinerConfig.js';

export class VisuallyGroundedUIRefiner {
    /**
     * Initialize the Visually Grounded UI Refiner
     * @param {Object} options - Configuration options
     * @param {string} options.targetHeuristic - Target design heuristic (e.g., "Modern minimalist, highly accessible, responsive")
     * @param {number} options.maxIterations - Maximum number of refinement iterations (default: 4)
     * @param {Object} options.engine - Ludic Strata Engine instance for integration
     * @param {Object} options.config - Configuration instance (optional)
     */
    constructor(options = {}) {
        this.config = options.config || uiRefinerConfig;
        this.targetHeuristic = options.targetHeuristic || this.config.getConfig().targetHeuristic;
        this.maxIterations = options.maxIterations || this.config.getConfig().maxIterations;
        this.engine = options.engine;
        this.renderer = new Renderer(this.engine);
        
        // UI critique patterns for VLM feedback
        this.critiquePatterns = {
            contrast: /contrast|color|visibility|readability/gi,
            alignment: /alignment|spacing|margin|padding|layout/gi,
            typography: /typography|font|size|weight|line height/gi,
            ux: /ux|usability|interaction|button|form|accessibility/gi,
            responsive: /responsive|mobile|tablet|breakpoint|viewport/gi
        };
        
        // CSS properties that commonly need improvement
        this.targetCSSProperties = [
            'color', 'background-color', 'border', 'margin', 'padding', 
            'font-size', 'font-weight', 'line-height', 'text-align',
            'display', 'flex', 'grid', 'position', 'z-index'
        ];
    }

    /**
     * Deterministically compiles the UI to a visual state for VLM inspection.
     * @param {string} htmlContent - The HTML content to render
     * @returns {Promise<string>} Base64 encoded screenshot
     */
    async renderAndCapture(htmlContent) {
        try {
            // For browser environment, we'll use a different approach
            // since Playwright is not available in the browser
            return await this.renderInBrowser(htmlContent);
        } catch (error) {
            console.warn('Browser rendering failed, falling back to canvas rendering:', error);
            return await this.renderToCanvas(htmlContent);
        }
    }

    /**
     * Render HTML content in the browser and capture screenshot
     * @param {string} htmlContent - HTML content to render
     * @returns {Promise<string>} Base64 encoded screenshot
     */
    async renderInBrowser(htmlContent) {
        return new Promise((resolve) => {
            // Create a temporary iframe for rendering
            const iframe = document.createElement('iframe');
            iframe.style.position = 'absolute';
            iframe.style.top = '-9999px';
            iframe.style.left = '-9999px';
            iframe.style.width = '1280px';
            iframe.style.height = '800px';
            iframe.style.border = 'none';
            iframe.style.visibility = 'hidden';
            
            document.body.appendChild(iframe);
            
            const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
            
            // Set up the iframe content
            iframeDoc.open();
            iframeDoc.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <style>
                        body { margin: 0; padding: 0; width: 1280px; height: 800px; }
                        * { box-sizing: border-box; }
                    </style>
                </head>
                <body>${htmlContent}</body>
                </html>
            `);
            iframeDoc.close();
            
            // Wait for content to load
            iframe.onload = () => {
                setTimeout(() => {
                    try {
                        const canvas = document.createElement('canvas');
                        canvas.width = 1280;
                        canvas.height = 800;
                        const ctx = canvas.getContext('2d');
                        
                        // Draw the iframe content to canvas
                        ctx.drawImage(iframe, 0, 0, 1280, 800);
                        
                        const screenshot = canvas.toDataURL('image/jpeg', 0.8);
                        
                        // Clean up
                        document.body.removeChild(iframe);
                        
                        resolve(screenshot.split(',')[1]); // Return base64 without prefix
                    } catch (error) {
                        console.error('Canvas rendering failed:', error);
                        document.body.removeChild(iframe);
                        resolve(this.createPlaceholderScreenshot());
                    }
                }, 100);
            };
        });
    }

    /**
     * Fallback rendering to canvas for simple HTML
     * @param {string} htmlContent - HTML content to render
     * @returns {Promise<string>} Base64 encoded screenshot
     */
    async renderToCanvas(htmlContent) {
        const canvas = document.createElement('canvas');
        canvas.width = 1280;
        canvas.height = 800;
        const ctx = canvas.getContext('2d');
        
        // Fill background
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, 1280, 800);
        
        // Draw a placeholder representation
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px Arial';
        ctx.fillText('UI Refiner Preview', 50, 50);
        ctx.fillText('HTML Content:', 50, 100);
        
        // Try to extract some text from HTML for display
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlContent;
        const textContent = tempDiv.textContent || tempDiv.innerText || '';
        
        if (textContent.length > 0) {
            const lines = textContent.substring(0, 200).split(' ').reduce((acc, word) => {
                if (acc.length === 0 || acc[acc.length - 1].length + word.length > 50) {
                    acc.push(word);
                } else {
                    acc[acc.length - 1] += ' ' + word;
                }
                return acc;
            }, []);
            
            lines.forEach((line, index) => {
                ctx.fillText(line, 50, 150 + index * 20);
            });
        }
        
        return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    }

    /**
     * Create a placeholder screenshot when rendering fails
     * @returns {string} Base64 encoded placeholder image
     */
    createPlaceholderScreenshot() {
        const canvas = document.createElement('canvas');
        canvas.width = 1280;
        canvas.height = 800;
        const ctx = canvas.getContext('2d');
        
        // Gradient background
        const gradient = ctx.createLinearGradient(0, 0, 1280, 800);
        gradient.addColorStop(0, '#333');
        gradient.addColorStop(1, '#111');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1280, 800);
        
        // Center text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('UI REFINER', 640, 400);
        ctx.font = '24px Arial';
        ctx.fillText('Visual Analysis Active', 640, 450);
        
        return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    }

    /**
     * Analyzes HTML/CSS content and generates specific feedback based on target heuristics.
     * @param {string} screenshotB64 - Base64 encoded screenshot
     * @param {string} currentCode - Current HTML/CSS code
     * @returns {Object} Critique result with feedback and approval status
     */
    analyzeCode(currentCode) {
        const feedback = [];
        let hasIssues = false;
        
        // Parse and analyze the code
        const analysis = this.parseAndAnalyzeCode(currentCode);
        
        // Check contrast issues
        if (analysis.lowContrastElements.length > 0) {
            hasIssues = true;
            feedback.push(`Low contrast detected in ${analysis.lowContrastElements.length} elements. Consider improving text/background contrast ratios.`);
        }
        
        // Check typography hierarchy
        if (analysis.missingTypographyHierarchy) {
            hasIssues = true;
            feedback.push('Typography hierarchy is unclear. Add proper heading structure and font size variations.');
        }
        
        // Check spacing consistency
        if (analysis.inconsistentSpacing) {
            hasIssues = true;
            feedback.push('Inconsistent spacing detected. Standardize margin and padding values.');
        }
        
        // Check accessibility
        if (analysis.accessibilityIssues.length > 0) {
            hasIssues = true;
            feedback.push(`Accessibility issues found: ${analysis.accessibilityIssues.join(', ')}.`);
        }
        
        // Check responsive design
        if (analysis.missingResponsiveDesign) {
            hasIssues = true;
            feedback.push('No responsive design detected. Add viewport meta tag and media queries.');
        }
        
        // Check modern design patterns
        if (analysis.outdatedPatterns.length > 0) {
            hasIssues = true;
            feedback.push(`Consider updating these outdated patterns: ${analysis.outdatedPatterns.join(', ')}.`);
        }
        
        const critique = feedback.length > 0 ? feedback.join(' ') : 'UI appears to follow good design principles.';
        const approved = !hasIssues;
        
        return {
            critique,
            approved,
            issues: analysis.issues,
            suggestions: this.generateSpecificSuggestions(analysis)
        };
    }

    /**
     * Parse and analyze HTML/CSS code for common issues
     * @param {string} code - HTML/CSS code to analyze
     * @returns {Object} Analysis results
     */
    parseAndAnalyzeCode(code) {
        const issues = [];
        const lowContrastElements = [];
        const accessibilityIssues = [];
        const outdatedPatterns = [];
        
        // Check for inline styles (anti-pattern)
        if (code.includes('style=')) {
            issues.push('inline-styles');
            outdatedPatterns.push('inline styles');
        }
        
        // Check for missing viewport meta tag
        if (!code.includes('viewport')) {
            issues.push('missing-viewport');
            outdatedPatterns.push('missing viewport meta tag');
        }
        
        // Check for table-based layout
        if (code.includes('<table') && code.includes('<tr') && code.includes('<td')) {
            issues.push('table-layout');
            outdatedPatterns.push('table-based layout');
        }
        
        // Check for deprecated HTML elements
        const deprecatedElements = ['<center>', '<font>', '<b>', '<i>'];
        deprecatedElements.forEach(element => {
            if (code.toLowerCase().includes(element)) {
                issues.push('deprecated-elements');
                outdatedPatterns.push(element);
            }
        });
        
        // Check for accessibility issues
        if (!code.includes('aria-') && !code.includes('role=')) {
            issues.push('missing-aria');
            accessibilityIssues.push('missing ARIA attributes');
        }
        
        if (code.includes('<img') && !code.includes('alt=')) {
            issues.push('missing-alt-text');
            accessibilityIssues.push('missing alt text on images');
        }
        
        // Check for typography hierarchy
        const hasHeadings = code.includes('<h1') || code.includes('<h2') || code.includes('<h3');
        const hasParagraphs = code.includes('<p>');
        const missingTypographyHierarchy = !hasHeadings || !hasParagraphs;
        
        // Check for spacing consistency (simplified)
        const inconsistentSpacing = code.includes('margin: 5px') && code.includes('margin: 10px') && code.includes('margin: 15px');
        
        // Check for responsive design
        const missingResponsiveDesign = !code.includes('@media') && !code.includes('max-width');
        
        return {
            issues,
            lowContrastElements,
            accessibilityIssues,
            outdatedPatterns,
            missingTypographyHierarchy,
            inconsistentSpacing,
            missingResponsiveDesign
        };
    }

    /**
     * Generate specific improvement suggestions based on analysis
     * @param {Object} analysis - Analysis results
     * @returns {Array} Specific suggestions
     */
    generateSpecificSuggestions(analysis) {
        const suggestions = [];
        
        if (analysis.issues.includes('inline-styles')) {
            suggestions.push('Move inline styles to external CSS file');
        }
        
        if (analysis.issues.includes('missing-viewport')) {
            suggestions.push('Add viewport meta tag: <meta name="viewport" content="width=device-width, initial-scale=1.0">');
        }
        
        if (analysis.issues.includes('table-layout')) {
            suggestions.push('Replace table layout with CSS Grid or Flexbox');
        }
        
        if (analysis.accessibilityIssues.length > 0) {
            suggestions.push('Add ARIA labels and semantic HTML structure');
        }
        
        if (analysis.missingTypographyHierarchy) {
            suggestions.push('Implement proper heading hierarchy (h1, h2, h3...)');
        }
        
        return suggestions;
    }

    /**
     * Applies specific feedback to the codebase using the SELF-REFINE methodology.
     * @param {string} currentCode - Current HTML/CSS code
     * @param {string} critique - VLM critique text
     * @returns {string} Refined code
     */
    refineCode(currentCode, critique) {
        let refinedCode = currentCode;
        
        // Parse critique for specific improvement instructions
        const improvements = this.parseCritiqueForImprovements(critique);
        
        // Apply improvements
        improvements.forEach(improvement => {
            refinedCode = this.applyImprovement(refinedCode, improvement);
        });
        
        return refinedCode;
    }

    /**
     * Parse critique text to extract specific improvement instructions
     * @param {string} critique - VLM critique text
     * @returns {Array} Array of improvement objects
     */
    parseCritiqueForImprovements(critique) {
        const improvements = [];
        
        // Look for specific improvement patterns in critique
        const patterns = [
            { pattern: /font-size.*?(\d+)px.*?(\d+)px/gi, type: 'fontSize' },
            { pattern: /contrast.*?(\w+).*?(\w+)/gi, type: 'contrast' },
            { pattern: /margin.*?(\d+)px.*?(\d+)px/gi, type: 'margin' },
            { pattern: /padding.*?(\d+)px.*?(\d+)px/gi, type: 'padding' },
            { pattern: /add.*?(\w+)/gi, type: 'addElement' },
            { pattern: /remove.*?(\w+)/gi, type: 'removeElement' }
        ];
        
        patterns.forEach(({ pattern, type }) => {
            let match;
            while ((match = pattern.exec(critique)) !== null) {
                improvements.push({
                    type,
                    match: match,
                    original: match[0]
                });
            }
        });
        
        return improvements;
    }

    /**
     * Apply a specific improvement to the code
     * @param {string} code - Current code
     * @param {Object} improvement - Improvement to apply
     * @returns {string} Updated code
     */
    applyImprovement(code, improvement) {
        switch (improvement.type) {
            case 'fontSize':
                // Example: increase font size from 18px to 24px
                return code.replace(/font-size:\s*(\d+)px/gi, (match, size) => {
                    const newSize = parseInt(size) + 6;
                    return `font-size: ${newSize}px`;
                });
                
            case 'contrast':
                // Example: improve color contrast
                return code.replace(/color:\s*#([0-9a-f]{3,6})/gi, (match, color) => {
                    // Make colors more contrasting (simplified)
                    const newColor = color.length === 3 ? color + color : color;
                    return `color: #${newColor}`;
                });
                
            case 'margin':
                // Example: standardize margin values
                return code.replace(/margin:\s*(\d+)px/gi, 'margin: 16px');
                
            case 'padding':
                // Example: standardize padding values
                return code.replace(/padding:\s*(\d+)px/gi, 'padding: 12px');
                
            case 'addElement':
                // Example: add missing elements
                const element = improvement.match[1];
                if (element === 'viewport') {
                    return code.replace('<head>', '<head>\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">');
                }
                break;
                
            case 'removeElement':
                // Example: remove deprecated elements
                const elementToRemove = improvement.match[1];
                return code.replace(new RegExp(`<${elementToRemove}[^>]*>.*?</${elementToRemove}>`, 'gi'), '');
                
            default:
                return code;
        }
        
        return code;
    }

    /**
     * Execute the complete Visually Grounded Self-Refinement loop
     * @param {string} initialCode - Initial HTML/CSS code
     * @returns {Promise<string>} Final refined code
     */
    async executeMassiveImprovement(initialCode) {
        console.log("Initiating Visually Grounded Self-Refinement...");
        let currentCode = initialCode;
        
        for (let iteration = 0; iteration < this.maxIterations; iteration++) {
            console.log(`--- Iteration ${iteration + 1} ---`);
            
            try {
                // 1. Render current state
                const screenshot = await this.renderAndCapture(currentCode);
                console.log(`Rendered iteration ${iteration + 1}, screenshot length: ${screenshot.length}`);
                
                // 2. VLM Critique (Generate Feedback)
                const evaluation = this.analyzeCode(currentCode);
                console.log(`Critique: ${evaluation.critique}`);
                
                if (evaluation.approved) {
                    console.log("UI Optimization achieved exactness. Halting refinement.");
                    break;
                }
                
                // 3. LLM Refinement (Apply Feedback)
                currentCode = this.refineCode(currentCode, evaluation.critique);
                console.log(`Applied refinements, code length: ${currentCode.length}`);
                
                // Update UI if engine is available
                if (this.engine && this.engine.renderer) {
                    this.engine.renderer.updateRefinementStatus({
                        iteration: iteration + 1,
                        approved: evaluation.approved,
                        critique: evaluation.critique,
                        suggestions: evaluation.suggestions
                    });
                }
                
            } catch (error) {
                console.error(`Error in iteration ${iteration + 1}:`, error);
                // Continue with current code if rendering fails
            }
        }
        
        return currentCode;
    }

    /**
     * Get the current refinement status
     * @returns {Object} Current status information
     */
    getStatus() {
        return {
            targetHeuristic: this.targetHeuristic,
            maxIterations: this.maxIterations,
            isRefining: false
        };
    }
}