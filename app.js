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

const CHAT_OPEN_CLASS = 'chat-open';
const CHAT_CLOSED_CLASS = 'chat-closed';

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
    
    // Enforce instant dynamic translation
    MULTILINGUAL.translateDOM(target);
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
      if (chat && chat.classList.contains(CHAT_OPEN_CLASS)) {
        setChatState(false, { focusLauncher: true });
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
  const launcher = $('#chat-launcher');
  const form = $('#chat-form');
  const input = $('#chat-input');
  const messages = $('#chat-messages');

  if (!chat || !chatToggle || !closeChat || !launcher || !form || !input || !messages) return;

  chatToggle.addEventListener('click', (event) => {
    if (event.target.closest('button')) return;
    setChatState(!chat.classList.contains(CHAT_OPEN_CLASS), { focusInput: true });
  });

  closeChat.addEventListener('click', (event) => {
    event.stopPropagation();
    setChatState(false, { focusLauncher: true });
  });

  launcher.addEventListener('click', () => {
    setChatState(true, { focusInput: true });
  });

  launcher.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setChatState(true, { focusInput: true });
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const txt = input.value.trim();
    if (!txt) return;

    appendMessage(txt, 'user');
    input.value = '';
    setChatLoading(true);

    try {
      const result = await AI_ASSISTANT.processMessage(txt);
      appendMessage(result.text, 'assistant');
    } catch {
      appendMessage('**[StadiumSphere AI]** Unable to process your request. Please try again.', 'assistant');
    } finally {
      setChatLoading(false);
    }
  });

  const initialOpen = STATE.get('assistantOpen') ?? true;
  setChatState(initialOpen, { focusInput: false, focusLauncher: false });

  appendMessage('Welcome to StadiumSphere AI Assistant. How can I assist you with stadium operations or match itinerary?', 'assistant');
}

/**
 * Applies the assistant widget open/closed state via CSS classes.
 * @param {boolean} open - Whether the assistant should be visible and interactive.
 * @param {Object} [options={}] - Optional focus handling and animation behavior.
 */
function setChatState(open, options = {}) {
  const chat = $('#chat-widget');
  const launcher = $('#chat-launcher');
  const input = $('#chat-input');

  if (!chat || !launcher) return;

  chat.classList.toggle(CHAT_OPEN_CLASS, open);
  chat.classList.toggle(CHAT_CLOSED_CLASS, !open);
  chat.setAttribute('aria-hidden', String(!open));
  chat.setAttribute('aria-modal', String(open));
  launcher.setAttribute('aria-expanded', String(open));
  launcher.classList.toggle('is-visible', !open);
  STATE.set('assistantOpen', open);

  if (open && options.focusInput !== false) {
    requestAnimationFrame(() => input?.focus());
  } else if (!open && options.focusLauncher !== false) {
    requestAnimationFrame(() => launcher.focus());
  }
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

  if (sender === 'assistant') {
    const announcer = $('#screen-reader-announcer');
    if (announcer) {
      announcer.textContent = text.replace(/\*\*/g, '');
    }
  }

  container.scrollTop = container.scrollHeight;
}

/**
 * Toggles loading state on the chat widget for GenAI requests.
 * @param {boolean} loading
 */
function setChatLoading(loading) {
  const messages = $('#chat-messages');
  const input = $('#chat-input');
  const existing = $('#chat-loading-indicator');

  if (messages) messages.setAttribute('aria-busy', String(loading));
  if (input) input.disabled = loading;

  if (loading && !existing) {
    const indicator = document.createElement('div');
    indicator.id = 'chat-loading-indicator';
    indicator.className = 'ai-msg ai-msg-assistant';
    indicator.setAttribute('aria-live', 'polite');
    indicator.textContent = 'AI is thinking...';
    messages?.appendChild(indicator);
    messages.scrollTop = messages.scrollHeight;
  } else if (!loading && existing) {
    existing.remove();
  }
}

// Bootstrap once DOM loads
document.addEventListener('DOMContentLoaded', bootstrapApp);
export default bootstrapApp;
