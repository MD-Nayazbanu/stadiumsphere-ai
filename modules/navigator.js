/**
 * @fileoverview AI Stadium Navigator view module.
 * Renders digital twin stadium SVG, plots paths, and calculates walking times based on route profiles (VIP, Standard, Accessibility, Emergency).
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { $, escapeHTML } from '../js/utils.js';
import { renderStatusBadge, renderAIInsightBanner } from '../js/components.js';
import { RECOMMENDATION_ENGINE } from '../assistant/recommendations.js';

/**
 * Resolves the sector identifier from a seat token.
 * @param {string} seatValue - Seat identifier such as N24-A1.
 * @returns {string} Standard sector identifier.
 */
export function resolveSectorId(seatValue = '') {
  const targetSectorChar = String(seatValue).toUpperCase().trim().charAt(0);
  const sectorsList = ['N', 'E', 'S', 'W'];
  return sectorsList.includes(targetSectorChar) ? targetSectorChar : 'N';
}

/**
 * Builds a deterministic route plan object for the navigator module.
 * @param {string} gateId - Starting gate identifier.
 * @param {string} sectorId - Destination sector identifier.
 * @param {string} profile - Route profile mode.
 * @param {string} scenario - Active operational scenario.
 * @returns {{pathD: string, walkMin: number, descriptionText: string, strokeColor: string}} Route plan payload.
 */
export function buildRoutePlan(gateId = 'A', sectorId = 'N', profile = 'standard', scenario = 'none') {
  const gateCoords = {
    A: '300,70',
    B: '530,200',
    C: '300,330',
    D: '70,200',
    E: '450,70'
  };

  const sectorCoords = {
    N: '300,125',
    E: '425,200',
    S: '300,275',
    W: '175,200'
  };

  const start = gateCoords[gateId] || gateCoords.A;
  const end = sectorCoords[sectorId] || sectorCoords.N;
  let pathD = '';
  let descriptionText = '';
  let walkMin = 5;
  let strokeColor = 'var(--fifa-red)';

  if (profile === 'accessibility') {
    const elevator = (sectorId === 'N' || sectorId === 'W') ? '270,90' : '450,210';
    pathD = `M ${start} L ${elevator} L ${end}`;
    walkMin = 9;
    descriptionText = `Route plotted via step-free paths using Priority Elevator tower near ${sectorId === 'N' ? 'North Gate' : 'East Stand'}. All ramps cleared.`;
    strokeColor = 'var(--secondary-color)';
  } else if (profile === 'vip') {
    pathD = `M ${start} L 450,70 L ${end}`;
    walkMin = 4;
    descriptionText = 'Route plotted via VIP priority lane 6. Fast-track credential scan applied. Access to hospitality lounges unlocked.';
    strokeColor = 'var(--warning-amber)';
  } else if (profile === 'emergency') {
    pathD = `M ${start} L 300,200 L ${end}`;
    walkMin = 2;
    descriptionText = 'Emergency bypass route generated. Standard barriers unlocked for responder transit. Pitch boundary clearance active.';
    strokeColor = '#b91c1c';
  } else {
    pathD = `M ${start} L ${end}`;
    walkMin = 6;
    descriptionText = 'Standard spectator pathing generated. Escalators located at entrance grid. Avoid high-congestion turnstiles.';
  }

  if (scenario === 'rain') {
    walkMin = Math.round(walkMin * 1.3);
    descriptionText += ' [Note: Storm front delays speed by +30% due to slippery concourses].';
  }

  return { pathD, walkMin, descriptionText, strokeColor };
}

