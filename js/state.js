/**
 * @fileoverview Global reactive state manager implementing an observable pattern.
 */

import { CONSTANTS } from './constants.js';

class StateStore {
  constructor() {
    this.listeners = new Map();
    this.state = {
      language: 'en',
      theme: 'dark',
      fontSize: 'normal',
      motion: 'normal',
      activeScenario: 'none',
      gates: JSON.parse(JSON.stringify(CONSTANTS.STADIUM_GATES)),
      sectors: JSON.parse(JSON.stringify(CONSTANTS.SEAT_SECTORS)),
      transport: JSON.parse(JSON.stringify(CONSTANTS.TRANSPORT_OPTIONS)),
      incidents: [],
      sustainability: JSON.parse(JSON.stringify(CONSTANTS.SUSTAINABILITY_KPI)),
      syncStatus: 'synced',
      connectionStatus: typeof navigator !== 'undefined' && navigator.onLine ? 'online' : 'offline',
      lastSync: new Date().toLocaleTimeString(),
      recommendations: []
    };
  }

  /**
   * Subscribes a listener callback to a state property or all properties.
   * @param {string} key - State key to watch, or '*' for all changes.
   * @param {Function} callback - Callback triggered when state changes.
   */
  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, []);
    }
    this.listeners.get(key).push(callback);
  }

  /**
   * Sets a value in the state store and triggers relevant observers.
   * @param {string} key - State key to modify.
   * @param {*} value - New value to store.
   */
  set(key, value) {
    if (JSON.stringify(this.state[key]) === JSON.stringify(value)) return;
    
    const oldValue = this.state[key];
    this.state[key] = value;

    // Trigger key-specific listeners
    if (this.listeners.has(key)) {
      this.listeners.get(key).forEach(cb => cb(value, oldValue));
    }
    // Trigger global listeners
    if (this.listeners.has('*')) {
      this.listeners.get('*').forEach(cb => cb(this.state));
    }
  }

  /**
   * Retrieves a copy or ref of a state value.
   * @param {string} key - State key to fetch.
   * @returns {*} Value of the state.
   */
  get(key) {
    return this.state[key];
  }

  /**
   * Dispatches updates to state objects.
   * @param {Object} partialState - Subset of keys and values to update.
   */
  update(partialState) {
    for (const [key, value] of Object.entries(partialState)) {
      this.set(key, value);
    }
  }
}

export const STATE = new StateStore();
export default STATE;
