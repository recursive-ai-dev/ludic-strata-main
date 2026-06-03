import { getRng } from '../prng/rngInstance.js';
import { prefersReducedMotion } from '../constants/seed.js';

const INPUT_HISTORY_MAX = 100;
const SUB_THRESHOLD_LIMIT = 3;
const EMISSION_DELAY_BASE = 300;
const EMISSION_DELAY_VAR = 700;
const SUB_THRESHOLD_DELAY_BASE = 200;
const SUB_THRESHOLD_DELAY_VAR = 300;
const CPS_BASE = 22;
const CPS_TENSION_MULTIPLIER = 63;
const BAR_WIDTH = 12;
const STATUS_TIMEOUT = 3200;
const PUNCTUATION_PAUSE_LONG = 4;
const PUNCTUATION_PAUSE_SHORT = 2;
const HIGH_TENSION_THRESHOLD = 0.65;
const LOW_TENSION_THRESHOLD = 0.25;
const PROXIMITY_HIGH = 0.8;
const PROXIMITY_MID = 0.5;

/**
 * Renderer class handles all UI rendering and user interaction for the Ludic Strata engine.
 * Manages the emission stream, HUD, trace panel, and session management.
 */
export class Renderer {
  /**
   * @param {Object} engine - The LudicStrataEngine instance
   * @throws {Error} If engine is not provided or required DOM elements are missing
   */
  constructor(engine) {
    if (!engine) throw new Error('Engine is required');
    this.engine = engine;
    this.stream = document.getElementById('emission-stream');
    this.input = document.getElementById('player-input');
    this.hud = document.getElementById('pressure-hud');
    this.strataLabel = document.getElementById('strata-label');
    this.tensionBar = document.getElementById('tension-indicator');
    this.pressureField = document.getElementById('pressure-field');
    this.tracePanel = document.getElementById('trace-panel');
    this.sessionPanel = document.getElementById('session-panel');
    this.traceContent = document.getElementById('trace-content');
    this.seedDisplay = document.getElementById('seed-display');
    this.stateTextarea = document.getElementById('state-textarea');
    this.stateStatus = document.getElementById('state-status');
    this.controlCluster = document.getElementById('control-cluster');

    this.btnTrace = document.getElementById('btn-trace');
    this.btnSession = document.getElementById('btn-session');
    this.btnRefiner = document.getElementById('btn-refiner');
    this.btnSkip = document.getElementById('btn-skip');
    this.btnCopySeed = document.getElementById('btn-copy-seed');
    this.btnShareUrl = document.getElementById('btn-share-url');
    this.btnExport = document.getElementById('btn-export');
    this.btnImport = document.getElementById('btn-import');
    this.btnCopyState = document.getElementById('btn-copy-state');
    this.btnReset = document.getElementById('btn-reset');

    if (!this.stream || !this.input || !this.hud) {
      throw new Error('Required DOM elements not found');
    }

    const requiredButtons = {
      btnTrace: this.btnTrace, btnSession: this.btnSession, btnSkip: this.btnSkip,
      btnCopySeed: this.btnCopySeed, btnShareUrl: this.btnShareUrl,
      btnExport: this.btnExport, btnImport: this.btnImport,
      btnCopyState: this.btnCopyState, btnReset: this.btnReset
    };
    for (const [name, el] of Object.entries(requiredButtons)) {
      if (!el) throw new Error(`Required DOM element not found: ${name}`);
    }

    this.isFirstInput = true;
    this.ambientHue = 220;
    this.ambientSaturation = 15;
    this.processing = false;
    this.subThresholdCount = 0;
    this.inputHistory = [];
    this.activeStream = null;

    this.hud.classList.add('active');
    this.strataLabel.classList.add('active');
    this.controlCluster.classList.add('active');

    this._updateSeedDisplay();
    this.bindEvents();
  }

  _updateSeedDisplay() {
    if (this.seedDisplay) this.seedDisplay.textContent = String(getRng().seed);
  }

  bindEvents() {
    this._bindInputEvents();
    this._bindKeyboardShortcuts();
    this._bindButtonEvents();
    this._bindStreamEvents();
  }