export const NAVIGATOR = {
  zoomScale: 1,
  panX: 0,
  panY: 0,

  /**
   * Initializes the navigation module and listens for active scenarios.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
  },

  /**
   * Main render call for AI Navigator.
   */
  render() {
    const container = $('#view-navigator');
    if (!container) return;

    const gates = STATE.get('gates') || [];
    const scenario = STATE.get('activeScenario') || 'none';

    let gateOptions = '';
    gates.forEach(g => {
      const closedText = g.status === 'closed' ? ' [CLOSED - DETOUR]' : '';
      gateOptions += `<option value="${g.id}">${g.name}${closedText}</option>`;
    });

    const reps = RECOMMENDATION_ENGINE.generate('navigator');
    let recsHtml = '';
    reps.forEach(r => {
      recsHtml += renderAIInsightBanner(r.title, r.desc, r.priority, r.reasoning);
    });

    container.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg, rgba(37, 99, 235, 0.06), rgba(255,255,255,1)); border-left:4px solid var(--secondary-color); margin-bottom: 1rem;">
        <div class="section-header">
          <div>
            <p class="eyebrow">Venue Navigation</p>
            <h2 style="margin-top:0.25rem;">AI Stadium Navigator & Route Planner</h2>
            <p style="color:var(--text-secondary); margin-top:0.3rem;">Project congestion-free paths for fans, VIP operations, media, and emergency responders.</p>
          </div>
          <span class="status-badge status-online"><i class="fas fa-route"></i> GPS Active</span>
        </div>
      </div>

      <div class="dashboard-grid">
        <!-- Controls Card -->
        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <div class="section-header" style="border-bottom:1px solid var(--border-color); padding-bottom:5px;">
            <h2><i class="fas fa-search-location" style="color:var(--accent-color);"></i> Route Engine Controls</h2>
            <span class="status-badge status-success">Ready</span>
          </div>
          
          <form id="routing-form" style="display:flex; flex-direction:column; gap:1rem;">
            <div>
              <label for="nav-gate-select" style="font-size:0.9rem; font-weight:700; display:block; margin-bottom:5px;">Select Entry Gate:</label>
              <select id="nav-gate-select" class="btn btn-secondary" style="width:100%; text-align:left; background:var(--bg-card);" aria-required="true">
                ${gateOptions}
              </select>
            </div>

            <div>
              <label for="seat-input" style="font-size:0.9rem; font-weight:700; display:block; margin-bottom:5px;">Seat Quadrant / Number:</label>
              <input type="text" id="seat-input" class="btn btn-secondary" style="width:100%; text-align:left; background:var(--bg-card); color:var(--text-primary);" placeholder="e.g. N24-A1" required aria-required="true" pattern="[A-Za-z0-9\\-]+">
            </div>

            <div>
              <label for="route-profile" style="font-size:0.9rem; font-weight:700; display:block; margin-bottom:5px;">Route Profile (Lanes):</label>
              <select id="route-profile" class="btn btn-secondary" style="width:100%; text-align:left; background:var(--bg-card);" aria-required="true">
                <option value="standard">Standard Spectator Path</option>
                <option value="vip">VIP priority Lounge Access (Gate E)</option>
                <option value="accessibility">Accessibility step-free routing (Lifts/Ramps)</option>
                <option value="emergency">Emergency response route (Rescue bypass)</option>
              </select>
            </div>

            <button type="submit" class="btn" style="width:100%; justify-content:center;"><i class="fas fa-route"></i> Generate Route Graph</button>
          </form>

          <!-- Result Panel -->
          <div id="routing-result" style="margin-top:0.5rem; border-top:1px solid var(--border-color); padding-top:1rem; display:none;">
            <!-- Rendered dynamically -->
          </div>

          <!-- AI Navigator Insights Box -->
          <div style="margin-top:0.5rem; display:flex; flex-direction:column; gap:8px;">
            <strong style="font-size:0.9rem; color:var(--text-primary);"><i class="fas fa-brain" style="color:var(--accent-color);"></i> Navigation AI Adviser</strong>
            ${recsHtml}
          </div>
        </div>

        <!-- Digital Twin SVG Stadium Map -->
        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
            <h2><i class="fas fa-map-marked-alt" style="color:var(--accent-color);"></i> Stadium Digital Twin (GIS Vector)</h2>
            <div style="display:flex; gap:5px;">
              <button id="map-zoom-in" class="btn btn-secondary" style="padding:0.35rem 0.65rem;" aria-label="Zoom in stadium map"><i class="fas fa-plus"></i></button>
              <button id="map-zoom-out" class="btn btn-secondary" style="padding:0.35rem 0.65rem;" aria-label="Zoom out stadium map"><i class="fas fa-minus"></i></button>
              <button id="map-reset" class="btn btn-secondary" style="padding:0.35rem 0.65rem;" aria-label="Reset map view"><i class="fas fa-sync-alt"></i></button>
            </div>
          </div>

          <div class="interactive-container" id="svg-map-wrapper" style="background:#e8f1fb; border:1px solid var(--border-color); border-radius:var(--border-radius-md); padding:5px; height: 380px;">
            <svg id="stadium-svg" width="600" height="400" viewBox="0 0 600 400" style="width:100%; height:100%; cursor:grab; transition: transform 0.1s ease-out; transform-origin: 300px 200px;">
              <!-- Background Pitch -->
              <rect x="230" y="150" width="140" height="100" fill="#2d6a4f" stroke="rgba(255,255,255,0.4)" stroke-width="2" rx="4" />
              <line x1="300" y1="150" x2="300" y2="250" stroke="rgba(255,255,255,0.4)" stroke-width="2" />
              <circle cx="300" cy="200" r="25" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" />

              <!-- Seating Stand Zones -->
              <!-- North Stand -->
              <path id="sector-N" d="M150,110 L450,110 L400,140 L200,140 Z" fill="rgba(37, 99, 235, 0.12)" stroke="var(--border-color)" stroke-width="2" style="cursor:pointer; transition:fill 0.2s;" />
              <!-- East Stand -->
              <path id="sector-E" d="M450,110 L450,290 L410,250 L410,150 Z" fill="rgba(37, 99, 235, 0.12)" stroke="var(--border-color)" stroke-width="2" style="cursor:pointer; transition:fill 0.2s;" />
              <!-- South Stand -->
              <path id="sector-S" d="M150,290 L450,290 L400,260 L200,260 Z" fill="rgba(37, 99, 235, 0.12)" stroke="var(--border-color)" stroke-width="2" style="cursor:pointer; transition:fill 0.2s;" />
              <!-- West Stand -->
              <path id="sector-W" d="M150,110 L150,290 L190,250 L190,150 Z" fill="rgba(37, 99, 235, 0.12)" stroke="var(--border-color)" stroke-width="2" style="cursor:pointer; transition:fill 0.2s;" />

              <!-- Gates Circles -->
              <circle id="gate-node-A" cx="300" cy="70" r="14" fill="rgba(37, 99, 235, 0.3)" stroke="var(--secondary-color)" stroke-width="2" />
              <text x="300" y="74" text-anchor="middle" fill="#1e3a8a" font-size="11" font-weight="bold">A</text>

              <circle id="gate-node-B" cx="530" cy="200" r="14" fill="rgba(37, 99, 235, 0.3)" stroke="var(--secondary-color)" stroke-width="2" />
              <text x="530" y="204" text-anchor="middle" fill="#1e3a8a" font-size="11" font-weight="bold">B</text>

              <circle id="gate-node-C" cx="300" cy="330" r="14" fill="rgba(37, 99, 235, 0.3)" stroke="var(--secondary-color)" stroke-width="2" />
              <text x="300" y="334" text-anchor="middle" fill="#1e3a8a" font-size="11" font-weight="bold">C</text>

              <circle id="gate-node-D" cx="70" cy="200" r="14" fill="rgba(37, 99, 235, 0.3)" stroke="var(--secondary-color)" stroke-width="2" />
              <text x="70" y="204" text-anchor="middle" fill="#1e3a8a" font-size="11" font-weight="bold">D</text>

              <circle id="gate-node-E" cx="450" cy="70" r="14" fill="rgba(245, 158, 11, 0.3)" stroke="var(--warning-amber)" stroke-width="2" />
              <text x="450" y="74" text-anchor="middle" fill="#b45309" font-size="11" font-weight="bold">E</text>

              <!-- Route Path line (drawn dynamically) -->
              <path id="nav-route-line" d="" fill="none" stroke="var(--fifa-red)" stroke-dasharray="6 4" stroke-width="4.5" style="transition: d 0.3s ease;" />

              <!-- Map textual labels -->
              <text x="300" y="30" text-anchor="middle" fill="var(--text-secondary)" font-size="10" font-weight="700">NORTH STAND</text>
              <text x="300" y="375" text-anchor="middle" fill="var(--text-secondary)" font-size="10" font-weight="700">SOUTH STAND</text>
              <text x="530" y="230" text-anchor="middle" fill="var(--text-secondary)" font-size="9" font-weight="700">EAST GATE</text>
              <text x="70" y="230" text-anchor="middle" fill="var(--text-secondary)" font-size="9" font-weight="700">WEST GATE</text>
            </svg>
          </div>
        </div>
      </div>
    `;

    this.bindMapEvents();
  },

  /**
   * Binds Zoom & Pan UI triggers and SVG sector hover handlers.
   */
  bindMapEvents() {
    const svg = $('#stadium-svg');
    if (!svg) return;

    this.zoomScale = 1;
    this.panX = 0;
    this.panY = 0;

    $('#map-zoom-in').addEventListener('click', () => {
      this.zoomScale = Math.min(3, this.zoomScale + 0.25);
      this.applyTransform();
    });

    $('#map-zoom-out').addEventListener('click', () => {
      this.zoomScale = Math.max(0.75, this.zoomScale - 0.25);
      this.applyTransform();
    });

    $('#map-reset').addEventListener('click', () => {
      this.zoomScale = 1;
      this.panX = 0;
      this.panY = 0;
      this.applyTransform();
      const routeLine = $('#nav-route-line');
      if (routeLine) routeLine.setAttribute('d', '');
      const results = $('#routing-result');
      if (results) results.style.display = 'none';
      $('#routing-form').reset();
    });

    const form = $('#routing-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.calculateRoute();
      });
    }

    const sectors = ['N', 'E', 'S', 'W'];
    sectors.forEach(s => {
      const el = $(`#sector-${s}`);
      if (el) {
        el.addEventListener('mouseenter', () => {
          el.style.fill = 'rgba(37, 99, 235, 0.35)';
        });
        el.addEventListener('mouseleave', () => {
          el.style.fill = 'rgba(37, 99, 235, 0.12)';
        });
      }
    });

    // Color gate nodes based on status
    const gates = STATE.get('gates') || [];
    gates.forEach(g => {
      const el = $(`#gate-node-${g.id}`);
      if (el) {
        if (g.status === 'closed') {
          el.setAttribute('fill', 'rgba(239, 68, 68, 0.5)');
          el.setAttribute('stroke', 'var(--fifa-red)');
        } else if (g.congestion > 0.75) {
          el.setAttribute('fill', 'rgba(245, 158, 11, 0.5)');
          el.setAttribute('stroke', 'var(--warning-amber)');
        } else {
          el.setAttribute('fill', 'rgba(16, 185, 129, 0.3)');
          el.setAttribute('stroke', 'var(--accent-color)');
        }
      }
    });
  },

  /**
   * Applies zoom and pan styles to the SVG map.
   */
  applyTransform() {
    const svg = $('#stadium-svg');
    if (svg) {
      svg.style.transform = `scale(${this.zoomScale}) translate(${this.panX}px, ${this.panY}px)`;
    }
  },

  /**
   * Calculates dynamic route pathing depending on selection parameters.
   */
  calculateRoute() {
    const gateId = $('#nav-gate-select').value;
    const seatVal = $('#seat-input').value.toUpperCase().trim();
    const profile = $('#route-profile').value;

    if (!seatVal) return;

    const sectorId = resolveSectorId(seatVal);

    const gates = STATE.get('gates') || [];
    const activeGate = gates.find(g => g.id === gateId);

    // Detour trigger if selected gate is closed
    if (activeGate && activeGate.status === 'closed') {
      const altGate = gates.find(g => g.status === 'open') || { id: 'D', name: 'Gate D - West Access' };
      const results = $('#routing-result');
      results.style.display = 'block';
      results.innerHTML = `
        <div style="border:1px solid var(--fifa-red); background-color:rgba(239,68,68,0.1); padding:10px; border-radius:var(--border-radius-sm); margin-bottom:10px; font-size:0.85rem;">
          <strong style="color:var(--fifa-red);"><i class="fas fa-exclamation-triangle"></i> DETOUR INSTRUCTION (GATE CLOSED)</strong>
          <p style="margin-top:3px;">Gate ${gateId} is locked due to technical limits. Commuters detoured to **${altGate.name}**.</p>
        </div>
      `;
      this.drawRoutePath(altGate.id, sectorId, profile);
      return;
    }

    this.drawRoutePath(gateId, sectorId, profile);
  },

  /**
   * Draws line path coordinates on SVG and outputs itinerary times.
   * @param {string} gateId - Starting Gate identifier.
   * @param {string} sectorId - Ending Stand identifier.
   * @param {string} profile - Routing profile mode.
   */
  drawRoutePath(gateId, sectorId, profile) {
    const line = $('#nav-route-line');
    const results = $('#routing-result');
    if (!line || !results) return;

    const scenario = STATE.get('activeScenario');
    const routePlan = buildRoutePlan(gateId, sectorId, profile, scenario);

    line.setAttribute('d', routePlan.pathD);
    line.setAttribute('stroke', routePlan.strokeColor);

    results.style.display = 'block';
    results.innerHTML = `
      <div style="background-color:rgba(16, 185, 129, 0.08); border:1px solid var(--accent-color); padding:10px; border-radius:var(--border-radius-sm); font-size:0.85rem;">
        <strong style="color:var(--accent-color);"><i class="fas fa-check-circle"></i> AI Navigation Path Success</strong>
        <p style="margin-top:5px; line-height:1.4;">
          <strong>Route Lane:</strong> ${profile.toUpperCase()}<br>
          <strong>Estimated Duration:</strong> ${routePlan.walkMin} mins<br>
          <strong>Path Details:</strong> ${routePlan.descriptionText}
        </p>
      </div>
    `;
  }
};

export default NAVIGATOR;
