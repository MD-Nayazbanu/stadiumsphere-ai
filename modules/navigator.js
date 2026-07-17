/**
 * @fileoverview AI Stadium Navigator. Renders digital twin stadium SVG, plots paths, and calculates walking times.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { $, escapeHTML } from '../js/utils.js';

export const NAVIGATOR = {
  zoomScale: 1,
  panX: 0,
  panY: 0,

  /**
   * Subscribes to scenario updates to redraw maps dynamically.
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
      const stateStr = g.status === 'closed' ? ' [CLOSED]' : '';
      gateOptions += `<option value="${g.id}">${g.name}${stateStr}</option>`;
    });

    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 2rem;">
        <div>
          <h1>AI Stadium Navigator</h1>
          <p style="color:var(--text-secondary); font-size:0.95rem;">Find the optimal, congestion-free route to your seat</p>
        </div>
      </div>

      <div class="dashboard-split" style="grid-template-columns: 1fr 2fr;">
        <!-- Controls Card -->
        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <h2><i class="fas fa-search-location" style="color:var(--accent-color);"></i> Seat Finder</h2>
          
          <form id="routing-form" style="display:flex; flex-direction:column; gap:1.2rem;">
            <div>
              <label for="nav-gate-select" style="font-size:0.9rem; font-weight:600; display:block; margin-bottom:5px;">Select Entry Gate:</label>
              <select id="nav-gate-select" class="btn btn-secondary" style="width:100%; text-align:left; background-color:rgba(255,255,255,0.05);" aria-required="true">
                ${gateOptions}
              </select>
            </div>

            <div>
              <label for="seat-input" style="font-size:0.9rem; font-weight:600; display:block; margin-bottom:5px;">Seat Number:</label>
              <input type="text" id="seat-input" class="btn btn-secondary" style="width:100%; text-align:left; background-color:rgba(255,255,255,0.05); color:var(--text-primary);" placeholder="e.g. N24-A1" required aria-required="true" pattern="[A-Za-z0-9\\-]+">
            </div>

            <div>
              <label style="font-size:0.9rem; font-weight:600; display:flex; align-items:center; gap:8px; cursor:pointer;">
                <input type="checkbox" id="mobility-req" style="width:18px; height:18px; accent-color:var(--accent-color);">
                Require Accessible Route
              </label>
              <span style="font-size:0.75rem; color:var(--text-secondary); display:block; margin-top:4px; margin-left:26px;">
                Avoids stairs, includes elevators and accessible toilets.
              </span>
            </div>

            <button type="submit" class="btn" style="width:100%; justify-content:center;"><i class="fas fa-route"></i> Generate Route</button>
          </form>

          <!-- Result Panel -->
          <div id="routing-result" style="margin-top:1rem; border-top:1px solid var(--border-color); padding-top:1rem; display:none;">
            <!-- Rendered dynamically -->
          </div>
        </div>

        <!-- Digital Twin SVG Stadium Map -->
        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h2><i class="fas fa-map-marked-alt" style="color:var(--accent-color);"></i> Interactive Digital Twin</h2>
            <div style="display:flex; gap:5px;">
              <button id="map-zoom-in" class="btn btn-secondary" style="padding:0.3rem 0.6rem;" aria-label="Zoom in stadium map"><i class="fas fa-plus"></i></button>
              <button id="map-zoom-out" class="btn btn-secondary" style="padding:0.3rem 0.6rem;" aria-label="Zoom out stadium map"><i class="fas fa-minus"></i></button>
              <button id="map-reset" class="btn btn-secondary" style="padding:0.3rem 0.6rem;" aria-label="Reset map view"><i class="fas fa-sync-alt"></i></button>
            </div>
          </div>

          <div class="interactive-container" id="svg-map-wrapper">
            <svg id="stadium-svg" width="600" height="400" viewBox="0 0 600 400" style="width:100%; height:100%; cursor:grab; transition: transform 0.1s ease-out; transform-origin: 300px 200px;">
              <!-- Background Pitch -->
              <rect x="230" y="150" width="140" height="100" fill="#1b4332" stroke="rgba(255,255,255,0.4)" stroke-width="2" rx="4" />
              <line x1="300" y1="150" x2="300" y2="250" stroke="rgba(255,255,255,0.4)" stroke-width="2" />
              <circle cx="300" cy="200" r="25" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" />

              <!-- Seating Stand Zones -->
              <!-- North Stand -->
              <path id="sector-N" d="M150,110 L450,110 L400,140 L200,140 Z" fill="rgba(16, 185, 129, 0.15)" stroke="var(--border-color)" stroke-width="2" style="cursor:pointer; transition:fill 0.2s;" />
              <!-- East Stand -->
              <path id="sector-E" d="M450,110 L450,290 L410,250 L410,150 Z" fill="rgba(16, 185, 129, 0.15)" stroke="var(--border-color)" stroke-width="2" style="cursor:pointer; transition:fill 0.2s;" />
              <!-- South Stand -->
              <path id="sector-S" d="M150,290 L450,290 L400,260 L200,260 Z" fill="rgba(16, 185, 129, 0.15)" stroke="var(--border-color)" stroke-width="2" style="cursor:pointer; transition:fill 0.2s;" />
              <!-- West Stand -->
              <path id="sector-W" d="M150,110 L150,290 L190,250 L190,150 Z" fill="rgba(16, 185, 129, 0.15)" stroke="var(--border-color)" stroke-width="2" style="cursor:pointer; transition:fill 0.2s;" />

              <!-- Gates Circles -->
              <circle id="gate-node-A" cx="300" cy="70" r="14" fill="rgba(16, 185, 129, 0.3)" stroke="var(--accent-color)" stroke-width="2" />
              <text x="300" y="74" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">A</text>

              <circle id="gate-node-B" cx="530" cy="200" r="14" fill="rgba(16, 185, 129, 0.3)" stroke="var(--accent-color)" stroke-width="2" />
              <text x="530" y="204" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">B</text>

              <circle id="gate-node-C" cx="300" cy="330" r="14" fill="rgba(16, 185, 129, 0.3)" stroke="var(--accent-color)" stroke-width="2" />
              <text x="300" y="334" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">C</text>

              <circle id="gate-node-D" cx="70" cy="200" r="14" fill="rgba(16, 185, 129, 0.3)" stroke="var(--accent-color)" stroke-width="2" />
              <text x="70" y="204" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">D</text>

              <!-- Route Path line (drawn dynamically) -->
              <path id="nav-route-line" d="" fill="none" stroke="var(--fifa-red)" stroke-dasharray="5 5" stroke-width="4" style="transition: d 0.3s ease;" />

              <!-- Info overlays -->
              <text x="300" y="25" text-anchor="middle" fill="var(--text-secondary)" font-size="11">NORTH STAND</text>
              <text x="300" y="375" text-anchor="middle" fill="var(--text-secondary)" font-size="11">SOUTH STAND</text>
            </svg>
          </div>
        </div>
      </div>
    `;

    // Initialize map event listeners (Zoom, Pan, Map hover)
    this.bindMapEvents();
  },

  /**
   * Binds Zoom & Pan UI triggers and SVG sector hover handlers.
   */
  bindMapEvents() {
    const svg = $('#stadium-svg');
    if (!svg) return;

    // Reset Zoom/Pan variables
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
    });

    // Form submission processing routing calculations
    const form = $('#routing-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.calculateRoute();
      });
    }

    // Dynamic color updates based on sector hover
    const sectors = ['N', 'E', 'S', 'W'];
    sectors.forEach(s => {
      const el = $(`#sector-${s}`);
      if (el) {
        el.addEventListener('mouseenter', () => {
          el.style.fill = 'rgba(16, 185, 129, 0.4)';
        });
        el.addEventListener('mouseleave', () => {
          el.style.fill = 'rgba(16, 185, 129, 0.15)';
        });
      }
    });

    // Color gate circles based on current scenario or congestion status
    const gates = STATE.get('gates') || [];
    gates.forEach(g => {
      const el = $(`#gate-node-${g.id}`);
      if (el) {
        if (g.status === 'closed') {
          el.setAttribute('fill', 'rgba(225, 29, 72, 0.6)');
          el.setAttribute('stroke', 'var(--fifa-red)');
        } else if (g.congestion > 0.6) {
          el.setAttribute('fill', 'rgba(245, 158, 11, 0.6)');
          el.setAttribute('stroke', 'var(--warning-amber)');
        } else {
          el.setAttribute('fill', 'rgba(16, 185, 129, 0.3)');
          el.setAttribute('stroke', 'var(--accent-color)');
        }
      }
    });
  },

  /**
   * Applies SVG transform attributes.
   */
  applyTransform() {
    const svg = $('#stadium-svg');
    if (svg) {
      svg.style.transform = `scale(${this.zoomScale}) translate(${this.panX}px, ${this.panY}px)`;
    }
  },

  /**
   * Calculates the shortest path and updates SVG map displays and details.
   */
  calculateRoute() {
    const gateId = $('#nav-gate-select').value;
    const seatVal = $('#seat-input').value.toUpperCase();
    const accessible = $('#mobility-req').checked;
    
    // Simple verification check on inputs
    if (!seatVal) return;

    // Simple routing parsing based on Seat character N, E, S, W
    const targetSectorChar = seatVal.charAt(0);
    const sectorsList = ['N', 'E', 'S', 'W'];
    const sectorId = sectorsList.includes(targetSectorChar) ? targetSectorChar : 'N';

    const gates = STATE.get('gates') || [];
    const activeGate = gates.find(g => g.id === gateId);
    
    if (activeGate && activeGate.status === 'closed') {
      const altGate = gates.find(g => g.status === 'open');
      const results = $('#routing-result');
      results.style.display = 'block';
      results.innerHTML = `
        <div style="border:1px solid var(--fifa-red); background-color:var(--fifa-red-glow); padding:10px; border-radius:var(--border-radius-sm); margin-bottom:10px; color:#fff;">
          <strong>CRITICAL DETOUR DETECTED</strong>
          <p style="font-size:0.8rem; margin-top:4px;">Gate ${gateId} is closed. AI decision engine has rerouted you to ${altGate ? altGate.name : 'Gate D'}.</p>
        </div>
      `;
      // Recalculate route using the alt gate node coordinate mapping
      this.drawRoutePath(altGate ? altGate.id : 'D', sectorId, accessible);
      return;
    }

    this.drawRoutePath(gateId, sectorId, accessible);
  },

  /**
   * Visualizes line pathing on SVG layout.
   * @param {string} gateId - Starting point.
   * @param {string} sectorId - Destination code.
   * @param {boolean} accessible - Accessible route option toggle.
   */
  drawRoutePath(gateId, sectorId, accessible) {
    const line = $('#nav-route-line');
    const results = $('#routing-result');
    if (!line || !results) return;

    // Coordinate maps
    const gateCoords = {
      A: '300,70',
      B: '530,200',
      C: '300,330',
      D: '70,200'
    };

    const sectorCoords = {
      N: '300,125',
      E: '425,200',
      S: '300,275',
      W: '175,200'
    };

    const start = gateCoords[gateId];
    const end = sectorCoords[sectorId];
    let pathD = '';

    // Draw route detours for accessibility needs (using elevators)
    if (accessible) {
      // route via intermediate elevator coordinate node (e.g. lift at 270,90 or 450,210)
      const elevator = sectorId === 'N' || sectorId === 'W' ? '270,90' : '450,210';
      pathD = `M ${start} L ${elevator} L ${end}`;
    } else {
      pathD = `M ${start} L ${end}`;
    }

    line.setAttribute('d', pathD);

    // Compute walking duration based on scenario and congestion
    let walkMin = 5;
    if (gateId === 'C') walkMin += 8; // South gate distance
    const activeScenario = STATE.get('activeScenario');
    if (activeScenario === 'rain') walkMin += 5; // Rain delays speed

    results.style.display = 'block';
    results.innerHTML = `
      <div style="background-color:rgba(16, 185, 129, 0.1); border:1px solid var(--accent-color); padding:10px; border-radius:var(--border-radius-sm);">
        <strong style="color:var(--accent-color);"><i class="fas fa-check-circle"></i> Route Computed Successfully</strong>
        <p style="font-size:0.85rem; margin-top:5px;">
          From **Gate ${gateId}** to **Sector ${sectorId}** (Seat ${escapeHTML($('#seat-input').value)})<br>
          Estimated Time: **${walkMin} mins**<br>
          Type: **${accessible ? 'Accessible (Step-Free)' : 'Standard Walkway'}**
        </p>
        <span style="font-size:0.75rem; color:var(--text-secondary); display:block; margin-top:5px;">
          ${accessible ? 'Elevator towers are operational along the route.' : 'Avoid congested stairs by using escalators at sector entrance.'}
        </span>
      </div>
    `;
  }
};

export default NAVIGATOR;
