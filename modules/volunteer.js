/**
 * @fileoverview Volunteer SOP Drill Assistant. Generates checklist routines for security, medical, and crowd incidents.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { $, escapeHTML } from '../js/utils.js';
import { generateVolunteerMissions } from '../services/volunteerAI.js';

export const VOLUNTEER = {
  /**
   * Listens to active simulation adjustments to update SOP choices.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
    STATE.subscribe('volunteerMissions', () => this.renderMissionsPanel());
  },

  /**
   * Main render call for Volunteer view.
   */
  render() {
    const container = $('#view-volunteer');
    if (!container) return;

    const currentState = {
      gates: STATE.get('gates'),
      incidents: STATE.get('incidents'),
      transport: STATE.get('transport'),
      activeScenario: STATE.get('activeScenario')
    };
    generateVolunteerMissions(currentState);

    const activeScenario = STATE.get('activeScenario') || 'none';
    const sops = CONSTANTS.SOP_TEMPLATES;

    // Resolve SOP based on scenario
    let targetSopKey = 'lost_child'; // Default selectable view
    if (activeScenario === 'metro_delay' || activeScenario === 'crowd_surge') {
      targetSopKey = 'crowd_surge';
    } else if (activeScenario === 'power_outage') {
      targetSopKey = 'power_failure';
    } else if (activeScenario === 'medical_emergency') {
      targetSopKey = 'medical_emergency';
    }

    const currentSop = sops[targetSopKey] || sops.lost_child;

    let checklistHtml = '';
    currentSop.steps.forEach((step, idx) => {
      checklistHtml += `
        <label style="display:flex; align-items:flex-start; gap:10px; cursor:pointer; font-size:0.95rem; border-bottom:1px solid var(--border-color); padding: 8px 0;">
          <input type="checkbox" style="width:18px; height:18px; accent-color:var(--accent-color); margin-top:2px;">
          <span>${escapeHTML(step)}</span>
        </label>
      `;
    });

    container.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(16, 185, 129, 0.07), rgba(255,255,255,1)); border-left:4px solid var(--accent-color);">
        <div class="section-header">
          <div>
            <p class="eyebrow">Volunteer Command</p>
            <h2 style="margin-top:0.25rem;">Volunteer AI SOP Assistant</h2>
            <p style="color:var(--text-secondary); margin-top:0.3rem;">Generate and execute Standard Operating Procedures (SOPs) based on live emergencies.</p>
          </div>
          <span class="status-badge status-success"><i class="fas fa-clipboard-list"></i> Ready</span>
        </div>
      </div>

      <div class="dashboard-grid" style="grid-template-columns: 1fr 2fr;">
        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <div class="section-header">
            <h2><i class="fas fa-list-ul" style="color:var(--accent-color);"></i> Drill Templates</h2>
            <span class="status-badge status-online">Select</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <button class="btn btn-secondary btn-sop-select ${targetSopKey === 'lost_child' ? 'active' : ''}" style="width:100%; text-align:left;" data-sop="lost_child">Lost Child (SOP-011)</button>
            <button class="btn btn-secondary btn-sop-select ${targetSopKey === 'medical_emergency' ? 'active' : ''}" style="width:100%; text-align:left;" data-sop="medical_emergency">Medical Distress (SOP-024)</button>
            <button class="btn btn-secondary btn-sop-select ${targetSopKey === 'power_failure' ? 'active' : ''}" style="width:100%; text-align:left;" data-sop="power_failure">Power Failure (SOP-044)</button>
            <button class="btn btn-secondary btn-sop-select ${targetSopKey === 'crowd_surge' ? 'active' : ''}" style="width:100%; text-align:left;" data-sop="crowd_surge">Crowd Surge (SOP-072)</button>
            <button class="btn btn-secondary btn-sop-select ${targetSopKey === 'fire' ? 'active' : ''}" style="width:100%; text-align:left;" data-sop="fire">Fire Evacuation (SOP-099)</button>
          </div>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
            <div>
              <span class="status-badge" style="background-color:rgba(225,29,72,0.15); color:var(--fifa-red); border-color:var(--fifa-red); font-weight:700; font-size:0.75rem;">
                PRIORITY: ${currentSop.priority}
              </span>
              <h2 style="margin:5px 0 0 0; font-size:1.3rem;">${escapeHTML(currentSop.title)}</h2>
            </div>
            <button id="btn-sop-print" class="btn btn-secondary" style="padding:0.4rem 0.8rem; font-size:0.85rem;"><i class="fas fa-print"></i> Print SOP</button>
          </div>

          <div style="display:flex; flex-direction:column; gap:12px;">
            ${checklistHtml}
          </div>

          <div style="font-size:0.8rem; color:var(--text-secondary); background-color:rgba(255,255,255,0.02); padding:10px; border-radius:var(--border-radius-sm); border:1px solid var(--border-color);">
            <strong>Incident Dispatch:</strong> Radio Command Sector A (Freq: 462.55 MHz) or contact Supervisor Desk.
          </div>
        </div>
      </div>

      <div class="card" id="volunteer-missions-panel" style="margin-top:1rem;">
        <div class="section-header" style="border-bottom:1px solid var(--border-color); padding-bottom:8px; margin-bottom:10px;">
          <h2><i class="fas fa-brain" style="color:var(--accent-color);"></i> AI-Generated Volunteer Missions</h2>
          <span class="status-badge status-success">GenAI Dispatch</span>
        </div>
        <div id="volunteer-missions-list" style="display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:10px;"></div>
      </div>
    `;

    this.bindSopEvents();
    this.renderMissionsPanel();
  },

  /**
   * Renders AI-generated volunteer mission cards from state.
   */
  renderMissionsPanel() {
    const list = $('#volunteer-missions-list');
    if (!list) return;

    const missions = STATE.get('volunteerMissions') || [];
    if (missions.length === 0) {
      list.innerHTML = '<p style="color:var(--text-secondary); font-size:0.9rem;">No active missions. Run a scenario simulation to generate AI dispatch tasks.</p>';
      return;
    }

    list.innerHTML = missions.map((m) => `
      <div class="card" style="border-left:4px solid var(--accent-color); padding:12px;">
        <strong>${escapeHTML(m.title)}</strong>
        <p style="font-size:0.85rem; margin:6px 0; color:var(--text-secondary);">${escapeHTML(m.reason)}</p>
        <div style="display:flex; justify-content:space-between; font-size:0.8rem;">
          <span class="status-badge">${escapeHTML(m.priority)}</span>
          <span>${m.estimatedDurationMin} min • ${m.confidencePercent}% confidence</span>
        </div>
      </div>
    `).join('');
  },

  /**
   * Binds template selection clicks.
   */
  bindSopEvents() {
    const container = $('#view-volunteer');
    if (!container) return;

    const buttons = container.querySelectorAll('.btn-sop-select');
    buttons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const sopKey = e.currentTarget.getAttribute('data-sop');
        this.renderSpecificSop(sopKey);
      });
    });

    const printBtn = $('#btn-sop-print', container);
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        window.print();
      });
    }
  },

  /**
   * Swaps check board layouts manually without modifying main state scenarios.
   * @param {string} sopKey - Target template name.
   */
  renderSpecificSop(sopKey) {
    const sops = CONSTANTS.SOP_TEMPLATES;
    const currentSop = sops[sopKey] || sops.lost_child;

    let checklistHtml = '';
    currentSop.steps.forEach((step) => {
      checklistHtml += `
        <label style="display:flex; align-items:flex-start; gap:10px; cursor:pointer; font-size:0.95rem; border-bottom:1px solid var(--border-color); padding: 8px 0;">
          <input type="checkbox" style="width:18px; height:18px; accent-color:var(--accent-color); margin-top:2px;">
          <span>${escapeHTML(step)}</span>
        </label>
      `;
    });

    // Update active highlight classes in template lists
    const container = $('#view-volunteer');
    const buttons = container.querySelectorAll('.btn-sop-select');
    buttons.forEach(btn => {
      if (btn.getAttribute('data-sop') === sopKey) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Re-draw checklist frame inside current DOM
    const board = container.querySelector('.card:last-child');
    if (board) {
      board.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
          <div>
            <span class="status-badge" style="background-color:rgba(225,29,72,0.15); color:var(--fifa-red); border-color:var(--fifa-red); font-weight:700; font-size:0.75rem;">
              PRIORITY: ${currentSop.priority}
            </span>
            <h2 style="margin:5px 0 0 0; font-size:1.3rem;">${escapeHTML(currentSop.title)}</h2>
          </div>
          <button id="btn-sop-print" class="btn btn-secondary" style="padding:0.4rem 0.8rem; font-size:0.85rem;"><i class="fas fa-print"></i> Print SOP</button>
        </div>

        <div style="display:flex; flex-direction:column; gap:12px;">
          ${checklistHtml}
        </div>

        <div style="font-size:0.8rem; color:var(--text-secondary); background-color:rgba(255,255,255,0.02); padding:10px; border-radius:var(--border-radius-sm); border:1px solid var(--border-color);">
          <strong>Incident Dispatch:</strong> Radio Command Sector A (Freq: 462.55 MHz) or contact Supervisor Desk.
        </div>
      `;
      
      const printBtn = $('#btn-sop-print', board);
      if (printBtn) {
        printBtn.addEventListener('click', () => {
          window.print();
        });
      }
    }
  }
};

export default VOLUNTEER;
