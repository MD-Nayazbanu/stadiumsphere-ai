/**
 * @fileoverview Shared operational analytics helpers for realistic FIFA World Cup 2026 intelligence.
 * These helpers centralize state interpretation, queue prediction, and AI recommendation shaping.
 */

import { CONSTANTS } from './constants.js';
import { getRiskProfile } from './utils.js';

/**
 * Builds a normalized operational snapshot from the reactive store.
 * @param {Object} state - Reactive state object.
 * @returns {{avgCongestion: number, highestRiskGate: Object|null, activeIncidentCount: number, transportDelayActive: boolean, riskProfile: Object, scenario: string}} Snapshot summary.
 */
export function buildOperationalSnapshot(state) {
  const gates = state?.gates || [];
  const incidents = state?.incidents || [];
  const transport = state?.transport || [];
  const avgCongestion = gates.length ? gates.reduce((sum, gate) => sum + (Number(gate.congestion) || 0), 0) / gates.length : 0;
  const highestRiskGate = [...gates].sort((a, b) => (Number(b.congestion) || 0) - (Number(a.congestion) || 0))[0] || null;

  return {
    avgCongestion,
    highestRiskGate,
    activeIncidentCount: incidents.length,
    transportDelayActive: transport.some((entry) => entry?.status === 'delayed'),
    riskProfile: getRiskProfile(avgCongestion),
    scenario: state?.activeScenario || 'none'
  };
}

/**
 * Predicts wait time for a specific gate under a given scenario.
 * @param {Object} gate - Gate telemetry object.
 * @param {string} scenario - Operational scenario id.
 * @returns {{waitMin: number, riskLevel: string, recommendation: string}} Queue prediction result.
 */
export function predictQueueDuration(gate, scenario = 'none') {
  const congestion = Number(gate?.congestion) || 0.2;
  const baseline = Math.round(congestion * 35 + (scenario === 'crowd_surge' ? 16 : 0));
  const waitMin = Math.max(5, baseline);
  let riskLevel = 'low';
  let recommendation = 'Maintain nominal flow and monitor adjacent gates.';

  if (waitMin >= 25) {
    riskLevel = 'critical';
    recommendation = 'Open overflow queue paths and redirect spectators to Gate D.';
  } else if (waitMin >= 15) {
    riskLevel = 'moderate';
    recommendation = 'Activate steward assistance and pre-announce alternate entry gates.';
  }

  return { waitMin, riskLevel, recommendation };
}

/**
 * Creates contextual AI recommendations for operations command surfaces.
 * @param {Object} state - Reactive state object.
 * @returns {Array<{title: string, desc: string, priority: string, reasoning: string}>} AI recommendation objects.
 */
export function buildOperationalRecommendations(state) {
  const snapshot = buildOperationalSnapshot(state);
  const recommendations = [];

  if (snapshot.activeIncidentCount > 0) {
    recommendations.push({
      title: 'Incident Command Escalation',
      desc: 'Verify responder arrival and open alternate support lanes for affected sectors.',
      priority: 'CRITICAL',
      reasoning: 'Active incident log indicates immediate coordination is required.'
    });
  }

  if (snapshot.transportDelayActive) {
    recommendations.push({
      title: 'Shuttle Frequency Boost',
      desc: 'Increase shuttle cadence by 20% to absorb displaced metro riders.',
      priority: 'HIGH',
      reasoning: 'Metro disruption is increasing outbound queue pressure across the plaza.'
    });
  }

  if (snapshot.avgCongestion > 0.7) {
    recommendations.push({
      title: 'Gate Load Balancing',
      desc: 'Open adjacent gate capacity and adjust crowd-control barriers for safer throughput.',
      priority: 'HIGH',
      reasoning: 'High-density ingress suggests a bottleneck is forming near the primary gate cluster.'
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      title: 'Nominal Operations',
      desc: 'Maintain standard staffing coverage and continue environmental monitoring.',
      priority: 'LOW',
      reasoning: 'No material anomalies were detected in the current operational outlook.'
    });
  }

  return recommendations;
}

/**
 * Builds a concise operational headline for UI surfaces.
 * @param {Object} state - Reactive state object.
 * @returns {string} Human-readable operational summary.
 */
export function buildOperationalHeadline(state) {
  const snapshot = buildOperationalSnapshot(state);
  const gateName = snapshot.highestRiskGate?.name || 'Primary Gate';
  return `${gateName} is the current pressure point with ${Math.round(snapshot.avgCongestion * 100)}% average density.`;
}

export default {
  buildOperationalSnapshot,
  predictQueueDuration,
  buildOperationalRecommendations,
  buildOperationalHeadline
};
