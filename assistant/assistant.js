/**
 * @fileoverview Conversational AI Decision Support Assistant.
 * Simulates a Generative AI assistant providing real-time queries.
 */

import { STATE } from '../js/state.js';
import { RECOMMENDATION_ENGINE } from './recommendations.js';
import { CONSTANTS } from '../js/constants.js';

export const AI_ASSISTANT = {
  /**
   * Processes user messages and returns detailed, contextual decision-support feedback.
   * @param {string} rawInput - User text query.
   * @returns {string} Structured response from the simulated LLM.
   */
  processMessage(rawInput) {
    if (!rawInput || typeof rawInput !== 'string') return 'Please input a valid command or query.';
    
    const query = rawInput.toLowerCase().trim();
    const scenario = STATE.get('activeScenario') || 'none';
    const gates = STATE.get('gates') || [];
    
    // 1. SCENARIOS CHECK
    if (query.includes('scenario') || query.includes('status') || query.includes('what is happening')) {
      if (scenario === 'none') {
        return `**[AI Decision Engine]** Currently, the stadium operations are running smoothly under standard tournament conditions. All gates are **OPEN** and no major transit delays are reported.`;
      } else {
        return `**[AI Decision Engine] Warning Active:** The stadium is currently simulating the **"${scenario.replace('_', ' ').toUpperCase()}"** scenario. 
• Gates are affected (refer to Gates Status).
• Recommended volunteer SOP checklists have been dispatched.
• Review the specific recommendations tab under **Operations Command Center** for real-time guidance.`;
      }
    }

    // 2. STADIUM ROUTING & GATE CONGESTION
    if (query.includes('gate') || query.includes('entrance') || query.includes('congestion')) {
      const closedGates = gates.filter(g => g.status === 'closed');
      const highCongestion = gates.filter(g => g.congestion > 0.6 && g.status === 'open');
      
      let reply = `**[AI Routing Guidance]** Here is the live status of the entry gates: \n`;
      gates.forEach(g => {
        const percentage = Math.round(g.congestion * 100);
        reply += `- **Gate ${g.id}** (${g.name}): ${g.status.toUpperCase()} | Congestion: **${percentage}%**\n`;
      });

      if (closedGates.length > 0) {
        reply += `\n**[CRITICAL ALERT]** Gate ${closedGates.map(g => g.id).join(', ')} is currently closed. All spectators directed to this gate must be routed to Gate A or B.`;
      } else if (highCongestion.length > 0) {
        reply += `\n**[AI Recommendation]** Avoid Gate ${highCongestion.map(g => g.id).join(', ')} due to peak load. We recommend rerouting to **Gate D (West)**.`;
      }
      return reply;
    }

    // 3. ACCESSIBILITY OPTIONS
    if (query.includes('wheelchair') || query.includes('accessible') || query.includes('lift') || query.includes('disabled')) {
      const spots = CONSTANTS.ACCESSIBILITY_SPOTS;
      let reply = `**[AI Accessibility Companion]** Showing closest accessible infrastructure:\n`;
      spots.forEach(s => {
        reply += `- **${s.name}** (Type: ${s.type.toUpperCase()})\n`;
      });
      reply += `\n**Note**: In case of power failure in Sector E, use the North Lift Tower instead of East lifts.`;
      return reply;
    }

    // 4. EMERGENCY PROTOCOLS
    if (query.includes('emergency') || query.includes('fire') || query.includes('incident') || query.includes('evacuate')) {
      const currentIncidents = STATE.get('incidents') || [];
      let reply = `**[Emergency Center Response]** Active incidents count: **${currentIncidents.length}**\n`;
      
      if (currentIncidents.length > 0) {
        currentIncidents.forEach(inc => {
          reply += `- **${inc.id}** [${inc.type.toUpperCase()}]: ${inc.description} at ${inc.location} (${inc.time})\n`;
        });
      } else {
        reply += `No critical incidents reported. \n`;
      }
      
      reply += `\n**Standard Evacuation Plan:**
1. Open all exit corridors.
2. Direct spectators towards the nearest Gate exits (A, B, C, or D depending on stand location).
3. Do not use lifts/elevators; utilize ground level accessible ramps.`;
      return reply;
    }

    // 5. VOLUNTEER SOPS
    if (query.includes('sop') || query.includes('volunteer') || query.includes('duty')) {
      return `**[Volunteer AI Hub]** Use the **Volunteer Assistant** module to generate Standard Operating Procedures (SOPs). Available SOP drills include:
- Lost Child (SOP-011)
- Medical Emergency (SOP-024)
- Partial Power Failure (SOP-044)
- Crowd Surge at Gates (SOP-072)
- Fire/Smoke Incident (SOP-099)
Type the name of any incident in the chat or navigate to the Volunteer tab.`;
    }

    // 6. DEFAULT FALLBACK
    return `**[StadiumSphere AI Support]** I can help you with operations, navigation, and scenarios. Try typing:
- *"Show gate status"*
- *"What is the emergency plan?"*
- *"Where is accessibility support?"*
- *"Is there an active scenario?"*`;
  }
};

export default AI_ASSISTANT;
