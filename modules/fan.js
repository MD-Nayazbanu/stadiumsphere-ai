/**
 * @fileoverview Fan Experience Planner with GenAI match-day itinerary generation.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { $, escapeHTML } from '../js/utils.js';
import { generateFanItinerary, isLLMEnabled } from '../services/llmClient.js';
import aiEngine from '../services/aiEngine.js';
import { buildOperationalSnapshot } from '../js/operationalAnalytics.js';

export const FAN = {
  /**
   * Initializes state listeners.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
  },

  /**
   * Builds heuristic fan itinerary when LLM is unavailable.
   * @returns {Array<{time: string, activity: string, tag: string}>}
   */
  buildHeuristicItinerary() {
    const scenario = STATE.get('activeScenario') || 'none';
    const snapshot = buildOperationalSnapshot({
      gates: STATE.get('gates'),
      incidents: STATE.get('incidents'),
      transport: STATE.get('transport'),
      activeScenario: scenario
    });

    const bestGate = snapshot.highestRiskGate?.congestion > 0.6 ? 'Gate D (West)' : 'Gate D (West)';
    const items = [
      { time: '17:30', activity: `Arrive via ${bestGate} — lowest congestion route`, tag: 'Gate entry' },
      { time: '18:15', activity: 'Visit Concourse Merchandise & Fan Zone', tag: 'Shopping' },
      { time: '19:00', activity: 'Pre-order pickup at Stand W-8', tag: 'Dining' },
      { time: '20:00', activity: 'Match Kickoff — FIFA World Cup 2026', tag: 'Match live' }
    ];

    if (scenario === 'rain') {
      items.unshift({ time: '17:00', activity: 'Bring rain gear — retractable roof closing', tag: 'Weather' });
    }
    if (scenario === 'metro_delay') {
      items[0].activity = 'Arrive via Stadium Shuttle Loop — metro delayed';
      items[0].tag = 'Transit AI';
    }

    return items;
  },

  /**
   * Parses LLM itinerary text into structured items.
   * @param {string} text
   * @returns {Array<{time: string, activity: string, tag: string}>}
   */
  parseItineraryText(text) {
    const lines = text.split('\n').filter((l) => l.trim());
    const items = [];
    lines.forEach((line) => {
      const match = line.match(/(\d{1,2}:\d{2})\s*[-–—]?\s*(.+)/);
      if (match) {
        items.push({ time: match[1], activity: match[2].replace(/^[-•*]\s*/, ''), tag: 'GenAI' });
      }
    });
    return items.length > 0 ? items : this.buildHeuristicItinerary();
  },

  /**
   * Main render call for Fan module.
   */
  render() {
    const container = $('#view-fan');
    if (!container) return;

    const itinerary = STATE.get('fanItinerary') || this.buildHeuristicItinerary();
    let itineraryHtml = '';
    itinerary.forEach((item) => {
      itineraryHtml += `
        <div style="border-bottom:1px solid var(--border-color); padding-bottom:5px; display:flex; justify-content:space-between;">
          <span><strong>${escapeHTML(item.time)}</strong> - ${escapeHTML(item.activity)}</span>
          <span style="font-size:0.75rem; color:var(--text-secondary);">${escapeHTML(item.tag)}</span>
        </div>
      `;
    });

    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 2rem;">
        <div>
          <h1>Fan Experience Planner</h1>
          <p style="color:var(--text-secondary); font-size:0.95rem;">GenAI-powered match-day itineraries, pre-order concessions, and photo spots for FIFA World Cup 2026</p>
        </div>
        <button id="btn-genai-itinerary" class="btn"><i class="fas fa-brain"></i> Generate AI Itinerary</button>
      </div>

      <div class="dashboard-split">
        <div class="card" style="display:flex; flex-direction:column; gap:1.2rem;">
          <h2><i class="fas fa-hamburger" style="color:var(--accent-color);"></i> Express Dining Pre-Order</h2>
          <form id="dining-form" style="display:flex; flex-direction:column; gap:1rem;">
            <div>
              <label for="food-select" style="font-size:0.9rem; font-weight:600; display:block; margin-bottom:5px;">Concession Item:</label>
              <select id="food-select" class="btn btn-secondary" style="width:100%; text-align:left; background-color:rgba(255,255,255,0.05);" aria-required="true">
                <option value="burger">Stadium Classic Burger & Soft Drink combo - $14.50</option>
                <option value="nachos">Grande Nachos Plate & Water - $11.00</option>
                <option value="pretzel">Jumbo Salted Pretzel - $6.50</option>
              </select>
            </div>
            <div>
              <label for="pickup-select" style="font-size:0.9rem; font-weight:600; display:block; margin-bottom:5px;">Closest Concession Stand:</label>
              <select id="pickup-select" class="btn btn-secondary" style="width:100%; text-align:left; background-color:rgba(255,255,255,0.05);" aria-required="true">
                <option value="sec-n">Stand N-12 (North Stand)</option>
                <option value="sec-e">Stand E-4 (East Stand)</option>
                <option value="sec-w">Stand W-8 (West Stand)</option>
              </select>
            </div>
            <button type="submit" class="btn" style="width:100%; justify-content:center;"><i class="fas fa-shopping-cart"></i> Book Pre-Order Ticket</button>
          </form>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <h2><i class="fas fa-calendar-day" style="color:var(--accent-color);"></i> Match Day Itinerary ${isLLMEnabled() ? '<span class="status-badge status-success" style="font-size:0.7rem;">GenAI</span>' : '<span class="status-badge" style="font-size:0.7rem;">AI Heuristic</span>'}</h2>
          <div style="display:flex; flex-direction:column; gap:10px;" id="itinerary-list">
            ${itineraryHtml}
          </div>
          <div style="display:flex; gap:10px; margin-top:0.5rem;">
            <input type="text" id="itinerary-time" class="btn btn-secondary" style="width:70px; padding:0.4rem; background-color:rgba(255,255,255,0.05); color:#fff;" placeholder="Time" aria-label="Itinerary time">
            <input type="text" id="itinerary-desc" class="btn btn-secondary" style="flex:1; padding:0.4rem; background-color:rgba(255,255,255,0.05); color:#fff;" placeholder="Add custom action..." aria-label="Itinerary description">
            <button id="btn-add-itinerary" class="btn" style="padding:0.4rem 0.8rem;" aria-label="Add itinerary item"><i class="fas fa-plus"></i></button>
          </div>
        </div>
      </div>
    `;

    this.bindFanEvents();
  },

  /**
   * Generates itinerary via GenAI or heuristic engine.
   */
  async generateItinerary() {
    const context = {
      scenario: STATE.get('activeScenario'),
      gates: STATE.get('gates'),
      weather: CONSTANTS.WEATHER_FORECAST,
      match: CONSTANTS.MOCK_MATCH
    };

    let items = this.buildHeuristicItinerary();

    if (isLLMEnabled()) {
      const result = await generateFanItinerary(context);
      if (result.text) {
        items = this.parseItineraryText(result.text);
      }
    } else {
      const snapshot = buildOperationalSnapshot(context);
      const recs = aiEngine.generateRecommendations(snapshot, context);
      if (recs[0]) {
        items[0].activity = `${recs[0].action} — ${recs[0].reasoning}`;
      }
    }

    STATE.set('fanItinerary', items);
    this.render();

    if (window.toastNotification) {
      window.toastNotification('Itinerary Generated', 'Your personalized match-day plan is ready.', 'success');
    }
  },

  /**
   * Binds pre-ordering and checklist appending.
   */
  bindFanEvents() {
    const genBtn = $('#btn-genai-itinerary');
    if (genBtn) {
      genBtn.addEventListener('click', () => this.generateItinerary());
    }

    const diningForm = $('#dining-form');
    if (diningForm) {
      diningForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pickup = $('#pickup-select').value;
        if (window.toastNotification) {
          window.toastNotification('Pre-Order Booked', `Pick up ticket QR generated at ${pickup.toUpperCase()}`, 'success');
        }
        diningForm.reset();
      });
    }

    const addItineraryBtn = $('#btn-add-itinerary');
    if (addItineraryBtn) {
      addItineraryBtn.addEventListener('click', () => {
        const timeVal = $('#itinerary-time').value.trim();
        const descVal = $('#itinerary-desc').value.trim();
        if (!timeVal || !descVal) return;

        const list = STATE.get('fanItinerary') || this.buildHeuristicItinerary();
        list.push({ time: timeVal, activity: descVal, tag: 'Custom' });
        STATE.set('fanItinerary', list);
        this.render();

        if (window.toastNotification) {
          window.toastNotification('Itinerary Added', `Activity scheduled at ${escapeHTML(timeVal)}`, 'success');
        }
      });
    }
  }
};

export default FAN;
