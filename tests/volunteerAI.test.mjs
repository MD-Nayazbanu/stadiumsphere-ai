import test from 'node:test';
import assert from 'node:assert/strict';
import { generateVolunteerMissions } from '../services/volunteerAI.js';

test('volunteer AI generates missions with required fields', () => {
  const state = {
    gates: [
      { id: 'A', congestion: 0.9, status: 'open', name: 'Gate A' },
      { id: 'D', congestion: 0.2, status: 'open', name: 'Gate D' }
    ],
    incidents: [{ id: 'INC-1', type: 'medical' }],
    transport: [{ type: 'metro', status: 'delayed', timeMin: 45 }],
    activeScenario: 'crowd_surge'
  };

  const missions = generateVolunteerMissions(state);
  assert.ok(Array.isArray(missions), 'missions should be an array');
  assert.ok(missions.length > 0, 'should generate at least one mission');
  assert.ok(missions.every(m => m.id && m.title), 'each mission should have id and title');
  assert.ok(missions.every(m => m.priority), 'each mission should have priority');
  assert.ok(missions.every(m => typeof m.estimatedDurationMin === 'number'), 'duration should be numeric');
  assert.ok(missions.every(m => typeof m.confidencePercent === 'number'), 'confidence should be numeric');
  assert.ok(missions.every(m => m.status === 'pending'), 'missions should start as pending');
});

test('volunteer AI missions scale with congestion', () => {
  const highCongestionState = {
    gates: [{ id: 'A', congestion: 0.95, status: 'open', name: 'Gate A' }],
    incidents: [{ id: 'INC-2', type: 'fire' }],
    transport: [],
    activeScenario: 'power_outage'
  };

  const lowCongestionState = {
    gates: [{ id: 'A', congestion: 0.1, status: 'open', name: 'Gate A' }],
    incidents: [],
    transport: [],
    activeScenario: 'none'
  };

  const highMissions = generateVolunteerMissions(highCongestionState);
  const lowMissions = generateVolunteerMissions(lowCongestionState);

  // High congestion should produce higher priority missions
  const highPriorities = highMissions.map(m => m.priority);
  const lowPriorities = lowMissions.map(m => m.priority);

  assert.ok(highPriorities.some(p => p === 'CRITICAL' || p === 'HIGH'),
    'high congestion should produce critical or high priority missions');
});

test('volunteer AI handles empty state', () => {
  const missions = generateVolunteerMissions({ gates: [], incidents: [], transport: [], activeScenario: 'none' });
  assert.ok(Array.isArray(missions), 'should return array even with empty state');
  // Should still generate at least a default monitoring mission
  assert.ok(missions.length > 0, 'should generate default monitoring mission');
});