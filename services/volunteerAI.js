import aiEngine from './aiEngine.js';
import { STATE } from '../js/state.js';

/**
 * Generate volunteer missions from the current state snapshot and publish to STATE.
 * @param {Object} state
 */
export function generateVolunteerMissions(state = {}) {
  const snapshot = {
    avgCongestion: state.gates ? (state.gates.reduce((s,g)=>s+g.congestion,0)/ (state.gates.length||1)) : 0,
    activeIncidentCount: state.incidents ? state.incidents.length : 0,
    transportDelayActive: state.transport ? state.transport.some(t=>t.status==='delayed') : false,
    scenario: state.activeScenario || 'none'
  };

  const recs = aiEngine.generateRecommendations(snapshot, state);

  // Map recommendations to volunteer missions
  const missions = recs.map((r, idx) => ({
    id: `mission_${Date.now()}_${idx}`,
    title: r.title,
    priority: r.priority,
    estimatedDurationMin: Math.max(8, Math.round(r.expectedImpactPercent / 4)),
    recommendedRoute: r.action.includes('Gate') ? r.action : 'Plaza Central → Gate D',
    reason: r.reasoning,
    status: 'pending',
    confidencePercent: r.confidencePercent
  }));

  STATE.set('volunteerMissions', missions);
  return missions;
}

export default { generateVolunteerMissions };
