/* ==========================================================================
   CH²E² Landing Page Controller (js/index.js)
   Baseline: 5-file architecture (ch2e2-final-5files)
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'ch2e2-final-5files';

  const SOCIAL_ICONS = {
    behance:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.84 10.83c.9-.42 1.44-1.14 1.44-2.18 0-1.98-1.46-2.85-3.68-2.85H2v12.2h4.78c2.52 0 4.24-1.17 4.24-3.57 0-1.69-.82-2.9-2.18-3.6zM4.75 8.1h1.59c.95 0 1.56.37 1.56 1.19 0 .82-.57 1.24-1.45 1.24H4.75V8.1zm1.8 7.56H4.75v-2.83h1.9c1.09 0 1.72.49 1.72 1.41 0 .97-.67 1.42-1.82 1.42zM17.9 7.35h-4.18V5.95h4.18v1.4zm-2.06 1.3c-2.66 0-4.42 1.88-4.42 4.65 0 2.86 1.74 4.7 4.48 4.7 2.04 0 3.55-.96 4.07-2.68h-2.36c-.26.58-.86.93-1.64.93-1.16 0-1.91-.69-2.02-1.98h6.16c.05-.31.08-.65.08-1.01 0-2.67-1.67-4.37-4.29-4.37zm-1.95 3.63c.15-1.06.83-1.74 1.94-1.74 1.13 0 1.81.66 1.94 1.74h-3.88z"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 8.5H3.56V19.5h3.38V8.5zM5.25 3.5a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94zM20.44 13.02c0-3.16-1.69-4.63-3.94-4.63-1.82 0-2.63 1-3.09 1.7V8.5h-3.38c.04.96 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.27-.66.88-1.35 1.9-1.35 1.34 0 1.88 1.02 1.88 2.52V19.5h3.38v-6.48z"/></svg>',
  };

  function hydrateSocialBadges() {
    document.querySelectorAll('[data-social-network]').forEach((link) => {
      const network = (link.getAttribute('data-social-network') || '').toLowerCase();
      const markup = SOCIAL_ICONS[network];
      if (!markup || link.querySelector('.ch2e2-social-icon')) return;

      const iconWrap = document.createElement('span');
      iconWrap.className = 'ch2e2-social-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.innerHTML = markup;
      link.prepend(iconWrap);
    });
  }

  function readSavedCompactState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && (parsed.shellCollapsed ?? parsed.compactView));
    } catch (_err) {
      return false;
    }
  }

  function writeSavedCompactState(collapsed) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const base = raw ? JSON.parse(raw) : {};
      const next = {
        ...(base && typeof base === 'object' ? base : {}),
        shellCollapsed: Boolean(collapsed),
        compactView: Boolean(collapsed),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (_err) {
      // Ignore restricted storage errors
    }
  }

  function applyCompactState(collapsed) {
    const isCompact = Boolean(collapsed);
    document.documentElement.dataset.ch2e2View = isCompact ? 'compact' : 'full';
    document.documentElement.classList.toggle('ch2e2-compact', isCompact);
    document.body?.classList.toggle('ch2e2-compact', isCompact);
    document.body?.classList.toggle('is-compact', isCompact);

    const toggles = document.querySelectorAll(
      '#btn-compact-view, #btn-toggle-app-shell, [data-ch2e2-compact-toggle], [data-view-toggle]'
    );

    toggles.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isCompact));
      btn.setAttribute('aria-expanded', String(!isCompact));
      btn.dataset.viewMode = isCompact ? 'compact' : 'full';
      const labelEl = btn.querySelector('[data-view-label]') || btn;
      labelEl.textContent = isCompact ? 'Full View' : 'Compact View';
    });
  }

  function init() {
    hydrateSocialBadges();

    let isCompact = readSavedCompactState();
    applyCompactState(isCompact);

    const toggles = document.querySelectorAll(
      '#btn-compact-view, #btn-toggle-app-shell, [data-ch2e2-compact-toggle], [data-view-toggle]'
    );

    toggles.forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        isCompact = !isCompact;
        writeSavedCompactState(isCompact);
        applyCompactState(isCompact);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();