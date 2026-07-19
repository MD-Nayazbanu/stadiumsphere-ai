import assert from 'assert';
import aiEngine from '../services/aiEngine.js';
import { buildPredictiveAnalytics } from '../js/operationalAnalytics.js';

// Basic smoke tests for deterministic AI engine outputs.
const sampleSnapshot = {
  avgCongestion: 0.82,
  highestRiskGate: { id: 'g1', name: 'Gate A' },
  activeIncidentCount: 1,
  transportDelayActive: true,
  scenario: 'heavy_rain'
};

const recs = aiEngine.generateRecommendations(sampleSnapshot, {});
assert(Array.isArray(recs), 'Recommendations should be an array');
assert(recs.length >= 1, 'At least one recommendation expected');
recs.forEach((r) => {
  assert(r.title, 'each recommendation has a title');
  assert(typeof r.confidencePercent === 'number', 'confidencePercent present');
  assert(typeof r.expectedImpactPercent === 'number', 'expectedImpactPercent present');
});

// Predictive analytics wrapper smoke test
const fakeState = { gates: [{ id: 'g1', name: 'Gate A', congestion: 0.82, throughput: 6 }] };
const preds = buildPredictiveAnalytics(fakeState);
assert(preds.gatePredictions && preds.gatePredictions.length === 1, 'gatePredictions returned');
assert(typeof preds.avgPredictedQueue === 'number', 'avgPredictedQueue numeric');

console.log('AI engine tests passed');
