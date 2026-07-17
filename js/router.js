/**
 * @fileoverview Single Page Application client-side hash router.
 */

class HashRouter {
  constructor() {
    this.routes = new Map();
    this.defaultRoute = 'dashboard';
    this.currentRoute = null;

    // Listen to hash changes
    window.addEventListener('hashchange', () => this.handleHashChange());
  }

  /**
   * Registers a callback for a specific hash route.
   * @param {string} route - The hash name (e.g., 'dashboard', 'navigator').
   * @param {Function} renderFn - Callback that renders the view.
   */
  register(route, renderFn) {
    this.routes.set(route, renderFn);
  }

  /**
   * Initializes the router and redirects to active or default hash.
   */
  init() {
    this.handleHashChange();
  }

  /**
   * Navigates to a specific hash programmatically.
   * @param {string} route - The route target.
   */
  navigate(route) {
    window.location.hash = `#${route}`;
  }

  /**
   * Internal hash change handler. Resolves path and fires correct render function.
   */
  handleHashChange() {
    const rawHash = window.location.hash.substring(1);
    let route = rawHash.split('?')[0] || this.defaultRoute;

    if (!this.routes.has(route)) {
      route = this.defaultRoute;
      this.navigate(this.defaultRoute);
      return;
    }

    this.currentRoute = route;
    const renderFn = this.routes.get(route);
    
    // Smooth transitions: trigger container updates
    if (typeof renderFn === 'function') {
      // Trigger analytics page view track
      if (window.analyticsService) {
        window.analyticsService.track('page_view', { page: route });
      }
      renderFn();
      
      // Update sidebar nav active classes
      this.updateActiveNavLinks(route);
      
      // Announce route change to screen readers
      const ariaLive = document.getElementById('screen-reader-announcer');
      if (ariaLive) {
        ariaLive.textContent = `Navigated to ${route.charAt(0).toUpperCase() + route.slice(1)} module`;
      }
    }
  }

  /**
   * Highlights active link elements in navbar/menus.
   * @param {string} activeRoute - The selected route.
   */
  updateActiveNavLinks(activeRoute) {
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${activeRoute}`) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });

    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${activeRoute}`) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });

    const main = document.querySelector('main');
    if (!main) return;

    const moduleContent = main.querySelector('.module-content');
    if (!moduleContent) return;

    const titleMap = {
      dashboard: { title: 'Tournament Operations Center', subtitle: 'Executive overview for match-day readiness, crowd control, and support operations.' },
      navigator: { title: 'Navigation Assistant', subtitle: 'Guided routing for fans, crew, and accessibility support.' },
      crowd: { title: 'Crowd Intelligence', subtitle: 'Live density, queue pressure, and audience movement intelligence.' },
      operations: { title: 'Command Center', subtitle: 'Operational planning and coordination across the venue.' },
      volunteer: { title: 'Volunteer Operations', subtitle: 'Roster coverage, SOP readiness, and response alignment.' },
      accessibility: { title: 'Accessibility Operations', subtitle: 'Mobility support, requests, and inclusive service coordination.' },
      transport: { title: 'Transportation Control', subtitle: 'Transit pacing, shuttle routing, and arrival forecasting.' },
      sustainability: { title: 'Sustainability Command', subtitle: 'Energy, transit, and environmental performance insights.' },
      fan: { title: 'Fan Experience', subtitle: 'Concessions, planning, and experience orchestration.' },
      emergency: { title: 'Emergency Response', subtitle: 'Incident monitoring, response readiness, and escalation flow.' },
      diagnostics: { title: 'System Diagnostics', subtitle: 'Health monitoring, telemetry, and platform integrity.' }
    };

    const entry = titleMap[activeRoute] || titleMap.dashboard;
    let intro = main.querySelector('.page-intro');
    if (!intro) {
      intro = document.createElement('div');
      intro.className = 'page-intro';
      moduleContent.insertBefore(intro, moduleContent.firstChild);
    }

    intro.innerHTML = `
      <div>
        <div class="page-badge"><i class="fas fa-shield-alt"></i> FIFA World Cup 2026</div>
        <h2 class="page-title">${entry.title}</h2>
        <p class="page-subtitle">${entry.subtitle}</p>
      </div>
      <div class="page-intro-actions">
        <a href="#emergency" class="btn btn-secondary"><i class="fas fa-bolt"></i> Review alerts</a>
        <a href="#navigator" class="btn btn-ghost"><i class="fas fa-route"></i> Open navigator</a>
      </div>
    `;
  }
}

export const ROUTER = new HashRouter();
export default ROUTER;
