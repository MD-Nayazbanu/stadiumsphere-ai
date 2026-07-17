/**
 * @fileoverview Fan Experience Planner view. Manages dining pre-orders and match-day itineraries.
 */

import { STATE } from '../js/state.js';
import { $, escapeHTML } from '../js/utils.js';

export const FAN = {
  /**
   * Initializes state listeners.
   */
  init() {
    STATE.subscribe('activeScenario', () => this.render());
  },

  /**
   * Main render call for Fan module.
   */
  render() {
    const container = $('#view-fan');
    if (!container) return;

    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 2rem;">
        <div>
          <h1>Fan Experience Planner</h1>
          <p style="color:var(--text-secondary); font-size:0.95rem;">Organize your match-day activities, pre-order concession foods, and find photo spots</p>
        </div>
      </div>

      <div class="dashboard-split">
        <!-- Dining Pre-orders -->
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

        <!-- Custom Itinerary -->
        <div class="card" style="display:flex; flex-direction:column; gap:1rem;">
          <h2><i class="fas fa-calendar-day" style="color:var(--accent-color);"></i> Match Day Itinerary</h2>
          <div style="display:flex; flex-direction:column; gap:10px;" id="itinerary-list">
            <div style="border-bottom:1px solid var(--border-color); padding-bottom:5px; display:flex; justify-content:space-between;">
              <span><strong>18:30</strong> - Arrive via Gate D (West)</span>
              <span style="font-size:0.75rem; color:var(--text-secondary);">Gate entry</span>
            </div>
            <div style="border-bottom:1px solid var(--border-color); padding-bottom:5px; display:flex; justify-content:space-between;">
              <span><strong>19:15</strong> - Visit Concourse Merchandise Shop</span>
              <span style="font-size:0.75rem; color:var(--text-secondary);">Shopping</span>
            </div>
            <div style="border-bottom:1px solid var(--border-color); padding-bottom:5px; display:flex; justify-content:space-between;">
              <span><strong>20:00</strong> - Match Kickoff</span>
              <span style="font-size:0.75rem; color:var(--fifa-red);">Match live</span>
            </div>
          </div>

          <!-- Add Itinerary Item -->
          <div style="display:flex; gap:10px; margin-top:0.5rem;">
            <input type="text" id="itinerary-time" class="btn btn-secondary" style="width:70px; padding:0.4rem; background-color:rgba(255,255,255,0.05); color:#fff;" placeholder="Time" aria-label="Itinerary time">
            <input type="text" id="itinerary-desc" class="btn btn-secondary" style="flex:1; padding:0.4rem; background-color:rgba(255,255,255,0.05); color:#fff;" placeholder="Add custom action..." aria-label="Itinerary description">
            <button id="btn-add-itinerary" class="btn" style="padding:0.4rem 0.8rem;"><i class="fas fa-plus"></i></button>
          </div>
        </div>
      </div>
    `;

    this.bindFanEvents();
  },

  /**
   * Binds pre-ordering and checklist appending.
   */
  bindFanEvents() {
    const diningForm = $('#dining-form');
    if (diningForm) {
      diningForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const item = $('#food-select').value;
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

        const list = $('#itinerary-list');
        const item = document.createElement('div');
        item.style.borderBottom = '1px solid var(--border-color)';
        item.style.paddingBottom = '5px';
        item.style.display = 'flex';
        item.style.justifyContent = 'space-between';
        item.innerHTML = `
          <span><strong>${escapeHTML(timeVal)}</strong> - ${escapeHTML(descVal)}</span>
          <span style="font-size:0.75rem; color:var(--text-secondary);">Custom</span>
        `;
        list.appendChild(item);

        $('#itinerary-time').value = '';
        $('#itinerary-desc').value = '';

        if (window.toastNotification) {
          window.toastNotification('Itinerary Added', `Activity scheduled at ${escapeHTML(timeVal)}`, 'success');
        }
      });
    }
  }
};

export default FAN;
