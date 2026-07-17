/**
 * @fileoverview Toast and alert notification overlay manager.
 */

import { escapeHTML } from '../js/utils.js';

export const NOTIFICATIONS = {
  containerId: 'toast-container',

  /**
   * Initializes the notification container in DOM.
   */
  init() {
    let container = document.getElementById(this.containerId);
    if (!container) {
      container = document.createElement('div');
      container.id = this.containerId;
      container.style.position = 'fixed';
      container.style.top = '20px';
      container.style.right = '20px';
      container.style.display = 'flex';
      container.style.flexDirection = 'column';
      container.style.gap = '10px';
      container.style.zIndex = '9999';
      document.body.appendChild(container);
    }

    // Attach to window globally for decisionEngine module
    window.toastNotification = (title, msg, type) => this.show(title, msg, type);
  },

  /**
   * Creates and displays a toast notification.
   * @param {string} title - Brief banner text.
   * @param {string} message - Content summary.
   * @param {string} [type='info'] - Severity level: info, success, warning, critical.
   */
  show(title, message, type = 'info') {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast-alert';
    
    // Custom styling values
    let borderClr = 'var(--accent-color)';
    if (type === 'critical') borderClr = 'var(--fifa-red)';
    if (type === 'warning') borderClr = 'var(--warning-amber)';
    if (type === 'success') borderClr = '#10b981';

    toast.style.background = 'var(--bg-card)';
    toast.style.backdropFilter = 'blur(10px)';
    toast.style.border = '1px solid var(--border-color)';
    toast.style.borderLeft = `5px solid ${borderClr}`;
    toast.style.color = 'var(--text-primary)';
    toast.style.padding = '12px 20px';
    toast.style.borderRadius = 'var(--border-radius-sm)';
    toast.style.boxShadow = 'var(--shadow-lg)';
    toast.style.minWidth = '280px';
    toast.style.maxWidth = '360px';
    toast.style.animation = 'fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards';
    toast.style.fontSize = '0.9rem';

    toast.innerHTML = `
      <strong style="display:block; margin-bottom: 2px;">${escapeHTML(title)}</strong>
      <span>${escapeHTML(message)}</span>
    `;

    container.appendChild(toast);

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      toast.style.transition = 'opacity 0.3s, transform 0.3s';
      setTimeout(() => {
        if (toast.parentNode) {
          container.removeChild(toast);
        }
      }, 300);
    }, 4000);
  }
};

export default NOTIFICATIONS;
