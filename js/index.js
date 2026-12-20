/* ==========================================================================
   CH²E² Landing / Entry Controller (js/index.js)
   Baseline: 5-file architecture (ch2e2-final-5files)
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'ch2e2-final-5files';
  const LEGACY_STORAGE_KEYS = ['ch2e2_strict_structure'];
  const COMPACT_SELECTORS = [
    '#btn-compact-view',
    '#btn-toggle-app-shell',
    '[data-ch2e2-compact-toggle]',
    '[data-view-toggle]',
  ];

  function readSavedStateObject() {
    try {
      const primary = window.localStorage.getItem(STORAGE_KEY);
      if (primary) {
        return { key: STORAGE_KEY, parsed: JSON.parse(primary), migrated: false };
      }

      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const legacyRaw = window.localStorage.getItem(legacyKey);
        if (legacyRaw) {
          return { key: legacyKey, parsed: JSON.parse(legacyRaw), migrated: true };
        }
      }
    } catch (_err) {
      // Ignore storage access errors in restricted contexts
    }
    return null;
  }

  function isCompactSaved(saved) {
    if (!saved || !saved.parsed || typeof saved.parsed !== 'object') return false;
    return Boolean(saved.parsed.compactView ?? saved.parsed.shellCollapsed);
  }

  function persistCompactView(enabled) {
    try {
      const saved = readSavedStateObject();
      const base = saved && saved.parsed && typeof saved.parsed === 'object' ? saved.parsed : {};
      const next = {
        ...base,
        compactView: Boolean(enabled),
        shellCollapsed: Boolean(enabled),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (_err) {
      // Ignore storage access errors in restricted contexts
    }
  }

  function applyCompactView(enabled, buttons) {
    const compact = Boolean(enabled);
    const root = document.documentElement;
    const body = document.body;
    const header = document.getElementById('app-header');
    const progressWrap = document.getElementById('app-header-progress-wrap');
    const progressStrip = document.getElementById('app-header-progress-strip');
    const footer = document.getElementById('app-footer');

    root.dataset.ch2e2View = compact ? 'compact' : 'full';
    root.classList.toggle('ch2e2-compact', compact);
    body?.classList.toggle('ch2e2-compact', compact);
    body?.classList.toggle('is-compact', compact);
    header?.classList.toggle('is-compact', compact);
    progressWrap?.classList.toggle('is-collapsed', compact);
    progressStrip?.classList.toggle('is-collapsed', compact);
    footer?.classList.toggle('is-collapsed', compact);

    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(compact));
      btn.setAttribute('aria-expanded', String(!compact));
      btn.dataset.viewMode = compact ? 'compact' : 'full';
      const labelTarget = btn.querySelector('[data-view-label]') || btn;
      if (labelTarget && !btn.dataset.keepLabel) {
        labelTarget.textContent = compact ? 'Full View' : 'Compact View';
      }
    });
  }

  function initCompactViewToggle() {
    const selector = COMPACT_SELECTORS.join(', ');
    const buttons = Array.from(document.querySelectorAll(selector));
    const saved = readSavedStateObject();
    let compact = isCompactSaved(saved);

    applyCompactView(compact, buttons);

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        compact = !compact;
        persistCompactView(compact);
        applyCompactView(compact, buttons);
      });
    });
  }

  function hydrateEntryCtas() {
    const saved = readSavedStateObject();
    const resumeLinks = document.querySelectorAll('[data-ch2e2-resume]');
    if (!saved || !resumeLinks.length) return;

    resumeLinks.forEach((el) => {
      el.dataset.hasSavedReadout = 'true';
      if (el.dataset.resumeLabel) {
        el.textContent = el.dataset.resumeLabel;
      }
    });
  }

  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const target = document.querySelector(targetId);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    hydrateEntryCtas();
    initCompactViewToggle();
    initSmoothAnchors();
  });
})();