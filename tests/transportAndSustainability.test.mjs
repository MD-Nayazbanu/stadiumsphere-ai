import test from 'node:test';
import assert from 'node:assert/strict';

import { STATE } from '../js/state.js';
import { DECISION_ENGINE } from '../assistant/decisionEngine.js';

function resetScenario() {
  STATE.update({
    activeScenario: 'none',
    transport: [
      { type: 'metro', status: 'normal', timeMin: 12, costUsd: 2.5, emissionsKg: 0.12 },
      { type: 'bus', status: 'normal', timeMin: 22, costUsd: 1.0, emissionsKg: 0.35 },
      { type: 'taxi', status: 'normal', timeMin: 18, costUsd: 18.0, emissionsKg: 1.8 }
    ],
    sustainability: { electricity_kwh: 84300, electricity_saved_pct: 18.4 }
  });
}

test('transport scenario updates travel delays and statuses', () => {
  resetScenario();
  const report = DECISION_ENGINE.applyScenario('metro_delay');
  assert.equal(report.severity, 'WARNING');
  const metro = STATE.get('transport').find((item) => item.type === 'metro');
  assert.equal(metro.status, 'delayed');
  assert.equal(metro.timeMin, 45);
});

test('rain scenario increases sustainability load and preserves state', () => {
  resetScenario();
  const report = DECISION_ENGINE.applyScenario('rain');
  assert.equal(report.severity, 'WARNING');
  const sustainability = STATE.get('sustainability');
  assert.ok(sustainability.electricity_kwh > 84300);
});
