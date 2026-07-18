/**
 * @fileoverview Accessibility Settings, High Contrast theme selector, and Screen Reader Speech Synthesizer.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { $, escapeHTML } from '../js/utils.js';

/**
 * Normalizes accessibility theme, font, and motion selections into a deterministic class list.
 * @param {string} themeName - Theme identifier.
 * @param {string} fontScale - Font scale identifier.
 * @param {string} motionStyle - Motion preference identifier.
 * @returns {Array<string>} CSS class names for the current accessibility state.
 */
export function buildAccessibilityClassList(themeName = 'dark', fontScale = 'normal', motionStyle = 'normal') {
  const classes = [];
  if (themeName && themeName !== 'dark') {
    classes.push(`theme-${themeName}`);
  }
  if (fontScale) {
    classes.push(`font-${fontScale}`);
  }
  if (motionStyle === 'reduced') {
    classes.push('reduced-motion');
  }
  return classes;
}

export const ACCESSIBILITY = {
  /**
   * Subscribes listeners to theme state and triggers layout updates.
   */
  init() {
    STATE.subscribe('theme', (val) => this.applyTheme(val));
    STATE.subscribe('fontSize', (val) => this.applyFontSize(val));
    STATE.subscribe('motion', (val) => this.applyMotion(val));
  },

  /**
   * Main render call for Accessibility settings view.
   */
  render() {
    const container = $('#view-accessibility');
    if (!container) return;

    const theme = STATE.get('theme') || 'dark';
    const font = STATE.get('fontSize') || 'normal';
    const motion = STATE.get('motion') || 'normal';
    const spots = CONSTANTS.ACCESSIBILITY_SPOTS;

    let spotsHtml = '';
    spots.forEach(s => {
      spotsHtml += `
        <div style="border-bottom:1px solid var(--border-color); padding: 8px 0; display:flex; justify-content:space-between; align-items:center;">
          <span><strong>${escapeHTML(s.name)}</strong></span>
          <span class="status-badge" style="font-size:0.75rem;">${escapeHTML(s.type.toUpperCase())}</span>
        </div>
      `;
    });

    container.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(37, 99, 235, 0.06), rgba(255,255,255,1)); border-left:4px solid var(--secondary-color);">
        <div class="section-header">
          <div>
            <p class="eyebrow">Inclusive Operations</p>
            <h2 style="margin-top:0.25rem;">Accessibility Companion</h2>
            <p style="color:var(--text-secondary); margin-top:0.3rem;">Configure assistive visual layouts and locate stadium accessibility spots.</p>
          </div>
          <span class="status-badge status-success"><i class="fas fa-wheelchair"></i> Ready</span>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <div class="section-header">
            <h2><i class="fas fa-sliders-h" style="color:var(--accent-color);"></i> Visual Preferences</h2>
            <span class="status-badge status-online">Customizable</span>
          </div>

          <div class="form-group">
            <label for="theme-select">Color Contrast Palette:</label>
            <select id="theme-select" class="btn btn-secondary" style="width:100%; text-align:left;" aria-label="Select color contrast theme">
              <option value="dark" ${theme === 'dark' ? 'selected' : ''}>Premium Dark (Default)</option>
              <option value="light" ${theme === 'light' ? 'selected' : ''}>Standard Light Mode</option>
              <option value="high-contrast" ${theme === 'high-contrast' ? 'selected' : ''}>WCAG High Contrast (Black/Yellow)</option>
              <option value="colorblind" ${theme === 'colorblind' ? 'selected' : ''}>Colorblind Friendly (Cobalt Accent)</option>
            </select>
          </div>

          <div class="form-group">
            <label for="font-select">Text Resizer:</label>
            <select id="font-select" class="btn btn-secondary" style="width:100%; text-align:left;" aria-label="Adjust display font scale">
              <option value="normal" ${font === 'normal' ? 'selected' : ''}>Normal Scale (16px)</option>
              <option value="large" ${font === 'large' ? 'selected' : ''}>Large Text (19px)</option>
              <option value="xlarge" ${font === 'xlarge' ? 'selected' : ''}>Extra Large Text (22px)</option>
            </select>
          </div>

          <div class="form-group">
            <label for="motion-select">Animation Settings:</label>
            <select id="motion-select" class="btn btn-secondary" style="width:100%; text-align:left;" aria-label="Select layout transition styles">
              <option value="normal" ${motion === 'normal' ? 'selected' : ''}>Standard Micro-Animations</option>
              <option value="reduced" ${motion === 'reduced' ? 'selected' : ''}>Reduced Motion (Static transitions)</option>
            </select>
          </div>

          <div style="border-top:1px solid var(--border-color); padding-top:1rem; margin-top:0.25rem;">
            <button id="btn-audio-guide" class="btn" style="width:100%; justify-content:center;"><i class="fas fa-volume-up"></i> Play Voice Guidance Simulation</button>
          </div>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <div class="section-header">
            <h2><i class="fas fa-wheelchair" style="color:var(--accent-color);"></i> Accessibility Assets</h2>
            <span class="status-badge status-warning">Live map</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${spotsHtml}
          </div>
        </div>
      </div>
    `;

    // Bind event handlers
    this.bindPreferencesEvents();
  },

  /**
   * Binds layout selects to store updates.
   */
  bindPreferencesEvents() {
    const themeSelect = $('#theme-select');
    if (themeSelect) {
      themeSelect.addEventListener('change', (e) => {
        STATE.set('theme', e.target.value);
      });
    }

    const fontSelect = $('#font-select');
    if (fontSelect) {
      fontSelect.addEventListener('change', (e) => {
        STATE.set('fontSize', e.target.value);
      });
    }

    const motionSelect = $('#motion-select');
    if (motionSelect) {
      motionSelect.addEventListener('change', (e) => {
        STATE.set('motion', e.target.value);
      });
    }

    // Voice Synthesis simulator
    const audioBtn = $('#btn-audio-guide');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        this.simulateVoiceGuide();
      });
    }
  },

  /**
   * Modifies body styling selectors based on contrast classes.
   * @param {string} themeName - Theme class key.
   */
  applyTheme(themeName) {
    if (typeof document === 'undefined' || !document.body) return;
    document.body.classList.remove('theme-light', 'theme-high-contrast', 'theme-colorblind');
    if (themeName !== 'dark') {
      document.body.classList.add(`theme-${themeName}`);
    }
  },

  /**
   * Updates core document font sizing tags.
   * @param {string} fontScale - Font style class.
   */
  applyFontSize(fontScale) {
    if (typeof document === 'undefined' || !document.body) return;
    document.body.classList.remove('font-normal', 'font-large', 'font-xlarge');
    document.body.classList.add(`font-${fontScale}`);
  },

  /**
   * Toggles layout animation styles.
   * @param {string} motionStyle - Mode choice.
   */
  applyMotion(motionStyle) {
    if (typeof document === 'undefined' || !document.body) return;
    if (motionStyle === 'reduced') {
      document.body.classList.add('reduced-motion');
    } else {
      document.body.classList.remove('reduced-motion');
    }
  },

  /**
   * Uses Web Speech API to read operational directions.
   */
  simulateVoiceGuide() {
    const text = 'Welcome to StadiumSphere AI. You are viewing the Accessibility module. North and West elevator towers are fully operational. Gate C access is restricted for step-free routes.';
    
    if ('speechSynthesis' in window) {
      // Cancel active queues
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
    
    if (window.toastNotification) {
      window.toastNotification('Voice Guidance Active', 'Synthesizing voice: "' + text + '"', 'success');
    }
  }
};

export default ACCESSIBILITY;
