/**
 * @fileoverview Main Entry Point. Bootstraps modules, registers SPA routing pathways, and wires the Chatbot Widget.
 */

import { STATE } from './js/state.js';
import { ROUTER } from './js/router.js';
import { MULTILINGUAL } from './modules/multilingual.js';
import { NOTIFICATIONS } from './modules/notifications.js';
import { STORAGE } from './services/storage.js';
import { FIREBASE_SERVICE } from './services/firebase.js';
import { escapeHTML, $ } from './js/utils.js';

// Module View imports
import { DASHBOARD } from './modules/dashboard.js';
import { NAVIGATOR } from './modules/navigator.js';
import { CROWD } from './modules/crowd.js';
import { TRANSPORT } from './modules/transport.js';
import { ACCESSIBILITY } from './modules/accessibility.js';
import { VOLUNTEER } from './modules/volunteer.js';
import { OPERATIONS } from './modules/operations.js';
import { EMERGENCY } from './modules/emergency.js';
import { SUSTAINABILITY } from './modules/sustainability.js';
import { FAN } from './modules/fan.js';
import { DIAGNOSTICS } from './modules/diagnostics.js';

import { AI_ASSISTANT } from './assistant/assistant.js';

/**
 * Initializes and wires the application layout.
 */
async function bootstrapApp() {
  // 1. Initialize core system utilities
  NOTIFICATIONS.init();
  MULTILINGUAL.init();
  
  // 2. Initialize sync services
  await FIREBASE_SERVICE.init();

  // 3. Register route callbacks
  ROUTER.register('dashboard', () => renderView('dashboard', DASHBOARD));
  ROUTER.register('navigator', () => renderView('navigator', NAVIGATOR));
  ROUTER.register('crowd', () => renderView('crowd', CROWD));
  ROUTER.register('transport', () => renderView('transport', TRANSPORT));
  ROUTER.register('accessibility', () => renderView('accessibility', ACCESSIBILITY));
  ROUTER.register('volunteer', () => renderView('volunteer', VOLUNTEER));
  ROUTER.register('operations', () => renderView('operations', OPERATIONS));
  ROUTER.register('emergency', () => renderView('emergency', EMERGENCY));
  ROUTER.register('sustainability', () => renderView('sustainability', SUSTAINABILITY));
  ROUTER.register('fan', () => renderView('fan', FAN));
  ROUTER.register('diagnostics', () => renderView('diagnostics', DIAGNOSTICS));

  // Initialize router
  ROUTER.init();

  // 4. Bind Global UI Events
  setupGlobalEvents();
  setupChatWidget();
}

/**
 * Sweeps views to make the target active.
 * @param {string} viewId - View route name.
 * @param {Object} moduleObj - Target render module instance.
 */
function renderView(viewId, moduleObj) {
  // Hide all sections
  const sections = document.querySelectorAll('.view-section');
  sections.forEach(s => s.classList.remove('active'));

  const target = $(`#view-${viewId}`);
  if (target) {
    target.classList.add('active');
    
    // Invoke module initialize and render routines
    if (typeof moduleObj.init === 'function') {
      moduleObj.init();
    }
    moduleObj.render();
  }
}

/**
 * Configures top status banners, offline state changes, and language switches.
 */
function setupGlobalEvents() {
  // Watch online status to render sync headers
  const syncLabel = $('#sync-status-indicator');
  const connLabel = $('#conn-status-indicator');

  STATE.subscribe('connectionStatus', (status) => {
    if (connLabel) {
      connLabel.className = `status-badge ${status === 'online' ? 'status-online' : 'status-offline'}`;
      connLabel.innerHTML = `<i class="fas fa-signal"></i> ${status === 'online' ? 'Connected' : 'Offline Mode'}`;
    }
  });

  STATE.subscribe('syncStatus', (status) => {
    if (syncLabel) {
      let text = 'Synced';
      if (status === 'syncing') text = 'Syncing...';
      if (status === 'error') text = 'Cloud Sync Error';
      syncLabel.textContent = text;
      
      const timeLabel = $('#sync-time-indicator');
      if (timeLabel) timeLabel.textContent = STATE.get('lastSync');
    }
  });

  // Wire Language selector
  const langSelect = $('#global-lang-select');
  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      STATE.set('language', e.target.value);
    });
  }

  // Keyboard accessibility triggers: Esc key minimizes active overlays
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const chat = $('#chat-widget');
      if (chat && chat.style.height === '400px') {
        toggleChat(false);
      }
    }
  });
}

/**
 * Initializes interactive operations panel chat window.
 */
function setupChatWidget() {
  const chat = $('#chat-widget');
  const chatToggle = $('#chat-toggle');
  const closeChat = $('#chat-close');
  const form = $('#chat-form');
  const input = $('#chat-input');
  const messages = $('#chat-messages');

  if (!chat || !chatToggle || !closeChat || !form || !input || !messages) return;

  chatToggle.addEventListener('click', () => {
    const active = chat.style.height === '400px';
    toggleChat(!active);
  });

  closeChat.addEventListener('click', () => {
    toggleChat(false);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const txt = input.value.trim();
    if (!txt) return;

    // Append user dialogue box safely
    appendMessage(txt, 'user');
    input.value = '';

    // Simulate AI decision delay
    setTimeout(() => {
      const response = AI_ASSISTANT.processMessage(txt);
      appendMessage(response, 'assistant');
    }, 450);
  });

  // Greet user
  appendMessage('Welcome to StadiumSphere AI Assistant. How can I assist you with stadium operations or match itinerary?', 'assistant');
}

/**
 * Sets chat height layouts.
 * @param {boolean} open - Expansion toggle.
 */
function toggleChat(open) {
  const chat = $('#chat-widget');
  if (!chat) return;
  chat.style.height = open ? '400px' : '45px';
}

/**
 * Safely appends messages using secure escaping.
 * @param {string} text - Message context.
 * @param {string} sender - user or assistant identifier.
 */
function appendMessage(text, sender) {
  const container = $('#chat-messages');
  if (!container) return;

  const msg = document.createElement('div');
  msg.className = `ai-msg ai-msg-${sender}`;
  msg.style.whiteSpace = 'pre-wrap';
  
  // Format basic markdown bolding/bullets safely
  let formatted = escapeHTML(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.*)/gm, '• $1');

  msg.innerHTML = formatted;
  container.appendChild(msg);

  // Scroll to bottom
  container.scrollTop = container.scrollHeight;
}

// Bootstrap once DOM loads
document.addEventListener('DOMContentLoaded', bootstrapApp);
export default bootstrapApp;
