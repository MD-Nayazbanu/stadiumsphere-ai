/**
 * @fileoverview Main Landing & Operations Dashboard view module.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { DECISION_ENGINE } from '../assistant/decisionEngine.js';
import { RECOMMENDATION_ENGINE } from '../assistant/recommendations.js';
import { $, escapeHTML } from '../js/utils.js';

export const DASHBOARD = {
  /**
   * Initializes the dashboard template structure.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
    STATE.subscribe('gates', () => this.render());
  },

  /**
   * Main render call for Dashboard module views.
   */
  render() {
    const container = $('#view-dashboard');
    if (!container) return;

    const match = CONSTANTS.MOCK_MATCH;
    const scenario = STATE.get('activeScenario') || 'none';
    const gates = STATE.get('gates') || [];
    
    // Calculate aggregate crowd risk
    const totalCongestion = gates.reduce((sum, g) => sum + g.congestion, 0);
    const avgCongestion = totalCongestion / gates.length;
    let riskText = 'Low Risk';
    let riskClass = 'status-online';
    if (avgCongestion > 0.6) {
      riskText = 'Critical Congestion';
      riskClass = 'status-offline';
    } else if (avgCongestion > 0.4) {
      riskText = 'Moderate Risk';
      riskClass = 'status-warning';
    }

    // Generate quick recommendation previews
    const reps = RECOMMENDATION_ENGINE.generate('operations').slice(0, 2);
    let recsHtml = '';
    reps.forEach(r => {
      recsHtml += `
        <div class="rec-item priority-${r.priority.toLowerCase()}">
          <strong>${escapeHTML(r.title)}</strong>
          <p style="font-size:0.85rem; margin-top: 4px;">${escapeHTML(r.desc)}</p>
          <span style="font-size:0.75rem; color:var(--text-secondary); display:block; margin-top: 4px;">
            Reason: ${escapeHTML(r.reasoning)}
          </span>
        </div>
      `;
    });

    if (recsHtml === '') {
      recsHtml = '<p style="color:var(--text-secondary); font-size:0.9rem;">No operational alerts. Status nominal.</p>';
    }

    container.innerHTML = `
      <div class="card" style="background: linear-gradient(135deg, rgba(0, 87, 184, 0.08) 0%, rgba(255,255,255,1) 100%); border-left: 4px solid var(--primary-color);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap;">
          <div>
            <p class="eyebrow">Live Match Banner</p>
            <h2 style="font-size:1.65rem; margin:0.25rem 0 0.35rem;">${escapeHTML(match.home)} <span style="color:var(--text-secondary); font-weight:500;">vs</span> ${escapeHTML(match.away)}</h2>
            <p style="color:var(--text-secondary);">${escapeHTML(match.venue)} • ${escapeHTML(match.date)} • ${escapeHTML(match.time)} • ${match.attendance.toLocaleString()} expected fans</p>
          </div>
          <div style="display:flex; gap:0.6rem; flex-wrap:wrap; align-items:center;">
            <span class="status-badge status-online"><i class="fas fa-circle"></i> Live operations</span>
            <span class="status-badge status-success"><i class="fas fa-broadcast-tower"></i> Broadcast sync</span>
            <label for="scenario-select" style="font-size:0.9rem; font-weight:600;">Scenario:</label>
            <select id="scenario-select" class="btn btn-secondary" style="padding:0.45rem 0.8rem; font-size:0.9rem;" aria-label="Trigger simulated scenario">
              <option value="none" ${scenario === 'none' ? 'selected' : ''}>Standard Conditions</option>
              <option value="metro_delay" ${scenario === 'metro_delay' ? 'selected' : ''}>Metro Delay</option>
              <option value="gate_closure" ${scenario === 'gate_closure' ? 'selected' : ''}>Gate C Closure</option>
              <option value="rain" ${scenario === 'rain' ? 'selected' : ''}>Heavy Rain</option>
              <option value="power_outage" ${scenario === 'power_outage' ? 'selected' : ''}>Power Failure (Sector E)</option>
              <option value="crowd_surge" ${scenario === 'crowd_surge' ? 'selected' : ''}>Crowd Surge (Gate A)</option>
              <option value="medical_emergency" ${scenario === 'medical_emergency' ? 'selected' : ''}>Medical Emergency</option>
            </select>
          </div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="card kpi-card">
          <div class="kpi-card-top">
            <div class="kpi-icon"><i class="fas fa-users"></i></div>
            <span class="status-badge status-online">Live</span>
          </div>
          <h2>Crowd Density</h2>
          <div class="kpi-value">${Math.round(avgCongestion * 100)}%</div>
          <div class="kpi-trend ${avgCongestion > 0.6 ? 'down' : 'up'}">${avgCongestion > 0.6 ? 'Rising pressure at Gate A' : 'Balanced crowd flow across zones'}</div>
          <div class="progress-track"><span style="width:${Math.min(100, Math.round(avgCongestion * 100))}%"></span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-card-top">
            <div class="kpi-icon"><i class="fas fa-bus"></i></div>
            <span class="status-badge status-success">Stable</span>
          </div>
          <h2>Transport Status</h2>
          <div class="kpi-value">92%</div>
          <div class="kpi-trend up">On-time arrivals with four active loops</div>
          <div class="progress-track"><span style="width:92%"></span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-card-top">
            <div class="kpi-icon"><i class="fas fa-parking"></i></div>
            <span class="status-badge status-warning">Watch</span>
          </div>
          <h2>Parking</h2>
          <div class="kpi-value">84%</div>
          <div class="kpi-trend neutral">North decks nearing capacity</div>
          <div class="progress-track"><span style="width:84%"></span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-card-top">
            <div class="kpi-icon"><i class="fas fa-shield-alt"></i></div>
            <span class="status-badge status-emergency">3 Active</span>
          </div>
          <h2>Security Alerts</h2>
          <div class="kpi-value">3</div>
          <div class="kpi-trend down">Two extra patrols requested</div>
          <div class="progress-track"><span style="width:65%"></span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-card-top">
            <div class="kpi-icon"><i class="fas fa-leaf"></i></div>
            <span class="status-badge status-online">Positive</span>
          </div>
          <h2>Carbon Savings</h2>
          <div class="kpi-value">+18%</div>
          <div class="kpi-trend up">Energy baseline trending below plan</div>
          <div class="progress-track"><span style="width:82%"></span></div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-card-top">
            <div class="kpi-icon"><i class="fas fa-wheelchair"></i></div>
            <span class="status-badge status-warning">4 Open</span>
          </div>
          <h2>Accessibility</h2>
          <div class="kpi-value">4</div>
          <div class="kpi-trend neutral">Support requests prioritized</div>
          <div class="progress-track"><span style="width:70%"></span></div>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card summary-card">
          <div class="section-header">
            <h2><i class="fas fa-clipboard-list"></i> Operational Summary</h2>
            <span class="status-badge status-online"><i class="fas fa-check"></i> Nominal</span>
          </div>
          <div class="card-grid" style="margin-top:0.6rem; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));">
            <div class="card" style="padding:0.9rem;">
              <p class="eyebrow">Current Stadium Status</p>
              <strong style="display:block; margin-top:0.25rem;">All critical systems healthy</strong>
              <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.3rem;">Six live watchpoints remain green.</p>
            </div>
            <div class="card" style="padding:0.9rem;">
              <p class="eyebrow">Weather</p>
              <strong style="display:block; margin-top:0.25rem;">${scenario === 'rain' ? 'Heavy rain advisory' : 'Clear conditions'}</strong>
              <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.3rem;">${scenario === 'rain' ? 'Roof closed • 19°C • gusts at 28km/h' : 'Roof open • 24°C • light breeze'}</p>
            </div>
            <div class="card" style="padding:0.9rem;">
              <p class="eyebrow">Emergency Status</p>
              <strong style="display:block; margin-top:0.25rem;">One medical watch active</strong>
              <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.3rem;">Response team stationed near Gate C.</p>
            </div>
            <div class="card" style="padding:0.9rem;">
              <p class="eyebrow">Volunteer Availability</p>
              <strong style="display:block; margin-top:0.25rem;">88% staffed</strong>
              <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:0.3rem;">Preferred rosters assigned to key zones.</p>
            </div>
          </div>
        </div>

        <div class="card summary-card">
          <div class="section-header">
            <h2><i class="fas fa-brain"></i> AI Operational Summary</h2>
            <span class="status-badge status-success">Suggested</span>
          </div>
          <div class="recommendation-list" style="margin-top:0.8rem;">
            ${recsHtml}
          </div>
        </div>
      </div>

      <div class="card-grid">
        <div class="card summary-card">
          <div class="section-header">
            <h2><i class="fas fa-route"></i> Navigation Assistant</h2>
            <a href="#navigator" class="btn btn-secondary">Open navigator</a>
          </div>
          <p style="color:var(--text-secondary); margin-top:0.6rem;">Gate A priority queue is easing, but the route to North Plaza remains the fastest path for the next 15 minutes.</p>
        </div>
        <div class="card summary-card">
          <div class="section-header">
            <h2><i class="fas fa-calendar-day"></i> Upcoming Events</h2>
          </div>
          <ul style="margin-top:0.7rem;">
            <li>16:30 — Fan zone welcome briefing</li>
            <li>17:10 — Accessibility support roundtable</li>
            <li>18:00 — Transport relay check</li>
          </ul>
        </div>
        <div class="card summary-card">
          <div class="section-header">
            <h2><i class="fas fa-heartbeat"></i> Accessibility Status</h2>
          </div>
          <p style="color:var(--text-secondary); margin-top:0.6rem;">Two elevators are operating at reduced speed and one mobility shuttle is on standby.</p>
        </div>
        <div class="card summary-card">
          <div class="section-header">
            <h2><i class="fas fa-chart-line"></i> Sustainability Metrics</h2>
          </div>
          <p style="color:var(--text-secondary); margin-top:0.6rem;">The venue is 18% below its forecast energy baseline and transit emissions are trending down.</p>
        </div>
      </div>
    `;

    // Bind event delegation for dropdown simulation trigger
    const select = $('#scenario-select', container);
    if (select) {
      select.addEventListener('change', (e) => {
        DECISION_ENGINE.applyScenario(e.target.value);
      });
    }
  }
};

export default DASHBOARD;
