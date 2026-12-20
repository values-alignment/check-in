/* ==========================================================================
   CH²E² Landing / Entry Controller (js/index.js)
   Baseline: 5-file architecture (ch2e2-final-5files)
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'ch2e2-final-5files';
  const LEGACY_STORAGE_KEYS = ['ch2e2_strict_structure'];

  function readSavedReadoutState() {
    try {
      const primary = window.localStorage.getItem(STORAGE_KEY);
      if (primary) {
        return { key: STORAGE_KEY, raw: primary, migrated: false };
      }

      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const legacyRaw = window.localStorage.getItem(legacyKey);
        if (legacyRaw) {
          return { key: legacyKey, raw: legacyRaw, migrated: true };
        }
      }
    } catch (_err) {
      // Ignore storage access errors in restricted contexts
    }
    return null;
  }

  function hydrateEntryCtas() {
    const saved = readSavedReadoutState();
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
    initSmoothAnchors();
  });
})();
