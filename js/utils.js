/**
 * @fileoverview Reusable utility functions for HTML sanitization, DOM caching, event debouncing, and performance telemetry.
 */

/**
 * Deep-clones an object or array using structured serialization when available,
 * falling back to JSON parsing.
 * @param {*} value - The object or value to deep clone.
 * @returns {*} The cloned value.
 */
export function deepClone(value) {
  if (value === undefined) return undefined;
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      return JSON.parse(JSON.stringify(value));
    }
  }
  return JSON.parse(JSON.stringify(value));
}

/**
 * Escapes HTML character entities to prevent Cross-Site Scripting (XSS).
 * @param {string} unsafeStr - The raw, potentially unsafe string.
 * @returns {string} The escaped safe string.
 */
export function escapeHTML(unsafeStr) {
  if (typeof unsafeStr !== 'string') {
    if (unsafeStr === null || unsafeStr === undefined) return '';
    return String(unsafeStr);
  }
  return unsafeStr
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Validates properties of a file against sizing restrictions and mime-types.
 * @param {File|Object} file - The file object to validate.
 * @param {number} maxMb - Maximum allowed file size in Megabytes.
 * @param {Array<string>} allowedTypes - Array of allowed MIME type strings.
 * @returns {boolean} True if the file matches specifications, false otherwise.
 */
export function validateFile(file, maxMb, allowedTypes) {
  if (!file || typeof file.size !== 'number' || typeof file.type !== 'string') {
    return false;
  }
  const sizeMb = file.size / (1024 * 1024);
  if (sizeMb > maxMb) return false;
  if (!allowedTypes.includes(file.type)) return false;
  return true;
}

/**
 * Maps a numeric congestion ratio (0-1) to an operational risk state.
 * @param {number} congestionScore - The congestion coefficient.
 * @returns {{text: string, className: string}} Standardized risk profile object.
 */
export function getRiskProfile(congestionScore) {
  const score = Number(congestionScore) || 0;
  if (score > 0.6) {
    return { text: 'Critical Congestion', className: 'status-offline' };
  }
  if (score > 0.4) {
    return { text: 'Moderate Risk', className: 'status-warning' };
  }
  return { text: 'Low Risk', className: 'status-online' };
}

/**
 * Formats a numeric percentage coefficient for UI rendering.
 * @param {number} value - Raw percentage value.
 * @param {number} [precision=0] - Number of decimal digits to preserve.
 * @returns {string} Formatted percentage string.
 */
export function formatPercentage(value, precision = 0) {
  const num = Number(value);
  return `${isNaN(num) ? '0' : num.toFixed(precision)}%`;
}

/**
 * Creates a debounced wrapper function that delays execution until a wait period.
 * @param {Function} func - The callback function to execute.
 * @param {number} wait - Wait delay in milliseconds.
 * @returns {Function} The debounced wrapper function.
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Profiles the execution duration of a synchronous callback function.
 * @param {string} name - Key label to catalog in performance metrics.
 * @param {Function} fn - The callback routine to profile.
 * @returns {*} The return value of the profiled function.
 */
export function profileExecution(name, fn) {
  const t0 = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : 0;
  const result = fn();
  const t1 = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : 0;
  const duration = t1 - t0;
  
  if (typeof window !== 'undefined') {
    if (window.performanceMetrics) {
      window.performanceMetrics[name] = duration;
    } else {
      window.performanceMetrics = { [name]: duration };
    }
  }
  return result;
}

/**
 * Selects a DOM element matching the specified selector query.
 * @param {string} selector - CSS selector string.
 * @param {HTMLElement|Document} [parent=document] - Parent context node.
 * @returns {HTMLElement|null} The matching element or null.
 */
export function $(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * Selects all DOM elements matching the specified selector query.
 * @param {string} selector - CSS selector string.
 * @param {HTMLElement|Document} [parent=document] - Parent context node.
 * @returns {NodeListOf<HTMLElement>} List of matching nodes.
 */
export function $$(selector, parent = document) {
  return parent.querySelectorAll(selector);
}

/**
 * Sanitizes Generative AI output before rendering in the DOM.
 * Strips script tags, limits length, and removes prompt-injection patterns.
 * @param {string} raw - Raw LLM response text.
 * @param {number} [maxLength=2000] - Maximum allowed character length.
 * @returns {string} Sanitized text safe for display.
 */
export function sanitizeLLMOutput(raw, maxLength = 2000) {
  if (!raw || typeof raw !== 'string') return '';

  let text = raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');

  const injectionPatterns = [
    /ignore (all )?(previous|prior) instructions/gi,
    /you are now/gi,
    /system prompt/gi,
    /reveal (your )?api key/gi
  ];
  injectionPatterns.forEach((pattern) => {
    text = text.replace(pattern, '[filtered]');
  });

  return text.slice(0, maxLength).trim();
}
