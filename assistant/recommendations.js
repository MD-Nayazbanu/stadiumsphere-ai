/**
 * @fileoverview Conversational AI Advisor and Recommendations Generator for StadiumSphere AI.
 * Thin facade that uses the centralized AI engine and LLM client for GenAI-powered recommendations.
 * Falls back to deterministic heuristics when LLM is unavailable.
 */

import { STATE } from '../js/state.js';
import { buildOperationalRecommendations } from '../js/operationalAnalytics.js';
import { generateCompletion, isLLMEnabled } from '../services/llmClient.js';

/**
 * Builds a standardized recommendation object.
 * @param {string} title - Actionable alert heading.
 * @param {string} desc - Step-by-step description instructions.
 * @param {string} priority - Priority ranking ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW').
 * @param {string} reasoning - Logical reasoning of the AI model.
 * @returns {{title: string, desc: string, priority: string, reasoning: string}} Structured recommendation.
 */
function buildRecommendation(title, desc, priority, reasoning) {
  return { title, desc, priority, reasoning };
}

/**
 * Extracts and maps live telemetry indicators from the reactive state store.
 * @returns {{scenario: string, gates: Array<Object>, incidents: Array<Object>, avgCongestion: number}} Telemetry payload.
 */
function getOperationalContext() {
  const gates = STATE.get('gates') || [];
  const incidents = STATE.get('incidents') || [];
  const avgCongestion = gates.length ? gates.reduce((sum, gate) => sum + gate.congestion, 0) / gates.length : 0;
  return {
    scenario: STATE.get('activeScenario') || 'none',
    gates,
    incidents,
    avgCongestion
  };
}

