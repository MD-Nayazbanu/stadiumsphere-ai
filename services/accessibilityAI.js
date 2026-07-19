import aiEngine from './aiEngine.js';
import { STATE } from '../js/state.js';

/**
 * Generate accessibility route recommendations and publish to STATE.
 * @param {Object} state
 */
export function generateAccessibilityRoutes(state = {}) {
  const snapshot = {
    avgCongestion: state.gates ? (state.gates.reduce((s,g)=>s+g.congestion,0)/ (state.gates.length||1)) : 0,
    activeIncidentCount: state.incidents ? state.incidents.length : 0,
    scenario: state.activeScenario || 'none'
  };

  const recs = aiEngine.generateRecommendations(snapshot, state);

  const routes = recs.map((r, idx) => ({
    id: `route_${Date.now()}_${idx}`,
    title: r.title,
    description: r.reasoning,
    route: r.action.includes('Gate') ? `${r.action} → Accessible Lift North` : 'Main Concourse → North Lift',
    wheelchairFriendly: true,
    alternativeDuringEmergency: r.priority === 'CRITICAL',
    confidencePercent: r.confidencePercent
  }));

  STATE.set('accessibilityRoutes', routes);
  return routes;
}

export default { generateAccessibilityRoutes };
