/* ==========================================================================
   CH²E² Check-In Readout Controller (js/app.js)
   Baseline: 5-file architecture (ch2e2-final-5files)
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'ch2e2-final-5files';
  const LEGACY_STORAGE_KEYS = [
    'ch2e2_strict_structure',
    'ch2e2_checkin_state_v8',
    'ch2e2_checkin_state_v7',
    'ch2e2_checkin_state_v6',
    'ch2e2_checkin_state_v5',
    'ch2e2_checkin_state_v4',
    'ch2e2_checkin_state_v3',
    'ch2e2_checkin_state_v2',
    'ch2e2_checkin_state_v1',
    'ch2e2_checkin_state',
  ];

  const COMPACT_ENTER_Y = 80;
  const COMPACT_EXIT_Y = 24;

  const PERSPECTIVES = [
    {
      id: 'insideOut',
      primaryTitle: 'You',
      roleLabel: 'Personally · Doing the Work Day to Day',
      shortLabel: 'You',
      color: '#7851a9',
      fill: 'rgba(120, 81, 169, 0.16)',
      chipBg: '#f4f0f9',
      chipBorder: '#d9cfe6',
      description: 'What is visible personally about daily work, projects, duties, and responsibilities.',
    },
    {
      id: 'insiderSeam',
      primaryTitle: 'Your Team',
      roleLabel: 'Within Your Team · Shared Steps & Follow-Through',
      shortLabel: 'Your Team',
      color: '#3e9b6e',
      fill: 'rgba(62, 155, 110, 0.16)',
      chipBg: '#eef8f3',
      chipBorder: '#a7d7bf',
      description: 'How shared work, steps, duties, and mutual follow-through hold up within your team.',
    },
    {
      id: 'outsideIn',
      primaryTitle: 'Your Department',
      roleLabel: 'Within Your Department · Priorities & Shared Commitments',
      shortLabel: 'Your Department',
      color: '#5a5168',
      fill: 'rgba(90, 81, 104, 0.14)',
      chipBg: '#f3f1f7',
      chipBorder: '#cbc4d6',
      description: 'How priorities, rules, and shared commitments line up with daily work within your department.',
    },
    {
      id: 'leadership',
      primaryTitle: 'Leadership / Organization',
      roleLabel: 'Within Your Organization · Stated Promises & Direction',
      shortLabel: 'Organization',
      color: '#b45309',
      fill: 'rgba(180, 83, 9, 0.14)',
      chipBg: '#fcf3df',
      chipBorder: '#e8b04b',
      description: 'How stated promises, priorities, and follow-through show up within your organization.',
    },
  ];

  // Five CH²E² Qualities in CH²E² spelling order (C -> H -> H -> E -> E)
  const FACTORS = [
    {
      id: 'cooperation',
      code: 'C',
      name: 'Cooperation',
      weight: 1.0,
      isAnchor: false,
      subtitle: 'Sharing the work and coordinating steps cleanly rather than passing delays or extra duties along.',
      twoWeekHabit: 'Name one shared project or recurring step each week and confirm ownership and follow-through together before work begins.',
      exampleAction: 'Review acceptance criteria together at draft stage.',
      nextStepPrompt: 'Where would clarifying shared steps early prevent unnecessary rework or delays?',
      prompts: {
        insideOut: 'Personally: Do work, projects, and duties get the cooperation needed to finish steps cleanly?',
        insiderSeam: 'Within your team: Are responsibilities shared and followed through on instead of passing delays along?',
        outsideIn: 'Within your department: Do different groups coordinate steps smoothly around shared commitments?',
        leadership: 'Within your organization: Do priorities and direction support shared follow-through on projects and duties?',
      },
    },
    {
      id: 'honour',
      code: 'H',
      name: 'Honour',
      weight: 1.5,
      isAnchor: true,
      subtitle: 'Matching everyday decisions and actions to shared commitments—even when shortcuts look faster on paper.',
      twoWeekHabit: 'Pause before closing a task or project to confirm that what was delivered matches the commitment that was actually promised.',
      exampleAction: 'Summarize owners and due dates in one bulleted recap.',
      nextStepPrompt: 'Which shared commitment feels hardest to keep in practice right now?',
      prompts: {
        insideOut: 'Personally: Can everyday work, duties, and responsibilities stay aligned with what was promised without cutting corners?',
        insiderSeam: 'Within your team: Do everyday decisions match the shared commitments made on projects and duties?',
        outsideIn: 'Within your department: Does daily work follow through on stated promises and responsibilities in practice?',
        leadership: 'Within your organization: Do everyday actions and direction match stated values and shared commitments?',
      },
    },
    {
      id: 'harmony',
      code: 'H',
      name: 'Harmony',
      weight: 1.0,
      isAnchor: false,
      subtitle: 'Working through disagreements and tricky steps smoothly without rigid rules or gridlock getting in the way.',
      twoWeekHabit: 'Run a 5-minute "clear the air early" check whenever priorities collide or a shared step feels stuck.',
      exampleAction: 'Align incentive notes with stated team priorities.',
      nextStepPrompt: 'Where would a quick conversation surface friction before it builds into gridlock?',
      prompts: {
        insideOut: 'Personally: Can questions or tricky responsibilities be raised early without getting stuck in gridlock?',
        insiderSeam: 'Within your team: Are disagreements and edge cases worked through constructively across shared duties?',
        outsideIn: 'Within your department: Do steps leave room to solve real issues smoothly instead of creating bottlenecks?',
        leadership: 'Within your organization: Do clear standards balance practical problem-solving across projects and duties?',
      },
    },
    {
      id: 'endurance',
      code: 'E',
      name: 'Endurance',
      weight: 1.5,
      isAnchor: true,
      subtitle: 'Holding up under steady pressure over time without relying on late nights, burnout, or constant heroics.',
      twoWeekHabit: 'Protect one realistic boundary per week by dropping or rescheduling low-value duties before adding new work.',
      exampleAction: 'Cap sprint scope when review queues exceed two days.',
      nextStepPrompt: 'What recurring strain or overloaded schedule would need to shift to keep the pace sustainable?',
      prompts: {
        insideOut: 'Personally: Is the day-to-day pace of work, projects, and duties sustainable without constant strain?',
        insiderSeam: 'Within your team: Can quality follow-through hold up over time without relying on last-minute heroics?',
        outsideIn: 'Within your department: Do daily responsibilities stay manageable across busy stretches and shifting demands?',
        leadership: 'Within your organization: Do timelines and expectations support a sustainable pace over time?',
      },
    },
    {
      id: 'enthusiasm',
      code: 'E',
      name: 'Enthusiasm',
      weight: 1.0,
      isAnchor: false,
      subtitle: 'Bringing genuine care and constructive energy to work rather than just checking boxes or going through the motions.',
      twoWeekHabit: 'Start one weekly check-in by naming a concrete piece of work or follow-through that made a real difference.',
      exampleAction: 'Tie a routine task back to its real-world outcome.',
      nextStepPrompt: 'What part of the work still energizes effort—and what feels purely mechanical?',
      prompts: {
        insideOut: 'Personally: Does day-to-day work invite genuine care and constructive energy?',
        insiderSeam: 'Within your team: Is genuine care and energy visible in shared projects rather than going through the motions?',
        outsideIn: 'Within your department: Does everyday work feel attentive and engaged across duties and responsibilities?',
        leadership: 'Within your organization: Does the environment encourage genuine care and constructive energy?',
      },
    },
  ];

  function createDefaultState() {
    const scores = {};
    FACTORS.forEach((f) => {
      scores[f.id] = {
        insideOut: 3,
        insiderSeam: 3,
        outsideIn: 3,
        leadership: 3,
      };
    });
    return {
      stage: 'welcome',
      context: '',
      activeQualityIndex: 0,
      completedQualities: {},
      selectedLenses: {
        insideOut: true,
        insiderSeam: true,
        outsideIn: true,
        leadership: true,
      },
      visiblePerspectives: {
        insideOut: true,
        insiderSeam: true,
        outsideIn: true,
        leadership: true,
      },
      shellCollapsed: false,
      compactView: false,
      tableFlipped: false,
      tablePinned: false,
      otherQualitiesExpanded: false,
      scores,
    };
  }

  function clampScore(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 3;
    return Math.max(1, Math.min(5, Math.round(n)));
  }

  function loadAndMigrateState() {
    const defaults = createDefaultState();
    try {
      let raw = window.localStorage.getItem(STORAGE_KEY);
      let migratedFromLegacy = false;

      if (!raw) {
        for (const legacyKey of LEGACY_STORAGE_KEYS) {
          const candidate = window.localStorage.getItem(legacyKey);
          if (candidate) {
            raw = candidate;
            migratedFromLegacy = true;
            break;
          }
        }
      }

      if (!raw) return defaults;

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.scores) return defaults;

      const migratedIndex =
        typeof parsed.activeQualityIndex === 'number'
          ? parsed.activeQualityIndex
          : typeof parsed.activeFactorIndex === 'number'
          ? parsed.activeFactorIndex
          : 0;

      const migratedCompleted =
        parsed.completedQualities && typeof parsed.completedQualities === 'object'
          ? parsed.completedQualities
          : parsed.completedFactors && typeof parsed.completedFactors === 'object'
          ? parsed.completedFactors
          : {};

      const normalizedScores = {};
      FACTORS.forEach((f) => {
        const src = parsed.scores[f.id] || {};
        normalizedScores[f.id] = {
          insideOut: clampScore(src.insideOut),
          insiderSeam: clampScore(src.insiderSeam),
          outsideIn: clampScore(src.outsideIn),
          leadership: clampScore(src.leadership),
        };
      });

      const collapsedFlag = Boolean(parsed.shellCollapsed ?? parsed.compactView);

      const merged = {
        ...defaults,
        ...parsed,
        stage: ['welcome', 'lenses', 'factors', 'results'].includes(parsed.stage)
          ? parsed.stage
          : defaults.stage,
        context: typeof parsed.context === 'string' ? parsed.context : '',
        activeQualityIndex: Math.max(0, Math.min(FACTORS.length - 1, migratedIndex)),
        completedQualities: { ...migratedCompleted },
        selectedLenses: {
          ...defaults.selectedLenses,
          ...(parsed.selectedLenses || {}),
        },
        visiblePerspectives: {
          ...defaults.visiblePerspectives,
          ...(parsed.visiblePerspectives || {}),
        },
        shellCollapsed: collapsedFlag,
        compactView: collapsedFlag,
        otherQualitiesExpanded: Boolean(parsed.otherQualitiesExpanded),
        scores: normalizedScores,
      };

      delete merged.activeFactorIndex;
      delete merged.completedFactors;

      if (
        migratedFromLegacy ||
        typeof parsed.activeFactorIndex === 'number' ||
        (parsed.completedFactors && !parsed.completedQualities)
      ) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }

      return merged;
    } catch (_err) {
      return defaults;
    }
  }

  let state = loadAndMigrateState();

  function saveState() {
    try {
      state.compactView = Boolean(state.shellCollapsed);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage access errors in restricted contexts
    }
  }

  function getActiveLenses() {
    const chosen = PERSPECTIVES.filter((p) => state.selectedLenses[p.id]);
    return chosen.length > 0 ? chosen : [PERSPECTIVES[0]];
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeRtf(value) {
    return String(value ?? '')
      .replace(/\\/g, '\\\\')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/[\u0080-\uffff]/g, (ch) => `\\u${ch.charCodeAt(0)}?`);
  }

  // DOM References (merged wizard + readout hooks)
  const appHeader = document.getElementById('app-header');
  const appHeaderProgressStrip = document.getElementById('app-header-progress-strip');
  const appFooter = document.getElementById('app-footer');
  const btnToggleAppShell = document.getElementById('btn-toggle-app-shell');
  const wizardProgressBar = document.getElementById('app-header-progress-wrap');
  const stageWelcome = document.getElementById('stage-welcome');
  const stageLenses = document.getElementById('stage-lenses');
  const stageFactors = document.getElementById('stage-factors');
  const stageGenerating = document.getElementById('stage-generating');
  const stageResults = document.getElementById('stage-results');
  const contextInput = document.getElementById('context-input');
  const step1LensGrid = document.getElementById('step1-lens-grid');
  const factorTabsEl = document.getElementById('factor-tabs');
  const activeFactorCard = document.getElementById('active-factor-card');
  const factorStepBadge = document.getElementById('factor-step-badge');
  const factorAnchorBadge = document.getElementById('factor-anchor-badge');
  const factorTitle = document.getElementById('factor-title');
  const factorSubtitle = document.getElementById('factor-subtitle');
  const qualityInstructionCue = document.getElementById('quality-instruction-cue');
  const perspectivesContainer = document.getElementById('perspectives-container');
  const ratingControls = document.getElementById('rating-controls');
  const factorStepCue = document.getElementById('quality-step-cue');
  const btnPrevFactor = document.getElementById('btn-prev-factor');
  const btnNextFactor = document.getElementById('btn-next-factor');
  const legendTogglesEl = document.getElementById('legend-toggles');
  const pentadSvg = document.getElementById('pentad-svg');
  const metricWeightedAvg = document.getElementById('metric-weighted-avg');
  const metricMaxGap = document.getElementById('metric-max-gap');
  const metricMaxGapName = document.getElementById('metric-max-gap-name');
  const metricTopFactor = document.getElementById('metric-top-factor');
  const readoutBifurcation = document.getElementById('readout-bifurcation');
  const singleViewpointNotice = document.getElementById('single-viewpoint-notice');
  const focusNextStepTitle = document.getElementById('focus-next-step-title');
  const insightsContainer = document.getElementById('insights-container');
  const btnToggleOtherQualities = document.getElementById('btn-toggle-other-qualities');
  const toggleOtherQualitiesIcon = document.getElementById('toggle-other-qualities-icon');
  const otherQualitiesPanel = document.getElementById('other-qualities-panel');
  const scoreMatrixHead = document.getElementById('score-matrix-head');
  const scoreMatrixBody = document.getElementById('score-matrix-body');
  const primaryCardTitle = document.getElementById('primary-card-title');
  const primaryCardDesc = document.getElementById('primary-card-desc');
  const btnFlipView = document.getElementById('btn-flip-view');
  const flipEyeIcon = document.getElementById('flip-eye-icon');
  const flipLabel = document.getElementById('flip-label');
  const flipBadge = document.getElementById('flip-badge');
  const btnPinTable = document.getElementById('btn-pin-table');
  const pinLabel = document.getElementById('pin-label');
  const pinNoticeBanner = document.getElementById('pin-notice-banner');
  const pinNoticeText = document.getElementById('pin-notice-text');
  const frameMapView = document.getElementById('frame-map-view');
  const frameTableView = document.getElementById('frame-table-view');
  const btnAccordionToggle = document.getElementById('btn-accordion-toggle');
  const accordionChevron = document.getElementById('accordion-chevron');
  const accordionLabel = document.getElementById('accordion-label');
  const toastBanner = document.getElementById('toast-banner');
  const toastRegion = document.getElementById('toast-region');
  const exportPreviewPanel = document.getElementById('export-preview-panel');
  const exportPreviewContent = document.getElementById('export-preview-content');
  const pdfModal = document.getElementById('pdf-preview-modal');
  const pdfModalBody = document.getElementById('pdf-modal-body');

  let isHeaderCompact = false;
  let scrollTicking = false;

  function syncHeaderToken() {
    if (!appHeader) return;
    const h = Math.ceil(appHeader.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--app-header-height', `${h}px`);
  }

  function applyShellCollapseState(collapsed, notify = false) {
    state.shellCollapsed = Boolean(collapsed);
    state.compactView = state.shellCollapsed;
    saveState();

    document.documentElement.dataset.ch2e2View = state.shellCollapsed ? 'compact' : 'full';
    document.documentElement.classList.toggle('ch2e2-compact', state.shellCollapsed);
    document.body?.classList.toggle('ch2e2-compact', state.shellCollapsed);
    document.body?.classList.toggle('is-compact', state.shellCollapsed);

    if (wizardProgressBar) {
      wizardProgressBar.classList.toggle('is-collapsed', state.shellCollapsed);
    }
    if (appHeaderProgressStrip) {
      appHeaderProgressStrip.classList.toggle('is-collapsed', state.shellCollapsed);
    }
    if (appFooter) {
      appFooter.classList.toggle('is-collapsed', state.shellCollapsed);
    }

    const compactButtons = document.querySelectorAll(
      '#btn-compact-view, #btn-toggle-app-shell, [data-ch2e2-compact-toggle], [data-view-toggle]'
    );
    compactButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(state.shellCollapsed));
      btn.setAttribute('aria-expanded', String(!state.shellCollapsed));
      btn.dataset.viewMode = state.shellCollapsed ? 'compact' : 'full';
      const labelTarget = btn.querySelector('[data-view-label]') || btn;
      if (labelTarget && !btn.dataset.keepLabel) {
        labelTarget.textContent = state.shellCollapsed ? 'Full View' : 'Compact View';
      }
    });

    if (state.shellCollapsed && isHeaderCompact && appHeader) {
      isHeaderCompact = false;
      appHeader.classList.remove('is-compact');
    } else if (!state.shellCollapsed) {
      updateHeaderCompactOnScroll();
    }

    syncHeaderToken();

    if (notify) {
      showToast(state.shellCollapsed ? 'Switched to Compact View' : 'Switched to Full View');
    }
  }

  function updateHeaderCompactOnScroll() {
    if (!appHeader || state.shellCollapsed) return;
    const y = window.scrollY || 0;
    if (!isHeaderCompact && y > COMPACT_ENTER_Y) {
      isHeaderCompact = true;
      appHeader.classList.add('is-compact');
      syncHeaderToken();
    } else if (isHeaderCompact && y < COMPACT_EXIT_Y) {
      isHeaderCompact = false;
      appHeader.classList.remove('is-compact');
      syncHeaderToken();
    }
  }

  if (btnToggleAppShell) {
    btnToggleAppShell.addEventListener('click', () => {
      applyShellCollapseState(!state.shellCollapsed, true);
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(() => {
          updateHeaderCompactOnScroll();
          scrollTicking = false;
        });
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    () => {
      syncHeaderToken();
      if (state.stage === 'results') {
        renderPentadChart();
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'orientationchange',
    () =>
      window.setTimeout(() => {
        syncHeaderToken();
        if (state.stage === 'results') {
          renderPentadChart();
        }
      }, 120),
    { passive: true }
  );

  if (appHeader && 'ResizeObserver' in window) {
    new ResizeObserver(syncHeaderToken).observe(appHeader);
  }

  let toastTimer = null;
  function showToast(message) {
    if (toastBanner) {
      toastBanner.textContent = message;
      toastBanner.classList.remove('hidden');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        toastBanner.classList.add('hidden');
      }, 3200);
    }
    if (toastRegion) {
      const item = document.createElement('div');
      item.className = 'rounded-xl border border-[#7851a9] bg-[#231a2e] px-4 py-2.5 text-xs font-semibold text-white';
      item.textContent = message;
      toastRegion.appendChild(item);
      window.setTimeout(() => item.remove(), 2600);
    }
  }

  function getEyeIconSvg(isOpen, color) {
    if (isOpen) {
      return `
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      `;
    }
    return `
      <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="#5a5168" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.4 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
        <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3.6 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
        <line x1="2" y1="2" x2="22" y2="22"/>
      </svg>
    `;
  }

  function renderWizardProgress() {
    if (!wizardProgressBar) return;
    const steps = [
      { id: 'welcome', label: '0. Welcome' },
      { id: 'lenses', label: '1. Viewpoints' },
      { id: 'factors', label: '2. 5 Qualities' },
      { id: 'results', label: '3. Results' },
    ];
    const currentIdx = steps.findIndex((s) => s.id === state.stage);
    wizardProgressBar.innerHTML = steps
      .map((s, idx) => {
        const isCurrent = s.id === state.stage;
        const isPast = idx < currentIdx;
        return `
          <button
            type="button"
            data-jump-stage="${s.id}"
            class="py-1.5 px-2 rounded-lg text-[11px] font-bold text-center truncate transition cursor-pointer ${
              isCurrent
                ? 'bg-[#7851a9] text-white'
                : isPast
                ? 'bg-[#ede7f5] text-[#231a2e] hover:bg-[#e1d7f0]'
                : 'bg-white text-[#5a5168] border border-[#d9cfe6]'
            }"
          >
            ${s.label}
          </button>
        `;
      })
      .join('');

    wizardProgressBar.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-jump-stage');
        if (!target) return;
        state.stage = target;
        saveState();
        renderStage();
      });
    });
  }

  function renderStage() {
    renderWizardProgress();
    stageWelcome?.classList.add('hidden');
    stageLenses?.classList.add('hidden');
    stageFactors?.classList.add('hidden');
    stageGenerating?.classList.add('hidden');
    stageResults?.classList.add('hidden');

    if (state.stage === 'welcome') {
      stageWelcome?.classList.remove('hidden');
    } else if (state.stage === 'lenses') {
      renderStep1Lenses();
      stageLenses?.classList.remove('hidden');
    } else if (state.stage === 'factors') {
      renderFactorTabs();
      renderActiveFactor();
      stageFactors?.classList.remove('hidden');
    } else if (state.stage === 'results') {
      renderResultsStage();
      stageResults?.classList.remove('hidden');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(syncHeaderToken, 60);
  }

  function showCompletionScreen() {
    stageWelcome?.classList.add('hidden');
    stageLenses?.classList.add('hidden');
    stageFactors?.classList.add('hidden');
    stageResults?.classList.add('hidden');
    stageGenerating?.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderStep1Lenses() {
    if (!step1LensGrid) return;
    step1LensGrid.innerHTML = PERSPECTIVES.map((p) => {
      const isSelected = Boolean(state.selectedLenses[p.id]);
      return `
        <button
          type="button"
          role="switch"
          aria-checked="${isSelected}"
          data-select-lens="${p.id}"
          style="${isSelected ? `background-color:${p.chipBg}; border-color:${p.chipBorder};` : ''}"
          class="p-4 rounded-2xl border text-left transition cursor-pointer flex items-start justify-between gap-3 ${
            isSelected ? 'shadow-sm' : 'bg-[#faf8fc] border-[#d9cfe6] hover:bg-[#f4f0f9]'
          }"
        >
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full shrink-0" style="background:${p.color}"></span>
              <span class="text-base font-extrabold text-[#231a2e]">${escapeHtml(p.primaryTitle)}</span>
            </div>
            <div class="text-xs font-medium text-[#5a5168]">
              ${escapeHtml(p.roleLabel)}
            </div>
            <p class="text-xs text-[#5a5168] pt-1 leading-relaxed">
              ${escapeHtml(p.description)}
            </p>
          </div>
          <span
            class="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold border ${
              isSelected
                ? 'bg-[#7851a9] text-white border-[#7851a9]'
                : 'bg-white text-transparent border-[#d9cfe6]'
            }"
          >
            ✓
          </span>
        </button>
      `;
    }).join('');

    step1LensGrid.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-select-lens');
        if (!id) return;
        const currentlySelected = Object.values(state.selectedLenses).filter(Boolean).length;
        if (state.selectedLenses[id] && currentlySelected <= 1) {
          showToast('Keep at least one viewpoint selected for your check-in');
          return;
        }
        state.selectedLenses[id] = !state.selectedLenses[id];
        state.visiblePerspectives[id] = state.selectedLenses[id];
        saveState();
        renderStep1Lenses();
      });
    });
  }

  function renderFactorTabs() {
    if (!factorTabsEl) return;
    const activeLenses = getActiveLenses();
    factorTabsEl.innerHTML = FACTORS.map((f, idx) => {
      const isActive = idx === state.activeQualityIndex;
      const isDone = Boolean(state.completedQualities[f.id]);
      const sum = activeLenses.reduce((acc, p) => acc + state.scores[f.id][p.id], 0);
      const avg = (sum / activeLenses.length).toFixed(1);
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive}"
          data-factor-index="${idx}"
          class="px-1.5 py-2 rounded-xl text-center transition border cursor-pointer ${
            isActive
              ? 'bg-[#7851a9] text-white border-[#7851a9] shadow-sm'
              : isDone
              ? 'bg-[#eef8f3] text-[#231a2e] border-[#a7d7bf]'
              : 'bg-[#f4f0f9] text-[#231a2e] border-transparent hover:bg-[#ede7f5]'
          }"
        >
          <div class="text-[11px] sm:text-xs font-extrabold truncate">
            ${isDone && !isActive ? '✓ ' : ''}${escapeHtml(f.name)}
          </div>
          <div class="font-mono-num text-[10px] mt-0.5 ${isActive ? 'text-[#ede7f5]' : 'text-[#5a5168]'}">
            ${avg} / 5${f.isAnchor ? ' · Foundation' : ''}
          </div>
        </button>
      `;
    }).join('');

    factorTabsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetIdx = Number(btn.getAttribute('data-factor-index'));
        if (Number.isNaN(targetIdx) || targetIdx === state.activeQualityIndex) return;
        const previousQuality = FACTORS[state.activeQualityIndex];
        state.completedQualities[previousQuality.id] = true;
        state.activeQualityIndex = targetIdx;
        saveState();
        renderFactorTabs();
        renderActiveFactor(previousQuality.name);
      });
    });
  }

  function renderRatingControls(factor, activeLenses) {
    if (!ratingControls) return;
    ratingControls.innerHTML = activeLenses
      .map((p) => {
        const current = state.scores[factor.id][p.id];
        return `
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ebe4f2] bg-[#faf8fc] px-4 py-3">
            <span class="text-sm font-semibold text-[#231a2e]">${escapeHtml(p.primaryTitle)} · ${escapeHtml(factor.name)}</span>
            <div class="flex items-center gap-1.5" role="group" aria-label="${escapeHtml(p.primaryTitle)} rating for ${escapeHtml(factor.name)}">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n) => `
                  <button
                    type="button"
                    class="btn-secondary font-mono-num h-8 w-8 text-xs"
                    data-rate-perspective="${p.id}"
                    data-rate-value="${n}"
                    aria-pressed="${String(current === n)}"
                  >${n}</button>
                `
                )
                .join('')}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderActiveFactor(justCompletedName = null) {
    const factor = FACTORS[state.activeQualityIndex];
    const activeLenses = getActiveLenses();

    if (factorStepBadge) factorStepBadge.textContent = `Quality ${state.activeQualityIndex + 1} of ${FACTORS.length}`;
    if (factorTitle) factorTitle.textContent = `${factor.name} (${factor.code})`;
    if (factorSubtitle) factorSubtitle.textContent = factor.subtitle;

    if (qualityInstructionCue) {
      qualityInstructionCue.textContent = `Quality ${state.activeQualityIndex + 1} of ${FACTORS.length} · Rate each selected viewpoint below, then tap Next Quality.`;
    }

    if (factorAnchorBadge) {
      factorAnchorBadge.classList.toggle('hidden', !factor.isAnchor);
    }

    if (factorStepCue && activeFactorCard) {
      if (justCompletedName && justCompletedName !== factor.name) {
        factorStepCue.textContent = `✓ Completed ${justCompletedName} — Now on ${factor.name} (${state.activeQualityIndex + 1} of ${FACTORS.length})`;
        factorStepCue.classList.remove('hidden');
        activeFactorCard.classList.remove('factor-card-flash');
        void activeFactorCard.offsetWidth;
        activeFactorCard.classList.add('factor-card-flash');
      } else {
        factorStepCue.textContent = '';
        factorStepCue.classList.add('hidden');
      }
    }

    if (perspectivesContainer) {
      perspectivesContainer.innerHTML = activeLenses
        .map((p) => {
          const val = state.scores[factor.id][p.id];
          return `
            <div class="bg-[#faf8fc] border border-[#d9cfe6] rounded-2xl p-4 transition hover:border-[#c3b4d9]">
              <div class="flex items-start justify-between gap-3 mb-1.5">
                <div>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-full inline-block" style="background:${p.color}"></span>
                    <span class="text-sm font-extrabold text-[#231a2e]">${escapeHtml(p.primaryTitle)}</span>
                    <span class="text-xs font-normal text-[#5a5168]">· ${escapeHtml(p.roleLabel)}</span>
                  </div>
                  <p class="text-xs sm:text-sm text-[#5a5168] mt-1.5 leading-relaxed">
                    ${escapeHtml(factor.prompts[p.id])}
                  </p>
                </div>
                <div
                  class="font-mono-num text-sm font-extrabold px-2.5 py-1 rounded-lg bg-white border border-[#d9cfe6] shrink-0"
                  style="color:${p.color}"
                  id="val-badge-${p.id}"
                >
                  ${val} / 5
                </div>
              </div>
              <div class="mt-3 flex items-center gap-3">
                <span class="text-[11px] font-mono-num text-[#5a5168]">1</span>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value="${val}"
                  aria-label="${escapeHtml(factor.name)} - ${escapeHtml(p.primaryTitle)}"
                  data-perspective-id="${p.id}"
                  style="--thumb-color:${p.color}"
                  class="pentad-slider flex-1"
                />
                <span class="text-[11px] font-mono-num text-[#5a5168]">5</span>
              </div>
            </div>
          `;
        })
        .join('');

      perspectivesContainer.querySelectorAll('input[type="range"]').forEach((slider) => {
        slider.addEventListener('input', (e) => {
          const pId = e.target.getAttribute('data-perspective-id');
          if (!pId) return;
          const newVal = clampScore(e.target.value);
          state.scores[factor.id][pId] = newVal;
          const badge = document.getElementById(`val-badge-${pId}`);
          if (badge) badge.textContent = `${newVal} / 5`;
          saveState();
          renderFactorTabs();
          renderRatingControls(factor, activeLenses);
        });
      });
    }

    renderRatingControls(factor, activeLenses);

    if (btnPrevFactor) {
      btnPrevFactor.textContent =
        state.activeQualityIndex === 0 ? '← Back to Viewpoints' : '← Previous Quality';
    }
    if (btnNextFactor) {
      btnNextFactor.textContent =
        state.activeQualityIndex === FACTORS.length - 1 ? 'Finish 5 Qualities →' : 'Next Quality →';
    }
  }

  function syncCardAndTableLayout() {
    if (!frameMapView || !frameTableView) return;
    const isPinned = Boolean(state.tablePinned);
    const isFlipped = Boolean(state.tableFlipped);

    if (isPinned) {
      frameMapView.classList.remove('hidden');
      frameTableView.classList.remove('hidden');
      pinNoticeBanner?.classList.remove('hidden');
      if (primaryCardTitle) primaryCardTitle.textContent = 'Your Alignment Map & Numbers';
      if (primaryCardDesc) {
        primaryCardDesc.textContent =
          'Table is pinned below the map so you can compare shapes and scores together.';
      }

      if (btnFlipView && flipEyeIcon && flipLabel && flipBadge) {
        btnFlipView.setAttribute('aria-pressed', 'true');
        btnFlipView.className =
          'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-not-allowed bg-[#f4f0f9] border-[#d9cfe6] text-[#5a5168] opacity-75';
        flipEyeIcon.innerHTML = getEyeIconSvg(true, '#5a5168');
        flipLabel.textContent = 'Numbers Table';
        flipBadge.textContent = 'Pinned';
        flipBadge.className =
          'text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#fcf3df] text-[#b45309]';
      }

      if (btnPinTable && pinLabel) {
        btnPinTable.setAttribute('aria-pressed', 'true');
        btnPinTable.className =
          'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer bg-[#7851a9] border-[#7851a9] text-white';
        pinLabel.textContent = 'Unpin Table';
      }
      if (accordionChevron) accordionChevron.style.transform = 'rotate(90deg)';
      if (accordionLabel) accordionLabel.textContent = 'Collapse Numbers Table Below Map';
    } else {
      pinNoticeBanner?.classList.add('hidden');
      if (isFlipped) {
        frameMapView.classList.add('hidden');
        frameTableView.classList.remove('hidden');
        if (primaryCardTitle) primaryCardTitle.textContent = 'Check-In by the Numbers';
        if (primaryCardDesc) {
          primaryCardDesc.textContent =
            'Side-by-side scores across your selected viewpoints. Tap Hide or switch back to see the map.';
        }

        if (btnFlipView && flipEyeIcon && flipLabel && flipBadge) {
          btnFlipView.setAttribute('aria-pressed', 'true');
          btnFlipView.className =
            'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer bg-[#ede7f5] border-[#7851a9] text-[#231a2e]';
          flipEyeIcon.innerHTML = getEyeIconSvg(true, '#6a4399');
          flipLabel.textContent = 'Numbers Table';
          flipBadge.textContent = 'Hide';
          flipBadge.className =
            'text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white text-[#231a2e]';
        }
      } else {
        frameMapView.classList.remove('hidden');
        frameTableView.classList.add('hidden');
        if (primaryCardTitle) primaryCardTitle.textContent = 'Your Alignment Map';
        if (primaryCardDesc) {
          primaryCardDesc.textContent =
            'Gaps show friction; overlaps show alignment. Flip to Numbers or pin the table below.';
        }

        if (btnFlipView && flipEyeIcon && flipLabel && flipBadge) {
          btnFlipView.setAttribute('aria-pressed', 'false');
          btnFlipView.className =
            'inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer bg-[#f4f0f9] border-[#d9cfe6] text-[#231a2e] hover:bg-[#ede7f5]';
          flipEyeIcon.innerHTML = getEyeIconSvg(false, '#5a5168');
          flipLabel.textContent = 'Numbers Table';
          flipBadge.textContent = 'Show';
          flipBadge.className =
            'text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#e6dff0] text-[#5a5168]';
        }
      }

      if (btnPinTable && pinLabel) {
        btnPinTable.setAttribute('aria-pressed', 'false');
        btnPinTable.className =
          'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer bg-white border-[#d9cfe6] text-[#231a2e] hover:bg-[#f4f0f9]';
        pinLabel.textContent = 'Pin Table Below';
      }
      if (accordionChevron) accordionChevron.style.transform = 'rotate(0deg)';
      if (accordionLabel) accordionLabel.textContent = 'Expand Check-In by the Numbers Below Map';
    }
  }

  function togglePinState() {
    state.tablePinned = !state.tablePinned;
    if (state.tablePinned) {
      state.tableFlipped = false;
    }
    saveState();
    syncCardAndTableLayout();
  }

  btnFlipView?.addEventListener('click', () => {
    if (state.tablePinned) {
      pinNoticeBanner?.classList.remove('hidden');
      if (pinNoticeText) {
        pinNoticeText.textContent =
          'Flip is paused while the table is pinned below the map. Unpin first to switch views in one frame.';
      }
      showToast('Table is pinned below the map — unpin to flip views');
      return;
    }
    state.tableFlipped = !state.tableFlipped;
    saveState();
    syncCardAndTableLayout();
  });

  btnPinTable?.addEventListener('click', togglePinState);
  btnAccordionToggle?.addEventListener('click', togglePinState);
  document.getElementById('btn-unpin-inline')?.addEventListener('click', () => {
    state.tablePinned = false;
    saveState();
    syncCardAndTableLayout();
  });

  function renderLegendToggles() {
    if (!legendTogglesEl) return;
    const activeLenses = getActiveLenses();
    legendTogglesEl.innerHTML = activeLenses
      .map((p) => {
        const isVisible = Boolean(state.visiblePerspectives[p.id]);
        const chipStyle = isVisible
          ? `background-color:${p.chipBg}; border-color:${p.chipBorder}; color:#231a2e;`
          : `background-color:#f4f0f9; border-color:#d9cfe6; color:#5a5168;`;
        return `
          <button
            type="button"
            aria-pressed="${isVisible}"
            data-toggle-perspective="${p.id}"
            style="${chipStyle}"
            class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition cursor-pointer hover:brightness-[0.98]"
          >
            <span class="flex items-center gap-2 min-w-0">
              ${getEyeIconSvg(isVisible, p.color)}
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${isVisible ? p.color : '#8c8399'}"></span>
              <span class="text-xs font-bold truncate">${escapeHtml(p.primaryTitle)}</span>
            </span>
            <span
              class="text-[10px] font-bold uppercase tracking-wider shrink-0 px-1.5 py-0.5 rounded-md ${
                isVisible ? 'bg-white/85 text-[#231a2e]' : 'bg-[#e6dff0] text-[#5a5168]'
              }"
            >
              ${isVisible ? 'Shown' : 'Hidden'}
            </span>
          </button>
        `;
      })
      .join('');

    legendTogglesEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pId = btn.getAttribute('data-toggle-perspective');
        if (!pId) return;
        state.visiblePerspectives[pId] = !state.visiblePerspectives[pId];
        saveState();
        renderLegendToggles();
        renderPentadChart();
      });
    });
  }

  function renderPentadChart() {
    if (!pentadSvg) return;
    const isNarrowPortrait = window.innerWidth < 480;
    const cx = 280;
    const cy = 236;
    const baseMaxRadius = isNarrowPortrait ? 108 : 122;
    const labelOffset = isNarrowPortrait ? 20 : 24;
    const totalVertices = FACTORS.length;
    const activeLenses = getActiveLenses();

    function getAngle(index) {
      return -Math.PI / 2 + (index * 2 * Math.PI) / totalVertices;
    }

    function polarToCartesian(index, radius) {
      const angle = getAngle(index);
      return {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
      };
    }

    const svgParts = [];
    for (let level = 1; level <= 5; level++) {
      const ringPoints = FACTORS.map((f, idx) => {
        const r = (level / 5) * baseMaxRadius * f.weight;
        const pt = polarToCartesian(idx, r);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      }).join(' ');
      svgParts.push(`
        <polygon
          points="${ringPoints}"
          fill="${level === 5 ? '#ffffff' : 'none'}"
          stroke="${level === 5 ? '#d9cfe6' : '#ebe4f2'}"
          stroke-width="${level === 5 ? '1.5' : '1'}"
          stroke-dasharray="${level < 5 ? '3,3' : 'none'}"
        />
      `);
    }

    FACTORS.forEach((f, idx) => {
      const outerRadius = baseMaxRadius * f.weight;
      const endPt = polarToCartesian(idx, outerRadius);
      const labelPt = polarToCartesian(idx, outerRadius + labelOffset);

      svgParts.push(`
        <line
          x1="${cx}"
          y1="${cy}"
          x2="${endPt.x.toFixed(1)}"
          y2="${endPt.y.toFixed(1)}"
          stroke="${f.isAnchor ? '#e8b04b' : '#d9cfe6'}"
          stroke-width="${f.isAnchor ? '1.5' : '1'}"
        />
      `);

      if (f.isAnchor) {
        svgParts.push(`
          <circle cx="${endPt.x.toFixed(1)}" cy="${endPt.y.toFixed(1)}" r="3.5" fill="#b45309" />
        `);
      }

      let textAnchor = 'middle';
      if (labelPt.x < cx - 18) textAnchor = 'end';
      if (labelPt.x > cx + 18) textAnchor = 'start';

      const clampedX = Math.max(32, Math.min(528, labelPt.x));
      const clampedY = Math.max(24, Math.min(416, labelPt.y));

      svgParts.push(`
        <g>
          <text
            x="${clampedX.toFixed(1)}"
            y="${(clampedY - 2).toFixed(1)}"
            text-anchor="${textAnchor}"
            font-size="${isNarrowPortrait ? '12' : '12.5'}"
            font-weight="700"
            fill="#231a2e"
          >
            ${escapeHtml(f.name)}
          </text>
          <text
            x="${clampedX.toFixed(1)}"
            y="${(clampedY + 11).toFixed(1)}"
            text-anchor="${textAnchor}"
            font-size="10.5"
            font-weight="600"
            fill="${f.isAnchor ? '#b45309' : '#5a5168'}"
          >
            ${f.isAnchor ? 'Foundation' : f.code}
          </text>
        </g>
      `);
    });

    activeLenses.forEach((p) => {
      if (!state.visiblePerspectives[p.id]) return;
      const coords = FACTORS.map((f, idx) => {
        const score = state.scores[f.id][p.id];
        const radius = (score / 5) * baseMaxRadius * f.weight;
        return polarToCartesian(idx, radius);
      });
      const pointsAttr = coords.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
      svgParts.push(`
        <polygon
          points="${pointsAttr}"
          fill="${p.fill}"
          stroke="${p.color}"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
      `);
      coords.forEach((pt) => {
        svgParts.push(`
          <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="4" fill="${p.color}" stroke="#ffffff" stroke-width="1.5" />
        `);
      });
    });

    svgParts.push(`<circle cx="${cx}" cy="${cy}" r="3" fill="#7851a9" />`);
    pentadSvg.innerHTML = svgParts.join('');
  }

  function computeDiagnostics() {
    const activeLenses = getActiveLenses();
    let weightedSum = 0;
    let totalWeight = 0;

    const factorStats = FACTORS.map((f) => {
      const s = state.scores[f.id];
      const vals = activeLenses.map((p) => s[p.id]);
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      const maxVal = Math.max(...vals);
      const minVal = Math.min(...vals);
      const spread = maxVal - minVal;

      let highestLens = activeLenses[0];
      let lowestLens = activeLenses[0];
      activeLenses.forEach((p) => {
        if (s[p.id] > s[highestLens.id]) highestLens = p;
        if (s[p.id] < s[lowestLens.id]) lowestLens = p;
      });

      weightedSum += avg * f.weight;
      totalWeight += f.weight;

      return {
        factor: f,
        scores: s,
        avg,
        spread,
        highestLens,
        lowestLens,
      };
    });

    const overallWeightedIndex = weightedSum / totalWeight;
    const sortedBySpread = [...factorStats].sort((a, b) => b.spread - a.spread);
    const sortedByAvg = [...factorStats].sort((a, b) => b.avg - a.avg);
    const largestGapFactor = sortedBySpread[0];
    const strongestFactor = sortedByAvg[0];
    const weakestFactor = sortedByAvg[sortedByAvg.length - 1];

    const honourStat = factorStats.find((x) => x.factor.id === 'honour');
    const enduranceStat = factorStats.find((x) => x.factor.id === 'endurance');
    const foundationLow = (honourStat && honourStat.avg < 3.0) || (enduranceStat && enduranceStat.avg < 3.0);
    const bifurcation =
      foundationLow || largestGapFactor.spread >= 2
        ? 'Consistently Strained'
        : 'Aligned and Holding Steady';

    const focusItem =
      activeLenses.length > 1 && largestGapFactor.spread >= 2
        ? largestGapFactor
        : weakestFactor;

    return {
      activeLenses,
      overallWeightedIndex,
      factorStats,
      largestGapFactor,
      strongestFactor,
      weakestFactor,
      focusItem,
      foundationLow,
      bifurcation,
    };
  }

  function buildInsightCardsHtml(diag) {
    const insights = [];
    const focusItem = diag.focusItem;

    if (diag.activeLenses.length === 1) {
      const solo = diag.activeLenses[0];
      insights.push(`
        <div class="p-4 rounded-2xl bg-[#f4f0f9] border border-[#d9cfe6]">
          <div class="font-bold text-[#6a4399] text-xs uppercase tracking-wider mb-1">
            Single-Viewpoint Snapshot · ${escapeHtml(solo.primaryTitle)}
          </div>
          <p>
            This check-in reflects <strong>${escapeHtml(solo.primaryTitle)}</strong> (${escapeHtml(solo.roleLabel)}). <strong>${escapeHtml(diag.strongestFactor.factor.name)}</strong> reads strongest right now, while <strong>${escapeHtml(diag.weakestFactor.factor.name)}</strong> shows the most room to strengthen shared commitments and daily follow-through.
          </p>
        </div>
      `);
    } else if (diag.largestGapFactor.spread >= 2) {
      const item = diag.largestGapFactor;
      insights.push(`
        <div class="p-4 rounded-2xl bg-[#fcf3df] border border-[#e8b04b]">
          <div class="font-bold text-[#b45309] text-xs uppercase tracking-wider mb-1">
            Where Friction Lives · ${escapeHtml(item.factor.name)}
          </div>
          <p>
            Expectations and daily experience differ most on <strong>${escapeHtml(item.factor.name)}</strong> between <strong>${escapeHtml(item.highestLens.primaryTitle)}</strong> and <strong>${escapeHtml(item.lowestLens.primaryTitle)}</strong>. <strong>Next step:</strong> ${escapeHtml(item.factor.nextStepPrompt)}
          </p>
        </div>
      `);
    } else {
      insights.push(`
        <div class="p-4 rounded-2xl bg-[#eef8f3] border border-[#a7d7bf]">
          <div class="font-bold text-[#2b6f50] text-xs uppercase tracking-wider mb-1">
            Consistent Picture Across Selected Viewpoints
          </div>
          <p>
            The selected viewpoints tell a closely aligned story across work, projects, duties, and responsibilities right now.
          </p>
        </div>
      `);
    }

    const honourStat = diag.factorStats.find((x) => x.factor.id === 'honour');
    const enduranceStat = diag.factorStats.find((x) => x.factor.id === 'endurance');
    if (honourStat.avg < 3.0 || enduranceStat.avg < 3.0) {
      const strained = [];
      if (honourStat.avg < 3.0) strained.push('Honour (Foundation)');
      if (enduranceStat.avg < 3.0) strained.push('Endurance (Foundation)');
      insights.push(`
        <div class="p-4 rounded-2xl bg-[#fcf3df] border border-[#e8b04b]">
          <div class="font-bold text-[#b45309] text-xs uppercase tracking-wider mb-1">
            Foundation Check · ${escapeHtml(strained.join(' & '))}
          </div>
          <p>
            Because keeping shared commitments (<em>Honour</em>) and maintaining a sustainable pace (<em>Endurance</em>) anchor the other qualities, stabilize promises and daily workload here before taking on extra duties.
          </p>
        </div>
      `);
    }

    insights.push(`
      <div class="p-4 rounded-2xl bg-[#f4f0f9] border border-[#d9cfe6]">
        <div class="font-bold text-[#6a4399] text-xs uppercase tracking-wider mb-1">
          Suggested Next Move · 2-Week Test Habit for ${escapeHtml(focusItem.factor.name)}
        </div>
        <p class="mb-2">
          <strong>Next step:</strong> ${escapeHtml(focusItem.factor.nextStepPrompt)}
        </p>
        <p>
          <strong>2-week test habit:</strong> ${escapeHtml(focusItem.factor.twoWeekHabit)}
        </p>
        <p class="text-xs text-[#5a5168] mt-1.5">
          <strong>Example action:</strong> ${escapeHtml(focusItem.factor.exampleAction)}
        </p>
      </div>
    `);

    insights.push(`
      <div class="p-4 rounded-2xl bg-[#faf8fc] border border-[#d9cfe6]">
        <div class="font-bold text-[#6a4399] text-xs uppercase tracking-wider mb-2">
          All Five 2-Week Test Habits
        </div>
        <ul class="space-y-1.5 text-xs sm:text-sm text-[#5a5168]">
          ${FACTORS.map(
            (f) => `<li><strong class="text-[#231a2e]">${escapeHtml(f.name)}${f.isAnchor ? ' (Foundation)' : ''}:</strong> ${escapeHtml(f.twoWeekHabit)}</li>`
          ).join('')}
        </ul>
      </div>
    `);

    return insights.join('');
  }

  function renderOtherQualitiesPanel(diag) {
    if (!btnToggleOtherQualities || !otherQualitiesPanel) return;
    btnToggleOtherQualities.setAttribute('aria-expanded', String(state.otherQualitiesExpanded));
    otherQualitiesPanel.hidden = !state.otherQualitiesExpanded;
    if (toggleOtherQualitiesIcon) {
      toggleOtherQualitiesIcon.textContent = state.otherQualitiesExpanded ? '−' : '+';
    }
    otherQualitiesPanel.innerHTML = diag.factorStats
      .filter((item) => item.factor.id !== diag.focusItem.factor.id)
      .map(
        (item) => `
          <div class="flex items-center justify-between rounded-lg border border-[#d9cfe6] bg-white px-3 py-2 text-xs">
            <span class="font-semibold text-[#231a2e]">${escapeHtml(item.factor.name)}</span>
            <span class="font-mono-num text-[#5a5168]">Avg ${item.avg.toFixed(1)} · Gap ${item.spread.toFixed(1)}</span>
          </div>
        `
      )
      .join('');
  }

  function renderResultsStage() {
    const diag = computeDiagnostics();
    if (metricWeightedAvg) metricWeightedAvg.textContent = `${diag.overallWeightedIndex.toFixed(1)} / 5`;
    if (metricMaxGap) {
      metricMaxGap.textContent = `${diag.largestGapFactor.spread} pt${diag.largestGapFactor.spread === 1 ? '' : 's'}`;
    }
    if (metricMaxGapName) {
      metricMaxGapName.textContent =
        diag.largestGapFactor.spread > 0
          ? `Widest on ${diag.largestGapFactor.factor.name}`
          : 'All selected viewpoints match';
    }
    if (metricTopFactor) metricTopFactor.textContent = diag.strongestFactor.factor.name;
    if (readoutBifurcation) readoutBifurcation.textContent = diag.bifurcation;

    if (singleViewpointNotice) {
      if (diag.activeLenses.length === 1) {
        const solo = diag.activeLenses[0];
        singleViewpointNotice.innerHTML = `
          <div class="rounded-xl border border-[#d9cfe6] bg-white px-4 py-3 text-xs text-[#231a2e]" role="note">
            <strong class="font-bold">Single-seat snapshot (${escapeHtml(solo.primaryTitle)}):</strong>
            Gap comparisons appear once you select at least one additional viewpoint in Step 1.
          </div>
        `;
      } else {
        singleViewpointNotice.innerHTML = '';
      }
    }

    if (focusNextStepTitle) {
      focusNextStepTitle.textContent = `Focus Next Step · ${diag.focusItem.factor.name}`;
    }

    if (insightsContainer) {
      insightsContainer.innerHTML = buildInsightCardsHtml(diag);
    }

    renderOtherQualitiesPanel(diag);

    if (scoreMatrixHead) {
      scoreMatrixHead.innerHTML = `
        <tr class="border-b border-[#d9cfe6] text-[#5a5168] text-xs">
          <th class="py-2 pr-2 font-bold">Quality</th>
          ${diag.activeLenses
            .map(
              (p) =>
                `<th class="py-2 px-1.5 font-bold text-center" style="color:${p.color}">${escapeHtml(p.shortLabel)}</th>`
            )
            .join('')}
          <th class="py-2 pl-2 font-bold text-right">Gap</th>
        </tr>
      `;
    }

    if (scoreMatrixBody) {
      scoreMatrixBody.innerHTML = diag.factorStats
        .map((item) => {
          const { factor, scores, spread } = item;
          return `
            <tr>
              <td class="py-2 pr-2 font-sans font-semibold text-[#231a2e]">
                ${escapeHtml(factor.name)}${factor.isAnchor ? ' <span class="text-[10px] text-[#b45309]">(Foundation)</span>' : ''}
              </td>
              ${diag.activeLenses
                .map((p) => `<td class="py-2 px-1.5 text-center">${scores[p.id]}</td>`)
                .join('')}
              <td class="py-2 pl-2 text-right font-bold ${spread >= 2 ? 'text-[#b45309]' : 'text-[#5a5168]'}">
                ${spread}
              </td>
            </tr>
          `;
        })
        .join('');
    }

    renderLegendToggles();
    renderPentadChart();
    syncCardAndTableLayout();
  }

  function buildPlainTextReport() {
    const diag = computeDiagnostics();
    const contextLine = state.context.trim() ? state.context.trim() : 'General CH²E² Check-In';
    const dateStr = new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    const lines = [
      'CH²E² CHECK-IN SUMMARY',
      `Context: ${contextLine}`,
      `Date: ${dateStr}`,
      `Status: ${diag.bifurcation}`,
      `CH²E² Score: ${diag.overallWeightedIndex.toFixed(1)} / 5.0 (Honour & Endurance anchored)`,
      `Biggest Gap: ${diag.largestGapFactor.factor.name} (${diag.largestGapFactor.spread} pts)`,
      `Focus Next Step · ${diag.focusItem.factor.name}: ${diag.focusItem.factor.twoWeekHabit}`,
      '',
      `QUALITY SCORES (${diag.activeLenses.map((p) => p.primaryTitle).join(' | ')}):`,
    ];

    diag.factorStats.forEach((item) => {
      const { factor, scores, spread } = item;
      const lensBreakdown = diag.activeLenses
        .map((p) => `${p.shortLabel}=${scores[p.id]}`)
        .join(', ');
      lines.push(`- ${factor.name}${factor.isAnchor ? ' (Foundation)' : ''}: ${lensBreakdown} (Gap: ${spread})`);
    });

    lines.push('');
    lines.push('NEXT STEP PROMPTS (SCORE-FREE):');
    FACTORS.forEach((f) => {
      lines.push(`- ${f.name}: ${f.nextStepPrompt}`);
    });

    lines.push('');
    lines.push('2-WEEK TEST HABITS:');
    FACTORS.forEach((f) => {
      lines.push(`- ${f.name}${f.isAnchor ? ' (Foundation)' : ''}: ${f.twoWeekHabit}`);
    });

    return lines.join('\n');
  }

  function downloadWordRtf() {
    const diag = computeDiagnostics();
    const contextLine = escapeRtf(state.context.trim() || 'General CH²E² Check-In');
    const dateStr = escapeRtf(new Date().toLocaleDateString());

    const rowsRtf = diag.factorStats
      .map((item) => {
        const { factor, scores, spread } = item;
        const lensBreakdown = diag.activeLenses
          .map((p) => `${escapeRtf(p.primaryTitle)} = ${scores[p.id]}/5`)
          .join(', ');
        return `\\b ${escapeRtf(factor.name)}${factor.isAnchor ? ' (Foundation)' : ''}\\b0 : ${lensBreakdown} (Gap: ${spread})\\par `;
      })
      .join('');

    const promptsRtf = FACTORS.map(
      (f) => `\\b ${escapeRtf(f.name)}:\\b0 ${escapeRtf(f.nextStepPrompt)}\\par `
    ).join('');

    const habitsRtf = FACTORS.map(
      (f) =>
        `\\b ${escapeRtf(f.name)}${f.isAnchor ? ' (Foundation)' : ''}:\\b0 ${escapeRtf(f.twoWeekHabit)}\\par `
    ).join('');

    const rtfContent =
      `{\\rtf1\\ansi\\deff0` +
      `{\\fonttbl{\\f0 Helvetica;}}` +
      `\\fs32\\b CH\\u178?E\\u178? Check-In Report\\b0\\fs22\\par ` +
      `\\par ` +
      `\\b Context:\\b0 ${contextLine}\\par ` +
      `\\b Date:\\b0 ${dateStr}\\par ` +
      `\\b Status:\\b0 ${escapeRtf(diag.bifurcation)}\\par ` +
      `\\b CH\\u178?E\\u178? Score:\\b0 ${diag.overallWeightedIndex.toFixed(1)} / 5.0 (Honour & Endurance anchored)\\par ` +
      `\\b Biggest Gap:\\b0 ${escapeRtf(diag.largestGapFactor.factor.name)} (${diag.largestGapFactor.spread} pts)\\par ` +
      `\\par ` +
      `\\fs24\\b Check-In by the Numbers\\b0\\fs22\\par ` +
      `\\par ` +
      rowsRtf +
      `\\par ` +
      `\\fs24\\b Next Step Prompts (Score-Free)\\b0\\fs22\\par ` +
      `\\par ` +
      promptsRtf +
      `\\par ` +
      `\\fs24\\b 2-Week Test Habits\\b0\\fs22\\par ` +
      `\\par ` +
      habitsRtf +
      `}`;

    const blob = new Blob([rtfContent], { type: 'application/rtf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'CH2E2-Check-In-Report.rtf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Downloaded Word-compatible report (.rtf)');
  }

  function openExportPreview(text) {
    if (!exportPreviewPanel || !exportPreviewContent) return;
    exportPreviewContent.textContent = text;
    exportPreviewPanel.hidden = false;
  }

  function openPdfPreviewModal() {
    if (!pdfModal || !pdfModalBody) return;
    const diag = computeDiagnostics();
    const contextLine = state.context.trim() ? state.context.trim() : 'General CH²E² Check-In';
    const dateStr = new Date().toLocaleString();
    const svgMarkup = pentadSvg ? pentadSvg.innerHTML : '';

    const tableRows = diag.factorStats
      .map((item) => {
        const { factor, scores, spread } = item;
        return `
          <tr class="border-b border-[#d9cfe6]">
            <td class="py-2 pr-2 font-semibold text-[#231a2e]">${escapeHtml(factor.name)}${factor.isAnchor ? ' <span class="text-[10px] text-[#b45309]">(Foundation)</span>' : ''}</td>
            ${diag.activeLenses
              .map((p) => `<td class="py-2 px-2 text-center font-mono-num">${scores[p.id]} / 5</td>`)
              .join('')}
            <td class="py-2 pl-2 text-right font-mono-num font-bold">${spread}</td>
          </tr>
        `;
      })
      .join('');

    pdfModalBody.innerHTML = `
      <div class="bg-[#f4f0f9] border border-[#d9cfe6] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5a5168]">
        <div><strong class="text-[#231a2e]">Context:</strong> ${escapeHtml(contextLine)}</div>
        <div><strong class="text-[#231a2e]">Date:</strong> ${escapeHtml(dateStr)}</div>
      </div>
      <div class="grid grid-cols-3 gap-3 text-center">
        <div class="bg-[#faf8fc] border border-[#d9cfe6] rounded-xl p-3">
          <div class="text-[11px] font-bold uppercase text-[#5a5168]">CH²E² Score</div>
          <div class="font-mono-num text-lg font-extrabold text-[#231a2e]">${diag.overallWeightedIndex.toFixed(1)} / 5</div>
        </div>
        <div class="bg-[#faf8fc] border border-[#d9cfe6] rounded-xl p-3">
          <div class="text-[11px] font-bold uppercase text-[#5a5168]">Biggest Gap</div>
          <div class="font-mono-num text-lg font-extrabold text-[#231a2e]">${diag.largestGapFactor.spread} pt${diag.largestGapFactor.spread === 1 ? '' : 's'}</div>
        </div>
        <div class="bg-[#faf8fc] border border-[#d9cfe6] rounded-xl p-3">
          <div class="text-[11px] font-bold uppercase text-[#5a5168]">Strongest Sync</div>
          <div class="text-base font-extrabold text-[#231a2e] truncate">${escapeHtml(diag.strongestFactor.factor.name)}</div>
        </div>
      </div>
      <div class="bg-[#faf8fc] border border-[#d9cfe6] rounded-2xl p-3 flex justify-center">
        <svg viewBox="0 0 560 440" class="w-full max-w-[440px] h-auto overflow-visible" role="img" aria-label="Alignment Map Preview">
          ${svgMarkup}
        </svg>
      </div>
      <div class="overflow-x-auto border border-[#d9cfe6] rounded-2xl p-3">
        <div class="text-xs font-extrabold uppercase tracking-wider text-[#5a5168] mb-2">Check-In by the Numbers</div>
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-[#d9cfe6] text-[#5a5168]">
              <th class="py-1.5 pr-2">Quality</th>
              ${diag.activeLenses.map((p) => `<th class="py-1.5 px-2 text-center">${escapeHtml(p.shortLabel)}</th>`).join('')}
              <th class="py-1.5 pl-2 text-right">Gap</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
      <div class="space-y-2.5">
        <div class="text-xs font-extrabold uppercase tracking-wider text-[#5a5168]">Check-In Review &amp; Next Steps</div>
        ${buildInsightCardsHtml(diag)}
      </div>
    `;

    pdfModal.classList.remove('hidden');
  }

  function closePdfPreviewModal() {
    pdfModal?.classList.add('hidden');
  }

  // Wire Up Navigation & Controls
  if (contextInput) {
    contextInput.value = state.context || '';
    contextInput.addEventListener('input', (e) => {
      state.context = e.target.value;
      saveState();
    });
  }

  document.getElementById('btn-start-checkin')?.addEventListener('click', () => {
    if (contextInput) {
      state.context = contextInput.value;
    }
    state.stage = 'lenses';
    saveState();
    renderStage();
  });

  document.getElementById('btn-select-all-lenses')?.addEventListener('click', () => {
    PERSPECTIVES.forEach((p) => {
      state.selectedLenses[p.id] = true;
      state.visiblePerspectives[p.id] = true;
    });
    saveState();
    renderStep1Lenses();
  });

  document.getElementById('btn-select-you-org')?.addEventListener('click', () => {
    PERSPECTIVES.forEach((p) => {
      const keep = p.id === 'insideOut' || p.id === 'leadership';
      state.selectedLenses[p.id] = keep;
      state.visiblePerspectives[p.id] = keep;
    });
    saveState();
    renderStep1Lenses();
  });

  document.getElementById('btn-back-to-welcome')?.addEventListener('click', () => {
    state.stage = 'welcome';
    saveState();
    renderStage();
  });

  document.getElementById('btn-go-to-factors')?.addEventListener('click', () => {
    state.stage = 'factors';
    saveState();
    renderStage();
  });

  btnPrevFactor?.addEventListener('click', () => {
    if (state.activeQualityIndex > 0) {
      const prevName = FACTORS[state.activeQualityIndex].name;
      state.activeQualityIndex -= 1;
      saveState();
      renderFactorTabs();
      renderActiveFactor(prevName);
    } else {
      state.stage = 'lenses';
      saveState();
      renderStage();
    }
  });

  btnNextFactor?.addEventListener('click', () => {
    const currentFactor = FACTORS[state.activeQualityIndex];
    state.completedQualities[currentFactor.id] = true;
    if (state.activeQualityIndex < FACTORS.length - 1) {
      state.activeQualityIndex += 1;
      saveState();
      renderFactorTabs();
      renderActiveFactor(currentFactor.name);
    } else {
      saveState();
      showCompletionScreen();
    }
  });

  ratingControls?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-rate-perspective]');
    if (!btn) return;
    const pId = btn.getAttribute('data-rate-perspective');
    const val = clampScore(btn.getAttribute('data-rate-value'));
    const factor = FACTORS[state.activeQualityIndex];
    if (!pId || !factor) return;
    state.scores[factor.id][pId] = val;
    saveState();
    renderFactorTabs();
    renderActiveFactor();
  });

  btnToggleOtherQualities?.addEventListener('click', () => {
    state.otherQualitiesExpanded = !state.otherQualitiesExpanded;
    saveState();
    renderOtherQualitiesPanel(computeDiagnostics());
  });

  document.getElementById('btn-compact-view')?.addEventListener('click', () => {
    applyShellCollapseState(!state.shellCollapsed, true);
  });

  document.getElementById('btn-back-to-last-factor')?.addEventListener('click', () => {
    state.activeQualityIndex = FACTORS.length - 1;
    state.stage = 'factors';
    saveState();
    renderStage();
  });

  document.getElementById('btn-view-my-results')?.addEventListener('click', () => {
    state.stage = 'results';
    saveState();
    renderStage();
  });

  document.getElementById('btn-edit-lenses')?.addEventListener('click', () => {
    state.stage = 'lenses';
    saveState();
    renderStage();
  });

  document.getElementById('btn-edit-scores')?.addEventListener('click', () => {
    state.stage = 'factors';
    saveState();
    renderStage();
  });

  document.getElementById('btn-reset')?.addEventListener('click', () => {
    const keepShellCollapsed = Boolean(state.shellCollapsed);
    state = createDefaultState();
    state.shellCollapsed = keepShellCollapsed;
    state.compactView = keepShellCollapsed;
    if (contextInput) contextInput.value = '';
    saveState();
    applyShellCollapseState(state.shellCollapsed, false);
    renderStage();
    showToast('Check-in reset to Start Here');
  });

  function handlePrintPdfAction() {
    if (state.stage !== 'results') {
      state.stage = 'results';
      saveState();
      renderStage();
    }
    const tsEl = document.getElementById('print-timestamp');
    const ctx = state.context.trim() ? `Context: ${state.context.trim()} · ` : '';
    if (tsEl) tsEl.textContent = `${ctx}Generated ${new Date().toLocaleString()}`;
    openPdfPreviewModal();
  }

  document.getElementById('btn-modal-print-now')?.addEventListener('click', () => {
    try {
      window.print();
    } catch (_err) {
      showToast('Use your browser or device share/print menu to save PDF');
    }
  });
  document.getElementById('btn-modal-close')?.addEventListener('click', closePdfPreviewModal);
  document.getElementById('btn-modal-download-rtf')?.addEventListener('click', downloadWordRtf);
  pdfModal?.addEventListener('click', (e) => {
    if (e.target === pdfModal) closePdfPreviewModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pdfModal && !pdfModal.classList.contains('hidden')) {
      closePdfPreviewModal();
    }
  });
  document.getElementById('btn-close-preview')?.addEventListener('click', () => {
    if (exportPreviewPanel) exportPreviewPanel.hidden = true;
  });

  async function triggerCopySummary() {
    const summary = buildPlainTextReport();
    try {
      await navigator.clipboard.writeText(summary);
      showToast('Check-in summary copied to clipboard');
    } catch (_err) {
      openExportPreview(summary);
      showToast('Summary opened in preview for copying');
    }
  }

  document.getElementById('btn-print')?.addEventListener('click', handlePrintPdfAction);
  document.getElementById('btn-print-pdf')?.addEventListener('click', handlePrintPdfAction);
  document.getElementById('btn-results-print')?.addEventListener('click', handlePrintPdfAction);
  document.getElementById('btn-doc')?.addEventListener('click', downloadWordRtf);
  document.getElementById('btn-export-rtf')?.addEventListener('click', downloadWordRtf);
  document.getElementById('btn-results-doc')?.addEventListener('click', downloadWordRtf);
  document.getElementById('btn-copy')?.addEventListener('click', triggerCopySummary);
  document.getElementById('btn-results-copy')?.addEventListener('click', triggerCopySummary);

  applyShellCollapseState(Boolean(state.shellCollapsed), false);
  syncHeaderToken();
  renderStage();
})();