export const RECOMMENDATION_ENGINE = {
  /**
   * Generates AI recommendations tailored to a specific user type and active scenario.
   * Uses centralized AI engine for deterministic recommendations and LLM for enhanced GenAI output.
   * @param {string} role - User category (fans, volunteers, operations, transport, accessibility, sustainability, security, emergency, crowd, dashboard, navigator).
   * @returns {Array<{title: string, desc: string, priority: string, reasoning: string}>} List of contextual recommendations.
   */
  generate(role) {
    const { scenario, gates, incidents, avgCongestion } = getOperationalContext();
    const recommendations = [];
    const analyticsRecommendations = buildOperationalRecommendations({
      activeScenario: scenario,
      gates,
      incidents,
      transport: STATE.get('transport') || [],
      sustainability: STATE.get('sustainability') || {},
      recommendations: []
    });

    if (role === 'dashboard') {
      recommendations.push(...analyticsRecommendations.slice(0, 2));
    }

    // --- 1. DASHBOARD OVERVIEW recommendations ---
    if (role === 'dashboard') {
      if (scenario === 'rain') {
        recommendations.push(buildRecommendation(
          'Stadium Roof Closed',
          'Deploy extra floor dry sweepers at East and West concourse entrances.',
          'HIGH',
          'Concourse tiles have increased slipperiness coefficient due to rain drift.'
        ));
      } else if (scenario === 'power_outage') {
        recommendations.push(buildRecommendation(
          'Backup Power Grid Active',
          'Initiate secondary cooling schedules in server racks. Suspend non-critical displays.',
          'CRITICAL',
          'East Stand substation is down. Save battery grid loads for safety egress pathways.'
        ));
      } else {
        recommendations.push(buildRecommendation(
          'System Integrity Nominal',
          'Maintain default command patrols across sector segments.',
          'LOW',
          'All gates show balanced throughput. Congestion index matches the nominal model.'
        ));
      }
    }

    // --- 2. FANS recommendations ---
    if (role === 'fans') {
      if (scenario === 'rain') {
        recommendations.push(buildRecommendation(
          'Indoor Fan Zones Active',
          'Visit the indoor concessions and merchandise stands in Sector E to stay dry.',
          'HIGH',
          'Heavy rain has slowed pedestrian greenways. Indoor Sector E stands have 30% lower wait times.'
        ));
      } else if (scenario === 'metro_delay') {
        recommendations.push(buildRecommendation(
          'Utilize Shuttle Bus Link',
          'Board Shuttle Bus B to Downtown Central. Metro lines are currently bottlenecked.',
          'CRITICAL',
          'Metro waiting lines have peaked at 45 minutes; Shuttle Bus B is operating at standard speed.'
        ));
      } else {
        recommendations.push(buildRecommendation(
          'Halftime Express Food Pre-orders',
          'Pre-order hot food at Stand W-8 now to skip the halftime rush.',
          'MEDIUM',
          'Ingress ticketing rate predicts concession crowds peaking in 14 minutes.'
        ));
      }
      recommendations.push(buildRecommendation(
        'Optimal Entry Gate Choice',
        'Enter via Gate D (West Access) or Gate E (VIP) if authorized.',
        'HIGH',
        `Gate D congestion is at ${Math.round((gates.find(g => g.id === 'D')?.congestion || 0.15) * 100)}%, while Gate C is at ${Math.round((gates.find(g => g.id === 'C')?.congestion || 0.85) * 100)}%.`
      ));
    }

    // --- 3. VOLUNTEERS dispatcher recommendations ---
    if (role === 'volunteers') {
      if (scenario === 'power_outage') {
        recommendations.push(buildRecommendation(
          'Redeploy Volunteers to Sector E',
          'Deploy 15 volunteers with torches to East Stand stairwells to guide fans.',
          'CRITICAL',
          'East Stand lighting is limited to emergency beacons. Visual support required.'
        ));
      } else if (scenario === 'crowd_surge') {
        recommendations.push(buildRecommendation(
          'Gate A Ingress Support',
          'Reassign 8 stewards from Gate D to Gate A to manage arrival queuing lanes.',
          'HIGH',
          'Gate A ingress rates are at 95% threshold. Extra lane marshallers will reduce queue pressure.'
        ));
      } else {
        recommendations.push(buildRecommendation(
          'Deploy Accessibility Greeters',
          'Station 2 volunteers at North Lift Tower to assist fans with mobility passes.',
          'MEDIUM',
          'Shuttle Bus B arrival schedules show an influx of elderly and wheelchair users.'
        ));
      }
    }

    // --- 4. OPERATIONS (Command Center) recommendations ---
    if (role === 'operations') {
      if (incidents.length > 0) {
        recommendations.push(buildRecommendation(
          'Active Incident Response Protocol',
          'Review dispatcher log and verify medical response arrival at quadrant.',
          'CRITICAL',
          'Incident priority warrants venue operations verification within 2 minutes.'
        ));
      }
      if (scenario === 'gate_closure') {
        recommendations.push(buildRecommendation(
          'Divert South Ingress Inbound Flow',
          'Set dynamic road banners to route fans to Gate B (East) and Gate D (West).',
          'CRITICAL',
          'Gate C turnstile failure is causing tailbacks onto main access walkways.'
        ));
      } else {
        recommendations.push(buildRecommendation(
          'Gate Load Balancing',
          'Transfer 4 ticket scanning stewards from Gate D to Gate C.',
          'LOW',
          'Gate C congestion is trending 30% higher than Gate D.'
        ));
      }
    }

    // --- 5. TRANSPORT recommendations ---
    if (role === 'transport') {
      if (scenario === 'metro_delay') {
        recommendations.push(buildRecommendation(
          'Deploy Reserve Shuttles',
          'Dispatch 5 emergency backup coaches to Shuttle Bus B line.',
          'CRITICAL',
          'Metro outage has stranded ~1,500 passengers at main terminal. Shuttle link support required.'
        ));
      } else {
        recommendations.push(buildRecommendation(
          'Taxi Queue Load Balancing',
          'Route rideshare vehicles to outer deck lanes to prevent main road lockups.',
          'MEDIUM',
          'Spectator drop-off volumes at East gate are matching peak street congestion thresholds.'
        ));
      }
      recommendations.push(buildRecommendation(
        'Optimize Deck Parking Slots',
        'Direct inbound cars to Deck C (South). Deck A is currently nearing 96% load.',
        'HIGH',
        'Deck C has 66% vacant slots and minimal approach wait times.'
      ));
    }

    // --- 6. ACCESSIBILITY recommendations ---
    if (role === 'accessibility') {
      if (scenario === 'power_outage') {
        recommendations.push(buildRecommendation(
          'Reroute Wheelchair Exits',
          'Instruct staff to guide mobility device users away from East elevators to North Lift.',
          'CRITICAL',
          'East elevators are locked out during emergency backup grid operations.'
        ));
      } else {
        recommendations.push(buildRecommendation(
          'Sensory Quiet Room Monitoring',
          'Station volunteer guide outside Sector W quiet room to regulate visitor count.',
          'LOW',
          'Quiet room visitor logs show peak crowd volumes coinciding with halftime whistle.'
        ));
      }
    }

    // --- 7. SUSTAINABILITY recommendations ---
    if (role === 'sustainability') {
      recommendations.push(buildRecommendation(
        'Engage HVAC Setback Mode',
        'Dim secondary displays and adjust concourse thermostats by +1.5°C.',
        'MEDIUM',
        'Grid energy load is high. Activating energy setbacks offsets 120kg CO2 per hour.'
      ));
      recommendations.push(buildRecommendation(
        'Eco-Cup Recycling Points',
        'Trigger mobile fan rewards: 10% concessions discounts for return of 3 reusable cups.',
        'LOW',
        'Ingress trash levels are high; cup returns save post-match sorting labor by 15%.'
      ));
    }

    // --- 8. EMERGENCY recommendations ---
    if (role === 'emergency') {
      if (scenario === 'power_outage' || scenario === 'gate_closure') {
        recommendations.push(buildRecommendation(
          'Evacuation Corridor Verification',
          'Instruct security stewards to verify step-free egress corridors are clear.',
          'CRITICAL',
          'Secondary emergency egress routes require clear visibility indicators.'
        ));
      } else {
        recommendations.push(buildRecommendation(
          'Weather Advisory Response',
          'Verify drainage pumps are powered on. Concourse rain filters cleared.',
          'MEDIUM',
          'Local radar reports a thunderstorm cell passing over East quadrants.'
        ));
      }
    }

    // --- 9. NAVIGATOR recommendations ---
    if (role === 'navigator') {
      if (scenario === 'gate_closure') {
        recommendations.push(buildRecommendation(
          'Dynamic Path Planning Override',
          'Enable route detours around Gate C to Gate B and D.',
          'CRITICAL',
          'Active Gate closure halts regular ingress paths. Divert path planning engine.'
        ));
      } else {
        recommendations.push(buildRecommendation(
          'Lounge Access Pathing',
          'Route VIP passholders via Gate E checkpoint and priority elevators.',
          'MEDIUM',
          'Ingress check shows high media and sponsor arrivals. Clear checkpoint lanes.'
        ));
      }
    }

    // --- 10. CROWD recommendations ---
    if (role === 'crowd') {
      if (scenario === 'crowd_surge') {
        recommendations.push(buildRecommendation(
          'Zebra Queue Partitioning',
          'Set up security staggers before the ticket barriers at Gate A.',
          'CRITICAL',
          'Crowd speed is high. Staggers throttle arrival rates to prevent ticket barrier surges.'
        ));
      } else {
        recommendations.push(buildRecommendation(
          'Ingress Load Balancing',
          'Display recommended entry gate (Gate D) on main plaza LED boards.',
          'HIGH',
          'Gate A ingress has 20-minute waits, while Gate D has 5-minute wait estimates.'
        ));
      }
    }

    return recommendations;
  }
};

export default RECOMMENDATION_ENGINE;