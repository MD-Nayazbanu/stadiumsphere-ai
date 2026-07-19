/**
 * AI Operational Intelligence Engine (client-side deterministic generator).
 * Produces structured recommendations, predictions and timeline events
 * suitable for offline, GitHub Pages-compatible usage (no external API calls).
 */

/**
 * Generates a timestamp string in HH:MM format for timeline events.
 * @returns {string}
 */
function nowTime() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Map internal severity to priority label.
 * @param {number} score 0-1
 * @returns {string}
 */
function priorityFromScore(score) {
  if (score >= 0.9) return 'CRITICAL';
  if (score >= 0.7) return 'HIGH';
  if (score >= 0.4) return 'MEDIUM';
  return 'LOW';
}

/**
 * Simple confidence estimator based on signal strength and scenario severity.
 * @param {number} signal 0-1
 * @param {number} scenarioWeight 0-1
 */
function estimateConfidence(signal, scenarioWeight) {
  const raw = 0.6 * signal + 0.4 * (1 - Math.max(0, 1 - scenarioWeight));
  return Math.round(Math.min(1, Math.max(0, raw)) * 100);
}

/**
 * Generate a realistic expected impact percentage based on congestion and action type.
 * @param {number} congestion 0-1
 * @param {string} action
 */
function expectedImpact(congestion, action = 'generic') {
  const base = Math.max(0.05, Math.min(0.6, congestion * 0.6));
  if (action.includes('Open Gate')) return Math.round((base + 0.25) * 100);
  if (action.includes('Deploy Volunteer')) return Math.round((base + 0.15) * 100);
  if (action.includes('Shuttle')) return Math.round((base + 0.18) * 100);
  return Math.round(base * 100);
}

/**
 * Creates an AI recommendation object.
 * @param {Object} opts
 */
function makeRecommendation({ title, action, reasoning, congestion = 0, scenarioWeight = 0 }) {
  const impact = expectedImpact(congestion, action);
  const confidence = estimateConfidence(Math.min(1, congestion + 0.1), scenarioWeight);
  const priority = priorityFromScore(confidence / 100);

  return {
    timestamp: new Date().toISOString(),
    timeLabel: nowTime(),
    title: title || action,
    action,
    reasoning,
    expectedImpactPercent: impact,
    confidencePercent: confidence,
    priority,
  };
}

/**
 * Generate a set of recommendations from an operational snapshot.
 * This function intentionally uses deterministic heuristics so the app can run offline
 * while still producing credible, structured AI-like outputs.
 * @param {Object} snapshot - output of buildOperationalSnapshot
 * @param {Object} state - full reactive state (optional)
 * @returns {Array<Object>} recommendations
 */
export function generateRecommendations(snapshot, state = {}) {
  const recs = [];
  const congestion = Number(snapshot.avgCongestion) || 0;
  const scenario = (snapshot.scenario || 'none');
  const scenarioWeight = scenario === 'none' ? 0 : 0.6;

  // High congestion -> Open gate recommendation
  if (congestion > 0.75) {
    recs.push(
      makeRecommendation({
        title: 'Open Overflow Gate',
        action: 'Open Gate D',
        reasoning: `Primary cluster congestion at ${Math.round(congestion * 100)}% — redistribute ingress.`,
        congestion,
        scenarioWeight
      })
    );
  }

  // Transport delays
  if (snapshot.transportDelayActive) {
    recs.push(
      makeRecommendation({
        title: 'Increase Shuttle Cadence',
        action: 'Boost Shuttle Frequency',
        reasoning: 'Metro delays detected; shuttles reduce plaza pressure and smooth egress.',
        congestion: Math.min(0.8, congestion + 0.2),
        scenarioWeight
      })
    );
  }

  // Incidents
  if (snapshot.activeIncidentCount > 0) {
    recs.push(
      makeRecommendation({
        title: 'Incident Response',
        action: 'Deploy Medical and Security Teams',
        reasoning: `There are ${snapshot.activeIncidentCount} active incident(s); prioritize life-safety and perimeter control.`,
        congestion: Math.min(0.9, congestion + 0.3),
        scenarioWeight: 0.9
      })
    );
  }

  // Default low-impact recommendation to keep operations nominal
  if (recs.length === 0) {
    recs.push(
      makeRecommendation({
        title: 'Monitor Operations',
        action: 'Maintain Nominal Monitoring',
        reasoning: 'Systems nominal — continue environmental and telemetry monitoring.',
        congestion,
        scenarioWeight
      })
    );
  }

  return recs;
}

/**
 * Create a simple timeline event describing a significant AI action or detected condition.
 * @param {string} headline
 * @param {Object} meta
 */
export function createTimelineEvent(headline, meta = {}) {
  return {
    id: `evt_${Date.now()}`,
    time: new Date().toISOString(),
    timeLabel: nowTime(),
    headline,
    details: meta,
  };
}

/**
 * Predictive helper: predicts queue length and wait time for a gate (deterministic).
 * @param {Object} gate
 */
export function predictGateMetrics(gate = {}) {
  const congestion = Number(gate?.congestion) || 0.2;
  const currentQueue = Math.round(congestion * 150 + (Number(gate?.throughput) ? 0 : 10));
  const predictedQueue = Math.round(currentQueue * (1 + (congestion > 0.7 ? 0.35 : 0.12)));
  const waitTimeMin = Math.max(3, Math.round((currentQueue / 20) + congestion * 10));
  const predictedWaitMin = Math.max(3, Math.round((predictedQueue / 20) + congestion * 12));

  return {
    gateId: gate?.id || 'unknown',
    gateName: gate?.name || 'Gate',
    currentQueue,
    predictedQueue,
    waitTimeMin,
    predictedWaitMin,
    confidencePercent: 80 + Math.round((congestion % 1) * 20)
  };
}

export default {
  generateRecommendations,
  createTimelineEvent,
  predictGateMetrics
};
