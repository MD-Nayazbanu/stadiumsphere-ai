/**
 * @fileoverview Scenario simulation and cascading impact calculation engine.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { buildOperationalSnapshot } from '../js/operationalAnalytics.js';
import aiEngine from '../services/aiEngine.js';

function createScenarioState() {
  return {
    gates: JSON.parse(JSON.stringify(CONSTANTS.STADIUM_GATES)),
    transport: JSON.parse(JSON.stringify(CONSTANTS.TRANSPORT_OPTIONS)),
    sectors: JSON.parse(JSON.stringify(CONSTANTS.SEAT_SECTORS)),
    incidents: [],
    sustainability: JSON.parse(JSON.stringify(CONSTANTS.SUSTAINABILITY_KPI))
  };
}

function createScenarioReport(scenarioId, message, severity, impacts) {
  return {
    scenario: scenarioId,
    message,
    severity,
    impacts
  };
}

function applyMetroDelay(state) {
  const metro = state.transport.find(t => t.type === 'metro');
  if (metro) {
    metro.status = 'delayed';
    metro.timeMin = 45;
  }
  const bus = state.transport.find(t => t.type === 'bus');
  const taxi = state.transport.find(t => t.type === 'taxi');
  if (bus) bus.timeMin = 35;
  if (taxi) taxi.timeMin = 40;
  state.gates.forEach(g => { g.congestion += 0.15; });

  return createScenarioReport(
    'metro_delay',
    'Metro Line 1 delay detected. Commuters redirected to shuttles and rideshare zones.',
    'WARNING',
    [
      'Metro travel time increased from 12m to 45m.',
      'Taxi & Shuttle queues increased by ~15m.',
      'Pedestrian walkway traffic remains normal.'
    ]
  );
}

function applyGateClosure(state) {
  const gateC = state.gates.find(g => g.id === 'C');
  if (gateC) {
    gateC.status = 'closed';
    gateC.congestion = 1.0;
  }
  const gateB = state.gates.find(g => g.id === 'B');
  const gateD = state.gates.find(g => g.id === 'D');
  if (gateB) gateB.congestion = Math.min(1.0, gateB.congestion + 0.35);
  if (gateD) gateD.congestion = Math.min(1.0, gateD.congestion + 0.25);

  return createScenarioReport(
    'gate_closure',
    'Gate C closed due to a technical turnstile fault. Rerouting South Stand fans.',
    'CRITICAL',
    [
      'Gate C status set to CLOSED.',
      'Crowd load redirected to Gate B (East) and Gate D (West).',
      'Rerouting alerts dispatched to South Stand ticket holders.'
    ]
  );
}

function applyRain(state) {
  state.transport.forEach(t => {
    if (t.type === 'walking') t.timeMin = 50;
    else t.timeMin = Math.round(t.timeMin * 1.3);
  });
  state.sustainability.electricity_kwh += 12000;

  return createScenarioReport(
    'rain',
    'Heavy storm front arriving. Retractable roof closing. Walking routes slowed.',
    'WARNING',
    [
      'Pedestrian walking speed reduced by 30%.',
      'Stadium retractable roof closed; internal HVAC load increased by 12,000 kWh.',
      'Shuttle bus schedules adjusted for wet road conditions.'
    ]
  );
}

function applyPowerOutage(state) {
  const sectorE = state.sectors.find(s => s.id === 'E');
  if (sectorE) {
    sectorE.name = 'East Stand [BACKUP POWER ACTIVE]';
  }
  state.incidents.push({
    id: 'INC-102',
    type: 'security',
    location: 'East Stand Quad 4',
    description: 'Partial lighting loss. Emergency illumination active.',
    time: new Date().toLocaleTimeString()
  });

  return createScenarioReport(
    'power_outage',
    'Partial grid failure affecting East Stand. Secondary backup power engaged.',
    'CRITICAL',
    [
      'Backup generators operational.',
      'Elevators in East stand locked; accessibility routes rerouted to North Lift.',
      'Steward crews dispatched to Sector E tunnels with manual guidance torches.'
    ]
  );
}

function applyCrowdSurge(state) {
  const gateA = state.gates.find(g => g.id === 'A');
  if (gateA) gateA.congestion = 0.95;

  return createScenarioReport(
    'crowd_surge',
    'Unexpected crowd surge at Gate A (North Access). Zebra queues activated.',
    'WARNING',
    [
      'Gate A ingress throttled.',
      'Volunteers deployed to route incoming spectators to Gate D.',
      'Transit display boards updated to show 35-minute queues at North Gate.'
    ]
  );
}

function applyMedicalEmergency(state) {
  state.incidents.push({
    id: 'INC-103',
    type: 'medical',
    location: 'Gate A Entry Line',
    description: 'Spectator heat distress. Medical responder deployed.',
    time: new Date().toLocaleTimeString()
  });

  return createScenarioReport(
    'medical_emergency',
    'Medical incident logged at Gate A ticket barrier.',
    'HIGH',
    [
      'First aid team deployed from Gate A medical center.',
      'Entry lane 3 closed temporarily to secure responder access.',
      'Estimated incident clearing window: 10 minutes.'
    ]
  );
}

export const DECISION_ENGINE = {
  /**
   * Applies an operational scenario simulation and updates global state.
   * @param {string} scenarioId - Type identifier (metro_delay, rain, etc.)
   * @returns {Object} Operational impact report.
   */
  applyScenario(scenarioId) {
    const state = createScenarioState();
    let report = createScenarioReport(scenarioId, 'System operates in standard tournament conditions.', 'NORMAL', []);

    switch (scenarioId) {
      case 'metro_delay':
        report = applyMetroDelay(state);
        break;
      case 'gate_closure':
        report = applyGateClosure(state);
        break;
      case 'rain':
        report = applyRain(state);
        break;
      case 'power_outage':
        report = applyPowerOutage(state);
        break;
      case 'crowd_surge':
        report = applyCrowdSurge(state);
        break;
      case 'medical_emergency':
        report = applyMedicalEmergency(state);
        break;
      default:
        break;
    }

    STATE.update({
      activeScenario: scenarioId,
      gates: state.gates,
      transport: state.transport,
      sectors: state.sectors,
      incidents: state.incidents,
      sustainability: state.sustainability
    });

    // Build an operational snapshot and request AI-generated recommendations
    try {
      const currentState = {
        gates: STATE.get('gates'),
        incidents: STATE.get('incidents'),
        transport: STATE.get('transport'),
        activeScenario: STATE.get('activeScenario')
      };

      const snapshot = buildOperationalSnapshot(currentState);
      const aiRecs = aiEngine.generateRecommendations(snapshot, currentState);

      // Map AI recommendations into the global store while preserving legacy format
      const mapped = aiRecs.map((r) => ({
        title: r.title,
        desc: r.action || r.reasoning,
        priority: r.priority,
        reasoning: r.reasoning,
        expectedImpactPercent: r.expectedImpactPercent,
        confidencePercent: r.confidencePercent,
        timeLabel: r.timeLabel
      }));

      STATE.update({ recommendations: mapped });

      // Append timeline events for each recommendation
      const existingTimeline = STATE.get('timeline') || [];
      const events = aiRecs.map((r) => aiEngine.createTimelineEvent(r.title, { recommendation: r }));
      STATE.update({ timeline: [...existingTimeline, ...events] });
    } catch (e) {
      // Non-fatal — ensure original behavior remains unchanged
      // eslint-disable-next-line no-console
      console.warn('AI recommendation generation failed', e);
    }

    if (typeof window !== 'undefined' && typeof window.toastNotification === 'function') {
      window.toastNotification(
        `Scenario: ${scenarioId.toUpperCase()}`,
        report.message,
        report.severity.toLowerCase()
      );
    }

    return report;
  }
};

export default DECISION_ENGINE;
