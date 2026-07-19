/**
 * @fileoverview Main Landing & Operations Dashboard view module.
 * Serves as the central command surface for tournament organizers, venue managers, and transport teams.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { DECISION_ENGINE } from '../assistant/decisionEngine.js';
import { RECOMMENDATION_ENGINE } from '../assistant/recommendations.js';
import { $, escapeHTML, getRiskProfile } from '../js/utils.js';
import { renderKPICard, renderStatusBadge, renderAIInsightBanner } from '../js/components.js';
import { buildOperationalSnapshot, buildOperationalHeadline, buildPredictiveAnalytics } from '../js/operationalAnalytics.js';

export const DASHBOARD = {
  /**
   * Initializes the dashboard template structure and subscribes to state variables.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
    STATE.subscribe('gates', () => this.render());
    STATE.subscribe('incidents', () => this.render());
    STATE.subscribe('recommendations', () => this.render());
    STATE.subscribe('timeline', () => this.render());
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
    const incidents = STATE.get('incidents') || [];
    const staffing = CONSTANTS.STAFFING_SUMMARY;
    const weather = CONSTANTS.WEATHER_FORECAST;
    const sustain = STATE.get('sustainability') || {};
    const transport = STATE.get('transport') || [];

    // Calculate dynamic values
    const totalCongestion = gates.reduce((sum, g) => sum + g.congestion, 0);
    const avgCongestion = gates.length ? totalCongestion / gates.length : 0;
    const riskProfile = getRiskProfile(avgCongestion);
    const analyticsSnapshot = buildOperationalSnapshot({ activeScenario: scenario, gates, incidents, transport, sustainability: sustain, recommendations: [] });

    const activeIncidentsCount = incidents.length;
    const transportDelayed = transport.some(t => t.status === 'delayed');
    const parkingAvg = CONSTANTS.PARKING_DECK_STATUS.reduce((sum, d) => sum + d.loadPct, 0) / CONSTANTS.PARKING_DECK_STATUS.length;

    // AI recommendations for the Dashboard — prefer live AI outputs from STATE.recommendations
    const stateRecs = STATE.get('recommendations') || [];
    let recsHtml = '';

    if (stateRecs.length > 0) {
      stateRecs.forEach(r => {
        recsHtml += renderAIInsightBanner(r.title, r.desc, r.priority, r.reasoning || r.desc || 'AI generated recommendation');
      });
    } else {
      // Fallback to legacy recommendation engine
      const reps = RECOMMENDATION_ENGINE.generate('dashboard');
      reps.forEach(r => { recsHtml += renderAIInsightBanner(r.title, r.desc, r.priority, r.reasoning); });
    }

    // Parse active alert banner
    let alertBannerHtml = '';
    if (scenario !== 'none') {
      alertBannerHtml = `
        <div class="card alert-pulse" style="border-left: 5px solid var(--fifa-red); background-color: rgba(239, 68, 68, 0.05); padding: 1rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 12px; justify-content: space-between;">
          <div style="display:flex; align-items:center; gap:10px;">
            <i class="fas fa-exclamation-triangle" style="color:var(--fifa-red); font-size:1.4rem;"></i>
            <div>
              <strong style="color:var(--fifa-red); display:block; font-size:0.95rem;">CRITICAL EVENT PROPAGATION ACTIVE</strong>
              <span style="font-size:0.85rem; color:var(--text-primary);">Simulation: ${scenario.replace('_', ' ').toUpperCase()} has altered gate loads, transport schedules, and volunteer tasks.</span>
            </div>
          </div>
          <button class="btn btn-secondary" id="btn-clear-scenario" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;"><i class="fas fa-undo"></i> Reset State</button>
        </div>
      `;
    }

    container.innerHTML = `
      <!-- Active Incident/Scenario Banner -->
      ${alertBannerHtml}

      <!-- Match Info Hero Card -->
      <div class="card" style="background: linear-gradient(135deg, rgba(0, 87, 184, 0.04) 0%, rgba(255,255,255,1) 100%); border-left: 4px solid var(--primary-color); padding: 1.25rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:1.5rem; flex-wrap:wrap;">
          <div>
            <p class="eyebrow" style="margin-bottom:0.2rem;"><i class="fas fa-trophy"></i> FIFA World Cup 2026 • Live Venue Operations</p>
            <h2 style="font-size:1.75rem; margin:0.15rem 0 0.3rem; letter-spacing: -0.02em;">
              ${escapeHTML(match.home)} <span style="color:var(--text-secondary); font-weight:500;">vs</span> ${escapeHTML(match.away)}
            </h2>
            <p style="color:var(--text-secondary); font-size:0.9rem;">
              <i class="fas fa-map-marker-alt"></i> ${escapeHTML(match.venue)} • <i class="far fa-calendar"></i> ${escapeHTML(match.date)} • <i class="far fa-clock"></i> ${escapeHTML(match.time)}
            </p>
            <p style="margin-top:0.45rem; color:var(--primary-color); font-size:0.88rem; font-weight:700;">
              <i class="fas fa-brain"></i> ${escapeHTML(buildOperationalHeadline({ activeScenario: scenario, gates, incidents, transport, sustainability: sustain, recommendations: [] }))}
            </p>
          </div>
          <div style="display:flex; gap:0.6rem; flex-wrap:wrap; align-items:center;">
            ${renderStatusBadge('Live Stadium Command', 'online')}
            ${renderStatusBadge(activeIncidentsCount > 0 ? `${activeIncidentsCount} Incidents` : 'Operational Nominal', activeIncidentsCount > 0 ? 'emergency' : 'success')}
            <label for="scenario-select" style="font-size:0.88rem; font-weight:700; margin-left:8px;">Active Scenario:</label>
            <select id="scenario-select" class="btn btn-secondary" style="padding:0.45rem 0.8rem; font-size:0.85rem;" aria-label="Trigger simulated scenario">
              <option value="none" ${scenario === 'none' ? 'selected' : ''}>Standard Conditions</option>
              <option value="metro_delay" ${scenario === 'metro_delay' ? 'selected' : ''}>Metro Delay</option>
              <option value="gate_closure" ${scenario === 'gate_closure' ? 'selected' : ''}>Gate C Closure</option>
              <option value="rain" ${scenario === 'rain' ? 'selected' : ''}>Heavy Rain Advisory</option>
              <option value="power_outage" ${scenario === 'power_outage' ? 'selected' : ''}>Power Failure (Sector E)</option>
              <option value="crowd_surge" ${scenario === 'crowd_surge' ? 'selected' : ''}>Crowd Surge (Gate A)</option>
              <option value="medical_emergency" ${scenario === 'medical_emergency' ? 'selected' : ''}>Medical Emergency</option>
            </select>
          </div>
        </div>
      </div>

      <!-- KPI Grid Section -->
      <div class="kpi-grid" style="margin-top: 1rem;">
        ${renderKPICard({
          title: 'Crowd Density Risk',
          value: `${Math.round(avgCongestion * 100)}%`,
          trend: riskProfile.text,
          trendDirection: avgCongestion > 0.6 ? 'down' : 'up',
          icon: 'fa-users',
          badgeText: `${gates.reduce((sum, g) => sum + g.spectators, 0).toLocaleString()} Spectators`,
          badgeType: riskProfile.className.split('-')[1],
          progressPct: avgCongestion * 100
        })}
        ${renderKPICard({
          title: 'Transport Efficacy',
          value: transportDelayed ? '84%' : '94%',
          trend: transportDelayed ? 'Metro Delay Affecting Flow' : 'On-Time Shuttles Operating',
          trendDirection: transportDelayed ? 'down' : 'up',
          icon: 'fa-bus',
          badgeText: transportDelayed ? 'Delayed Status' : 'Nominal Pacing',
          badgeType: transportDelayed ? 'offline' : 'success',
          progressPct: transportDelayed ? 84 : 94
        })}
        ${renderKPICard({
          title: 'Parking Deck Load',
          value: `${Math.round(parkingAvg)}%`,
          trend: parkingAvg > 85 ? 'Deck A & D Nearing Capacity' : 'Available Spaces in Deck C',
          trendDirection: parkingAvg > 85 ? 'down' : 'neutral',
          icon: 'fa-parking',
          badgeText: parkingAvg > 85 ? 'Peak Watch' : 'Available Slots',
          badgeType: parkingAvg > 85 ? 'warning' : 'success',
          progressPct: parkingAvg
        })}
        ${renderKPICard({
          title: 'Security Roster',
          value: `${staffing.securityTeamsActive} Patrols`,
          trend: activeIncidentsCount > 0 ? 'Deploying Contingency Units' : 'Standard Watch Coverage',
          trendDirection: activeIncidentsCount > 0 ? 'down' : 'up',
          icon: 'fa-shield-alt',
          badgeText: activeIncidentsCount > 0 ? 'Active Incidents' : 'Secure Posture',
          badgeType: activeIncidentsCount > 0 ? 'emergency' : 'success',
          progressPct: 90
        })}
        ${renderKPICard({
          title: 'Grid Power Saved',
          value: `-${sustain.electricity_saved_pct}%`,
          trend: `${sustain.electricity_kwh.toLocaleString()} kWh Drawn`,
          trendDirection: 'up',
          icon: 'fa-bolt',
          badgeText: 'Eco Mode Active',
          badgeType: 'success',
          progressPct: 82
        })}
        ${renderKPICard({
          title: 'Sensory Support',
          value: '4 Requests',
          trend: 'Sensory rooms fully staffed',
          trendDirection: 'neutral',
          icon: 'fa-wheelchair',
          badgeText: 'Mobility Active',
          badgeType: 'success',
          progressPct: 75
        })}
      </div>

      <!-- Core Operations Dashboard Content -->
      <div class="dashboard-grid" style="margin-top: 1rem;">
        
        <!-- Left Side: Live Charts & Summaries -->
        <div style="display:flex; flex-direction:column; gap:1rem;">
          
          <!-- Live SVG Chart -->
          <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
            <div class="section-header">
              <h2><i class="fas fa-chart-line" style="color:var(--primary-color);"></i> Live Spectator Ingress Rate</h2>
              ${renderStatusBadge('Realtime Scanning Flow', 'success')}
            </div>
            <div style="height:150px; width:100%; display:flex; align-items:flex-end;">
              <svg viewBox="0 0 400 150" style="width:100%; height:100%;">
                <line x1="10" y1="120" x2="390" y2="120" stroke="var(--border-color)" stroke-width="1" />
                <line x1="10" y1="80" x2="390" y2="80" stroke="var(--border-color)" stroke-width="1" stroke-dasharray="3 3" />
                <line x1="10" y1="40" x2="390" y2="40" stroke="var(--border-color)" stroke-width="1" stroke-dasharray="3 3" />
                
                <path d="M 10 120 Q 50 110 90 90 T 170 50 T 250 20 T 330 60 T 390 120" fill="none" stroke="var(--primary-color)" stroke-width="3" />
                <path d="M 10 120 Q 50 110 90 90 T 170 50 T 250 20 T 330 60 T 390 120 L 390 120 L 10 120 Z" fill="rgba(0, 87, 184, 0.05)" />
                
                <circle cx="90" cy="90" r="4" fill="var(--primary-color)" />
                <circle cx="170" cy="50" r="4" fill="var(--primary-color)" />
                <circle cx="250" cy="20" r="4" fill="var(--fifa-red)" />
                <circle cx="330" cy="60" r="4" fill="var(--primary-color)" />
                
                <text x="90" y="105" text-anchor="middle" font-size="8" fill="var(--text-secondary)">17:00</text>
                <text x="170" y="65" text-anchor="middle" font-size="8" fill="var(--text-secondary)">18:00</text>
                <text x="250" y="35" text-anchor="middle" font-size="8" fill="var(--text-secondary)">19:00 (Peak)</text>
                <text x="330" y="75" text-anchor="middle" font-size="8" fill="var(--text-secondary)">20:00</text>
              </svg>
            </div>
            <div style="font-size:0.82rem; color:var(--text-secondary); text-align:center;">
              Ticketing ingress peaked at 19:00 with average scanning flows reaching 1,450 scans per minute.
            </div>
          </div>

          <!-- Quick Action Controls & Status -->
          <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
            <div class="section-header">
              <h2><i class="fas fa-sliders-h" style="color:var(--primary-color);"></i> Rapid Dispatch & Operational Overrides</h2>
              <span class="status-badge status-online">Control Hub</span>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <a href="#emergency" class="btn" style="flex:1; min-width:140px;"><i class="fas fa-plus-circle"></i> Log Emergency Incident</a>
              <a href="#volunteer" class="btn btn-secondary" style="flex:1; min-width:140px;"><i class="fas fa-user-plus"></i> Dispatch Volunteer Crew</a>
              <a href="#transport" class="btn btn-secondary" style="flex:1; min-width:140px;"><i class="fas fa-sync"></i> Re-optimize Transit Routes</a>
              <button class="btn btn-secondary" id="btn-toggle-broadcasting" style="flex:1; min-width:140px;"><i class="fas fa-broadcast-tower"></i> Sync Media Feed</button>
            </div>
          </div>

          <!-- Transport Overview & Parking Table -->
          <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
            <div class="section-header">
              <h2><i class="fas fa-bus-alt" style="color:var(--primary-color);"></i> Transit Pacing & Parking Allocations</h2>
              ${renderStatusBadge('Multi-Modal Efficacy', transportDelayed ? 'warning' : 'success')}
            </div>
            <div style="overflow-x:auto;">
              <table style="width:100%; border-collapse:collapse; font-size:0.88rem;">
                <thead>
                  <tr style="border-bottom: 2px solid var(--border-color); color: var(--text-secondary); text-align: left;">
                    <th style="padding: 8px;">Transit System</th>
                    <th style="padding: 8px;">Operational status</th>
                    <th style="padding: 8px;">Pacing wait</th>
                    <th style="padding: 8px;">Carbon Offset</th>
                  </tr>
                </thead>
                <tbody>
                  ${transport.map(t => `
                    <tr style="border-bottom:1px solid var(--border-color);">
                      <td style="padding: 8px; font-weight:600;">${escapeHTML(t.name)}</td>
                      <td style="padding: 8px;">
                        ${renderStatusBadge(t.status.toUpperCase(), t.status === 'delayed' ? 'offline' : 'success')}
                      </td>
                      <td style="padding: 8px;">${t.timeMin} mins</td>
                      <td style="padding: 8px; color:var(--accent-color); font-weight:600;"><i class="fas fa-leaf"></i> ${t.emissionsKg.toFixed(2)} kg CO2</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        <!-- Right Side: AI Summary & Alert Logs -->
        <div style="display:flex; flex-direction:column; gap:1rem;">
          
          <!-- AI Action Summary -->
          <div class="card" style="display:flex; flex-direction:column; gap:1.2rem; background: linear-gradient(135deg, rgba(16, 185, 129, 0.03) 0%, rgba(255,255,255,1) 100%);">
            <div class="section-header">
              <h2><i class="fas fa-brain" style="color:var(--accent-color);"></i> AI Command Recommendations</h2>
              ${renderStatusBadge('GenAI Realtime', 'success')}
            </div>
            <div class="recommendation-list">
              ${recsHtml}
            </div>
          </div>

          <!-- Predictive Analytics Cards -->
          <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
            <div class="section-header">
              <h2><i class="fas fa-chart-area" style="color:var(--primary-color);"></i> Predictive Analytics</h2>
              ${renderStatusBadge('Forecast (AI)', 'success')}
            </div>
            <div style="display:flex; flex-direction:column; gap:8px; font-size:0.88rem;">
              ${(() => {
                const preds = buildPredictiveAnalytics({ gates, transport });
                const topGate = preds.gatePredictions && preds.gatePredictions.length ? preds.gatePredictions.sort((a,b) => b.predictedQueue - a.predictedQueue)[0] : null;
                return `
                  <div style="display:flex; justify-content:space-between;"><span>Avg Predicted Queue</span><strong>${preds.avgPredictedQueue}</strong></div>
                  <div style="display:flex; justify-content:space-between;"><span>Overall Confidence</span><strong>${preds.overallConfidencePercent}%</strong></div>
                  <div style="border-top:1px solid var(--border-color); padding-top:6px;">
                    <small style="color:var(--text-secondary);">Top Predicted Pressure Point</small>
                    <div style="font-weight:700; margin-top:4px;">${topGate ? topGate.gateName + ' — ' + topGate.predictedQueue + ' people' : 'No pressure predicted'}</div>
                  </div>
                `;
              })()}
            </div>
          </div>

          <!-- Live Operational Timeline -->
          <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
            <div class="section-header">
              <h2><i class="fas fa-stream" style="color:var(--primary-color);"></i> Live Operational Timeline</h2>
              ${renderStatusBadge('AI Timeline', 'success')}
            </div>
            <div style="display:flex; flex-direction:column; gap:8px; max-height:240px; overflow:auto; font-size:0.88rem;">
              ${(() => {
                const timeline = STATE.get('timeline') || [];
                if (timeline.length === 0) return '<div style="color:var(--text-secondary);">No timeline events yet.</div>';
                return timeline.slice(-12).reverse().map(ev => `
                  <div style="display:flex; gap:8px; align-items:flex-start;">
                    <div style="width:56px; text-align:right; color:var(--text-secondary); font-size:0.8rem;">${ev.timeLabel}</div>
                    <div style="flex:1;">
                      <div style="font-weight:700;">${escapeHTML(ev.headline)}</div>
                      <div style="color:var(--text-secondary); font-size:0.85rem;">${escapeHTML((ev.details && ev.details.recommendation && ev.details.recommendation.reasoning) || '')}</div>
                    </div>
                  </div>
                `).join('');
              })()}
            </div>
          </div>

          <!-- Weather Intelligence Box -->
          <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
            <div class="section-header">
              <h2><i class="fas fa-cloud-sun" style="color:var(--primary-color);"></i> Weather Response Center</h2>
              ${renderStatusBadge(scenario === 'rain' ? 'Rain Alert Active' : 'Clear Skies', scenario === 'rain' ? 'offline' : 'success')}
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:0.85rem;">
              <div style="border-bottom:1px solid var(--border-color); padding-bottom:5px;">
                <span>Ambient Temp:</span> <strong style="float:right;">${weather.tempC}°C</strong>
              </div>
              <div style="border-bottom:1px solid var(--border-color); padding-bottom:5px;">
                <span>Rain Probability:</span> <strong style="float:right;">${scenario === 'rain' ? '100%' : `${Math.round(weather.rainProbability * 100)}%`}</strong>
              </div>
              <div style="border-bottom:1px solid var(--border-color); padding-bottom:5px;">
                <span>Humidity:</span> <strong style="float:right;">${weather.humidity}%</strong>
              </div>
              <div style="border-bottom:1px solid var(--border-color); padding-bottom:5px;">
                <span>Wind Speed:</span> <strong style="float:right;">${scenario === 'rain' ? '42 kph' : `${weather.windKph} kph`}</strong>
              </div>
            </div>
            <div style="font-size:0.8rem; background:rgba(0, 87, 184, 0.03); padding:8px; border-radius:var(--border-radius-sm); border:1px solid var(--border-color);">
              <strong>SOP Trigger:</strong> ${scenario === 'rain' ? 'Roof closure sequence completed. Ingress routes redirected indoors.' : 'Standard open rooftop profile active. Normal corridor flow.'}
            </div>
          </div>

          <!-- Staffing Coverage Details -->
          <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
            <div class="section-header">
              <h2><i class="fas fa-users-cog" style="color:var(--primary-color);"></i> Staffing & Volunteer Roster</h2>
              ${renderStatusBadge('Roster Synced', 'success')}
            </div>
            <div style="display:flex; flex-direction:column; gap:10px; font-size:0.88rem;">
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-color); padding-bottom:5px;">
                <span>Volunteers Assigned / Coverage:</span>
                <strong>${staffing.volunteersAssigned} / ${staffing.volunteersAvailable + staffing.volunteersAssigned}</strong>
              </div>
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-color); padding-bottom:5px;">
                <span>Medical Response Units:</span>
                <strong style="color:var(--primary-color);">${staffing.medicalTeamsActive} Active squads</strong>
              </div>
              <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-color); padding-bottom:5px;">
                <span>Security Patrol Units:</span>
                <strong style="color:var(--primary-color);">${staffing.securityTeamsActive} Stationed</strong>
              </div>
            </div>
          </div>

        </div>
      </div>
    `;

    // Bind event delegation for dynamic selections
    const select = $('#scenario-select', container);
    if (select) {
      select.addEventListener('change', (e) => {
        DECISION_ENGINE.applyScenario(e.target.value);
      });
    }

    const resetBtn = $('#btn-clear-scenario', container);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        DECISION_ENGINE.applyScenario('none');
      });
    }

    const broadcastBtn = $('#btn-toggle-broadcasting', container);
    if (broadcastBtn) {
      broadcastBtn.addEventListener('click', () => {
        if (window.toastNotification) {
          window.toastNotification('Broadcast Sync Complete', 'Media and satellite transmission channels successfully synchronized with AT&T stadium operations.', 'success');
        }
      });
    }
  }
};

export default DASHBOARD;
