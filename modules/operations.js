/**
 * @fileoverview Operations Command Center view. Renders incident tracking lists and live gate loads.
 */

import { STATE } from '../js/state.js';
import { $, escapeHTML } from '../js/utils.js';

export const OPERATIONS = {
  /**
   * Listens to gates and incidents state modifications.
   */
  init() {
    STATE.subscribe('gates', () => this.render());
    STATE.subscribe('incidents', () => this.render());
  },

  /**
   * Main render call for Operations Command Center.
   */
  render() {
    const container = $('#view-operations');
    if (!container) return;

    const gates = STATE.get('gates') || [];
    const incidents = STATE.get('incidents') || [];

    let incidentsHtml = '';
    if (incidents.length === 0) {
      incidentsHtml = '<p style="color:var(--text-secondary); font-size:0.9rem;">No active operational incidents reported.</p>';
    } else {
      incidents.forEach(inc => {
        incidentsHtml += `
          <div class="card alert-pulse" style="margin-bottom:10px; display:flex; flex-direction:column; gap:5px; border-left: 5px solid var(--fifa-red); padding:1rem;">
            <div style="display:flex; justify-content:space-between; width:100%; font-size:0.8rem; color:var(--text-secondary);">
              <strong>ID: ${escapeHTML(inc.id)}</strong>
              <span>${escapeHTML(inc.time)}</span>
            </div>
            <strong style="font-size:0.95rem; color:#fff;">${escapeHTML(inc.location)} - ${escapeHTML(inc.type.toUpperCase())}</strong>
            <p style="font-size:0.85rem; color:var(--text-secondary);">${escapeHTML(inc.description)}</p>
          </div>
        `;
      });
    }

    let gateLoadHtml = '';
    gates.forEach(g => {
      const percentage = Math.round(g.congestion * 100);
      let barColor = 'var(--accent-color)';
      if (g.congestion > 0.8) barColor = 'var(--fifa-red)';
      else if (g.congestion > 0.5) barColor = 'var(--warning-amber)';

      gateLoadHtml += `
        <div style="border-bottom:1px solid var(--border-color); padding: 8px 0;">
          <div style="display:flex; justify-content:space-between; font-size:0.9rem; font-weight:600; margin-bottom:5px;">
            <span>${escapeHTML(g.name)} (${escapeHTML(g.status.toUpperCase())})</span>
            <span>${percentage}% Load</span>
          </div>
          <div style="width:100%; height:6px; background:rgba(255,255,255,0.05); border-radius:50px; overflow:hidden;">
            <div style="width:${percentage}%; height:100%; background:${barColor};"></div>
          </div>
        </div>
      `;
    });

    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 2rem;">
        <div>
          <h1>Operations Command Center</h1>
          <p style="color:var(--text-secondary); font-size:0.95rem;">Monitor real-time gate ingress loads and active emergency response units</p>
        </div>
      </div>

      <div class="dashboard-split">
        <!-- Gate status logs -->
        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <h2><i class="fas fa-torii-gate" style="color:var(--accent-color);"></i> Live Gate Loads</h2>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${gateLoadHtml}
          </div>
        </div>

        <!-- Emergency incidents center -->
        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <h2><i class="fas fa-exclamation-triangle" style="color:var(--fifa-red);"></i> Active Incident Log</h2>
          <div id="active-incidents-list" style="flex:1;">
            ${incidentsHtml}
          </div>
          <button id="btn-add-mock-incident" class="btn btn-secondary" style="width:100%; justify-content:center;"><i class="fas fa-plus"></i> Simulate New Incident</button>
        </div>
      </div>
    `;

    // Bind simulated dispatcher trigger
    const addBtn = $('#btn-add-mock-incident', container);
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        this.simulateNewIncident();
      });
    }
  },

  /**
   * Spawns a randomized security/medical incident to demonstrate dynamic rendering updates.
   */
  simulateNewIncident() {
    const list = STATE.get('incidents') || [];
    const types = ['medical', 'security', 'crowd'];
    const locations = ['North Stand Row 12', 'Gate B turnstiles', 'Sector W concessions'];
    const descriptions = [
      'Minor heat distress. Water bottle supplied.',
      'Gate ticket verification scanner offline. Steward deployed.',
      'Minor water line leak reported on floor corridor.'
    ];

    const randomIdx = Math.floor(Math.random() * types.length);
    const newInc = {
      id: `INC-${100 + list.length + 1}`,
      type: types[randomIdx],
      location: locations[randomIdx],
      description: descriptions[randomIdx],
      time: new Date().toLocaleTimeString()
    };

    list.push(newInc);
    STATE.set('incidents', [...list]);

    if (window.toastNotification) {
      window.toastNotification('Incident Logged', `${newInc.type.toUpperCase()} alert: ${newInc.description}`, 'critical');
    }
  }
};

export default OPERATIONS;
