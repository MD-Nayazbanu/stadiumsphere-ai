/**
 * @fileoverview Reusable component renderer library for StadiumSphere AI.
 * Centralizes HTML markup generation to ensure consistent styling,
 * prevent duplicate logic, and enforce accessibility properties.
 */

import { escapeHTML } from './utils.js';

/**
 * Generates an HSL status badge element.
 * @param {string} text - Display text for the badge.
 * @param {string} [type='online'] - Badge type ('online', 'offline', 'warning', 'success', 'emergency').
 * @returns {string} HTML string representing the badge.
 */
export function renderStatusBadge(text, type = 'online') {
  const safeText = escapeHTML(text);
  const typeClass = `status-${type}`;
  let icon = 'fa-circle';
  
  if (type === 'offline' || type === 'emergency') {
    icon = 'fa-exclamation-triangle';
  } else if (type === 'warning') {
    icon = 'fa-exclamation-circle';
  } else if (type === 'success') {
    icon = 'fa-check';
  } else if (type === 'online') {
    icon = 'fa-signal';
  }

  return `
    <span class="status-badge ${typeClass}">
      <i class="fas ${icon}" aria-hidden="true"></i> 
      <span>${safeText}</span>
    </span>
  `;
}

/**
 * Generates a standard KPI card widget.
 * @param {Object} params - Card parameters.
 * @param {string} params.title - Title of the KPI card.
 * @param {string|number} params.value - Current value of the KPI.
 * @param {string} params.trend - Description of the trend.
 * @param {string} params.trendDirection - Trend direction ('up', 'down', 'neutral').
 * @param {string} params.icon - FontAwesome icon class (e.g. 'fa-users').
 * @param {string} params.badgeText - Context badge description.
 * @param {string} [params.badgeType='online'] - Context badge color class.
 * @param {number} [params.progressPct=100] - Percentage for the visual track slider.
 * @returns {string} HTML string representing the KPI card.
 */
export function renderKPICard({ title, value, trend, trendDirection, icon, badgeText, badgeType = 'online', progressPct = 100 }) {
  const safeTitle = escapeHTML(title);
  const safeValue = escapeHTML(String(value));
  const safeTrend = escapeHTML(trend);
  const safeIcon = escapeHTML(icon);
  const pct = Math.max(0, Math.min(100, progressPct));
  
  const badgeHtml = badgeText ? renderStatusBadge(badgeText, badgeType) : '';
  
  return `
    <div class="card kpi-card" role="region" aria-label="${safeTitle} KPI">
      <div class="kpi-card-top">
        <div class="kpi-icon" aria-hidden="true"><i class="fas ${safeIcon}"></i></div>
        ${badgeHtml}
      </div>
      <h2>${safeTitle}</h2>
      <div class="kpi-value">${safeValue}</div>
      <div class="kpi-trend ${trendDirection}">${safeTrend}</div>
      <div class="progress-track" aria-label="${safeTitle} progress ${pct}%">
        <span style="width:${pct}%"></span>
      </div>
    </div>
  `;
}

/**
 * Generates an AI recommendation insight banner.
 * @param {string} title - Title of the AI recommendation.
 * @param {string} desc - Actionable instruction details.
 * @param {string} priority - Priority level ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW').
 * @param {string} reasoning - Contextual justification logic.
 * @returns {string} HTML string representing the AI insight banner.
 */
export function renderAIInsightBanner(title, desc, priority, reasoning) {
  const safeTitle = escapeHTML(title);
  const safeDesc = escapeHTML(desc);
  const safePriority = escapeHTML(priority).toUpperCase();
  const safeReasoning = escapeHTML(reasoning);
  const priorityClass = `priority-${safePriority.toLowerCase()}`;
  
  return `
    <div class="rec-item ${priorityClass}" role="alert">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong>${safeTitle}</strong>
        <span class="status-badge status-${safePriority === 'CRITICAL' ? 'emergency' : safePriority === 'HIGH' ? 'warning' : 'success'}" style="font-size:0.75rem; padding: 0.2rem 0.5rem;">
          ${safePriority}
        </span>
      </div>
      <p style="font-size:0.88rem; margin-top: 6px; color: var(--text-primary); font-weight: 500;">${safeDesc}</p>
      <span style="font-size:0.8rem; color:var(--text-secondary); display:block; margin-top: 6px; border-top:1px dashed var(--border-color); padding-top:4px;">
        <i class="fas fa-brain" aria-hidden="true" style="color:var(--primary-color);"></i> Reason: ${safeReasoning}
      </span>
    </div>
  `;
}

