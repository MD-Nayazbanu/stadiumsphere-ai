/**
 * @fileoverview Smart Transport Planner view. Computes travel times, cost, and carbon footprint.
 */

import { STATE } from '../js/state.js';
import { $, escapeHTML } from '../js/utils.js';

export const TRANSPORT = {
  /**
   * Listens to active scenario modifications to update travel choices.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
  },

  /**
   * Main render call for Transport module.
   */
  render() {
    const container = $('#view-transport');
    if (!container) return;

    const transport = STATE.get('transport') || [];
    const scenario = STATE.get('activeScenario') || 'none';

    let cardsHtml = '';
    transport.forEach(opt => {
      let statusBadge = '<span class="status-badge status-online">ON TIME</span>';
      let borderStyle = 'border-left: 4px solid var(--accent-color);';
      
      if (opt.status === 'delayed') {
        statusBadge = '<span class="status-badge status-offline">DELAYED</span>';
        borderStyle = 'border-left: 4px solid var(--fifa-red);';
      }

      cardsHtml += `
        <div class="card" style="${borderStyle} display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
          <div style="display:flex; justify-content:between; align-items:center; width:100%;">
            <strong>${escapeHTML(opt.name)}</strong>
            ${statusBadge}
          </div>
          <div style="display:flex; justify-content:space-between; font-size:0.9rem; margin-top:8px;">
            <span>Time: <strong>${opt.timeMin} mins</strong></span>
            <span>Fare: <strong>$${opt.costUsd.toFixed(2)}</strong></span>
          </div>
          <div style="font-size:0.8rem; color:var(--text-secondary); display:flex; align-items:center; gap:5px; border-top:1px solid var(--border-color); padding-top:6px; margin-top:5px;">
            <i class="fas fa-leaf" style="color:#10b981;"></i> 
            <span>Carbon Footprint: <strong>${opt.emissionsKg.toFixed(2)} kg CO2</strong></span>
          </div>
        </div>
      `;
    });

    container.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(16, 185, 129, 0.07), rgba(255,255,255,1)); border-left:4px solid var(--accent-color);">
        <div class="section-header">
          <div>
            <p class="eyebrow">Transit Operations</p>
            <h2 style="margin-top:0.25rem;">Smart Transport Planner</h2>
            <p style="color:var(--text-secondary); margin-top:0.3rem;">Select transit pathways optimized for travel speed and carbon conservation.</p>
          </div>
          <span class="status-badge status-success"><i class="fas fa-route"></i> Optimized</span>
        </div>
      </div>

      ${scenario === 'metro_delay' ? `
        <div class="card alert-pulse" style="border-left:5px solid var(--fifa-red); background-color:var(--fifa-red-glow);">
          <strong><i class="fas fa-exclamation-circle"></i> Trans-Agency Alert: Metro Interruption</strong>
          <p style="font-size:0.9rem; margin-top:0.35rem;">Metro lines are reporting 45-minute congestion halts. Dynamic pricing disabled. Commuters are advised to utilize the pedestrian greenway or designated shuttle buses.</p>
        </div>
      ` : ''}

      <div class="card-grid" style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));">
        ${cardsHtml}
      </div>

      <div class="card" style="margin-top:1rem; background:linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(255,255,255,1) 100%);">
        <div class="section-header">
          <h2><i class="fas fa-seedling" style="color:var(--accent-color);"></i> Eco-Impact Calculator</h2>
          <span class="status-badge status-online">Carbon savings</span>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:30px; margin-top:1rem;">
          <div style="flex:1; min-width:200px;">
            <span style="font-size:0.85rem; color:var(--text-secondary);">Your Selection</span>
            <p style="font-size:1.8rem; font-weight:800; color:var(--accent-color);" id="eco-choice">Metro Line 1</p>
            <span style="font-size:0.8rem; color:var(--text-secondary);">Emissions: 0.12 kg CO2</span>
          </div>
          <div style="flex:1; min-width:200px;">
            <span style="font-size:0.85rem; color:var(--text-secondary);">Compared to Solo Taxi Ride</span>
            <p style="font-size:1.8rem; font-weight:800; color:var(--fifa-red);">1.80 kg CO2</p>
            <span style="font-size:0.8rem; color:var(--text-secondary);">Excess offset cost: +$1.20 carbon fee</span>
          </div>
          <div style="flex:1; min-width:200px; display:flex; flex-direction:column; justify-content:center;">
            <strong style="color:var(--accent-color);">Net Carbon Savings</strong>
            <p style="font-size:2rem; font-weight:900;">1.68 kg CO2 Saved</p>
            <span style="font-size:0.75rem; color:var(--text-secondary);">Equivalent to planting 1 broadleaf tree.</span>
          </div>
        </div>
      </div>
    `;
  }
};

export default TRANSPORT;
