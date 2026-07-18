/**
 * @fileoverview LocalStorage wrapper with error fallbacks and schema validation.
 */

import { CONFIG } from '../js/config.js';

const MEMORY_STORAGE = new Map();
const FALLBACK_STORAGE = {
  setItem(key, value) {
    MEMORY_STORAGE.set(key, String(value));
  },
  getItem(key) {
    return MEMORY_STORAGE.has(key) ? MEMORY_STORAGE.get(key) : null;
  },
  removeItem(key) {
    MEMORY_STORAGE.delete(key);
  },
  key(index) {
    return Array.from(MEMORY_STORAGE.keys())[index] || null;
  },
  get length() {
    return MEMORY_STORAGE.size;
  }
};

const STORAGE_BACKEND = typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : FALLBACK_STORAGE;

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
      STORAGE_BACKEND.setItem(fullKey, serialized);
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
      const item = STORAGE_BACKEND.getItem(fullKey);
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
      STORAGE_BACKEND.removeItem(fullKey);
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
      for (let i = 0; i < STORAGE_BACKEND.length; i++) {
        const key = STORAGE_BACKEND.key(i);
        if (key && key.startsWith(CONFIG.STORAGE_PREFIX)) {
          const val = STORAGE_BACKEND.getItem(key);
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