/**
 * Generates an active incident log card.
 * @param {Object} params - Card parameters.
 * @param {string} params.id - Incident identifier.
 * @param {string} params.time - Timestamp string.
 * @param {string} params.location - Sector coordinate / gate descriptor.
 * @param {string} params.type - Incident category ('medical', 'security', 'crowd').
 * @param {string} params.description - Event log notes.
 * @returns {string} HTML string representing the incident card.
 */
export function renderIncidentCard({ id, time, location, type, description }) {
  const safeId = escapeHTML(id);
  const safeTime = escapeHTML(time);
  const safeLoc = escapeHTML(location);
  const safeType = escapeHTML(type).toUpperCase();
  const safeDesc = escapeHTML(description);
  
  let icon = 'fa-shield-alt';
  if (type === 'medical') icon = 'fa-heartbeat';
  if (type === 'crowd') icon = 'fa-users';

  return `
    <div class="card alert-pulse" style="margin-bottom:10px; display:flex; flex-direction:column; gap:5px; border-left: 5px solid var(--fifa-red); padding:1rem;" role="log">
      <div style="display:flex; justify-content:space-between; width:100%; font-size:0.8rem; color:var(--text-secondary);">
        <strong>ID: ${safeId}</strong>
        <span><i class="far fa-clock" aria-hidden="true"></i> ${safeTime}</span>
      </div>
      <strong style="font-size:0.95rem; color:var(--text-primary);">
        <i class="fas ${icon}" aria-hidden="true" style="margin-right:5px; color:var(--fifa-red);"></i>
        ${safeLoc} - ${safeType}
      </strong>
      <p style="font-size:0.85rem; color:var(--text-secondary);">${safeDesc}</p>
    </div>
  `;
}

/**
 * Generates a match day timeline milestone.
 * @param {string} time - Time identifier (e.g. '18:30').
 * @param {string} title - Description text.
 * @param {string} badgeText - Category indicator display.
 * @param {string} badgeClass - Badge class label ('success', 'warning', 'online').
 * @returns {string} HTML string representing the timeline item.
 */
export function renderTimelineItem(time, title, badgeText, badgeClass) {
  const safeTime = escapeHTML(time);
  const safeTitle = escapeHTML(title);
  const badgeHtml = badgeText ? renderStatusBadge(badgeText, badgeClass) : '';

  return `
    <div style="border-bottom:1px solid var(--border-color); padding: 10px 0; display:flex; justify-content:space-between; align-items:center;">
      <span><strong>${safeTime}</strong> — ${safeTitle}</span>
      ${badgeHtml}
    </div>
  `;
}

/**
 * Generates a standard styled action button.
 * @param {string} text - Button caption.
 * @param {string} iconClass - CSS class for the icon (e.g., 'fa-paper-plane').
 * @param {string} id - Identifier.
 * @param {string} [customClass='btn-secondary'] - Additional button classes.
 * @param {string} [type='button'] - Button input type.
 * @returns {string} HTML string representing the button.
 */
export function renderButton(text, iconClass, id, customClass = 'btn-secondary', type = 'button') {
  const safeText = escapeHTML(text);
  const safeIcon = escapeHTML(iconClass);
  const safeId = escapeHTML(id);
  const safeClass = escapeHTML(customClass);
  const safeType = escapeHTML(type);

  return `
    <button type="${safeType}" id="${safeId}" class="btn ${safeClass}">
      <i class="fas ${safeIcon}" aria-hidden="true"></i> <span>${safeText}</span>
    </button>
  `;
}

/**
 * Generates a loading state placeholder skeleton.
 * @returns {string} HTML string representing the skeleton.
 */
export function renderLoadingSkeleton() {
  return `
    <div class="card" style="display:flex; flex-direction:column; gap:12px; opacity:0.6;" aria-hidden="true">
      <div style="height: 18px; width: 45%; background: var(--border-color); border-radius: 4px;" class="shimmer"></div>
      <div style="height: 28px; width: 75%; background: var(--border-color); border-radius: 6px;" class="shimmer"></div>
      <div style="height: 14px; width: 90%; background: var(--border-color); border-radius: 4px;" class="shimmer"></div>
      <div style="height: 8px; width: 100%; background: var(--border-color); border-radius: 2px;"></div>
    </div>
  `;
}
