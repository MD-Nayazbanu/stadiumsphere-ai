import test from 'node:test';
import assert from 'node:assert/strict';
import { generateTransportForecasts } from '../services/transportAI.js';

test('transport AI generates deterministic forecasts', () => {
  // Same input should produce same output every time (no Math.random())
  const state = {
    gates: [
      { id: 'A', congestion: 0.5, status: 'open', name: 'Gate A' },
      { id: 'B', congestion: 0.3, status: 'open', name: 'Gate B' }
    ],
    transport: [
      { id: 'metro', type: 'metro', name: 'Metro Line 1', status: 'on_time', timeMin: 12 },
      { id: 'bus', type: 'bus', name: 'Shuttle Bus A', status: 'delayed', timeMin: 35 }
    ],
    activeScenario: 'none'
  };

  // Generate twice with same input
  const resultA = generateTransportForecasts(state);
  const resultB = generateTransportForecasts(state);

  // Results should be deterministically equal (ignore timestamp which naturally changes)
  assert.deepEqual(resultA.gatePredictions, resultB.gatePredictions, 'gate predictions should be deterministic');
  assert.deepEqual(resultA.transportForecasts, resultB.transportForecasts, 'transport forecasts should be deterministic');

  // Verify structure
  assert.ok(Array.isArray(resultA.gatePredictions), 'should have gate predictions');
  assert.ok(Array.isArray(resultA.transportForecasts), 'should have transport forecasts');
  assert.ok(resultA.transportForecasts.length === 2, 'should forecast for each transport option');
  assert.ok(typeof resultA.transportForecasts[0].confidencePercent === 'number', 'confidence should be numeric');
});

test('transport AI forecasts include recommended actions', () => {
  const state = {
    gates: [{ id: 'A', congestion: 0.8, status: 'open', name: 'Gate A' }],
    transport: [
      { id: 'bus', type: 'bus', name: 'Shuttle Bus B', status: 'delayed', timeMin: 45 },
      { id: 'metro', type: 'metro', name: 'Metro Line 2', status: 'on_time', timeMin: 10 }
    ],
    activeScenario: 'metro_delay'
  };

  const result = generateTransportForecasts(state);

  // Delayed transport should recommend action
  const busForecast = result.transportForecasts.find(f => f.id === 'bus');
  assert.ok(busForecast.recommendedAction.includes('Boost'), 'delayed transport should recommend boosting');

  // On-time transport should maintain pace
  const metroForecast = result.transportForecasts.find(f => f.id === 'metro');
  assert.ok(metroForecast.recommendedAction.includes('Maintain'), 'on-time transport should maintain pace');
});

test('transport AI handles empty state', () => {
  const result = generateTransportForecasts({ gates: [], transport: [], activeScenario: 'none' });
  assert.ok(result.transportForecasts.length === 0, 'no forecasts for empty transport');
  assert.ok(result.gatePredictions.length === 0, 'no predictions for empty gates');
});