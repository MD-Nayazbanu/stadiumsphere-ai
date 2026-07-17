/**
 * @fileoverview Crowd Intelligence view. Renders Canvas heatmaps and tracks queues.
 */

import { STATE } from '../js/state.js';
import { $, escapeHTML } from '../js/utils.js';

export const CROWD = {
  heatmapTimeout: null,

  /**
   * Initializes the crowd intelligence module and hooks into state observers.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
  },

  /**
   * Main render call for Crowd Intelligence.
   */
  render() {
    const container = $('#view-crowd');
    if (!container) return;

    const gates = STATE.get('gates') || [];
    const scenario = STATE.get('activeScenario') || 'none';

    // Calculate queue lengths based on congestion values
    let waitText = '';
    gates.forEach(g => {
      const waitTime = Math.round(g.congestion * 35);
      const riskBadge = g.congestion > 0.6 
        ? '<span class="status-badge status-offline">High queue</span>'
        : '<span class="status-badge status-online">Normal flow</span>';

      waitText += `
        <tr style="border-bottom:1px solid var(--border-color);">
          <td style="padding:10px 0;"><strong>Gate ${escapeHTML(g.id)}</strong></td>
          <td style="padding:10px 0;">${escapeHTML(g.name)}</td>
          <td style="padding:10px 0;">${waitTime} mins</td>
          <td style="padding:10px 0;">${riskBadge}</td>
        </tr>
      `;
    });

    container.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(0, 87, 184, 0.06), rgba(255,255,255,1)); border-left:4px solid var(--primary-color);">
        <div class="section-header">
          <div>
            <p class="eyebrow">Crowd Operations</p>
            <h2 style="margin-top:0.25rem;">Crowd Intelligence & Density Maps</h2>
            <p style="color:var(--text-secondary); margin-top:0.3rem;">Monitor live seating densities and predict ingress bottlenecks with a venue-wide view.</p>
          </div>
          <span class="status-badge status-online"><i class="fas fa-fire"></i> Live</span>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <div class="section-header">
            <h2><i class="fas fa-fire" style="color:var(--fifa-red);"></i> Live Heatmap</h2>
            <span class="status-badge status-warning">Peak watch</span>
          </div>
          <div class="interactive-container" style="height:350px;">
            <canvas id="crowd-canvas" width="500" height="330" style="width:100%; height:100%; border-radius:var(--border-radius-md);"></canvas>
          </div>
          <span style="font-size:0.8rem; color:var(--text-secondary); text-align:center;">
            Thermal hotspots show dense spectator clusters matching seat scanning rates.
          </span>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <div class="section-header">
            <h2><i class="fas fa-hourglass-half" style="color:var(--accent-color);"></i> Queue Duration Estimates</h2>
            <span class="status-badge status-success">Predictive</span>
          </div>
          <table style="width:100%; border-collapse:collapse; text-align:left; font-size:0.9rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-color); color:var(--text-secondary);">
                <th style="padding-bottom:10px;">Gate</th>
                <th style="padding-bottom:10px;">Quadrant</th>
                <th style="padding-bottom:10px;">Queue Time</th>
                <th style="padding-bottom:10px;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${waitText}
            </tbody>
          </table>

          <div class="empty-state" style="text-align:left;">
            <strong><i class="fas fa-brain" style="color:var(--accent-color);"></i> Crowd Congestion Prediction</strong>
            <p style="margin-top:0.4rem;">
              ${scenario === 'crowd_surge' 
                ? 'CRITICAL WARNING: Gate A ingress rates are matching critical crowd capacity thresholds. Implement SOP-072 immediate zebra queuing.' 
                : 'Current ticket scanning flow model predicts nominal exit egress times of 12 minutes post-match.'}
            </p>
          </div>
        </div>
      </div>
    `;

    // Initialize Canvas rendering
    if (this.heatmapTimeout) clearTimeout(this.heatmapTimeout);
    this.heatmapTimeout = setTimeout(() => this.drawHeatmap(), 100);
  },

  /**
   * Draws a glowing crowd thermal overlay using Canvas context.
   */
  drawHeatmap() {
    const canvas = $('#crowd-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw stadium background wireframe
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 110, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 70, 0, Math.PI * 2);
    ctx.stroke();

    // Heat points definitions
    const gates = STATE.get('gates') || [];
    const points = [];

    // Inject hot points centered at gates depending on their congestion
    gates.forEach(g => {
      let x = 250;
      let y = 165;
      if (g.id === 'A') { x = 250; y = 50; }
      if (g.id === 'B') { x = 440; y = 165; }
      if (g.id === 'C') { x = 250; y = 280; }
      if (g.id === 'D') { x = 60; y = 165; }
      
      points.push({
        x: x,
        y: y,
        intensity: g.congestion * 60,
        radius: 35 + (g.congestion * 30)
      });
    });

    // Add extra random crowd clusters in the seating stand
    points.push({ x: 250, y: 110, intensity: 45, radius: 45 }); // North stand
    points.push({ x: 370, y: 165, intensity: 50, radius: 45 }); // East stand
    points.push({ x: 130, y: 165, intensity: 35, radius: 40 }); // West stand

    // Draw thermal points
    points.forEach(p => {
      const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius);
      
      // Determine colors based on intensity
      let colorStop = 'rgba(16, 185, 129, ';
      if (p.intensity > 45) {
        colorStop = 'rgba(225, 29, 72, '; // Red warning
      } else if (p.intensity > 25) {
        colorStop = 'rgba(245, 158, 11, '; // Amber warning
      }
      
      grad.addColorStop(0, `${colorStop}0.65)`);
      grad.addColorStop(0.5, `${colorStop}0.3)`);
      grad.addColorStop(1, `${colorStop}0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }
};

export default CROWD;
