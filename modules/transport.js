/**
 * @fileoverview Smart Transport Control view module.
 * Integrates shuttle optimization loops, carbon offsetting models, and Parking Allocation AI.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { $, escapeHTML } from '../js/utils.js';
import { renderStatusBadge, renderAIInsightBanner } from '../js/components.js';
import { RECOMMENDATION_ENGINE } from '../assistant/recommendations.js';
import { generateTransportForecasts } from '../services/transportAI.js';

export const TRANSPORT = {
  activeShuttlesCount: 12,

  /**
   * Initializes listeners for transport status updates.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
    STATE.subscribe('transport', () => this.render());
    STATE.subscribe('transportForecasts', () => this.renderForecastsPanel());
  },

  /**
   * Main render call for Transport module.
   */
  render() {
    const container = $('#view-transport');
    if (!container) return;

    const currentState = {
      gates: STATE.get('gates'),
      transport: STATE.get('transport'),
      activeScenario: STATE.get('activeScenario')
    };
    generateTransportForecasts(currentState);

    const transport = STATE.get('transport') || [];
    const scenario = STATE.get('activeScenario') || 'none';
    const decks = CONSTANTS.PARKING_DECK_STATUS;

    // Build transit status cards HTML
    let transitHtml = '';
    transport.forEach(opt => {
      let statusBadge = renderStatusBadge('ON TIME', 'success');
      let borderStyle = 'border-left: 4px solid var(--accent-color);';
      
      if (opt.status === 'delayed') {
        statusBadge = renderStatusBadge('DELAYED / STALLED', 'offline');
        borderStyle = 'border-left: 4px solid var(--fifa-red);';
      }

      transitHtml += `
        <div class="card" style="${borderStyle} display:flex; flex-direction:column; justify-content:space-between; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
            <strong>${escapeHTML(opt.name)}</strong>
            ${statusBadge}
          </div>
          <div style="display:flex; justify-content:space-between; font-size:0.88rem; margin-top:5px;">
            <span>Estimated Ingress: <strong>${opt.timeMin} mins</strong></span>
            <span>Rider Fare: <strong>$${opt.costUsd.toFixed(2)}</strong></span>
          </div>
          <div style="font-size:0.8rem; color:var(--text-secondary); display:flex; align-items:center; gap:5px; border-top:1px solid var(--border-color); padding-top:6px; margin-top:5px;">
            <i class="fas fa-leaf" style="color:var(--accent-color);"></i> 
            <span>Emissions Index: <strong>${opt.emissionsKg.toFixed(2)} kg CO2</strong></span>
          </div>
        </div>
      `;
    });

    // Build Parking Deck Status list HTML
    let deckHtml = '';
    decks.forEach(d => {
      let badgeType = 'success';
      if (d.loadPct > 90) badgeType = 'emergency';
      else if (d.loadPct > 75) badgeType = 'warning';

      deckHtml += `
        <tr style="border-bottom:1px solid var(--border-color); font-size:0.88rem;">
          <td style="padding:10px 5px;"><strong>${escapeHTML(d.lot)}</strong></td>
          <td style="padding:10px 5px;">${d.occupied.toLocaleString()} / ${d.capacity.toLocaleString()}</td>
          <td style="padding:10px 5px; font-weight:700;">${d.loadPct}%</td>
          <td style="padding:10px 5px;">${d.waitTimeMin} mins</td>
          <td style="padding:10px 5px;">${renderStatusBadge(d.loadPct > 90 ? 'Full' : d.loadPct > 75 ? 'Peak Load' : 'Available', badgeType)}</td>
        </tr>
      `;
    });

    const reps = RECOMMENDATION_ENGINE.generate('transport');
    let recsHtml = '';
    reps.forEach(r => {
      recsHtml += renderAIInsightBanner(r.title, r.desc, r.priority, r.reasoning);
    });

    container.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(16, 185, 129, 0.07), rgba(255,255,255,1)); border-left:4px solid var(--accent-color); margin-bottom: 1rem;">
        <div class="section-header">
          <div>
            <p class="eyebrow">Transit Systems Command</p>
            <h2 style="margin-top:0.25rem;">Smart Transport Control & Parking AI</h2>
            <p style="color:var(--text-secondary); margin-top:0.3rem;">Coordinate incoming fan parking allocations, control shuttle frequencies, and calculate carbon footprints.</p>
          </div>
          <span class="status-badge status-online"><i class="fas fa-route"></i> Pacing Live</span>
        </div>
      </div>

      <!-- Emergency delay warning strip -->
      ${scenario === 'metro_delay' ? `
        <div class="card alert-pulse" style="border-left:5px solid var(--fifa-red); background-color:rgba(239,68,68,0.05); margin-bottom:1rem; padding:12px;">
          <strong><i class="fas fa-exclamation-circle" style="color:var(--fifa-red);"></i> TRANS-AGENCY CRITICAL ALERT: Metro Interruption</strong>
          <p style="font-size:0.88rem; margin-top:0.3rem; color:var(--text-primary);">Metro Line 1 reports a complete track delay. Use Shuttle Bus loops or the green pedestrian path immediately. Emergency dynamic frequency overrides engaged.</p>
        </div>
      ` : ''}

      <div class="dashboard-grid">
        <!-- Transit Statuses -->
        <div style="display:flex; flex-direction:column; gap:1rem;">
          <div class="section-header">
            <h2><i class="fas fa-bus-alt" style="color:var(--primary-color);"></i> Active Transit Lines</h2>
            <span class="status-badge status-online">Live Pacing</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr; gap:10px;">
            ${transitHtml}
          </div>
        </div>

        <!-- Parking Deck Allocation AI -->
        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <div class="section-header" style="border-bottom:1px solid var(--border-color); padding-bottom:5px;">
            <h2><i class="fas fa-parking" style="color:var(--primary-color);"></i> Parking Deck Allocator</h2>
            <span class="status-badge status-success">Lot Telemetry</span>
          </div>
          <table style="width:100%; border-collapse:collapse; text-align:left;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-color); color:var(--text-secondary); font-size:0.8rem; text-transform:uppercase;">
                <th style="padding-bottom:5px;">Lot Name</th>
                <th style="padding-bottom:5px;">Filled Spaces</th>
                <th style="padding-bottom:5px;">Occupancy</th>
                <th style="padding-bottom:5px;">Wait Time</th>
                <th style="padding-bottom:5px;">State</th>
              </tr>
            </thead>
            <tbody>
              ${deckHtml}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Shuttle Frequency Loop Controller & Carbon footprint -->
      <div class="dashboard-grid" style="margin-top:1rem;">
        
        <!-- Shuttle Optimization Loop -->
        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <div class="section-header">
            <h2><i class="fas fa-cogs" style="color:var(--primary-color);"></i> Shuttle Loop Frequency Optimizer</h2>
            ${renderStatusBadge(`${this.activeShuttlesCount} Buses Active`, 'success')}
          </div>
          <p style="font-size:0.88rem; color:var(--text-secondary);">
            Trigger dynamic shuttle dispatch overrides to reduce spectator queue backlogs.
          </p>
          <div style="display:flex; align-items:center; gap:15px; margin-top:0.5rem;">
            <button class="btn" id="btn-shuttle-dec" style="padding:0.4rem 0.8rem;"><i class="fas fa-minus"></i> Remove Bus</button>
            <strong style="font-size:1.3rem;" id="shuttle-count-label">${this.activeShuttlesCount} Loop Shuttles</strong>
            <button class="btn" id="btn-shuttle-inc" style="padding:0.4rem 0.8rem;"><i class="fas fa-plus"></i> Dispatch Bus</button>
          </div>
          <div style="font-size:0.8rem; background:rgba(0, 87, 184, 0.03); padding:8px; border-radius:var(--border-radius-sm); border:1px solid var(--border-color);" id="shuttle-feedback-msg">
            Standard loop configuration active. Average dispatch frequency is 5.5 minutes.
          </div>
        </div>

        <!-- Eco Calculator -->
        <div class="card" style="display:flex; flex-direction:column; gap:0.9rem; background:linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(255,255,255,1) 100%);">
          <div class="section-header">
            <h2><i class="fas fa-seedling" style="color:var(--accent-color);"></i> Environmental Offset Telemetry</h2>
            <span class="status-badge status-online">Carbon Net</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px;">
            <div>
              <span style="font-size:0.8rem; color:var(--text-secondary);">Preferred Option (Metro/Walking)</span>
              <p style="font-size:1.4rem; font-weight:800; color:var(--accent-color); margin-top:2px;">0.12 kg CO2</p>
            </div>
            <div>
              <span style="font-size:0.8rem; color:var(--text-secondary);">Taxi Equivalent Baseline</span>
              <p style="font-size:1.4rem; font-weight:800; color:var(--fifa-red); margin-top:2px;">1.80 kg CO2</p>
            </div>
          </div>
          <div style="border-top:1px solid var(--border-color); padding-top:6px; font-size:0.9rem;">
            <strong>Net Carbon Saved:</strong> <span style="font-weight:800; color:var(--accent-color);">1.68 kg CO2 (93% Savings)</span>
          </div>
        </div>

      </div>

      <!-- AI Recommendations Box -->
      <div class="card" style="margin-top:1rem;">
        <div class="section-header" style="border-bottom:1px solid var(--border-color); padding-bottom:8px; margin-bottom:10px;">
          <h2><i class="fas fa-brain" style="color:var(--accent-color);"></i> AI Transit Insights Feed</h2>
          ${renderStatusBadge('Suggested Action Plan', 'success')}
        </div>
        <div class="recommendation-list" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:10px;">
          ${recsHtml}
        </div>
      </div>

      <div class="card" id="transport-forecasts-panel" style="margin-top:1rem;">
        <div class="section-header" style="border-bottom:1px solid var(--border-color); padding-bottom:8px; margin-bottom:10px;">
          <h2><i class="fas fa-chart-line" style="color:var(--accent-color);"></i> AI Transport Forecasts</h2>
          <span class="status-badge status-online">Predictive GenAI</span>
        </div>
        <div id="transport-forecasts-list" style="display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:10px;"></div>
      </div>
    `;

    this.bindShuttleEvents();
    this.renderForecastsPanel();
  },

  /**
   * Renders AI transport forecast cards.
   */
  renderForecastsPanel() {
    const list = $('#transport-forecasts-list');
    if (!list) return;

    const forecasts = STATE.get('transportForecasts');
    const items = forecasts?.transportForecasts || [];
    if (items.length === 0) {
      list.innerHTML = '<p style="color:var(--text-secondary); font-size:0.9rem;">Forecasts will appear when transport data is loaded.</p>';
      return;
    }

    list.innerHTML = items.map((f) => `
      <div class="card" style="padding:12px; border-left:4px solid var(--primary-color);">
        <strong>${escapeHTML(f.name)}</strong>
        <p style="font-size:0.85rem; margin:6px 0;">Predicted delay: <strong>${f.predictedDelayMin} min</strong></p>
        <p style="font-size:0.8rem; color:var(--text-secondary);">${escapeHTML(f.recommendedAction)} • Demand surge ${f.demandSurgePct}%</p>
        <span style="font-size:0.75rem;">Confidence: ${f.confidencePercent}%</span>
      </div>
    `).join('');
  },

  /**
   * Binds buttons for dispatching and retracting loop shuttles.
   */
  bindShuttleEvents() {
    const decBtn = $('#btn-shuttle-dec');
    const incBtn = $('#btn-shuttle-inc');
    const label = $('#shuttle-count-label');
    const feedback = $('#shuttle-feedback-msg');

    if (!decBtn || !incBtn || !label || !feedback) return;

    decBtn.addEventListener('click', () => {
      if (this.activeShuttlesCount <= 4) {
        if (window.toastNotification) {
          window.toastNotification('Limit Reached', 'Minimum 4 shuttle buses required for safety coverage loops.', 'warning');
        }
        return;
      }
      this.activeShuttlesCount--;
      label.textContent = `${this.activeShuttlesCount} Loop Shuttles`;
      feedback.textContent = `Retracted 1 bus. Dispatch interval stretched to ${((120 / this.activeShuttlesCount) || 5).toFixed(1)} minutes.`;
      
      const transport = STATE.get('transport') || [];
      const bus = transport.find(t => t.type === 'bus');
      if (bus) {
        bus.timeMin = Math.round(22 * (12 / this.activeShuttlesCount));
        STATE.set('transport', [...transport]);
      }
    });

    incBtn.addEventListener('click', () => {
      if (this.activeShuttlesCount >= 24) {
        if (window.toastNotification) {
          window.toastNotification('Limit Reached', 'Maximum capacity loops reached (24 buses). Grid road limits saturated.', 'warning');
        }
        return;
      }
      this.activeShuttlesCount++;
      label.textContent = `${this.activeShuttlesCount} Loop Shuttles`;
      feedback.textContent = `Dispatched 1 bus. Dispatch interval reduced to ${((120 / this.activeShuttlesCount) || 5).toFixed(1)} minutes. Wait times declining.`;
      
      const transport = STATE.get('transport') || [];
      const bus = transport.find(t => t.type === 'bus');
      if (bus) {
        bus.timeMin = Math.round(22 * (12 / this.activeShuttlesCount));
        STATE.set('transport', [...transport]);
      }
    });
  }
};

export default TRANSPORT;
