/**
 * @fileoverview Emergency Decision Center view. Provides instant incident reporting and evacuation routes.
 */

import { STATE } from '../js/state.js';
import { $, escapeHTML } from '../js/utils.js';

export const EMERGENCY = {
  /**
   * Initializes listeners to active scenarios to show evacuation messages.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
  },

  /**
   * Main render call for Emergency Decision Center.
   */
  render() {
    const container = $('#view-emergency');
    if (!container) return;

    const scenario = STATE.get('activeScenario') || 'none';
    const incidents = STATE.get('incidents') || [];

    let activeAlertHtml = '';
    if (scenario !== 'none') {
      activeAlertHtml = `
        <div class="card alert-pulse" style="border-left:5px solid var(--fifa-red); background-color:var(--fifa-red-glow); margin-bottom:1.5rem;">
          <h2 style="color:#fff;"><i class="fas fa-exclamation-triangle"></i> EMERGENCY PROTOCOL ACTIVATED</h2>
          <p style="font-size:0.9rem; margin-top:8px;">
            The stadium system is currently responding to a **${scenario.replace('_', ' ').toUpperCase()}** emergency.
            Elevators should NOT be used. Direct spectator flows to closest ground-level evacuation ramps.
          </p>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(255,255,255,1)); border-left:4px solid var(--danger-color);">
        <div class="section-header">
          <div>
            <p class="eyebrow">Incident Command</p>
            <h2 style="margin-top:0.25rem;">Emergency Decision Center</h2>
            <p style="color:var(--text-secondary); margin-top:0.3rem;">Rapid incident submission and automated evacuation routing advice.</p>
          </div>
          <span class="status-badge status-emergency"><i class="fas fa-bullhorn"></i> Active response</span>
        </div>
      </div>

      ${activeAlertHtml}

      <div class="dashboard-grid">
        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <div class="section-header">
            <h2><i class="fas fa-running" style="color:var(--fifa-red);"></i> Evacuation Guidance</h2>
            <span class="status-badge status-success">Ready</span>
          </div>
          <div style="border-left:3px solid var(--accent-color); padding-left:12px; font-size:0.9rem;">
            <strong>Immediate Exits:</strong>
            <p style="color:var(--text-secondary); margin-top:4px;">All Gates (A, B, C, D) have auto-unlocked. Spectators must walk toward the closest exit gate.</p>
          </div>
          <div style="border-left:3px solid var(--accent-color); padding-left:12px; font-size:0.9rem;">
            <strong>Medical Support:</strong>
            <p style="color:var(--text-secondary); margin-top:4px;">First Aid shelters are active near Gate A (North) and Gate B (East).</p>
          </div>
          <div style="border-left:3px solid var(--accent-color); padding-left:12px; font-size:0.9rem;">
            <strong>Wheelchair Evac Route:</strong>
            <p style="color:var(--text-secondary); margin-top:4px;">Use step-free egress pathways out Gate D (West). Avoid utilizing lift towers if power warning indicators are red.</p>
          </div>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <div class="section-header">
            <h2><i class="fas fa-bullhorn" style="color:var(--accent-color);"></i> Rapid Incident Dispatch</h2>
            <span class="status-badge status-warning">Priority</span>
          </div>
          
          <form id="emergency-report-form" style="display:flex; flex-direction:column; gap:1rem;">
            <div class="form-group">
              <label for="inc-type">Type of Incident:</label>
              <select id="inc-type" class="btn btn-secondary" style="width:100%; text-align:left;" aria-required="true">
                <option value="medical">Medical emergency</option>
                <option value="security">Security disruption / Altercation</option>
                <option value="crowd">Crowd density pressure / Obstruction</option>
              </select>
            </div>

            <div class="form-group">
              <label for="inc-loc">Location (Gate or Stand Sector):</label>
              <input type="text" id="inc-loc" placeholder="e.g. Sector S - Row 4" required aria-required="true">
            </div>

            <div class="form-group">
              <label for="inc-desc">Description:</label>
              <textarea id="inc-desc" style="min-height:90px; resize:vertical;" placeholder="Enter event summary here..." required aria-required="true"></textarea>
            </div>

            <button type="submit" class="btn btn-danger" style="width:100%; justify-content:center;"><i class="fas fa-paper-plane"></i> Dispatch Emergency Alert</button>
          </form>
        </div>
      </div>
    `;

    // Bind form validation triggers
    this.bindEmergencyForm();
  },

  /**
   * Binds submission validation handlers.
   */
  bindEmergencyForm() {
    const form = $('#emergency-report-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const type = $('#inc-type').value;
      const loc = $('#inc-loc').value;
      const desc = $('#inc-desc').value;

      if (!loc || !desc) return;

      // Add to global state
      const list = STATE.get('incidents') || [];
      const newInc = {
        id: `INC-${100 + list.length + 1}`,
        type: type,
        location: loc,
        description: desc,
        time: new Date().toLocaleTimeString()
      };

      list.push(newInc);
      STATE.set('incidents', [...list]);

      // Fire toast
      if (window.toastNotification) {
        window.toastNotification('Emergency Sent', `Dispatched responder units to ${escapeHTML(loc)}.`, 'critical');
      }

      // Reset form fields
      form.reset();
      this.render();
    });
  }
};

export default EMERGENCY;
