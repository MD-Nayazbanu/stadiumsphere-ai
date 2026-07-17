/**
 * @fileoverview Reusable utility functions for sanitization, DOM caching, event debouncing, and performance telemetry.
 */

/**
 * Escapes HTML characters to prevent cross-site scripting (XSS).
 * @param {string} unsafeStr - The raw, potentially unsafe string.
 * @returns {string} The escaped safe string.
 */
export function escapeHTML(unsafeStr) {
  if (typeof unsafeStr !== 'string') return '';
  return unsafeStr
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Validates file properties before simulating upload/parsing.
 * @param {File} file - The file object to validate.
 * @param {number} maxMb - Maximum allowed file size in MB.
 * @param {Array<string>} allowedTypes - Array of allowed mime-types.
 * @returns {boolean} True if the file matches specifications.
 */
export function validateFile(file, maxMb, allowedTypes) {
  if (!file) return false;
  const sizeMb = file.size / (1024 * 1024);
  if (sizeMb > maxMb) return false;
  if (!allowedTypes.includes(file.type)) return false;
  return true;
}

/**
 * Creates a debounced version of the provided function.
 * @param {Function} func - The function to debounce.
 * @param {number} wait - Wait interval in milliseconds.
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
 * Measures the execution time of a code block.
 * @param {string} name - Label for the performance trace.
 * @param {Function} fn - The function to profile.
 * @returns {*} The return value of the profiled function.
 */
export function profileExecution(name, fn) {
  const t0 = performance.now();
  const result = fn();
  const t1 = performance.now();
  const duration = t1 - t0;
  
  if (window.performanceMetrics) {
    window.performanceMetrics[name] = duration;
  } else {
    window.performanceMetrics = { [name]: duration };
  }
  return result;
}

/**
 * Quick query selector helper.
 * @param {string} selector - CSS selector.
 * @param {HTMLElement|Document} [parent=document] - Parent container element.
 * @returns {HTMLElement|null} The selected element.
 */
export function $(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * Quick query selector all helper.
 * @param {string} selector - CSS selector.
 * @param {HTMLElement|Document} [parent=document] - Parent container element.
 * @returns {NodeListOf<HTMLElement>} List of matching elements.
 */
export function $$(selector, parent = document) {
  return parent.querySelectorAll(selector);
}
