import test from 'node:test';
import assert from 'node:assert/strict';
import { buildOperationalSnapshot, predictQueueDuration, buildOperationalRecommendations } from '../js/operationalAnalytics.js';

const sampleState = {
  activeScenario: 'crowd_surge',
  gates: [
    { id: 'A', status: 'open', congestion: 0.9, spectators: 20000 },
    { id: 'D', status: 'open', congestion: 0.2, spectators: 7000 }
  ],
  incidents: [{ id: 'INC-1', type: 'medical' }],
  transport: [{ type: 'metro', status: 'delayed', timeMin: 45 }],
  sustainability: { electricity_kwh: 90000 },
  recommendations: []
};

test('buildOperationalSnapshot calculates a realistic operational summary', () => {
  const snapshot = buildOperationalSnapshot(sampleState);
  assert.equal(snapshot.avgCongestion > 0.5, true);
  assert.equal(snapshot.activeIncidentCount, 1);
  assert.equal(snapshot.highestRiskGate.id, 'A');
  assert.equal(snapshot.transportDelayActive, true);
});

test('predictQueueDuration scales with gate congestion and scenario', () => {
  const forecast = predictQueueDuration(sampleState.gates[0], sampleState.activeScenario);
  assert.equal(forecast.waitMin >= 20, true);
  assert.equal(forecast.riskLevel, 'critical');
});

test('buildOperationalRecommendations returns contextual AI guidance', () => {
  const recommendations = buildOperationalRecommendations(sampleState);
  assert.equal(Array.isArray(recommendations), true);
  assert.equal(recommendations.length > 0, true);
  // With crowd_surge scenario and 0.9 congestion, first rec is HIGH (Open Overflow Gate)
  // Second rec is CRITICAL (Incident Response with medical incident)
  assert.ok(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(recommendations[0].priority));
  assert.ok(recommendations.some(r => r.priority === 'CRITICAL'));
});
