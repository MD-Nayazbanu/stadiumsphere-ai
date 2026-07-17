/**
 * @fileoverview GenAI simulator producing contextual recommendations and reasoning for user roles.
 */

import { STATE } from '../js/state.js';

export const RECOMMENDATION_ENGINE = {
  /**
   * Generates AI recommendations tailored to a specific user type and active scenario.
   * @param {string} role - User category (fans, volunteers, operations, transport, accessibility, sustainability, security)
   * @returns {Array<{title: string, desc: string, priority: string, reasoning: string}>} List of contextual recommendations.
   */
  generate(role) {
    const scenario = STATE.get('activeScenario') || 'none';
    const gates = STATE.get('gates') || [];
    const incidents = STATE.get('incidents') || [];
    
    let recommendations = [];

    // 1. FANS RECOMMENDATIONS
    if (role === 'fans') {
      if (scenario === 'rain') {
        recommendations.push({
          title: 'Indoor Fan Zones Active',
          desc: 'Visit the indoor merchandise and food hubs under the East concourse to stay dry.',
          priority: 'HIGH',
          reasoning: 'Heavy storm front active. Indoor concessions have 40% spare capacity.'
        });
      } else if (scenario === 'metro_delay') {
        recommendations.push({
          title: 'Utilize Shuttle Bus Link',
          desc: 'Take Shuttle Bus B to Downtown Central. Metro lines are currently congested.',
          priority: 'CRITICAL',
          reasoning: 'Metro delay has raised queues at Metro gates to 45 minutes; Shuttle B is flowing steadily.'
        });
      } else {
        recommendations.push({
          title: 'Pre-Order Refreshments',
          desc: 'Beat the halftime queue by pre-ordering hot food at Section W kiosk.',
          priority: 'MEDIUM',
          reasoning: 'High-density stand prediction shows food queue wait times peaking at 18 minutes during halftime.'
        });
      }
      recommendations.push({
        title: 'Optimal Entry Gate',
        desc: 'Enter via Gate D (West). Avoid Gate B which has high arrival density.',
        priority: 'HIGH',
        reasoning: 'Gate D congestion is 15%, while Gate B congestion is currently 45%.'
      });
    }

    // 2. VOLUNTEERS RECOMMENDATIONS
    if (role === 'volunteers') {
      if (scenario === 'power_outage') {
        recommendations.push({
          title: 'Deploy to Sector E Walkways',
          desc: 'Position at stairs and exit tunnels in Sector E with safety torches.',
          priority: 'CRITICAL',
          reasoning: 'East Stand is on backup grid. Volumetric lighting is at 40% levels. Crowd requires guidance.'
        });
      } else if (scenario === 'crowd_surge') {
        recommendations.push({
          title: 'Gate A Redirection Duty',
          desc: 'Redeploy 10 stewards from Gate D to Gate A to manage zebra queue split.',
          priority: 'HIGH',
          reasoning: 'Gate A occupancy ingress speed is currently 0.95 (critical surge status).'
        });
      } else {
        recommendations.push({
          title: 'Accessibility Support Standby',
          desc: '2 volunteers report to West Lift tower to assist wheelchair boarding.',
          priority: 'MEDIUM',
          reasoning: 'Incoming transport shuttle contains high volume of mobility-assisted spectators.'
        });
      }
    }

    // 3. OPERATIONS RECOMMENDATIONS
    if (role === 'operations') {
      if (incidents.length > 0) {
        recommendations.push({
          title: 'Incident INC-102 Action',
          desc: 'Coordinate with Area Supervisor and dispatch emergency check.',
          priority: 'CRITICAL',
          reasoning: 'Active safety warning requires volunteer validation.'
        });
      }
      if (scenario === 'gate_closure') {
        recommendations.push({
          title: 'Gate C Ingress Stop',
          desc: 'Ensure all transit message boards display: GATE C CLOSED - GO TO B/D.',
          priority: 'CRITICAL',
          reasoning: 'Turnstile lock at Gate C requires complete detour to adjacent access gates.'
        });
      } else {
        recommendations.push({
          title: 'Load Balancing Check',
          desc: 'Transfer 5% of security personnel from Gate D to Gate C.',
          priority: 'LOW',
          reasoning: 'Gate C congestion remains higher on average compared to Gate D.'
        });
      }
    }

    // 4. TRANSPORT RECOMMENDATIONS
    if (role === 'transport') {
      if (scenario === 'metro_delay') {
        recommendations.push({
          title: 'Increase Shuttle Frequency',
          desc: 'Dispatch 6 reserve shuttle coaches to Zone B immediately.',
          priority: 'CRITICAL',
          reasoning: 'Metro breakdown has created a transit deficit of 1,200 passengers per 10 minutes.'
        });
      } else {
        recommendations.push({
          title: 'Rideshare Gate Throttling',
          desc: 'Restrict taxi pickup to outer lanes to prevent pedestrian crossing locks.',
          priority: 'MEDIUM',
          reasoning: 'Current vehicle flow at East gate threatens to bottleneck pedestrian ingress.'
        });
      }
    }

    // 5. ACCESSIBILITY RECOMMENDATIONS
    if (role === 'accessibility') {
      if (scenario === 'power_outage') {
        recommendations.push({
          title: 'Reroute East Stand Lifts',
          desc: 'Guide mobility users to North Lift Tower. Avoid East elevators.',
          priority: 'CRITICAL',
          reasoning: 'East elevators are locked on safety override during backup power grid operations.'
        });
      } else {
        recommendations.push({
          title: 'Enable Audio Guidance Assist',
          desc: 'Activate voice beacon support for Gate A pathways.',
          priority: 'HIGH',
          reasoning: 'Simulated high-contrast navigation shows increased queries for visually-guided pathways.'
        });
      }
    }

    // 6. SUSTAINABILITY RECOMMENDATIONS
    if (role === 'sustainability') {
      recommendations.push({
        title: 'Activate Eco-Mode HVAC',
        desc: 'Reduce auxiliary concourse lighting and fan speeds by 10%.',
        priority: 'MEDIUM',
        reasoning: 'Grid energy load is at 84,300 kWh. Minor setback yields 150kg CO2 savings per hour.'
      });
      recommendations.push({
        title: 'Recycling Incentive Push',
        desc: 'Trigger fan-app push: Get 10% food discounts for returning 3 plastic cups.',
        priority: 'LOW',
        reasoning: 'Food waste is at 340kg. Incentivizing container returns will decrease clean-up times.'
      });
    }

    // 7. SECURITY RECOMMENDATIONS
    if (role === 'security') {
      if (scenario === 'crowd_surge') {
        recommendations.push({
          title: 'Lock Ingress Gates 4 & 5',
          desc: 'Establish safety check-stagger before ticket validation scanners.',
          priority: 'CRITICAL',
          reasoning: 'Surge pressure at entry gate increases crush risk. Throttling is necessary.'
        });
      } else {
        recommendations.push({
          title: 'Perimeter Check Rotation',
          desc: 'Verify fire exit access gates along Sector S pathways.',
          priority: 'HIGH',
          reasoning: 'Evacuation corridors must remain free of obstruction under stadium safety mandates.'
        });
      }
    }

    return recommendations;
  }
};

export default RECOMMENDATION_ENGINE;
