import aiEngine from './aiEngine.js';
import { STATE } from '../js/state.js';

/**
 * Generate transport forecasts and publish to STATE.transportForecasts
 * @param {Object} state
 */
export function generateTransportForecasts(state = {}) {
  const gates = state.gates || [];
  const transport = state.transport || [];

  const gatePreds = gates.map(g => aiEngine.predictGateMetrics(g));
  const transportForecasts = transport.map(t => ({
    id: t.id || t.type,
    name: t.name,
    predictedDelayMin: t.status === 'delayed' ? Math.round(t.timeMin * 0.6) : Math.round(t.timeMin * 0.15),
    demandSurgePct: Math.min(95, Math.round((gates.reduce((s,g)=>s+g.congestion,0)/ (gates.length||1)) * 100)),
    recommendedAction: t.status === 'delayed' ? 'Boost Shuttle Frequency' : 'Maintain Pace',
    confidencePercent: 70 + Math.round((gates.reduce((s, g) => s + g.congestion, 0) / (gates.length || 1)) * 20)
  }));

  const summary = {
    gatePredictions: gatePreds,
    transportForecasts,
    updatedAt: new Date().toISOString()
  };

  STATE.set('transportForecasts', summary);
  return summary;
}

export default { generateTransportForecasts };
