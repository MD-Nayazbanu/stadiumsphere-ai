/**
 * @fileoverview Operations Command Center view. Renders incident tracking lists and live gate loads.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { $, escapeHTML } from '../js/utils.js';
import { renderIncidentCard, renderAIInsightBanner } from '../js/components.js';
import { buildOperationalHeadline, buildOperationalRecommendations } from '../js/operationalAnalytics.js';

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

    const aiRecommendations = buildOperationalRecommendations({
      activeScenario: STATE.get('activeScenario') || 'none',
      gates,
      incidents,
      transport: STATE.get('transport') || [],
      sustainability: STATE.get('sustainability') || {},
      recommendations: []
    });

    let incidentsHtml = '';
    if (incidents.length === 0) {
      incidentsHtml = '<p style="color:var(--text-secondary); font-size:0.9rem;">No active operational incidents reported.</p>';
    } else {
      incidents.forEach(inc => {
        incidentsHtml += renderIncidentCard(inc);
      });
    }

    let gateLoadHtml = '';
    gates.forEach(g => {
      const percentage = Math.round(g.congestion * 100);
      let barColor = 'var(--accent-color)';
      if (g.congestion > 0.8) barColor = 'var(--fifa-red)';
      else if (g.congestion > 0.5) barColor = 'var(--warning-amber)';

      gateLoadHtml += `
        <div class="card" style="padding:0.9rem;">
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

    const workflowCards = CONSTANTS.OPERATIONS_WORKFLOWS.map(item => `
      <div class="card" style="padding:0.9rem;">
        <p class="eyebrow">${escapeHTML(item.priority)}</p>
        <strong style="display:block; margin-top:0.2rem;">${escapeHTML(item.title)}</strong>
        <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.35rem;">${escapeHTML(item.detail)}</p>
      </div>
    `).join('');

    const aiInsightCards = aiRecommendations.map((item) => renderAIInsightBanner(item.title, item.desc, item.priority, item.reasoning)).join('');

    container.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(0, 87, 184, 0.06), rgba(255,255,255,1)); border-left:4px solid var(--primary-color);">
        <div class="section-header">
          <div>
            <p class="eyebrow">Command Center</p>
            <h2 style="margin-top:0.25rem;">Operations Command Center</h2>
            <p style="color:var(--text-secondary); margin-top:0.3rem;">Monitor real-time gate ingress loads and active emergency response units.</p>
          </div>
          <span class="status-badge status-online"><i class="fas fa-shield-alt"></i> Operational</span>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <div class="section-header">
            <h2><i class="fas fa-torii-gate" style="color:var(--accent-color);"></i> Live Gate Loads</h2>
            <span class="status-badge status-warning">Realtime</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${gateLoadHtml}
          </div>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <div class="section-header">
            <h2><i class="fas fa-exclamation-triangle" style="color:var(--fifa-red);"></i> Active Incident Log</h2>
            <span class="status-badge status-emergency">Live</span>
          </div>
          <div id="active-incidents-list" style="flex:1;">
            ${incidentsHtml}
          </div>
          <button id="btn-add-mock-incident" class="btn btn-secondary" style="width:100%; justify-content:center;"><i class="fas fa-plus"></i> Simulate New Incident</button>
        </div>
      </div>

      <div class="card" style="margin-top:1rem;">
        <div class="section-header">
          <h2><i class="fas fa-robot"></i> AI-Directed Workflows</h2>
          <span class="status-badge status-success">Recommended</span>
        </div>
        <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:0.7rem;">${escapeHTML(buildOperationalHeadline({ activeScenario: STATE.get('activeScenario') || 'none', gates, incidents, transport: STATE.get('transport') || [], sustainability: STATE.get('sustainability') || {}, recommendations: [] }))}</p>
        <div class="card-grid" style="margin-top:0.8rem; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));">
          ${workflowCards}
        </div>
        <div class="recommendation-list" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:10px; margin-top:0.8rem;">
          ${aiInsightCards}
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
