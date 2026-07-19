import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAccessibilityRoutes } from '../services/accessibilityAI.js';

test('accessibility AI generates wheelchair routes', () => {
  const state = {
    gates: [
      { id: 'A', congestion: 0.8, status: 'open', name: 'Gate A' },
      { id: 'B', congestion: 0.3, status: 'open', name: 'Gate B' }
    ],
    incidents: [{ id: 'INC-1', type: 'medical' }],
    activeScenario: 'none',
    transport: []
  };

  const routes = generateAccessibilityRoutes(state);
  assert.ok(Array.isArray(routes), 'routes should be an array');
  assert.ok(routes.length > 0, 'should generate at least one route');
  assert.ok(routes[0].wheelchairFriendly === true, 'routes should be wheelchair friendly');
  assert.ok(typeof routes[0].confidencePercent === 'number', 'confidence should be numeric');
  assert.ok(routes.every(r => r.id && r.title), 'each route should have id and title');
});

test('accessibility AI returns alternative routes during emergencies', () => {
  const state = {
    gates: [
      { id: 'A', congestion: 0.9, status: 'open', name: 'Gate A' },
      { id: 'D', congestion: 0.2, status: 'open', name: 'Gate D' }
    ],
    incidents: [{ id: 'INC-2', type: 'fire' }],
    activeScenario: 'power_outage',
    transport: [{ type: 'metro', status: 'delayed', timeMin: 45 }]
  };

  const routes = generateAccessibilityRoutes(state);
  assert.ok(routes.some(r => r.alternativeDuringEmergency === true),
    'should include emergency alternative routes');
});

test('accessibility AI handles empty state gracefully', () => {
  const routes = generateAccessibilityRoutes({ gates: [], incidents: [], activeScenario: 'none' });
  assert.ok(Array.isArray(routes), 'should return array even with empty state');
});