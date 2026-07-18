import test from 'node:test';
import assert from 'node:assert/strict';

import { buildRoutePlan, resolveSectorId } from '../modules/navigator.js';

test('navigator route calculation renders a route for standard profiles', () => {
  const sectorId = resolveSectorId('N24-A1');
  const plan = buildRoutePlan('A', sectorId, 'standard', 'none');

  assert.equal(sectorId, 'N');
  assert.match(plan.pathD, /M 300,70 L 300,125/);
  assert.equal(plan.walkMin, 6);
  assert.equal(plan.strokeColor, 'var(--fifa-red)');
});
