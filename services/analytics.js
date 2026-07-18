/**
 * @fileoverview Telemetry and event log collection service.
 */

export const ANALYTICS = {
  events: [],

  /**
   * Tracks custom operational telemetry event.
   * @param {string} eventName - Category identifier.
   * @param {Object} [metadata={}] - Structured payload.
   */
  track(eventName, metadata = {}) {
    const event = {
      event: eventName,
      timestamp: Date.now(),
      data: metadata
    };
    
    this.events.push(event);
    
    // Cap event cache size to conserve memory
    if (this.events.length > 500) {
      this.events.shift();
    }
    
    console.debug(`[Analytics] event: "${eventName}"`, metadata);
  },

  /**
   * Returns list of recorded telemetry reports.
   * @returns {Array<Object>} List of events.
   */
  getEvents() {
    return this.events;
  },

  /**
   * Triggers a performance measurement event.
   * @param {string} markerName - Timer marker identifier.
   */
  markPerformance(markerName) {
    if (performance && performance.mark) {
      performance.mark(markerName);
    }
  }
};

if (typeof window !== 'undefined') {
  window.analyticsService = ANALYTICS;
}
export default ANALYTICS;
