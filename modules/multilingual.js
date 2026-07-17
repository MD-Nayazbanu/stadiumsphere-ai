/**
 * @fileoverview Multilingual Translation Engine.
 */

import { STATE } from '../js/state.js';
import { CONSTANTS } from '../js/constants.js';

export const MULTILINGUAL = {
  /**
   * Initializes translations and subscribes to language changes.
   */
  init() {
    STATE.subscribe('language', () => this.translateDOM());
    this.translateDOM();
  },

  /**
   * Scans elements containing [data-i18n] and replaces their content with translated values.
   * @param {HTMLElement|Document} [root=document] - Element sub-tree to translate.
   */
  translateDOM(root = document) {
    const lang = STATE.get('language') || 'en';
    const dict = CONSTANTS.TRANSLATIONS[lang] || CONSTANTS.TRANSLATIONS.en;
    
    const elements = root.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          el.placeholder = dict[key];
        } else {
          el.textContent = dict[key];
        }
      }
    });

    // Handle directionality if Arabic is selected
    document.documentElement.dir = (lang === 'ar') ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  },

  /**
   * Translates a single text key.
   * @param {string} key - Dictionary translation key.
   * @returns {string} Translated text.
   */
  translate(key) {
    const lang = STATE.get('language') || 'en';
    const dict = CONSTANTS.TRANSLATIONS[lang] || CONSTANTS.TRANSLATIONS.en;
    return dict[key] || key;
  }
};

export default MULTILINGUAL;
