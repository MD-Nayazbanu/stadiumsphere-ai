/**
 * @fileoverview Crowd Intelligence and Queue Prediction view module.
 * Renders interactive canvas heatmaps, predicts ingress queues, and guides crowd load balancing.
 */

import { STATE } from '../js/state.js';
import { $, escapeHTML } from '../js/utils.js';
import { renderStatusBadge, renderAIInsightBanner } from '../js/components.js';
import { RECOMMENDATION_ENGINE } from '../assistant/recommendations.js';
import { predictQueueDuration } from '../js/operationalAnalytics.js';

export const CROWD = {
  heatmapTimeout: null,

  /**
   * Initializes the crowd intelligence module and hooks into active simulation changes.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
    STATE.subscribe('gates', () => this.render());
  },

  /**
   * Main render call for Crowd Intelligence.
   */
  render() {
    const container = $('#view-crowd');
    if (!container) return;

    const gates = STATE.get('gates') || [];
    const scenario = STATE.get('activeScenario') || 'none';

    // Build queue prediction table data
    let tableRows = '';
    gates.forEach(g => {
      // Dynamic queue forecasts
      const prediction = predictQueueDuration(g, scenario);
      const waitTime = prediction.waitMin;
      const spectators = g.spectators || 0;
      
      let statusClass = 'success';
      let statusText = 'Normal Flow';
      
      if (g.status === 'closed') {
        statusClass = 'offline';
        statusText = 'CLOSED';
      } else if (g.congestion > 0.8) {
        statusClass = 'offline';
        statusText = 'Critical Surge';
      } else if (g.congestion > 0.5) {
        statusClass = 'warning';
        statusText = 'Moderate Congestion';
      }

      tableRows += `
        <tr style="border-bottom:1px solid var(--border-color);">
          <td style="padding:10px 8px;"><strong>Gate ${escapeHTML(g.id)}</strong></td>
          <td style="padding:10px 8px;">${escapeHTML(g.name)}</td>
          <td style="padding:10px 8px; font-weight:700;">${spectators.toLocaleString()}</td>
          <td style="padding:10px 8px; color:${waitTime > 20 ? 'var(--danger-color)' : 'inherit'}; font-weight:700;">
            ${g.status === 'closed' ? '—' : `${waitTime} mins`}
          </td>
          <td style="padding:10px 8px;">${renderStatusBadge(statusText, statusClass)}</td>
          <td style="padding:10px 8px;">
            ${g.status === 'open' && g.congestion > 0.5 
              ? `<button class="btn btn-secondary btn-crowd-redirect" data-gate="${g.id}" style="padding:0.3rem 0.6rem; font-size:0.75rem;"><i class="fas fa-random"></i> Redirection</button>`
              : '—'}
          </td>
        </tr>
      `;
    });

    const reps = RECOMMENDATION_ENGINE.generate('crowd');
    let recsHtml = '';
    reps.forEach(r => {
      recsHtml += renderAIInsightBanner(r.title, r.desc, r.priority, r.reasoning);
    });

    container.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(0, 87, 184, 0.06), rgba(255,255,255,1)); border-left:4px solid var(--primary-color); margin-bottom: 1rem;">
        <div class="section-header">
          <div>
            <p class="eyebrow">Spectator Flow Management</p>
            <h2 style="margin-top:0.25rem;">Crowd Intelligence & Ingress Predictor</h2>
            <p style="color:var(--text-secondary); margin-top:0.3rem;">Predict ticket barrier queues, visualize stands thermal loads, and direct load-splitting.</p>
          </div>
          <span class="status-badge status-online"><i class="fas fa-fire"></i> Vector Feed Active</span>
        </div>
      </div>

      <div class="dashboard-grid">
        <!-- Interactive Heatmap Canvas Card -->
        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <div class="section-header" style="border-bottom:1px solid var(--border-color); padding-bottom:5px;">
            <h2><i class="fas fa-fire" style="color:var(--fifa-red);"></i> Live Heatmap (Seating Stand Occupancy)</h2>
            <span class="status-badge status-warning">Thermal Ingress</span>
          </div>
          <div class="interactive-container" style="height:330px; background:#161d2d; border-radius:var(--border-radius-md); padding:0;">
            <canvas id="crowd-canvas" width="500" height="330" style="width:100%; height:100%; border-radius:var(--border-radius-md);"></canvas>
          </div>
          <span style="font-size:0.8rem; color:var(--text-secondary); text-align:center;">
            Hotspots overlay ticket checks. Yellow and Red indicators flag zones exceeding comfort density.
          </span>
        </div>

        <!-- Predictor Table Card -->
        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <div class="section-header" style="border-bottom:1px solid var(--border-color); padding-bottom:5px;">
            <h2><i class="fas fa-hourglass-half" style="color:var(--primary-color);"></i> Queue Predicative Duration & Load Logs</h2>
            <span class="status-badge status-success">Predictive AI</span>
          </div>
          <div style="overflow-x:auto;">
            <table style="width:100%; border-collapse:collapse; text-align:left; font-size:0.85rem;">
              <thead>
                <tr style="border-bottom:2px solid var(--border-color); color:var(--text-secondary);">
                  <th style="padding:8px;">Gate</th>
                  <th style="padding:8px;">Quadrant</th>
                  <th style="padding:8px;">Live Ingress</th>
                  <th style="padding:8px;">Wait Time</th>
                  <th style="padding:8px;">Flow Rate</th>
                  <th style="padding:8px;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>
          </div>

          <!-- Ingress Forecast Summary -->
          <div style="background-color:rgba(0, 87, 184, 0.03); padding:10px; border-radius:var(--border-radius-sm); border:1px solid var(--border-color);">
            <strong style="font-size:0.9rem;"><i class="fas fa-brain" style="color:var(--primary-color);"></i> Dynamic Flow Analysis</strong>
            <p style="margin-top:0.4rem; font-size:0.85rem; line-height:1.4;">
              ${scenario === 'crowd_surge' 
                ? 'CRITICAL EXCEEDANCE: Gate A arrival speed has breached threshold. Dynamic rediversion to West stands recommended.' 
                : `Queue modeling indicates ${waitTime} minutes at the highest-load gate and a 11.4-minute egress clearance window post-final whistle.`}
            </p>
          </div>
        </div>
      </div>

      <!-- AI Insights Strip -->
      <div class="card" style="margin-top:1rem;">
        <div class="section-header" style="border-bottom:1px solid var(--border-color); padding-bottom:8px; margin-bottom:10px;">
          <h2><i class="fas fa-brain" style="color:var(--accent-color);"></i> AI Flow Ingress Recommendations</h2>
          ${renderStatusBadge('Suggested Action Plan', 'success')}
        </div>
        <div class="recommendation-list" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:10px;">
          ${recsHtml}
        </div>
      </div>
    `;

    // Bind dynamic redirects
    this.bindCrowdEvents();

    if (this.heatmapTimeout) clearTimeout(this.heatmapTimeout);
    this.heatmapTimeout = setTimeout(() => this.drawHeatmap(), 100);
  },

  /**
   * Binds redirect clicks inside the queue predictor table.
   */
  bindCrowdEvents() {
    const container = $('#view-crowd');
    if (!container) return;

    const redirectButtons = container.querySelectorAll('.btn-crowd-redirect');
    redirectButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const gate = e.currentTarget.getAttribute('data-gate');
        if (window.toastNotification) {
          window.toastNotification('Flow Diverted', `Display boards redirected 15% of inbound spectators from Gate ${gate} to Gate D.`, 'success');
        }
        
        // Simulative state mutation
        const gates = STATE.get('gates') || [];
        const target = gates.find(g => g.id === gate);
        const gateD = gates.find(g => g.id === 'D');
        if (target && gateD) {
          target.congestion = Math.max(0.15, target.congestion - 0.25);
          target.spectators = Math.max(1000, target.spectators - 3000);
          gateD.congestion = Math.min(1.0, gateD.congestion + 0.1);
          gateD.spectators += 3000;
          STATE.set('gates', [...gates]);
        }
      });
    });
  },

  /**
   * Draws a thermal crowd heatmap overlay on a 2D canvas context.
   */
  drawHeatmap() {
    const canvas = $('#crowd-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw pitch outline in canvas background
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 105, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 65, 0, Math.PI * 2);
    ctx.stroke();

    // Stadium center pitch
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(canvas.width / 2 - 50, canvas.height / 2 - 35, 100, 70);

    const gates = STATE.get('gates') || [];
    const points = [];

    // Map thermal vectors centering on active gates based on their real-time load
    gates.forEach(g => {
      let x = 250;
      let y = 165;
      
      if (g.id === 'A') { x = 250; y = 55; }
      else if (g.id === 'B') { x = 430; y = 165; }
      else if (g.id === 'C') { x = 250; y = 275; }
      else if (g.id === 'D') { x = 70; y = 165; }
      else if (g.id === 'E') { x = 370; y = 70; }

      points.push({
        x: x,
        y: y,
        intensity: g.congestion * 60,
        radius: 30 + (g.congestion * 35)
      });
    });

    // Add seating sector density indicators
    points.push({ x: 250, y: 110, intensity: 45, radius: 45 }); // North stand
    points.push({ x: 370, y: 165, intensity: 55, radius: 50 }); // East stand
    points.push({ x: 250, y: 220, intensity: 65, radius: 40 }); // South stand
    points.push({ x: 130, y: 165, intensity: 25, radius: 35 }); // West stand

    // Draw glow gradients
    points.forEach(p => {
      const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius);
      
      let colorStop = '16, 185, 129'; // Green (nominal)
      if (p.intensity > 50) {
        colorStop = '239, 68, 68'; // Red (critical)
      } else if (p.intensity > 30) {
        colorStop = '245, 158, 11'; // Amber (moderate)
      }

      grad.addColorStop(0, `rgba(${colorStop}, 0.7)`);
      grad.addColorStop(0.5, `rgba(${colorStop}, 0.25)`);
      grad.addColorStop(1, `rgba(${colorStop}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }
};

export default CROWD;
