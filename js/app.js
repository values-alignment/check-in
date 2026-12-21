/* ==========================================================================
   CH²E² Check-In Readout Controller (js/app.js)
   Baseline: 5-file architecture (ch2e2-final-5files)
   Conventions: CH²E² | Qualities | CH²E² readout | Blank default ratings & seats
   ========================================================================== */
(function () {
  const STORAGE_KEY = 'ch2e2-final-5files';
  const LEGACY_STORAGE_KEYS = [
    'ch2e2_strict_structure',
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
  const QUALITIES = [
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
    QUALITIES.forEach((q) => {
      scores[q.id] = {
        insideOut: null,
        insiderSeam: null,
        outsideIn: null,
        leadership: null,
      };
    });
    return {
      stage: 'welcome',
      context: '',
      activeQualityIndex: 0,
      completedQualities: {},
      selectedLenses: {
        insideOut: false,
        insiderSeam: false,
        outsideIn: false,
        leadership: false,
      },
      visiblePerspectives: {
        insideOut: false,
        insiderSeam: false,
        outsideIn: false,
        leadership: false,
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
    if (value === null || value === undefined || value === '') return null;
    const n = Number(value);
    if (!Number.isFinite(n) || n < 1 || n > 5) return null;
    return Math.round(n);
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
      QUALITIES.forEach((q) => {
        const src = parsed.scores[q.id] || {};
        normalizedScores[q.id] = {
          insideOut: clampScore(src.insideOut),
          insiderSeam: clampScore(src.insiderSeam),
          outsideIn: clampScore(src.outsideIn),
          leadership: clampScore(src.leadership),
        };
      });
      const collapsedFlag = Boolean(parsed.shellCollapsed ?? parsed.compactView);
      const validStages = ['welcome', 'lenses', 'factors', 'generating', 'results'];
      const merged = {
        ...defaults,
        ...parsed,
        stage: validStages.includes(parsed.stage) ? parsed.stage : defaults.stage,
        context: typeof parsed.context === 'string' ? parsed.context : '',
        activeQualityIndex: Math.max(0, Math.min(QUALITIES.length - 1, migratedIndex)),
        completedQualities: { ...migratedCompleted },
        selectedLenses: { ...defaults.selectedLenses, ...(parsed.selectedLenses || {}) },
        visiblePerspectives: { ...defaults.visiblePerspectives, ...(parsed.visiblePerspectives || {}) },
        shellCollapsed: collapsedFlag,
        compactView: collapsedFlag,
        otherQualitiesExpanded: Boolean(parsed.otherQualitiesExpanded),
        scores: normalizedScores,
      };
      delete merged.activeFactorIndex;
      delete merged.completedFactors;
      if (migratedFromLegacy) {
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
      // Ignore restricted storage errors
    }
  }

  function getSelectedLenses() {
    return PERSPECTIVES.filter((p) => Boolean(state.selectedLenses[p.id]));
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

  // DOM References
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
  const lensSelectionNotice = document.getElementById('lens-selection-notice');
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
  const flipLabel = document.getElementById('flip-label');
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
    wizardProgressBar?.classList.toggle('is-collapsed', state.shellCollapsed);
    appHeaderProgressStrip?.classList.toggle('is-collapsed', state.shellCollapsed);
    appFooter?.classList.toggle('is-collapsed', state.shellCollapsed);
    document
      .querySelectorAll('#btn-compact-view, #btn-toggle-app-shell, [data-ch2e2-compact-toggle], [data-view-toggle]')
      .forEach((btn) => {
        btn.setAttribute('aria-pressed', String(state.shellCollapsed));
        btn.setAttribute('aria-expanded', String(!state.shellCollapsed));
        const target = btn.querySelector('[data-view-label]') || btn;
        if (target && !btn.dataset.keepLabel) {
          target.textContent = state.shellCollapsed ? 'Full View' : 'Compact View';
        }
      });
    syncHeaderToken();
    if (notify) showToast(state.shellCollapsed ? 'Switched to Compact View' : 'Switched to Full View');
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

  btnToggleAppShell?.addEventListener('click', () => applyShellCollapseState(!state.shellCollapsed, true));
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

  let toastTimer = null;
  function showToast(message) {
    if (toastBanner) {
      toastBanner.textContent = message;
      toastBanner.classList.remove('hidden');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toastBanner.classList.add('hidden'), 3200);
    }
    if (toastRegion) {
      const item = document.createElement('div');
      item.className = 'rounded-xl border border-[#7851a9] bg-[#231a2e] px-4 py-2.5 text-xs font-semibold text-white';
      item.textContent = message;
      toastRegion.appendChild(item);
      window.setTimeout(() => item.remove(), 2600);
    }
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
          <button type="button" data-jump-stage="${s.id}" class="py-1.5 px-2 rounded-lg text-[11px] font-bold text-center truncate transition cursor-pointer ${
            isCurrent
              ? 'bg-[#7851a9] text-white'
              : isPast
              ? 'bg-[#ede7f5] text-[#231a2e] hover:bg-[#e1d7f0]'
              : 'bg-white text-[#5a5168] border border-[#d9cfe6]'
          }">${s.label}</button>
        `;
      })
      .join('');
    wizardProgressBar.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-jump-stage');
        if (!target) return;
        if ((target === 'factors' || target === 'results') && getSelectedLenses().length === 0) {
          state.stage = 'lenses';
          saveState();
          renderStage();
          showToast('Choose at least one viewpoint before rating qualities.');
          return;
        }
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
    if (state.stage === 'welcome') stageWelcome?.classList.remove('hidden');
    else if (state.stage === 'lenses') {
      renderStep1Lenses();
      stageLenses?.classList.remove('hidden');
    } else if (state.stage === 'factors') {
      renderQualityTabs();
      renderActiveQuality();
      stageFactors?.classList.remove('hidden');
    } else if (state.stage === 'generating') stageGenerating?.classList.remove('hidden');
    else if (state.stage === 'results') {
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

  function setSelectedLenses(ids) {
    const allowed = new Set(ids);
    PERSPECTIVES.forEach((p) => {
      const isSelected = allowed.has(p.id);
      state.selectedLenses[p.id] = isSelected;
      state.visiblePerspectives[p.id] = isSelected;
    });
    saveState();
    renderStep1Lenses();
  }

  function renderStep1Lenses() {
    if (!step1LensGrid) return;
    const selectedCount = getSelectedLenses().length;
    if (lensSelectionNotice) {
      lensSelectionNotice.textContent =
        selectedCount === 0
          ? 'No viewpoints selected yet — choose one or more seats below to begin rating qualities.'
          : `${selectedCount} viewpoint${selectedCount === 1 ? '' : 's'} selected.`;
    }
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
            <div class="text-xs font-medium text-[#5a5168]">${escapeHtml(p.roleLabel)}</div>
            <p class="text-xs text-[#5a5168] pt-1 leading-relaxed">${escapeHtml(p.description)}</p>
          </div>
          <span
            class="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold border ${
              isSelected ? 'bg-[#7851a9] text-white border-[#7851a9]' : 'bg-white text-transparent border-[#d9cfe6]'
            }"
          >✓</span>
        </button>
      `;
    }).join('');
    step1LensGrid.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-select-lens');
        if (!id) return;
        state.selectedLenses[id] = !state.selectedLenses[id];
        state.visiblePerspectives[id] = state.selectedLenses[id];
        saveState();
        renderStep1Lenses();
      });
    });
  }

  function renderQualityTabs() {
    if (!factorTabsEl) return;
    const selectedLenses = getSelectedLenses();
    factorTabsEl.innerHTML = QUALITIES.map((q, idx) => {
      const isActive = idx === state.activeQualityIndex;
      const isDone = Boolean(state.completedQualities[q.id]);
      const vals = selectedLenses.map((p) => state.scores[q.id][p.id]).filter((v) => typeof v === 'number');
      const avgText = vals.length > 0 ? `${(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)} / 5` : 'Blank';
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
          <div class="text-[11px] sm:text-xs font-extrabold truncate">${isDone && !isActive ? '✓ ' : ''}${escapeHtml(q.name)}</div>
          <div class="font-mono-num text-[10px] mt-0.5 ${isActive ? 'text-[#ede7f5]' : 'text-[#5a5168]'}">${avgText}${q.isAnchor ? ' · Foundation' : ''}</div>
        </button>
      `;
    }).join('');
    factorTabsEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetIdx = Number(btn.getAttribute('data-factor-index'));
        if (Number.isNaN(targetIdx) || targetIdx === state.activeQualityIndex) return;
        const previousQuality = QUALITIES[state.activeQualityIndex];
        state.completedQualities[previousQuality.id] = true;
        state.activeQualityIndex = targetIdx;
        saveState();
        renderQualityTabs();
        renderActiveQuality(previousQuality.name);
      });
    });
  }

  function renderRatingControls(quality, selectedLenses) {
    if (!ratingControls) return;
    ratingControls.innerHTML = selectedLenses
      .map((p) => {
        const current = state.scores[quality.id][p.id];
        return `
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ebe4f2] bg-[#faf8fc] px-4 py-3">
            <span class="text-sm font-semibold text-[#231a2e]">${escapeHtml(p.primaryTitle)} · ${escapeHtml(quality.name)}</span>
            <div class="flex items-center gap-1.5" role="group" aria-label="${escapeHtml(p.primaryTitle)} rating for ${escapeHtml(quality.name)}">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n) => `
                    <button
                      type="button"
                      class="btn-secondary font-mono-num h-8 w-8 text-xs ${current === n ? 'bg-[#7851a9] text-white border-[#7851a9]' : ''}"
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

  function renderActiveQuality(justCompletedName = null) {
    const quality = QUALITIES[state.activeQualityIndex];
    const selectedLenses = getSelectedLenses();
    if (factorStepBadge) factorStepBadge.textContent = `Quality ${state.activeQualityIndex + 1} of ${QUALITIES.length}`;
    if (factorTitle) factorTitle.textContent = `${quality.name} (${quality.code})`;
    if (factorSubtitle) factorSubtitle.textContent = quality.subtitle;
    if (qualityInstructionCue) {
      qualityInstructionCue.textContent = `Quality ${state.activeQualityIndex + 1} of ${QUALITIES.length} · Choose 1–5 for each selected viewpoint below, then tap Next Quality.`;
    }
    factorAnchorBadge?.classList.toggle('hidden', !quality.isAnchor);

    if (factorStepCue && activeFactorCard) {
      if (justCompletedName && justCompletedName !== quality.name) {
        factorStepCue.textContent = `✓ Completed ${justCompletedName} — Now on ${quality.name} (${state.activeQualityIndex + 1} of ${QUALITIES.length})`;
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
      perspectivesContainer.innerHTML = selectedLenses
        .map((p) => {
          const val = state.scores[quality.id][p.id];
          const isUnrated = typeof val !== 'number';
          const sliderValue = isUnrated ? 1 : val;
          return `
            <div class="bg-[#faf8fc] border border-[#d9cfe6] rounded-2xl p-4 transition hover:border-[#c3b4d9]">
              <div class="flex items-start justify-between gap-3 mb-1.5">
                <div>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="w-2.5 h-2.5 rounded-full inline-block" style="background:${p.color}"></span>
                    <span class="text-sm font-extrabold text-[#231a2e]">${escapeHtml(p.primaryTitle)}</span>
                    <span class="text-xs font-normal text-[#5a5168]">· ${escapeHtml(p.roleLabel)}</span>
                  </div>
                  <p class="text-xs sm:text-sm text-[#5a5168] mt-1.5 leading-relaxed">${escapeHtml(quality.prompts[p.id])}</p>
                </div>
                <div class="font-mono-num text-sm font-extrabold px-2.5 py-1 rounded-lg bg-white border border-[#d9cfe6] shrink-0" style="color:${isUnrated ? '#5a5168' : p.color}" id="val-badge-${p.id}">
                  ${isUnrated ? 'Blank' : `${val} / 5`}
                </div>
              </div>
              <div class="mt-3 flex items-center gap-3">
                <span class="text-[11px] font-mono-num text-[#5a5168]">1</span>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value="${sliderValue}"
                  data-unrated="${isUnrated ? 'true' : 'false'}"
                  aria-label="${escapeHtml(quality.name)} - ${escapeHtml(p.primaryTitle)}"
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
          state.scores[quality.id][pId] = newVal;
          e.target.setAttribute('data-unrated', 'false');
          const badge = document.getElementById(`val-badge-${pId}`);
          if (badge) badge.textContent = `${newVal} / 5`;
          saveState();
          renderQualityTabs();
          renderRatingControls(quality, selectedLenses);
        });
      });
    }

    renderRatingControls(quality, selectedLenses);
    if (btnPrevFactor) btnPrevFactor.textContent = state.activeQualityIndex === 0 ? '← Back to Viewpoints' : '← Previous Quality';
    if (btnNextFactor) btnNextFactor.textContent = state.activeQualityIndex === QUALITIES.length - 1 ? 'Finish 5 Qualities →' : 'Next Quality →';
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
      if (primaryCardDesc) primaryCardDesc.textContent = 'Table is pinned below the map so you can compare shapes and readouts together.';
      if (btnPinTable && pinLabel) {
        btnPinTable.setAttribute('aria-pressed', 'true');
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
      } else {
        frameMapView.classList.remove('hidden');
        frameTableView.classList.add('hidden');
        if (primaryCardTitle) primaryCardTitle.textContent = 'Your Alignment Map';
      }
      if (btnPinTable && pinLabel) {
        btnPinTable.setAttribute('aria-pressed', 'false');
        pinLabel.textContent = 'Pin Table Below';
      }
      if (accordionChevron) accordionChevron.style.transform = 'rotate(0deg)';
      if (accordionLabel) accordionLabel.textContent = 'Expand Check-In by the Numbers Below Map';
    }
    if (btnFlipView) btnFlipView.setAttribute('aria-pressed', String(isFlipped));
    if (flipLabel) flipLabel.textContent = isFlipped ? 'Alignment Map' : 'Numbers Table';
  }

  function togglePinState() {
    state.tablePinned = !state.tablePinned;
    if (state.tablePinned) state.tableFlipped = false;
    saveState();
    syncCardAndTableLayout();
  }

  btnFlipView?.addEventListener('click', () => {
    if (state.tablePinned) {
      pinNoticeBanner?.classList.remove('hidden');
      if (pinNoticeText) pinNoticeText.textContent = 'Flip is paused while the table is pinned below the map. Unpin first to switch views in one frame.';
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
    const selectedLenses = getSelectedLenses();
    legendTogglesEl.innerHTML = selectedLenses
      .map((p) => {
        const isVisible = Boolean(state.visiblePerspectives[p.id]);
        const chipStyle = isVisible
          ? `background-color:${p.chipBg}; border-color:${p.chipBorder}; color:#231a2e;`
          : 'background-color:#f4f0f9; border-color:#d9cfe6; color:#5a5168;';
        return `
          <button type="button" aria-pressed="${isVisible}" data-toggle-perspective="${p.id}" style="${chipStyle}" class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition cursor-pointer">
            <span class="flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${isVisible ? p.color : '#8c8399'}"></span>
              <span class="text-xs font-bold truncate">${escapeHtml(p.primaryTitle)}</span>
            </span>
            <span class="text-[10px] font-bold uppercase tracking-wider shrink-0 px-1.5 py-0.5 rounded-md ${isVisible ? 'bg-white/85 text-[#231a2e]' : 'bg-[#e6dff0] text-[#5a5168]'}">${isVisible ? 'Shown' : 'Hidden'}</span>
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
    const selectedLenses = getSelectedLenses();
    const getAngle = (index) => -Math.PI / 2 + (index * 2 * Math.PI) / QUALITIES.length;
    const polarToCartesian = (index, radius) => {
      const angle = getAngle(index);
      return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
    };
    const svgParts = [];
    for (let level = 1; level <= 5; level++) {
      const ringPoints = QUALITIES.map((q, idx) => {
        const pt = polarToCartesian(idx, (level / 5) * baseMaxRadius * q.weight);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      }).join(' ');
      svgParts.push(`<polygon points="${ringPoints}" fill="${level === 5 ? '#ffffff' : 'none'}" stroke="${level === 5 ? '#d9cfe6' : '#ebe4f2'}" stroke-width="${level === 5 ? '1.5' : '1'}" stroke-dasharray="${level < 5 ? '3,3' : 'none'}" />`);
    }
    QUALITIES.forEach((q, idx) => {
      const outerRadius = baseMaxRadius * q.weight;
      const endPt = polarToCartesian(idx, outerRadius);
      const labelPt = polarToCartesian(idx, outerRadius + labelOffset);
      svgParts.push(`<line x1="${cx}" y1="${cy}" x2="${endPt.x.toFixed(1)}" y2="${endPt.y.toFixed(1)}" stroke="${q.isAnchor ? '#e8b04b' : '#d9cfe6'}" stroke-width="${q.isAnchor ? '1.5' : '1'}" />`);
      if (q.isAnchor) svgParts.push(`<circle cx="${endPt.x.toFixed(1)}" cy="${endPt.y.toFixed(1)}" r="3.5" fill="#b45309" />`);
      let textAnchor = 'middle';
      if (labelPt.x < cx - 18) textAnchor = 'end';
      if (labelPt.x > cx + 18) textAnchor = 'start';
      const clampedX = Math.max(32, Math.min(528, labelPt.x));
      const clampedY = Math.max(24, Math.min(416, labelPt.y));
      svgParts.push(`<g><text x="${clampedX.toFixed(1)}" y="${(clampedY - 2).toFixed(1)}" text-anchor="${textAnchor}" font-size="${isNarrowPortrait ? '12' : '12.5'}" font-weight="700" fill="#231a2e">${escapeHtml(q.name)}</text><text x="${clampedX.toFixed(1)}" y="${(clampedY + 11).toFixed(1)}" text-anchor="${textAnchor}" font-size="10.5" font-weight="600" fill="${q.isAnchor ? '#b45309' : '#5a5168'}">${q.isAnchor ? 'Foundation' : q.code}</text></g>`);
    });
    selectedLenses.forEach((p) => {
      if (!state.visiblePerspectives[p.id]) return;
      const ratedCoords = [];
      QUALITIES.forEach((q, idx) => {
        const rating = state.scores[q.id][p.id];
        if (typeof rating === 'number') {
          const pt = polarToCartesian(idx, (rating / 5) * baseMaxRadius * q.weight);
          ratedCoords.push({ pt, rating });
        }
      });
      if (ratedCoords.length >= 3) {
        const pointsAttr = ratedCoords.map((c) => `${c.pt.x.toFixed(1)},${c.pt.y.toFixed(1)}`).join(' ');
        svgParts.push(`<polygon points="${pointsAttr}" fill="${p.fill}" stroke="${p.color}" stroke-width="2.4" stroke-linejoin="round" />`);
      }
      ratedCoords.forEach((c) => {
        svgParts.push(`<circle cx="${c.pt.x.toFixed(1)}" cy="${c.pt.y.toFixed(1)}" r="4" fill="${p.color}" stroke="#ffffff" stroke-width="1.5" />`);
      });
    });
    svgParts.push(`<circle cx="${cx}" cy="${cy}" r="3" fill="#7851a9" />`);
    pentadSvg.innerHTML = svgParts.join('');
  }

  function computeDiagnostics() {
    const selectedLenses = getSelectedLenses();
    let weightedSum = 0;
    let totalWeight = 0;
    let ratedCount = 0;
    const qualityStats = QUALITIES.map((q) => {
      const s = state.scores[q.id];
      const vals = selectedLenses.map((p) => s[p.id]).filter((v) => typeof v === 'number');
      const hasRatings = vals.length > 0;
      const avg = hasRatings ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
      const spread = vals.length > 1 ? Math.max(...vals) - Math.min(...vals) : 0;
      if (hasRatings) {
        ratedCount += vals.length;
        weightedSum += avg * q.weight;
        totalWeight += q.weight;
      }
      return { quality: q, scores: s, avg, spread, hasRatings };
    });
    const overallWeightedIndex = totalWeight > 0 ? weightedSum / totalWeight : null;
    const ratedStats = qualityStats.filter((x) => x.hasRatings);
    const largestGapQuality = [...qualityStats].sort((a, b) => b.spread - a.spread)[0] || qualityStats[0];
    const sortedByAvg = [...ratedStats].sort((a, b) => b.avg - a.avg);
    const strongestQuality = sortedByAvg[0] || null;
    const weakestQuality = sortedByAvg[sortedByAvg.length - 1] || null;
    const honourStat = qualityStats.find((x) => x.quality.id === 'honour');
    const enduranceStat = qualityStats.find((x) => x.quality.id === 'endurance');
    const foundationLow =
      (honourStat && typeof honourStat.avg === 'number' && honourStat.avg < 3.0) ||
      (enduranceStat && typeof enduranceStat.avg === 'number' && enduranceStat.avg < 3.0);
    const bifurcation =
      ratedCount === 0
        ? 'Awaiting Ratings'
        : foundationLow || largestGapQuality.spread >= 2
        ? 'Consistently Strained'
        : 'Aligned and Holding Steady';
    const focusItem =
      selectedLenses.length > 1 && largestGapQuality.spread >= 2 ? largestGapQuality : weakestQuality || qualityStats[0];
    return {
      selectedLenses,
      ratedCount,
      overallWeightedIndex,
      qualityStats,
      largestGapQuality,
      strongestQuality,
      weakestQuality,
      focusItem,
      bifurcation,
    };
  }

  function buildInsightCardsHtml(diag) {
    if (diag.ratedCount === 0) {
      return `<div class="p-4 rounded-2xl bg-[#f4f0f9] border border-[#d9cfe6] text-xs sm:text-sm text-[#231a2e]">No ratings entered yet. Select viewpoints in Step 1 and rate one or more qualities in Step 2 to generate your CH²E² readout.</div>`;
    }
    return QUALITIES.map(
      (q) => `<div class="p-3 rounded-xl bg-[#faf8fc] border border-[#d9cfe6] text-xs"><strong class="text-[#231a2e]">${escapeHtml(q.name)}:</strong> ${escapeHtml(q.twoWeekHabit)}</div>`
    ).join('');
  }

  function renderOtherQualitiesPanel(diag) {
    if (!btnToggleOtherQualities || !otherQualitiesPanel) return;
    btnToggleOtherQualities.setAttribute('aria-expanded', String(state.otherQualitiesExpanded));
    otherQualitiesPanel.hidden = !state.otherQualitiesExpanded;
    if (toggleOtherQualitiesIcon) toggleOtherQualitiesIcon.textContent = state.otherQualitiesExpanded ? '−' : '+';
    otherQualitiesPanel.innerHTML = diag.qualityStats
      .filter((item) => item.quality.id !== diag.focusItem.quality.id)
      .map(
        (item) =>
          `<div class="rounded-lg border border-[#d9cfe6] bg-white px-3.5 py-2.5 text-xs space-y-1"><div class="font-bold text-[#231a2e]">${escapeHtml(item.quality.name)}${item.quality.isAnchor ? ' · Foundation' : ''}</div><p class="text-[#5a5168] leading-relaxed">${escapeHtml(item.quality.twoWeekHabit)}</p><p class="text-[#5a5168] italic">Next step: ${escapeHtml(item.quality.nextStepPrompt)}</p></div>`
      )
      .join('');
  }

  function renderResultsStage() {
    const diag = computeDiagnostics();
    if (metricWeightedAvg) {
      metricWeightedAvg.textContent = typeof diag.overallWeightedIndex === 'number' ? `${diag.overallWeightedIndex.toFixed(1)} / 5` : 'Blank';
    }
    if (metricMaxGap) metricMaxGap.textContent = diag.ratedCount > 0 ? `${diag.largestGapQuality.spread} pt` : 'Blank';
    if (metricMaxGapName) {
      metricMaxGapName.textContent = diag.ratedCount > 0 ? `Widest on ${diag.largestGapQuality.quality.name}` : 'No ratings yet';
    }
    if (metricTopFactor) metricTopFactor.textContent = diag.strongestQuality ? diag.strongestQuality.quality.name : 'Blank';
    if (readoutBifurcation) readoutBifurcation.textContent = diag.bifurcation;
    if (singleViewpointNotice) {
      if (diag.selectedLenses.length === 0) {
        singleViewpointNotice.innerHTML = `<div class="rounded-xl border border-[#d9cfe6] bg-white px-4 py-3 text-xs text-[#231a2e]" role="note">No viewpoints selected yet.</div>`;
      } else if (diag.selectedLenses.length === 1) {
        singleViewpointNotice.innerHTML = `<div class="rounded-xl border border-[#d9cfe6] bg-white px-4 py-3 text-xs text-[#231a2e]" role="note">Single-seat snapshot (${escapeHtml(diag.selectedLenses[0].primaryTitle)}).</div>`;
      } else {
        singleViewpointNotice.innerHTML = '';
      }
    }
    if (focusNextStepTitle) focusNextStepTitle.textContent = `Focus Next Step · ${diag.focusItem.quality.name}`;
    if (insightsContainer) insightsContainer.innerHTML = buildInsightCardsHtml(diag);
    renderOtherQualitiesPanel(diag);
    if (scoreMatrixHead) {
      scoreMatrixHead.innerHTML = `<tr class="border-b border-[#d9cfe6] text-[#5a5168] text-xs"><th class="py-2 pr-2 font-bold">Quality</th>${diag.selectedLenses
        .map((p) => `<th class="py-2 px-1.5 font-bold text-center" style="color:${p.color}">${escapeHtml(p.shortLabel)}</th>`)
        .join('')}<th class="py-2 pl-2 font-bold text-right">Gap</th></tr>`;
    }
    if (scoreMatrixBody) {
      scoreMatrixBody.innerHTML = diag.qualityStats
        .map(
          (item) => `<tr><td class="py-2 pr-2 font-sans font-semibold text-[#231a2e]">${escapeHtml(item.quality.name)}</td>${diag.selectedLenses
            .map((p) => `<td class="py-2 px-1.5 text-center">${typeof item.scores[p.id] === 'number' ? item.scores[p.id] : '—'}</td>`)
            .join('')}<td class="py-2 pl-2 text-right font-bold text-[#5a5168]">${item.hasRatings ? item.spread : '—'}</td></tr>`
        )
        .join('');
    }
    renderLegendToggles();
    renderPentadChart();
    syncCardAndTableLayout();
  }

  function buildPlainTextReport() {
    const diag = computeDiagnostics();
    const readoutStr = typeof diag.overallWeightedIndex === 'number' ? `${diag.overallWeightedIndex.toFixed(1)} / 5.0` : 'Blank';
    const lines = [
      'CH²E² CHECK-IN SUMMARY',
      `Context: ${state.context ? state.context.trim() : 'General Check-In'}`,
      `Status: ${diag.bifurcation}`,
      `CH²E² readout: ${readoutStr} (Honour & Endurance anchored at 1.5×)`,
      `Focus Next Step · ${diag.focusItem.quality.name}: ${diag.focusItem.quality.twoWeekHabit}`,
      '',
      'RATINGS BY QUALITY (1–5):',
    ];
    diag.qualityStats.forEach((item) => {
      const seatParts = diag.selectedLenses.map((p) => {
        const val = item.scores[p.id];
        return `${p.shortLabel}: ${typeof val === 'number' ? val : 'Blank'}`;
      });
      const avgText = item.hasRatings ? item.avg.toFixed(1) : 'Blank';
      const gapText = item.hasRatings ? `${item.spread} pt` : '—';
      lines.push(`- ${item.quality.name} (${item.quality.code}): ${seatParts.join(' | ')} | Avg ${avgText} | Gap ${gapText}`);
    });
    return lines.join('\n');
  }

  function downloadWordRtf() {
    const text = escapeRtf(buildPlainTextReport());
    const rtf = `{\\rtf1\\ansi\\deff0 ${text.replace(/\n/g, '\\par ')}}`;
    const blob = new Blob([rtf], { type: 'application/rtf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'CH2E2-Check-In-Readout.rtf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Downloaded Word-compatible readout (.rtf)');
  }

  function openPdfPreviewModal() {
    if (!pdfModal || !pdfModalBody) return;
    const diag = computeDiagnostics();
    const readoutStr = typeof diag.overallWeightedIndex === 'number' ? `${diag.overallWeightedIndex.toFixed(1)} / 5` : 'Blank';
    const rowsHtml = diag.qualityStats
      .map((item) => {
        const cells = diag.selectedLenses
          .map((p) => `<td class="py-1.5 px-2 text-center font-mono-num">${typeof item.scores[p.id] === 'number' ? item.scores[p.id] : '—'}</td>`)
          .join('');
        return `<tr><td class="py-1.5 px-2 font-semibold">${escapeHtml(item.quality.name)}</td>${cells}<td class="py-1.5 px-2 text-right font-mono-num">${item.hasRatings ? item.spread : '—'}</td></tr>`;
      })
      .join('');
    const headersHtml = diag.selectedLenses
      .map((p) => `<th class="py-1.5 px-2 text-center">${escapeHtml(p.shortLabel)}</th>`)
      .join('');
    pdfModalBody.innerHTML = `
      <div class="p-4 rounded-xl bg-[#f4f0f9] border border-[#d9cfe6] text-xs space-y-1">
        <div><strong>Context:</strong> ${escapeHtml(state.context ? state.context.trim() : 'General Check-In')}</div>
        <div><strong>CH²E² readout:</strong> ${escapeHtml(readoutStr)} · <strong>Status:</strong> ${escapeHtml(diag.bifurcation)}</div>
        <div><strong>Focus Next Step (${escapeHtml(diag.focusItem.quality.name)}):</strong> ${escapeHtml(diag.focusItem.quality.twoWeekHabit)}</div>
      </div>
      <div class="overflow-x-auto border border-[#d9cfe6] rounded-xl">
        <table class="w-full text-left border-collapse text-xs">
          <thead class="bg-[#faf8fc] border-b border-[#d9cfe6]">
            <tr><th class="py-1.5 px-2">Quality</th>${headersHtml}<th class="py-1.5 px-2 text-right">Gap</th></tr>
          </thead>
          <tbody class="divide-y divide-[#ebe4f2]">${rowsHtml}</tbody>
        </table>
      </div>
    `;
    pdfModal.classList.remove('hidden');
  }

  if (contextInput) {
    contextInput.value = state.context || '';
    contextInput.addEventListener('input', (e) => {
      state.context = e.target.value;
      saveState();
    });
  }

  document.getElementById('btn-start-checkin')?.addEventListener('click', () => {
    state.stage = 'lenses';
    saveState();
    renderStage();
  });
  document.getElementById('btn-back-to-welcome')?.addEventListener('click', () => {
    state.stage = 'welcome';
    saveState();
    renderStage();
  });
  document.getElementById('btn-select-all-lenses')?.addEventListener('click', () => {
    setSelectedLenses(PERSPECTIVES.map((p) => p.id));
  });
  document.getElementById('btn-select-you-org')?.addEventListener('click', () => {
    setSelectedLenses(['insideOut', 'leadership']);
  });
  document.getElementById('btn-go-to-factors')?.addEventListener('click', () => {
    if (getSelectedLenses().length === 0) {
      showToast('Select at least one viewpoint before rating qualities.');
      renderStep1Lenses();
      return;
    }
    state.stage = 'factors';
    saveState();
    renderStage();
  });
  btnPrevFactor?.addEventListener('click', () => {
    if (state.activeQualityIndex > 0) {
      const prevName = QUALITIES[state.activeQualityIndex].name;
      state.activeQualityIndex -= 1;
      saveState();
      renderQualityTabs();
      renderActiveQuality(prevName);
    } else {
      state.stage = 'lenses';
      saveState();
      renderStage();
    }
  });
  btnNextFactor?.addEventListener('click', () => {
    const currentQuality = QUALITIES[state.activeQualityIndex];
    state.completedQualities[currentQuality.id] = true;
    if (state.activeQualityIndex < QUALITIES.length - 1) {
      state.activeQualityIndex += 1;
      saveState();
      renderQualityTabs();
      renderActiveQuality(currentQuality.name);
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
    const quality = QUALITIES[state.activeQualityIndex];
    if (!pId || !quality) return;
    state.scores[quality.id][pId] = val;
    saveState();
    renderQualityTabs();
    renderActiveQuality();
  });
  btnToggleOtherQualities?.addEventListener('click', () => {
    state.otherQualitiesExpanded = !state.otherQualitiesExpanded;
    saveState();
    renderOtherQualitiesPanel(computeDiagnostics());
  });
  document.getElementById('btn-back-to-last-factor')?.addEventListener('click', () => {
    state.activeQualityIndex = QUALITIES.length - 1;
    state.stage = 'factors';
    saveState();
    renderStage();
  });
  document.getElementById('btn-view-my-results')?.addEventListener('click', () => {
    PERSPECTIVES.forEach((p) => {
      state.visiblePerspectives[p.id] = Boolean(state.selectedLenses[p.id]);
    });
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
    showToast('Check-in reset to blank defaults');
  });

  function handlePrintPdfAction() {
    if (state.stage !== 'results') {
      state.stage = 'results';
      saveState();
      renderStage();
    }
    openPdfPreviewModal();
  }
  document.getElementById('btn-modal-print-now')?.addEventListener('click', () => window.print());
  document.getElementById('btn-modal-close')?.addEventListener('click', () => pdfModal?.classList.add('hidden'));
  document.getElementById('btn-modal-download-rtf')?.addEventListener('click', downloadWordRtf);
  document.getElementById('btn-close-preview')?.addEventListener('click', () => {
    if (exportPreviewPanel) exportPreviewPanel.hidden = true;
  });
  async function triggerCopySummary() {
    const summary = buildPlainTextReport();
    try {
      await navigator.clipboard.writeText(summary);
      showToast('CH²E² readout copied to clipboard');
    } catch (_err) {
      if (exportPreviewPanel && exportPreviewContent) {
        exportPreviewContent.textContent = summary;
        exportPreviewPanel.hidden = false;
      }
    }
  }
  ['btn-print', 'btn-print-pdf', 'btn-results-print'].forEach((id) =>
    document.getElementById(id)?.addEventListener('click', handlePrintPdfAction)
  );
  ['btn-doc', 'btn-export-rtf', 'btn-results-doc'].forEach((id) =>
    document.getElementById(id)?.addEventListener('click', downloadWordRtf)
  );
  ['btn-copy', 'btn-results-copy'].forEach((id) =>
    document.getElementById(id)?.addEventListener('click', triggerCopySummary)
  );

  applyShellCollapseState(Boolean(state.shellCollapsed), false);
  syncHeaderToken();
  renderStage();
})();