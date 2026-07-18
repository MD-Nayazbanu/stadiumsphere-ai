import test from 'node:test';
import assert from 'node:assert/strict';

import { CONSTANTS } from '../js/constants.js';
import { STATE } from '../js/state.js';
import { ACCESSIBILITY } from '../modules/accessibility.js';

class FakeClassList {
  constructor() {
    this.values = new Set();
  }
  add(...tokens) {
    tokens.forEach((token) => this.values.add(token));
  }
  remove(...tokens) {
    tokens.forEach((token) => this.values.delete(token));
  }
  contains(token) {
    return this.values.has(token);
  }
}

function resetAccessibilityState() {
  global.document = {
    body: {
      classList: new FakeClassList()
    }
  };
  global.window = {};
  STATE.update({ theme: 'dark', fontSize: 'normal', motion: 'normal' });
}

test('accessibility module applies theme and motion classes', () => {
  resetAccessibilityState();
  document.body.className = '';
  ACCESSIBILITY.applyTheme('high-contrast');
  ACCESSIBILITY.applyFontSize('xlarge');
  ACCESSIBILITY.applyMotion('reduced');
  assert.ok(document.body.classList.contains('theme-high-contrast'));
  assert.ok(document.body.classList.contains('font-xlarge'));
  assert.ok(document.body.classList.contains('reduced-motion'));
});

test('localization dictionary includes all required languages', () => {
  const languages = Object.keys(CONSTANTS.TRANSLATIONS);
  assert.deepEqual(languages.sort(), ['ar', 'en', 'es', 'fr', 'hi', 'pt']);
  assert.ok(CONSTANTS.TRANSLATIONS.en.title);
  assert.ok(CONSTANTS.TRANSLATIONS.es.subtitle);
});
