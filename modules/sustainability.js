/**
 * @fileoverview Sustainability Center view. Renders stadium utility KPIs and eco suggestions.
 */

import { STATE } from '../js/state.js';
import { RECOMMENDATION_ENGINE } from '../assistant/recommendations.js';
import { $, escapeHTML } from '../js/utils.js';

export const SUSTAINABILITY = {
  /**
   * Subscribes to scenario modifications.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
  },

  /**
   * Main render call for Sustainability module.
   */
  render() {
    const container = $('#view-sustainability');
    if (!container) return;

    const metrics = STATE.get('sustainability') || {};
    const reps = RECOMMENDATION_ENGINE.generate('sustainability');

    let recsHtml = '';
    reps.forEach(r => {
      recsHtml += `
        <div style="border-left:3px solid var(--accent-color); padding-left:10px; font-size:0.9rem;">
          <strong>${escapeHTML(r.title)}</strong>
          <p style="color:var(--text-secondary); font-size:0.8rem; margin-top:3px;">${escapeHTML(r.desc)}</p>
        </div>
      `;
    });

    container.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(16, 185, 129, 0.07), rgba(255,255,255,1)); border-left:4px solid var(--accent-color);">
        <div class="section-header">
          <div>
            <p class="eyebrow">Environmental Operations</p>
            <h2 style="margin-top:0.25rem;">Sustainability Center</h2>
            <p style="color:var(--text-secondary); margin-top:0.3rem;">Track live water, energy, and plastics recycling indices during the tournament.</p>
          </div>
          <span class="status-badge status-online"><i class="fas fa-leaf"></i> Efficient</span>
        </div>
      </div>

      <div class="card-grid">
        <div class="card kpi-card">
          <div class="kpi-card-top">
            <div class="kpi-icon"><i class="fas fa-bolt"></i></div>
            <span class="status-badge status-online">- ${metrics.electricity_saved_pct}%</span>
          </div>
          <h2>Electricity Usage</h2>
          <div class="kpi-value">${metrics.electricity_kwh.toLocaleString()} kWh</div>
          <div class="kpi-trend up">Below baseline targets</div>
          <div class="progress-track"><span style="width:78%"></span></div>
        </div>

        <div class="card kpi-card">
          <div class="kpi-card-top">
            <div class="kpi-icon"><i class="fas fa-water"></i></div>
            <span class="status-badge status-success">- ${metrics.water_saved_pct}%</span>
          </div>
          <h2>Water Consumption</h2>
          <div class="kpi-value">${metrics.water_liters.toLocaleString()} L</div>
          <div class="kpi-trend up">Usage trending down</div>
          <div class="progress-track"><span style="width:71%"></span></div>
        </div>

        <div class="card kpi-card">
          <div class="kpi-card-top">
            <div class="kpi-icon"><i class="fas fa-recycle"></i></div>
            <span class="status-badge status-warning">Active</span>
          </div>
          <h2>Plastic Recycled</h2>
          <div class="kpi-value">${metrics.plastic_bottles_recycled.toLocaleString()} units</div>
          <div class="kpi-trend neutral">Eco-rewards credit balance active</div>
          <div class="progress-track"><span style="width:86%"></span></div>
        </div>
      </div>

      <div class="dashboard-grid" style="margin-top:1rem;">
        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <div class="section-header">
            <h2><i class="fas fa-leaf" style="color:var(--accent-color);"></i> Resource Conservation Settings</h2>
            <span class="status-badge status-success">Configured</span>
          </div>
          <div class="form-group">
            <label style="display:flex; align-items:center; gap:10px; font-size:0.95rem; cursor:pointer;">
              <input type="checkbox" id="chk-eco-hvac" checked style="width:18px; height:18px; accent-color:var(--accent-color);">
              Optimize Concourse HVAC (-2,000 kWh target)
            </label>
          </div>
          <div class="form-group">
            <label style="display:flex; align-items:center; gap:10px; font-size:0.95rem; cursor:pointer;">
              <input type="checkbox" id="chk-eco-lighting" style="width:18px; height:18px; accent-color:var(--accent-color);">
              Dim Non-essential Display Screenings
            </label>
          </div>
          <button id="btn-save-eco" class="btn" style="margin-top:0.5rem;"><i class="fas fa-save"></i> Save Eco Profiles</button>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <div class="section-header">
            <h2><i class="fas fa-brain" style="color:var(--accent-color);"></i> AI Environmental Insights</h2>
            <span class="status-badge status-online">Suggested</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${recsHtml}
          </div>
        </div>
      </div>
    `;

    this.bindEcoEvents();
  },

  /**
   * Binds checkbox settings.
   */
  bindEcoEvents() {
    const saveBtn = $('#btn-save-eco');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const hvac = $('#chk-eco-hvac').checked;
        const lights = $('#chk-eco-lighting').checked;
        const statusMsg = `HVAC: ${hvac ? 'Eco' : 'Standard'} | Display Screens: ${lights ? 'Dimmed' : 'Normal'}`;

        if (window.toastNotification) {
          window.toastNotification('Eco Saved', `Preferences updated. Status: ${statusMsg}`, 'success');
        }
      });
    }
  }
};

export default SUSTAINABILITY;
