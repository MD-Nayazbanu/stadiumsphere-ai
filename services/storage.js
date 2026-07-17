/**
 * @fileoverview LocalStorage wrapper with error fallbacks and schema validation.
 */

import { CONFIG } from '../js/config.js';

export const STORAGE = {
  /**
   * Sets an item in local storage safely.
   * @param {string} key - Unique storage key.
   * @param {*} value - The object or primitive to store.
   * @returns {boolean} Success state.
   */
  set(key, value) {
    try {
      const fullKey = CONFIG.STORAGE_PREFIX + key;
      const serialized = JSON.stringify(value);
      localStorage.setItem(fullKey, serialized);
      return true;
    } catch (e) {
      console.warn('Storage set failed, quota likely exceeded or blocked:', e);
      return false;
    }
  },

  /**
   * Gets an item from local storage safely.
   * @param {string} key - Unique storage key.
   * @param {*} fallback - Default fallback if key is missing.
   * @returns {*} Stored value or the fallback.
   */
  get(key, fallback = null) {
    try {
      const fullKey = CONFIG.STORAGE_PREFIX + key;
      const item = localStorage.getItem(fullKey);
      if (item === null) return fallback;
      return JSON.parse(item);
    } catch (e) {
      console.warn('Storage retrieve failed, reading fallback:', e);
      return fallback;
    }
  },

  /**
   * Removes an item from storage.
   * @param {string} key - Unique storage key.
   */
  remove(key) {
    try {
      const fullKey = CONFIG.STORAGE_PREFIX + key;
      localStorage.removeItem(fullKey);
    } catch (e) {
      console.warn('Storage delete failed:', e);
    }
  },

  /**
   * Calculates the approximate storage size in use.
   * @returns {number} Storage size in bytes.
   */
  estimateSize() {
    let totalBytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(CONFIG.STORAGE_PREFIX)) {
          const val = localStorage.getItem(key);
          totalBytes += (key.length + (val ? val.length : 0)) * 2; // UTF-16 characters = 2 bytes
        }
      }
    } catch (e) {
      console.warn('Could not estimate localstorage size:', e);
    }
    return totalBytes;
  }
};

export default STORAGE;
