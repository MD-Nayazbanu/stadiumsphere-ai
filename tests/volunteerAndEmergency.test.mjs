import test from 'node:test';
import assert from 'node:assert/strict';

import { STATE } from '../js/state.js';
import { DECISION_ENGINE } from '../assistant/decisionEngine.js';
import { CONSTANTS } from '../js/constants.js';

function resetState() {
  STATE.update({
    activeScenario: 'none',
    incidents: [],
    gates: [{ id: 'A', status: 'open', congestion: 0.2, spectators: 1000, name: 'Gate A' }],
    transport: []
  });
}

test('medical emergency creates an incident and updates state', () => {
  resetState();
  DECISION_ENGINE.applyScenario('medical_emergency');
  const incident = STATE.get('incidents').find((entry) => entry.type === 'medical');
  assert.ok(incident);
  assert.match(incident.description, /Medical/);
});

test('volunteer SOP templates remain available for critical scenarios', () => {
  resetState();
  assert.ok(CONSTANTS.SOP_TEMPLATES.power_failure.priority === 'CRITICAL');
  assert.ok(CONSTANTS.SOP_TEMPLATES.crowd_surge.steps.length > 0);
});
