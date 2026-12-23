(function () {
  const STORAGE_KEY =
    document.body?.dataset?.storageKey || 'ch2e2-final-5files';
  const LEGACY_STORAGE_KEYS = ['ch2e2_strict_structure'];
  const HEADER_PREF_KEY = `${STORAGE_KEY}:header-compact`;

  const SOCIAL_ICONS = {
    linkedin:
      '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5 fill-current" aria-hidden="true"><path d="M6.94 8.5H3.56V19.5h3.38V8.5zM5.25 3.5a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94zM20.44 13.02c0-3.16-1.69-4.63-3.94-4.63-1.82 0-2.63 1-3.09 1.7V8.5h-3.38c.04.96 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.27-.66.88-1.35 1.9-1.35 1.34 0 1.88 1.02 1.88 2.52V19.5h3.38v-6.48z"/></svg>',
    behance:
      '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5 fill-current" aria-hidden="true"><path d="M8.84 10.83c.9-.42 1.44-1.14 1.44-2.18 0-1.98-1.46-2.85-3.68-2.85H2v12.2h4.78c2.52 0 4.24-1.17 4.24-3.57 0-1.69-.82-2.9-2.18-3.6zM4.75 8.1h1.59c.95 0 1.56.37 1.56 1.19 0 .82-.57 1.24-1.45 1.24H4.75V8.1zm1.8 7.56H4.75v-2.83h1.9c1.09 0 1.72.49 1.72 1.41 0 .97-.67 1.42-1.82 1.42zM17.9 7.35h-4.18V5.95h4.18v1.4zm-2.06 1.3c-2.66 0-4.42 1.88-4.42 4.65 0 2.86 1.74 4.7 4.48 4.7 2.04 0 3.55-.96 4.07-2.68h-2.36c-.26.58-.86.93-1.64.93-1.16 0-1.91-.69-2.02-1.98h6.16c.05-.31.08-.65.08-1.01 0-2.67-1.67-4.37-4.29-4.37zm-1.95 3.63c.15-1.06.83-1.74 1.94-1.74 1.13 0 1.81.66 1.94 1.74h-3.88z"/></svg>',
  };

  function hydrateSocialIcons() {
    document.querySelectorAll('[data-social-badge]').forEach((badge) => {
      const key = (badge.getAttribute('data-social-badge') || '').toLowerCase();
      const slot = badge.querySelector('.social-icon-slot');
      if (!slot || !SOCIAL_ICONS[key] || slot.childElementCount > 0) return;
      slot.innerHTML = SOCIAL_ICONS[key];
    });
  }

  function parseValidAppState(raw) {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.scores) return null;
      return parsed;
    } catch (_e) {
      return null;
    }
  }

  function readSavedReadoutState() {
    try {
      const primaryRaw = window.localStorage.getItem(STORAGE_KEY);
      const primaryState = parseValidAppState(primaryRaw);
      if (primaryState) {
        return { key: STORAGE_KEY, raw: primaryRaw, state: primaryState, migrated: false };
      }

      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const legacyRaw = window.localStorage.getItem(legacyKey);
        const legacyState = parseValidAppState(legacyRaw);
        if (legacyState) {
          try {
            window.localStorage.setItem(STORAGE_KEY, legacyRaw);
          } catch (_writeErr) {
            // Ignore write errors in restricted contexts
          }
          return { key: legacyKey, raw: legacyRaw, state: legacyState, migrated: true };
        }
      }
    } catch (_e) {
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
        const labelSpan = el.querySelector('span:first-child');
        if (labelSpan) {
          labelSpan.textContent = el.dataset.resumeLabel.replace(/\s*→\s*$/, '');
        } else {
          el.textContent = el.dataset.resumeLabel;
        }
      }
    });
  }

  function readCompactPref() {
    try {
      const prefRaw = window.localStorage.getItem(HEADER_PREF_KEY);
      if (prefRaw === 'true' || prefRaw === 'false') {
        return prefRaw === 'true';
      }
      const saved = readSavedReadoutState();
      const parsed = saved?.state;
      return Boolean(parsed && (parsed.shellCollapsed ?? parsed.compactView));
    } catch (_e) {
      return false;
    }
  }

  function writeCompactPref(isCompact) {
    const flag = Boolean(isCompact);
    try {
      window.localStorage.setItem(HEADER_PREF_KEY, String(flag));
    } catch (_e) {
      // Ignore storage errors
    }
    // Only update the shared app state if a valid app.js state object already exists.
    try {
      const saved = readSavedReadoutState();
      if (!saved || !saved.state) return;
      const next = {
        ...saved.state,
        shellCollapsed: flag,
        compactView: flag,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (_e) {
      // Ignore storage errors
    }
  }

  // Keeps --app-header-height equal to the real sticky header height so jump links clear it.
  function syncHeaderToken() {
    const header = document.getElementById('site-header');
    if (!header) return;
    const h = header.getBoundingClientRect().height;
    document.documentElement.style.setProperty('--app-header-height', `${h}px`);
  }

  function setCompactView(isCompact) {
    const compact = Boolean(isCompact);
    const nav = document.getElementById('site-header-nav');
    const compactBtn = document.getElementById('btn-toggle-header');
    const fullBtn = document.getElementById('btn-toggle-header-collapsed');

    document.body.classList.toggle('header-compact', compact);
    document.documentElement.dataset.ch2e2Header = compact ? 'compact' : 'full';

    if (nav) {
      nav.classList.toggle('hidden', compact);
      nav.setAttribute('aria-hidden', String(compact));
    }
    if (compactBtn) {
      compactBtn.classList.toggle('hidden', compact);
      compactBtn.setAttribute('aria-expanded', String(!compact));
      compactBtn.setAttribute('aria-pressed', String(compact));
    }
    if (fullBtn) {
      fullBtn.classList.toggle('hidden', !compact);
      fullBtn.setAttribute('aria-expanded', String(!compact));
      fullBtn.setAttribute('aria-pressed', String(compact));
    }
    syncHeaderToken();
  }

  function initCompactView() {
    let isCompact = readCompactPref();
    setCompactView(isCompact);

    const compactBtn = document.getElementById('btn-toggle-header');
    const fullBtn = document.getElementById('btn-toggle-header-collapsed');

    if (compactBtn) {
      compactBtn.addEventListener('click', (event) => {
        event.preventDefault();
        isCompact = true;
        writeCompactPref(isCompact);
        setCompactView(isCompact);
      });
    }

    if (fullBtn) {
      fullBtn.addEventListener('click', (event) => {
        event.preventDefault();
        isCompact = false;
        writeCompactPref(isCompact);
        setCompactView(isCompact);
      });
    }

    document.querySelectorAll('[data-compact-toggle]').forEach((btn) => {
      if (btn === compactBtn || btn === fullBtn) return;
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        isCompact = !isCompact;
        writeCompactPref(isCompact);
        setCompactView(isCompact);
      });
    });
  }

  function initComingSoonAlerts() {
    document.querySelectorAll('[data-coming-soon]').forEach((el) => {
      el.addEventListener('click', (event) => {
        event.preventDefault();
        const label = el.getAttribute('data-coming-soon') || 'White paper';
        const targetId = el.getAttribute('data-notice-target');
        const notice = targetId ? document.getElementById(targetId) : null;
        if (notice) {
          notice.textContent = label + ' — coming soon.';
          notice.classList.remove('hidden');
        }
      });
    });
  }

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function initActiveNav() {
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const links = Array.from(document.querySelectorAll('[data-nav-target]'));
    if (!sections.length || !links.length || !('IntersectionObserver' in window)) return;

    const byId = new Map(links.map((link) => [link.dataset.navTarget, link]));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((l) => l.classList.remove('bg-[#ede7f5]', 'text-[#231a2e]'));
          const active = byId.get(entry.target.id);
          if (active) active.classList.add('bg-[#ede7f5]', 'text-[#231a2e]');
        });
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
  }

  function init() {
    hydrateSocialIcons();
    hydrateEntryCtas();
    initCompactView();
    initComingSoonAlerts();
    initSmoothScroll();
    initActiveNav();
    syncHeaderToken();
    window.addEventListener('resize', syncHeaderToken);
    window.addEventListener('load', syncHeaderToken);
    const siteHeader = document.getElementById('site-header');
    if (siteHeader && 'ResizeObserver' in window) {
      new ResizeObserver(syncHeaderToken).observe(siteHeader);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
