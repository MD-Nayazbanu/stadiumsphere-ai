/**
 * @fileoverview Shared operational analytics helpers for realistic FIFA World Cup 2026 intelligence.
 * These helpers centralize state interpretation, queue prediction, and AI recommendation shaping.
 */

import { CONSTANTS } from './constants.js';
import { getRiskProfile } from './utils.js';
import aiEngine from '../services/aiEngine.js';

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

  // Use AI engine to produce structured recommendations. Keep compatibility
  // with legacy UI by mapping AI fields to expected properties.
  const aiRecs = aiEngine.generateRecommendations(snapshot, state);

  return aiRecs.map((r) => ({
    title: r.title,
    desc: r.action || r.reasoning,
    priority: r.priority || 'LOW',
    reasoning: r.reasoning || r.action || '',
    expectedImpactPercent: r.expectedImpactPercent,
    confidencePercent: r.confidencePercent
  }));
}

/**
 * Build predictive analytics summary for all gates and key transport vectors.
 * @param {Object} state
 */
export function buildPredictiveAnalytics(state) {
  const gates = state?.gates || [];
  const gatePredictions = gates.map((g) => aiEngine.predictGateMetrics(g));

  const avgPredictedQueue = gatePredictions.length
    ? Math.round(gatePredictions.reduce((s, p) => s + p.predictedQueue, 0) / gatePredictions.length)
    : 0;

  return {
    gatePredictions,
    avgPredictedQueue,
    overallConfidencePercent: gatePredictions.length
      ? Math.round(gatePredictions.reduce((s, p) => s + (p.confidencePercent || 80), 0) / gatePredictions.length)
      : 80
  };
}

/**
 * Create a timeline event via AI engine wrapper.
 * @param {string} headline
 * @param {Object} meta
 */
export function createOperationalTimelineEvent(headline, meta = {}) {
  return aiEngine.createTimelineEvent(headline, meta);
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
