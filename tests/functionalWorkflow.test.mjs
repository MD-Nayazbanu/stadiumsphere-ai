import test from 'node:test';
import assert from 'node:assert/strict';

import { STATE } from '../js/state.js';
import { FIREBASE_SERVICE } from '../services/firebase.js';
import { STORAGE } from '../services/storage.js';
import { AI_ASSISTANT } from '../assistant/assistant.js';
import { RECOMMENDATION_ENGINE } from '../assistant/recommendations.js';
import { buildOperationalSnapshot, predictQueueDuration } from '../js/operationalAnalytics.js';
import { escapeHTML, validateFile, getRiskProfile } from '../js/utils.js';

function resetState() {
  STATE.update({
    activeScenario: 'none',
    gates: [
      { id: 'A', status: 'open', congestion: 0.25, spectators: 18000, name: 'Gate A - North Ingress' },
      { id: 'C', status: 'open', congestion: 0.85, spectators: 26800, name: 'Gate C - South Ingress' },
      { id: 'D', status: 'open', congestion: 0.15, spectators: 12150, name: 'Gate D - West Access' }
    ],
    incidents: [],
    transport: [
      { type: 'metro', status: 'normal', timeMin: 12 },
      { type: 'bus', status: 'normal', timeMin: 22 }
    ],
    sustainability: { electricity_kwh: 84300, electricity_saved_pct: 18.4 },
    recommendations: []
  });
  STORAGE.remove('diagnostic');
}

test('AI assistant provides routing guidance for gate congestion', async () => {
  resetState();
  const response = await AI_ASSISTANT.processMessage('show gate status');
  assert.match(response.text, /\[AI Routing Guidance\]/);
  assert.match(response.text, /Gate C/);
});

test('recommendation engine creates actionable guidance for operations', () => {
  resetState();
  const recommendations = RECOMMENDATION_ENGINE.generate('operations');
  assert.ok(recommendations.length > 0);
  assert.ok(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(recommendations[0].priority));
});

test('queue prediction produces deterministic risk output', () => {
  resetState();
  const gate = STATE.get('gates')[1];
  const prediction = predictQueueDuration(gate, 'crowd_surge');
  assert.equal(prediction.riskLevel, 'critical');
  assert.ok(prediction.waitMin >= 20);
});

test('operational analytics snapshot captures incidents and transport issues', () => {
  resetState();
  STATE.set('incidents', [{ id: 'INC-100', type: 'medical' }]);
  STATE.set('transport', [{ type: 'metro', status: 'delayed', timeMin: 45 }]);
  const snapshot = buildOperationalSnapshot(STATE.state);
  assert.equal(snapshot.activeIncidentCount, 1);
  assert.equal(snapshot.transportDelayActive, true);
  assert.equal(snapshot.highestRiskGate.id, 'C');
});

test('storage persistence round-trip stays deterministic', () => {
  resetState();
  assert.equal(STORAGE.set('diagnostic', { ok: true }), true);
  assert.deepEqual(STORAGE.get('diagnostic'), { ok: true });
  STORAGE.remove('diagnostic');
  assert.equal(STORAGE.get('diagnostic', null), null);
});

test('firebase service falls back gracefully in disabled configuration', async () => {
  resetState();
  const result = await FIREBASE_SERVICE.init();
  assert.equal(result, false);
  assert.equal(STATE.get('connectionStatus'), 'offline');
});

test('input validators handle invalid and valid data deterministically', () => {
  assert.equal(validateFile(null, 5, ['image/png']), false);
  assert.equal(validateFile({ size: 2 * 1024 * 1024, type: 'image/png' }, 5, ['image/png']), true);
  assert.equal(validateFile({ size: 10 * 1024 * 1024, type: 'image/png' }, 5, ['image/png']), false);
  assert.equal(escapeHTML('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
  assert.equal(getRiskProfile(0.2).className, 'status-online');
  assert.equal(getRiskProfile(0.75).className, 'status-offline');
});
