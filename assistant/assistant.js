/**
 * @fileoverview Conversational GenAI Decision Support Assistant for FIFA World Cup 2026.
 * Uses LLM when configured; falls back to deterministic heuristics offline.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';
import { generateCompletion, isLLMEnabled } from '../services/llmClient.js';

/**
 * Builds operational context payload for GenAI prompts.
 * @returns {Object}
 */
function buildStadiumContext() {
  const gates = STATE.get('gates') || [];
  const incidents = STATE.get('incidents') || [];
  const transport = STATE.get('transport') || [];
  return {
    scenario: STATE.get('activeScenario') || 'none',
    language: STATE.get('language') || 'en',
    gates: gates.map((g) => ({ id: g.id, name: g.name, status: g.status, congestion: Math.round(g.congestion * 100) })),
    incidents: incidents.map((i) => ({ id: i.id, type: i.type, location: i.location })),
    transport: transport.map((t) => ({ name: t.name, status: t.status, timeMin: t.timeMin })),
    accessibilitySpots: CONSTANTS.ACCESSIBILITY_SPOTS.map((s) => s.name),
    venue: 'FIFA World Cup 2026 — AT&T Stadium'
  };
}

/**
 * Deterministic heuristic fallback when LLM is unavailable.
 * @param {string} rawInput
 * @returns {string}
 */
function processMessageHeuristic(rawInput) {
  const query = rawInput.toLowerCase().trim();
  const scenario = STATE.get('activeScenario') || 'none';
  const gates = STATE.get('gates') || [];

  if (query.includes('gate') || query.includes('entrance') || query.includes('congestion')) {
    const closedGates = gates.filter((g) => g.status === 'closed');
    const highCongestion = gates.filter((g) => g.congestion > 0.6 && g.status === 'open');

    let reply = '**[AI Routing Guidance]** Here is the live status of the entry gates:\n';
    gates.forEach((g) => {
      const percentage = Math.round(g.congestion * 100);
      reply += `- **Gate ${g.id}** (${g.name}): ${g.status.toUpperCase()} | Congestion: **${percentage}%**\n`;
    });

    if (closedGates.length > 0) {
      reply += `\n**[CRITICAL ALERT]** Gate ${closedGates.map((g) => g.id).join(', ')} is currently closed. All spectators directed to this gate must be routed to Gate A or B.`;
    } else if (highCongestion.length > 0) {
      reply += `\n**[AI Recommendation]** Avoid Gate ${highCongestion.map((g) => g.id).join(', ')} due to peak load. We recommend rerouting to **Gate D (West)**.`;
    }
    return reply;
  }

  if (query.includes('scenario') || query.includes('status') || query.includes('what is happening')) {
    if (scenario === 'none') {
      return '**[AI Decision Engine]** Currently, the stadium operations are running smoothly under standard tournament conditions. All gates are **OPEN** and no major transit delays are reported.';
    }
    return `**[AI Decision Engine] Warning Active:** The stadium is currently simulating the **"${scenario.replace('_', ' ').toUpperCase()}"** scenario.\n• Gates are affected (refer to Gates Status).\n• Recommended volunteer SOP checklists have been dispatched.\n• Review the specific recommendations tab under **Operations Command Center** for real-time guidance.`;
  }

  if (query.includes('wheelchair') || query.includes('accessible') || query.includes('lift') || query.includes('disabled')) {
    const spots = CONSTANTS.ACCESSIBILITY_SPOTS;
    let reply = '**[AI Accessibility Companion]** Showing closest accessible infrastructure:\n';
    spots.forEach((s) => {
      reply += `- **${s.name}** (Type: ${s.type.toUpperCase()})\n`;
    });
    reply += '\n**Note**: In case of power failure in Sector E, use the North Lift Tower instead of East lifts.';
    return reply;
  }

  if (query.includes('emergency') || query.includes('fire') || query.includes('incident') || query.includes('evacuate')) {
    const currentIncidents = STATE.get('incidents') || [];
    let reply = `**[Emergency Center Response]** Active incidents count: **${currentIncidents.length}**\n`;
    if (currentIncidents.length > 0) {
      currentIncidents.forEach((inc) => {
        reply += `- **${inc.id}** [${inc.type.toUpperCase()}]: ${inc.description} at ${inc.location} (${inc.time})\n`;
      });
    } else {
      reply += 'No critical incidents reported.\n';
    }
    reply += '\n**Standard Evacuation Plan:**\n1. Open all exit corridors.\n2. Direct spectators towards the nearest Gate exits (A, B, C, or D depending on stand location).\n3. Do not use lifts/elevators; utilize ground level accessible ramps.';
    return reply;
  }

  if (query.includes('sop') || query.includes('volunteer') || query.includes('duty')) {
    return `**[Volunteer AI Hub]** Use the **Volunteer Assistant** module to generate Standard Operating Procedures (SOPs). Available SOP drills include:\n- Lost Child (SOP-011)\n- Medical Emergency (SOP-024)\n- Partial Power Failure (SOP-044)\n- Crowd Surge at Gates (SOP-072)\n- Fire/Smoke Incident (SOP-099)\nType the name of any incident in the chat or navigate to the Volunteer tab.`;
  }

  if (query.includes('itinerary') || query.includes('fan') || query.includes('match day')) {
    return '**[Fan Experience AI]** Navigate to the Fan Experience module and click **Generate AI Itinerary** for a personalized match-day plan based on current gate congestion and active scenarios.';
  }

  return '**[StadiumSphere AI Support]** I can help you with operations, navigation, and scenarios. Try typing:\n- *"Show gate status"*\n- *"What is the emergency plan?"*\n- *"Where is accessibility support?"*\n- *"Is there an active scenario?"*';
}

export const AI_ASSISTANT = {
  /**
   * Processes user messages via Generative AI with heuristic fallback.
   * @param {string} rawInput - User text query.
   * @returns {Promise<{text: string, source: string}>}
   */
  async processMessage(rawInput) {
    if (!rawInput || typeof rawInput !== 'string') {
      return { text: 'Please input a valid command or query.', source: 'validation' };
    }

    const context = buildStadiumContext();

    if (isLLMEnabled()) {
      const result = await generateCompletion({ userPrompt: rawInput, context });
      if (result.text) {
        return { text: `**[GenAI Response]**\n${result.text}`, source: result.source };
      }
    }

    return { text: processMessageHeuristic(rawInput), source: 'heuristic' };
  },

  /**
   * Synchronous fallback for diagnostics and legacy callers.
   * @param {string} rawInput
   * @returns {string}
   */
  processMessageSync(rawInput) {
    return processMessageHeuristic(rawInput);
  }
};

export default AI_ASSISTANT;