  _bindInputEvents() {
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.input.value.trim() && !this.processing) {
        this.handleInput(this.input.value.trim());
        this.input.value = '';
      }
    });
  }

  _bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (document.activeElement === this.input) {
        if (e.key === 'Escape') this.input.blur();
        return;
      }
      if (e.key === 't' || e.key === 'T') { this.toggleTrace(); e.preventDefault(); }
      else if (e.key === 's' || e.key === 'S') { this.toggleSession(); e.preventDefault(); }
      else if (e.key === ' ') { this.skipStreaming(); e.preventDefault(); }
      else if (e.key === 'Escape') {
        if (this.tracePanel.classList.contains('open')) this.toggleTrace();
        else if (this.sessionPanel.classList.contains('open')) this.toggleSession();
      }
    });
  }

  _bindButtonEvents() {
    this.btnTrace.addEventListener('click', () => this.toggleTrace());
    this.btnSession.addEventListener('click', () => this.toggleSession());
    this.btnRefiner.addEventListener('click', () => this.showRefinerPanel());
    this.btnSkip.addEventListener('click', () => this.skipStreaming());
    this.btnCopySeed.addEventListener('click', () => this.copyToClipboard(String(getRng().seed), 'Seed copied.'));
    this.btnShareUrl.addEventListener('click', () => {
      const url = `${window.location.origin}${window.location.pathname}#seed=${getRng().seed}`;
      this.copyToClipboard(url, 'Share URL copied.');
    });
    this.btnExport.addEventListener('click', () => this.exportSession());
    this.btnImport.addEventListener('click', () => this.importSession());
    this.btnCopyState.addEventListener('click', () => {
      if (!this.stateTextarea.value) this.exportSession();
      this.copyToClipboard(this.stateTextarea.value, 'Session copied.');
    });
    this.btnReset.addEventListener('click', () => this.resetSession());
  }

  _bindStreamEvents() {
    this.stream.addEventListener('click', (e) => {
      if (e.target.closest('.system-emission.streaming')) this.skipStreaming();
    });
  }

  /** Locks the input field during processing */
  lockInput() {
    this.processing = true;
    this.input.classList.add('processing');
  }

  /** Unlocks the input field and refocuses it if needed */
  unlockInput() {
    this.processing = false;
    this.input.classList.remove('processing');
    if (document.activeElement !== this.input) {
      this.input.focus();
    }
  }

  /**
   * Processes user input and triggers engine processing
   * @param {string} text - The user's input text
   */
  handleInput(text) {
    this.lockInput();
    this.inputHistory.push(text);
    if (this.inputHistory.length > INPUT_HISTORY_MAX) this.inputHistory.shift();

    this.addBlock(text, 'player-input');

    let result;
    if (this.isFirstInput) {
      result = this.engine.processFirst(text);
      this.isFirstInput = false;
      this.subThresholdCount = 0;
    } else {
      result = this.engine.process(text);
      if (!result.emission) {
        this.subThresholdCount++;
        if (this.subThresholdCount >= SUB_THRESHOLD_LIMIT) {
          result = this.engine.forceEmit(text);
          this.subThresholdCount = 0;
        }
      } else {
        this.subThresholdCount = 0;
      }
    }

    if (result.emission) {
      const delay = EMISSION_DELAY_BASE + getRng().next() * EMISSION_DELAY_VAR;
      setTimeout(() => {
        this.renderEmission(result);
        this.updateHUD(result);
        this.updateAmbience(result);
        this.refreshTraceIfOpen();
      }, delay);
    } else {
      const delay = SUB_THRESHOLD_DELAY_BASE + getRng().next() * SUB_THRESHOLD_DELAY_VAR;
      setTimeout(() => {
        this.addSubThreshold(result);
        this.updateHUD(result);
        this.updateAmbience(result);
        this.refreshTraceIfOpen();
        this.unlockInput();
      }, delay);
    }
  }

  /**
   * Adds a text block to the emission stream
   * @param {string} text - The text content
   * @param {string} className - CSS class name for the block
   */
  addBlock(text, className) {
    if (!this.stream) return;
    const block = document.createElement('div');
    block.className = `emission-block ${className}`;
    const textEl = document.createElement('div');
    textEl.className = 'emission-text';
    textEl.textContent = text;
    block.appendChild(textEl);
    this.stream.appendChild(block);
    this.scrollToBottom();
  }

  _createEmissionBlock(tension, entropy, stratum, archetype, latticeSize, entropyDirective, isStreaming = false) {
    const block = document.createElement('div');
    let classes = 'emission-block system-emission';
    if (isStreaming) classes += ' streaming';
    if (tension > HIGH_TENSION_THRESHOLD) classes += ' high-tension';
    else if (tension < LOW_TENSION_THRESHOLD) classes += ' low-tension';
    if (entropyDirective === 'increase') classes += ' entropy-saturated';
    block.className = classes;

    const textEl = document.createElement('div');
    textEl.className = 'emission-text';
    block.appendChild(textEl);

    const meta = document.createElement('div');
    meta.className = 'emission-meta';
    const stratumLabel = stratum ? `${stratum.primary}/${stratum.secondary}` : 'void';
    const archetypeLabel = (archetype && archetype !== 'none')
      ? `<span class="archetype-tag">▸ ${this._esc(archetype)}</span>` : '';
    meta.innerHTML = `${stratumLabel} · t:${(tension ?? 0).toFixed(2)} · e:${(entropy ?? 0).toFixed(2)} · m:${latticeSize ?? 0}${archetypeLabel}`;
    block.appendChild(meta);

    return { block, textEl };
  }

  /**
   * Renders an emission with streaming text effect
   * @param {Object} result - The engine result containing emission data
   */
  renderEmission(result) {
    const { emission, tension, entropy } = result;
    const { block, textEl } = this._createEmissionBlock(
      tension,
      entropy,
      result.stratum,
      emission.archetype,
      result.latticeSize,
      emission.entropyDirective,
      true
    );

    this.stream.appendChild(block);
    this.scrollToBottom();

    const cps = CPS_BASE + tension * CPS_TENSION_MULTIPLIER;
    const charDelay = 1000 / cps;

    if (prefersReducedMotion) {
      textEl.textContent = emission.text;
      block.classList.remove('streaming');
      this.unlockInput();
      return;
    }

    this._streamText(textEl, emission.text, charDelay, () => {
      block.classList.remove('streaming');
      this.activeStream = null;
      this.unlockInput();
    });
  }

  _streamText(el, fullText, charDelay, onDone) {
    let idx = 0;
    let cancelled = false;
    let lastTime = performance.now();
    let carry = 0;
    const invCharDelay = 1 / charDelay;
    const endPunctSet = new Set(['.', '!', '?']);
    const midPunctSet = new Set([',', ';', '—']);

    const controller = {
      cancel: () => {
        cancelled = true;
        el.textContent = fullText;
        if (onDone) onDone();
      }
    };
    this.activeStream = controller;

    const step = (now) => {
      if (cancelled) return;
      const elapsed = now - lastTime;
      lastTime = now;
      carry += elapsed * invCharDelay;

      while (carry >= 1 && idx < fullText.length) {
        const ch = fullText[idx];
        idx++;
        el.textContent = fullText.slice(0, idx);
        carry -= 1;

        if (endPunctSet.has(ch)) { carry -= PUNCTUATION_PAUSE_LONG; break; }
        if (midPunctSet.has(ch)) { carry -= PUNCTUATION_PAUSE_SHORT; break; }
      }

      this.scrollToBottom();

      if (idx < fullText.length) {
        requestAnimationFrame(step);
      } else {
        this.activeStream = null;
        if (onDone) onDone();
      }
    };
    requestAnimationFrame(step);
  }

  /** Cancels the current text streaming animation */
  skipStreaming() {
    if (this.activeStream && this.activeStream.cancel) {
      this.activeStream.cancel();
    }
  }

  /**
   * Adds a sub-threshold message to the stream
   * @param {Object} result - The engine result
   */
  addSubThreshold(result) {
    const proximity = result.thresholdProximity || 0;
    const block = document.createElement('div');
    block.className = 'emission-block sub-threshold';
    const textEl = document.createElement('div');
    textEl.className = 'emission-text';
    const messages = proximity > PROXIMITY_HIGH
      ? ['pressure building...', 'almost...', 'the lattice strains...', 'tension accumulating...']
      : proximity > PROXIMITY_MID
        ? ['absorbed.', 'registered.', 'noted in the lattice.', 'pressure shifts.']
        : ['...', 'the void listens.', 'accreting.', 'signal received.'];
    textEl.textContent = getRng().pick(messages);
    block.appendChild(textEl);
    this.stream.appendChild(block);
    this.scrollToBottom();
  }

  scrollToBottom() {
    if (!this.stream) return;
    requestAnimationFrame(() => {
      this.stream.scrollTop = this.stream.scrollHeight;
    });
  }

  /**
   * Updates the HUD with current engine state
   * @param {Object} result - The engine result containing pressures and state
   */
  updateHUD(result) {
    if (!result || !result.pressures) return;
    const p = result.pressures;
    const archetype = result.archetype ? result.archetype.primary : '—';
    const lines = [
      `exploration  ${this.bar(p.exploration ?? 0)}`,
      `aggression   ${this.bar(p.aggression ?? 0)}`,
      `contemplation${this.bar(p.contemplation ?? 0)}`,
      `resistance   ${this.bar(p.resistance ?? 0)}`,
      `attachment   ${this.bar(p.attachment ?? 0)}`,
      `entropy      ${this.bar(p.entropy ?? 0)}`,
      `velocity     ${this.bar(p.velocity ?? 0)}`,
      `weight       ${this.bar(p.weight ?? 0)}`,
      ``,
      `tension    ${(result.tension ?? 0).toFixed(3)}`,
      `entropy    ${(result.entropy ?? 0).toFixed(3)}`,
      `motifs     ${result.latticeSize ?? 0}`,
      `inputs     ${result.inputCount ?? 0}`,
      `volatility ${(result.volatility || 0).toFixed(2)}`,
      ``,
      `archetype  ${archetype}`,
      `seed       ${getRng().seed}`,
      `turn       ${result.turn || 0}`
    ];
    this.hud.textContent = lines.join('\n');

    if (result.stratum) {
      const arch = result.archetype ? ` · ${result.archetype.primary}` : '';
      this.strataLabel.textContent = `▸ ${result.stratum.primary} / ${result.stratum.secondary}${arch}`;
    }
  }

  bar(value) {
    if (typeof value !== 'number' || isNaN(value)) value = 0;
    const filled = Math.round(Math.max(0, Math.min(1, value)) * BAR_WIDTH);
    return ' ' + '█'.repeat(filled) + '░'.repeat(BAR_WIDTH - filled) + ` ${value.toFixed(2)}`;
  }

  updateAmbience(result) {
    const p = result.pressures;
    const tension = result.tension;
    let hue = 220;
    hue += p.aggression * -80;
    hue += p.contemplation * 40;
    hue += p.resistance * 100;
    hue += p.entropy * 30;
    hue = ((hue % 360) + 360) % 360;
    const saturation = 8 + tension * 25;
    const lightness = 3 + tension * 5;
    const alpha = 0.15 + tension * 0.3;
    this.ambientHue += (hue - this.ambientHue) * 0.15;
    this.ambientSaturation += (saturation - this.ambientSaturation) * 0.15;
    this.pressureField.style.background = `
      radial-gradient(ellipse at 30% 50%,
        hsla(${this.ambientHue}, ${this.ambientSaturation}%, ${lightness}%, ${alpha}) 0%,
        transparent 70%),
      radial-gradient(ellipse at 70% 60%,
        hsla(${this.ambientHue + 40}, ${this.ambientSaturation * 0.7}%, ${lightness * 0.7}%, ${alpha * 0.5}) 0%,
        transparent 60%)
    `;
    const tensionColor = tension > HIGH_TENSION_THRESHOLD
      ? `hsl(0, ${40 + tension * 40}%, ${30 + tension * 20}%)`
      : `hsl(${this.ambientHue}, ${this.ambientSaturation}%, ${20 + tension * 15}%)`;
    this.tensionBar.style.background = `linear-gradient(to right, transparent, ${tensionColor} ${tension * 100}%, transparent)`;
    document.documentElement.style.setProperty('--grain-opacity', (0.02 + p.entropy * 0.06).toFixed(3));
  }

  /** Toggles the trace panel visibility */
  toggleTrace() {
    const isOpen = this.tracePanel.classList.toggle('open');
    this.btnTrace.classList.toggle('active', isOpen);
    this.btnTrace.setAttribute('aria-pressed', String(isOpen));
    this.tracePanel.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) {
      if (this.sessionPanel.classList.contains('open')) this.toggleSession();
      this.renderTrace();
    }
  }

  refreshTraceIfOpen() {
    if (this.tracePanel.classList.contains('open')) this.renderTrace();
  }

  renderTrace() {
    const entries = this.engine.trace.all();
    if (entries.length === 0) {
      this.traceContent.innerHTML = '<p class="session-note">No emissions yet. The trace will populate as the engine speaks.</p>';
      return;
    }

    const html = entries.toReversed().map(e => this._renderTraceEntry(e)).join('');
    this.traceContent.innerHTML = html;
  }

  _renderTraceEntry(e) {
    const emittedClass = e.emitted ? (e.bootstrap ? 'bootstrap' : '') : 'sub-threshold';
    const header = `
      <div class="trace-entry-header">
        <span class="turn">TURN ${e.turn}${e.forced ? ' · forced' : ''}${e.bootstrap ? ' · bootstrap' : ''}</span>
        <span>${e.emitted ? 'EMITTED' : 'SUB-THRESHOLD'}</span>
      </div>`;

    const inputSection = `
      <div class="trace-section">
        <div class="trace-label">Input</div>
        <div class="trace-value">${this._esc(e.input || '')}</div>
      </div>`;

    const pressuresHtml = this._renderPressureBars(e.pressures, e.stratum);

    const stratumSection = e.stratum ? `
      <div class="trace-section">
        <div class="trace-label">Stratum</div>
        <div class="trace-value">
          <span class="emphasis">${e.stratum.primary}</span> / ${e.stratum.secondary}
          (score ${(e.stratum.primaryScore || 0).toFixed(3)}, blend ${(e.stratum.blend || 0).toFixed(2)})
        </div>
      </div>` : '';

    const archetypeSection = e.archetype ? `
      <div class="trace-section">
        <div class="trace-label">Archetype Activation</div>
        <div class="trace-value">
          <span class="archetype">${e.archetype.primary}</span> (score ${(e.archetype.primaryScore || 0).toFixed(3)}) → ${e.archetype.secondary} (${(e.archetype.secondaryScore || 0).toFixed(3)})
        </div>
      </div>` : '';

    const tensionSection = `
      <div class="trace-section">
        <div class="trace-label">Tension / Threshold</div>
        <div class="trace-value">
          tension <span class="emphasis">${e.tension.toFixed(3)}</span>
          · proximity ${(e.thresholdProximity || 0).toFixed(2)}×
          · entropy ${e.entropy.toFixed(3)} (${e.entropyDirective})
          ${e.emitted ? `· released ${(e.releaseAmount || 0).toFixed(3)} → ${(e.tensionAfter || 0).toFixed(3)}` : ''}
        </div>
      </div>`;

    const wordsSection = (e.contentWords && e.contentWords.length > 0) ? `
      <div class="trace-section">
        <div class="trace-label">Content Words Absorbed</div>
        <div class="trace-value">
          ${e.contentWords.map(w => `<span class="motif-chip">${this._esc(w)}</span>`).join('')}
        </div>
      </div>` : '';

    let emissionSection = '';
    if (e.emitted && e.emission) {
      const patternsUsed = e.emission.patternsUsed || [];
      const breakdown = e.emission.sentenceBreakdown || [];
      const breakdownHtml = breakdown.map(b => `
        <div style="margin: 0.5em 0; padding-left: 0.6em; border-left: 1px solid var(--text-dim);">
          <div class="trace-label" style="margin-bottom:0.15rem;">Pattern: <span class="emphasis">${this._esc(b.pattern)}</span></div>
          <div class="trace-value">
            ${b.motifWords.map(w => `<span class="motif-chip">${this._esc(w)}</span>`).join('')}
          </div>
          <div class="trace-value" style="font-style:italic; margin-top:0.25rem; color:var(--text-emission);">
            ${this._esc(b.sentence)}
          </div>
        </div>`).join('');

      emissionSection = `
        <div class="trace-section">
          <div class="trace-label">Emission (${patternsUsed.length} pattern${patternsUsed.length === 1 ? '' : 's'})</div>
          <div class="trace-value">${breakdownHtml}</div>
        </div>`;
    }

    return `
      <div class="trace-entry ${emittedClass}">
        ${header}
        ${inputSection}
        <div class="trace-section">
          <div class="trace-label">Pressure Vector</div>
          ${pressuresHtml}
        </div>
        ${stratumSection}
        ${archetypeSection}
        ${tensionSection}
        ${wordsSection}
        ${emissionSection}
      </div>`;
  }

  _renderPressureBars(pressures, stratum) {
    if (!pressures) return '<div class="trace-value">—</div>';
    const dominant = stratum ? stratum.primary : null;
    const mapToStratum = Object.freeze({
      exploration: 'seeker', aggression: 'striker', contemplation: 'witness',
      resistance: 'dissenter', attachment: 'binder', entropy: 'drifter'
    });
    let html = '';
    for (const [key, val] of Object.entries(pressures)) {
      const pct = Math.round(val * 100);
      const isDom = mapToStratum[key] === dominant;
      html += `
        <div class="pressure-row ${isDom ? 'dominant' : ''}">
          <div>${key}</div>
          <div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div>
          <div>${val.toFixed(2)}</div>
        </div>`;
    }
    return html;
  }

  _esc(s) {
    const str = String(s);
    return str.replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Toggles the session panel visibility */
  toggleSession() {
    const isOpen = this.sessionPanel.classList.toggle('open');
    this.btnSession.classList.toggle('active', isOpen);
    this.btnSession.setAttribute('aria-pressed', String(isOpen));
    this.sessionPanel.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) {
      if (this.tracePanel.classList.contains('open')) this.toggleTrace();
      this._updateSeedDisplay();
      if (!this.stateTextarea.value) {
        this.stateTextarea.value = JSON.stringify(
          this.engine.exportSession(getRng().seed, getRng().getState(), this.inputHistory),
          null, 2
        );
      }
    }
  }

  /** Exports the current session state to JSON */
  exportSession() {
    const data = this.engine.exportSession(getRng().seed, getRng().getState(), this.inputHistory);
    this.stateTextarea.value = JSON.stringify(data, null, 2);
    this._status('Session exported. Copy the JSON below.', 'ok');
  }

  /** Imports a session state from JSON */
  importSession() {
    const txt = this.stateTextarea.value.trim();
    if (!txt) { this._status('Paste session JSON first.', 'err'); return; }
    let data;
    try {
      data = JSON.parse(txt);
    } catch (e) {
      this._status('Invalid JSON: ' + e.message, 'err');
      return;
    }
    try {
      this.engine.importSession(data);
      if (typeof data.seed === 'number') getRng().setSeed(data.seed);
      if (typeof data.rngState === 'number') getRng().setState(data.rngState);
      if (Array.isArray(data.inputHistory)) this.inputHistory = data.inputHistory.slice();
      this._clearStream();
      this._replayStream();
      this.isFirstInput = false;
      this._updateSeedDisplay();
      this.updateHUD(this._resultFromState());
      this.refreshTraceIfOpen();
      this._status('Session restored. Seed: ' + data.seed, 'ok');
    } catch (e) {
      this._status('Import failed: ' + e.message, 'err');
    }
  }

  _resultFromState() {
    const s = this.engine.getState();
    if (!s) throw new Error('Engine state is unavailable');
    const threshold = this.engine.reservoir?.emissionThreshold ?? 1;
    const volatility = this.engine.stratifier?.getVolatility?.() ?? 0;
    return {
      pressures: s.pressures,
      stratum: s.stratum,
      archetype: s.archetype,
      tension: s.tension,
      entropy: s.entropy,
      latticeSize: s.latticeSize,
      inputCount: s.inputCount,
      volatility,
      thresholdProximity: threshold > 0 ? s.tension / threshold : 0,
      turn: s.turn
    };
  }

  _clearStream() {
    while (this.stream.firstChild) this.stream.removeChild(this.stream.firstChild);
  }

  _replayStream() {
    const entries = this.engine.trace.all();
    entries.forEach(e => {
      if (e.input) this.addBlock(e.input, 'player-input');
      if (e.emitted && e.emission) {
        const { block, textEl } = this._createEmissionBlock(
          e.tension,
          e.entropy,
          e.stratum,
          e.archetype?.primary,
          e.latticeSize || 0,
          e.entropyDirective,
          false
        );
        textEl.textContent = e.emission.text;
        this.stream.appendChild(block);
      } else if (!e.emitted) {
        this.addBlock('[sub-threshold]', 'sub-threshold');
      }
    });
    this.scrollToBottom();
  }

  /** Resets the current session while preserving the seed */
  async resetSession() {
    if (!confirm('Reset the current session? All pressure, motifs, and history will be cleared. (Seed will persist — reload page for a new seed.)')) return;
    this._clearStream();
    this.inputHistory = [];
    this.engine.reset();
    getRng().setSeed(getRng().seed);
    this.isFirstInput = true;
    this.subThresholdCount = 0;
    this.stateTextarea.value = '';
    this._updateSeedDisplay();
    this._status('Session reset. Seed preserved.', 'ok');
    this.renderInitialPrompt();
    this.refreshTraceIfOpen();
  }

  renderInitialPrompt() {
    const initBlock = document.createElement('div');
    initBlock.className = 'emission-block system-emission low-tension';
    const initText = document.createElement('div');
    initText.className = 'emission-text';
    initText.textContent = 'Pressure at zero. The lattice is empty. Your words are the only material.';
    initBlock.appendChild(initText);
    const initMeta = document.createElement('div');
    initMeta.className = 'emission-meta';
    initMeta.textContent = `void/void · t:0.00 · e:0.50 · m:0 · seed:${getRng().seed}`;
    initBlock.appendChild(initMeta);
    this.stream.appendChild(initBlock);
  }

  copyToClipboard(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => this._status(okMsg || 'Copied.', 'ok'),
        () => this._fallbackCopy(text, okMsg)
      );
    } else {
      this._fallbackCopy(text, okMsg);
    }
  }

  _fallbackCopy(text, okMsg) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      this._status(okMsg || 'Copied.', 'ok');
    } catch (e) {
      this._status('Copy failed. Select and copy manually.', 'err');
    }
  }

  _status(msg, kind) {
    if (!this.stateStatus) return;
    this.stateStatus.textContent = msg;
    this.stateStatus.className = kind || '';
    if (kind === 'ok') {
      setTimeout(() => { if (this.stateStatus.textContent === msg) { this.stateStatus.textContent = ''; this.stateStatus.className = ''; } }, STATUS_TIMEOUT);
    }
  }

  /**
   * Updates the refinement status in the UI
   * @param {Object} status - Refinement status object
   */
  updateRefinementStatus(status) {
    // Create or update refinement status display
    let statusEl = document.getElementById('refinement-status');
    if (!statusEl) {
      statusEl = document.createElement('div');
      statusEl.id = 'refinement-status';
      statusEl.className = 'refinement-status';
      statusEl.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 10px;
        border-radius: 4px;
        font-size: 12px;
        z-index: 1000;
        display: none;
      `;
      document.body.appendChild(statusEl);
    }

    statusEl.innerHTML = `
      <div><strong>UI Refiner</strong></div>
      <div>Iteration: ${status.iteration}</div>
      <div>Status: ${status.approved ? 'Approved' : 'Refining'}</div>
      <div>${status.critique || 'Analyzing...'}</div>
    `;

    if (!status.approved) {
      statusEl.style.display = 'block';
    } else {
      setTimeout(() => {
        statusEl.style.display = 'none';
      }, 2000);
    }
  }

  /**
   * Shows the UI refiner panel
   */
  showRefinerPanel() {
    let panel = document.getElementById('ui-refiner-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'ui-refiner-panel';
      panel.className = 'ui-refiner-panel';
      panel.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 80%;
        max-width: 800px;
        background: #1a1a1a;
        border: 1px solid #444;
        border-radius: 8px;
        padding: 20px;
        z-index: 2000;
        display: none;
        box-shadow: 0 4px 20px rgba(0,0,0,0.5);
      `;
      
      panel.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
          <h3 style="margin: 0; color: #fff;">UI Code Refiner</h3>
          <button id="close-refiner" style="background: none; border: none; color: #fff; cursor: pointer;">✕</button>
        </div>
        <div style="margin-bottom: 15px;">
          <label style="color: #ccc; display: block; margin-bottom: 5px;">Target Heuristic:</label>
          <input type="text" id="refiner-heuristic" value="Modern minimalist, highly accessible, responsive" style="width: 100%; padding: 8px; background: #333; border: 1px solid #555; color: white; border-radius: 4px;">
        </div>
        <div style="margin-bottom: 15px;">
          <label style="color: #ccc; display: block; margin-bottom: 5px;">HTML/CSS Code:</label>
          <textarea id="refiner-code" rows="10" style="width: 100%; padding: 8px; background: #333; border: 1px solid #555; color: white; border-radius: 4px; font-family: monospace;"></textarea>
        </div>
        <div style="display: flex; gap: 10px;">
          <button id="start-refiner" style="flex: 1; padding: 10px; background: #4CAF50; border: none; color: white; border-radius: 4px; cursor: pointer;">Start Refinement</button>
          <button id="refiner-examples" style="flex: 1; padding: 10px; background: #2196F3; border: none; color: white; border-radius: 4px; cursor: pointer;">Load Examples</button>
        </div>
        <div id="refiner-output" style="margin-top: 15px; display: none;">
          <h4 style="color: #fff; margin-bottom: 10px;">Refined Code:</h4>
          <textarea id="refiner-result" rows="10" style="width: 100%; padding: 8px; background: #333; border: 1px solid #555; color: white; border-radius: 4px; font-family: monospace;"></textarea>
          <div style="margin-top: 10px; display: flex; gap: 10px;">
            <button id="copy-refiner-result" style="flex: 1; padding: 8px; background: #FF9800; border: none; color: white; border-radius: 4px; cursor: pointer;">Copy Result</button>
            <button id="apply-refiner-result" style="flex: 1; padding: 8px; background: #9C27B0; border: none; color: white; border-radius: 4px; cursor: pointer;">Apply to Page</button>
          </div>
        </div>
      `;
      
      document.body.appendChild(panel);
      
      // Bind events
      document.getElementById('close-refiner').addEventListener('click', () => {
        panel.style.display = 'none';
      });
      
      document.getElementById('start-refiner').addEventListener('click', async () => {
        await this.startRefinement();
      });
      
      document.getElementById('refiner-examples').addEventListener('click', () => {
        this.loadExampleCode();
      });
      
      document.getElementById('copy-refiner-result').addEventListener('click', () => {
        const result = document.getElementById('refiner-result').value;
        this.copyToClipboard(result, 'Refined code copied.');
      });
      
      document.getElementById('apply-refiner-result').addEventListener('click', () => {
        const result = document.getElementById('refiner-result').value;
        this.applyRefinedCode(result);
      });
    }
    
    panel.style.display = 'block';
  }

  /**
   * Starts the refinement process
   */
  async startRefinement() {
    const code = document.getElementById('refiner-code').value;
    const heuristic = document.getElementById('refiner-heuristic').value;
    
    if (!code.trim()) {
      this._status('Please enter some HTML/CSS code to refine.', 'err');
      return;
    }
    
    const statusEl = document.getElementById('refinement-status');
    if (statusEl) statusEl.style.display = 'block';
    
    try {
      const { VisuallyGroundedUIRefiner } = await import('./visuallyGroundedUIRefiner.js');
      
      const refiner = new VisuallyGroundedUIRefiner({
        targetHeuristic: heuristic,
        maxIterations: 4,
        engine: this.engine
      });
      
      // Execute refinement
      const refinedCode = await refiner.executeMassiveImprovement(code);
      
      // Display result
      const output = document.getElementById('refiner-output');
      const result = document.getElementById('refiner-result');
      if (output && result) {
        result.value = refinedCode;
        output.style.display = 'block';
      }
      
      this._status('Refinement complete!', 'ok');
      
    } catch (error) {
      console.error('Refinement failed:', error);
      this._status('Refinement failed: ' + error.message, 'err');
    }
  }

  /**
   * Loads example HTML/CSS code for testing
   */
  loadExampleCode() {
    const exampleCode = `<!DOCTYPE html>
<html>
<head>
    <title>Example Page</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f0f0f0;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        h1 {
            color: #333;
            font-size: 24px;
            margin-bottom: 20px;
        }
        .button {
            background-color: #007bff;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 16px;
        }
        .button:hover {
            background-color: #0056b3;
        }
        input[type="text"] {
            width: 100%;
            padding: 10px;
            margin-bottom: 15px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 16px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Example Form</h1>
        <form>
            <input type="text" placeholder="Enter your name">
            <button class="button" type="submit">Submit</button>
        </form>
    </div>
</body>
</html>`;
    
    document.getElementById('refiner-code').value = exampleCode;
    this._status('Example code loaded.', 'ok');
  }

  /**
   * Applies refined code to the current page
   * @param {string} code - The refined HTML code
   */
  applyRefinedCode(code) {
    try {
      // Create a temporary container to parse the HTML
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = code;
      
      // Look for style tags and apply them
      const styleTags = tempDiv.querySelectorAll('style');
      styleTags.forEach(styleTag => {
        // Remove existing style tags with similar content
        document.querySelectorAll('style').forEach(existingStyle => {
          if (existingStyle.textContent.includes('container') || existingStyle.textContent.includes('button')) {
            existingStyle.remove();
          }
        });
        
        // Add the new styles
        const newStyle = document.createElement('style');
        newStyle.textContent = styleTag.textContent;
        document.head.appendChild(newStyle);
      });
      
      // Look for body content and apply it
      const bodyContent = tempDiv.querySelector('body');
      if (bodyContent) {
        // Find the main content area and replace it
        const mainContent = document.querySelector('.container') || document.body;
        if (mainContent) {
          mainContent.innerHTML = bodyContent.innerHTML;
        }
      }
      
      this._status('Refined code applied to page.', 'ok');
    } catch (error) {
      console.error('Failed to apply refined code:', error);
      this._status('Failed to apply refined code: ' + error.message, 'err');
    }
  }
}
