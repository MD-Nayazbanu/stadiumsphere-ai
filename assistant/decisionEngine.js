/**
 * @fileoverview Scenario simulation and cascading impact calculation engine.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';

export const DECISION_ENGINE = {
  /**
   * Applies an operational scenario simulation and updates global state.
   * @param {string} scenarioId - Type identifier (metro_delay, rain, etc.)
   * @returns {Object} Operational impact report.
   */
  applyScenario(scenarioId) {
    // Reset to defaults first
    const gates = JSON.parse(JSON.stringify(CONSTANTS.STADIUM_GATES));
    const transport = JSON.parse(JSON.stringify(CONSTANTS.TRANSPORT_OPTIONS));
    const sectors = JSON.parse(JSON.stringify(CONSTANTS.SEAT_SECTORS));
    let incidents = [];
    let sustainability = JSON.parse(JSON.stringify(CONSTANTS.SUSTAINABILITY_KPI));
    
    let report = {
      scenario: scenarioId,
      message: 'System operates in standard tournament conditions.',
      severity: 'NORMAL',
      impacts: []
    };

    switch (scenarioId) {
      case 'metro_delay':
        transport.find(t => t.type === 'metro').status = 'delayed';
        transport.find(t => t.type === 'metro').timeMin = 45;
        // Congestion spikes at bus and taxi due to overflow
        transport.find(t => t.type === 'bus').timeMin = 35;
        transport.find(t => t.type === 'taxi').timeMin = 40;
        gates.forEach(g => { g.congestion += 0.15; });
        
        report.message = 'Metro Line 1 delay detected. Commuters redirected to Shuttles and Rideshare zones.';
        report.severity = 'WARNING';
        report.impacts = [
          'Metro travel time increased from 12m to 45m.',
          'Taxi & Shuttle queues increased by ~15m.',
          'Pedestrian walkway traffic remains normal.'
        ];
        break;

      case 'gate_closure':
        const gateC = gates.find(g => g.id === 'C');
        if (gateC) {
          gateC.status = 'closed';
          gateC.congestion = 1.0;
        }
        // Redirect south stand to Gate B and D
        const gateB = gates.find(g => g.id === 'B');
        const gateD = gates.find(g => g.id === 'D');
        if (gateB) gateB.congestion = Math.min(1.0, gateB.congestion + 0.35);
        if (gateD) gateD.congestion = Math.min(1.0, gateD.congestion + 0.25);
        
        report.message = 'Gate C closed due to technical turnstile fault. Rerouting South Stand fans.';
        report.severity = 'CRITICAL';
        report.impacts = [
          'Gate C status set to CLOSED.',
          'Crowd load redirected to Gate B (East) and Gate D (West).',
          'Rerouting alerts dispatched to South Stand ticket holders.'
        ];
        break;

      case 'rain':
        transport.forEach(t => {
          if (t.type === 'walking') t.timeMin = 50; // slower walking
          else t.timeMin = Math.round(t.timeMin * 1.3); // traffic delay
        });
        sustainability.electricity_kwh += 12000; // roof activation or drainage pumps
        
        report.message = 'Heavy storm front arriving. Retractable roof closing. Walking routes slowed.';
        report.severity = 'WARNING';
        report.impacts = [
          'Pedestrian walking speed reduced by 30%.',
          'Stadium retractable roof closed; internal HVAC load increased by 12,000 kWh.',
          'Shuttle bus schedules adjusted for wet road conditions.'
        ];
        break;

      case 'power_outage':
        const sectorE = sectors.find(s => s.id === 'E');
        if (sectorE) {
          sectorE.name = 'East Stand [BACKUP POWER ACTIVE]';
        }
        incidents.push({
          id: 'INC-102',
          type: 'security',
          location: 'East Stand Quad 4',
          description: 'Partial lighting loss. Emergency illumination active.',
          time: new Date().toLocaleTimeString()
        });
        
        report.message = 'Partial grid failure affecting East Stand. Secondary backup power engaged.';
        report.severity = 'CRITICAL';
        report.impacts = [
          'Backup generators operational.',
          'Elevators in East stand locked; accessibility routes rerouted to North Lift.',
          'Steward crews dispatched to Sector E tunnels with manual guidance torches.'
        ];
        break;

      case 'crowd_surge':
        const gateA = gates.find(g => g.id === 'A');
        if (gateA) gateA.congestion = 0.95;
        
        report.message = 'Unexpected crowd surge at Gate A (North Access). Zebra queues activated.';
        report.severity = 'WARNING';
        report.impacts = [
          'Gate A ingress throttled.',
          'Volunteers deployed to route incoming spectators to Gate D.',
          'Transit display boards updated to show 35-minute queues at North Gate.'
        ];
        break;

      case 'medical_emergency':
        incidents.push({
          id: 'INC-103',
          type: 'medical',
          location: 'Gate A Entry Line',
          description: 'Spectator heat distress. Medical responder deployed.',
          time: new Date().toLocaleTimeString()
        });
        
        report.message = 'Medical incident logged at Gate A ticket barrier.';
        report.severity = 'HIGH';
        report.impacts = [
          'First aid team deployed from Gate A medical center.',
          'Entry lane 3 closed temporarily to secure responder access.',
          'Estimated incident clearing window: 10 minutes.'
        ];
        break;

      default:
        // 'none' or fallback
        break;
    }

    // Update global state reactive indicators
    STATE.update({
      activeScenario: scenarioId,
      gates: gates,
      transport: transport,
      sectors: sectors,
      incidents: incidents,
      sustainability: sustainability
    });

    // Fire toast alert
    if (window.toastNotification) {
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
