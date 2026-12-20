/* ==========================================================================
   CH²E² Check-In Readout Controller (js/app.js)
   Baseline: 5-file architecture (ch2e2-final-5files)
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'ch2e2-final-5files';
  const LEGACY_STORAGE_KEYS = ['ch2e2_strict_structure'];

  const QUALITIES = [
    {
      name: 'Honour',
      weight: 1.5,
      twoWeekHabit: 'Confirm every shared commitment in writing before closing out a meeting.',
      exampleAction: 'Summarize owners and due dates in one bulleted recap.'
    },
    {
      name: 'Endurance',
      weight: 1.5,
      twoWeekHabit: 'Protect one buffer block per week to clear carryover blockers.',
      exampleAction: 'Cap sprint scope when review queues exceed two days.'
    },
    {
      name: 'Cooperation',
      weight: 1.0,
      twoWeekHabit: 'Pair on one cross-seat handoff before final sign-off.',
      exampleAction: 'Review acceptance criteria together at draft stage.'
    },
    {
      name: 'Harmony',
      weight: 1.0,
      twoWeekHabit: 'Surface unspoken policy friction during weekly check-ins.',
      exampleAction: 'Align incentive notes with stated team priorities.'
    },
    {
      name: 'Enthusiasm',
      weight: 1.0,
      twoWeekHabit: 'Highlight one tangible customer or team win per readout.',
      exampleAction: 'Tie a routine task back to its real-world outcome.'
    }
  ];

  const DEFAULT_SEATS = ['You', 'Your Team'];
  const ALL_SEATS = ['You', 'Your Team', 'Your Department', 'Leadership / Organization'];

  function createDefaultRatings() {
    const ratings = {};
    for (const q of QUALITIES) {
      ratings[q.name] = {};
      for (const seat of ALL_SEATS) {
        ratings[q.name][seat] = null;
      }
    }
    return ratings;
  }

  function createDefaultState() {
    return {
      selectedLenses: [...DEFAULT_SEATS],
      activeQuality: 'Honour',
      ratings: createDefaultRatings(),
      otherQualitiesExpanded: false,
      compactView: false
    };
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadState() {
    try {
      const rawPrimary = window.localStorage.getItem(STORAGE_KEY);
      const rawSource = rawPrimary || LEGACY_STORAGE_KEYS.map((k) => window.localStorage.getItem(k)).find(Boolean);
      if (!rawSource) return createDefaultState();

      const parsed = JSON.parse(rawSource);
      const base = createDefaultState();
      const selectedLenses = Array.isArray(parsed.selectedLenses) && parsed.selectedLenses.length
        ? parsed.selectedLenses.filter((s) => ALL_SEATS.includes(s))
        : base.selectedLenses;

      const ratings = createDefaultRatings();
      for (const q of QUALITIES) {
        for (const seat of ALL_SEATS) {
          const val = parsed.ratings?.[q.name]?.[seat];
          ratings[q.name][seat] = typeof val === 'number' && val >= 1 && val <= 5 ? val : null;
        }
      }

      return {
        selectedLenses: selectedLenses.length ? selectedLenses : [...DEFAULT_SEATS],
        activeQuality: QUALITIES.some((q) => q.name === parsed.activeQuality) ? parsed.activeQuality : 'Honour',
        ratings,
        otherQualitiesExpanded: Boolean(parsed.otherQualitiesExpanded),
        compactView: Boolean(parsed.compactView)
      };
    } catch (_err) {
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore quota or privacy-mode write errors
    }
  }

  function showToast(message) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    const item = document.createElement('div');
    item.className = 'rounded-xl border border-[#7851a9] bg-[#231a2e] px-4 py-2.5 text-xs font-semibold text-white';
    item.textContent = message;
    region.appendChild(item);
    window.setTimeout(() => item.remove(), 2600);
  }

  function computeDiagnostics(state) {
    const seats = state.selectedLenses;
    const rows = QUALITIES.map((q) => {
      const vals = seats.map((seat) => state.ratings[q.name]?.[seat]).filter((v) => typeof v === 'number');
      const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
      const spread = vals.length > 1 ? Math.max(...vals) - Math.min(...vals) : 0;
      const weightedAvg = avg !== null ? avg * q.weight : null;
      return { quality: q, avg, weightedAvg, spread, count: vals.length };
    });

    const ratedRows = rows.filter((r) => r.avg !== null);
    const focusRow = ratedRows.length
      ? [...ratedRows].sort((a, b) => (a.weightedAvg ?? 99) - (b.weightedAvg ?? 99) || b.spread - a.spread)[0]
      : rows[0];

    const foundationRows = rows.filter((r) => r.quality.name === 'Honour' || r.quality.name === 'Endurance');
    const foundationLow = foundationRows.some((r) => r.avg !== null && r.avg < 3.0);
    const maxSpread = Math.max(0, ...rows.map((r) => r.spread));
    const bifurcation = foundationLow || maxSpread >= 2 ? 'Consistently Strained' : 'Aligned and Holding Steady';

    return { rows, focusQuality: focusRow.quality, foundationLow, bifurcation };
  }

  function buildSingleViewpointNoticeHtml(selectedLenses) {
    if (!Array.isArray(selectedLenses) || selectedLenses.length > 1) return '';
    const activeSeat = escapeHtml(selectedLenses[0] || 'Current seat');
    return `
      <div class="rounded-xl border border-[#d9cfe6] bg-white px-4 py-3 text-xs text-[#231a2e]" role="note">
        <strong class="font-bold">Single-seat snapshot (${activeSeat}):</strong>
        Gap comparisons appear once you select at least one additional seat in Step 1.
      </div>
    `;
  }

  function buildSummaryText(state, diagnostics, includeAllQualities) {
    const lines = [
      'CH²E² Readout:',
      `Status: ${diagnostics.bifurcation}`,
      `Seats: ${state.selectedLenses.join(', ')}`,
      `Focus Next Step · ${diagnostics.focusQuality.name}: ${diagnostics.focusQuality.twoWeekHabit}`
    ];

    if (includeAllQualities) {
      for (const row of diagnostics.rows) {
        const avgLabel = row.avg === null ? 'unrated' : row.avg.toFixed(1);
        lines.push(`- ${row.quality.name}: avg ${avgLabel}, gap ${row.spread.toFixed(1)}`);
      }
    }
    return lines.join('\n');
  }

  function render(state) {
    saveState(state);

    document.querySelectorAll('.seat-toggle').forEach((btn) => {
      const seat = btn.dataset.seat;
      const active = state.selectedLenses.includes(seat);
      btn.setAttribute('aria-pressed', String(active));
    });

    document.querySelectorAll('.quality-tab').forEach((tab) => {
      const selected = tab.dataset.quality === state.activeQuality;
      tab.setAttribute('aria-selected', String(selected));
    });

    const ratingControls = document.getElementById('rating-controls');
    if (ratingControls) {
      ratingControls.innerHTML = state.selectedLenses.map((seat) => {
        const current = state.ratings[state.activeQuality]?.[seat] ?? '';
        return `
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ebe4f2] bg-[#faf8fc] px-4 py-3">
            <span class="text-sm font-semibold text-[#231a2e]">${escapeHtml(seat)} · ${escapeHtml(state.activeQuality)}</span>
            <div class="flex items-center gap-1.5" role="group" aria-label="${escapeHtml(seat)} rating for ${escapeHtml(state.activeQuality)}">
              ${[1, 2, 3, 4, 5].map((n) => `
                <button
                  type="button"
                  class="btn-secondary font-mono-num h-8 w-8 text-xs"
                  data-rate-seat="${escapeHtml(seat)}"
                  data-rate-value="${n}"
                  aria-pressed="${String(current === n)}"
                >${n}</button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');
    }

    const diagnostics = computeDiagnostics(state);

    const bifurcationEl = document.getElementById('readout-bifurcation');
    if (bifurcationEl) bifurcationEl.textContent = diagnostics.bifurcation;

    const noticeEl = document.getElementById('single-viewpoint-notice');
    if (noticeEl) noticeEl.innerHTML = buildSingleViewpointNoticeHtml(state.selectedLenses);

    const focusTitleEl = document.getElementById('focus-next-step-title');
    if (focusTitleEl) focusTitleEl.textContent = `Focus Next Step · ${diagnostics.focusQuality.name}`;

    const insightsEl = document.getElementById('insights-container');
    if (insightsEl) {
      const foundationNote = diagnostics.foundationLow
        ? '<p class="rounded-lg border border-[#d97706] bg-[#fcf3df] px-3 py-2 text-xs text-[#231a2e]"><strong>Foundation Check:</strong> Honour or Endurance averages below 3.0 across your selected seats.</p>'
        : '';
      insightsEl.innerHTML = `
        ${foundationNote}
        <p class="text-sm text-[#231a2e]">${escapeHtml(diagnostics.focusQuality.twoWeekHabit)}</p>
        <p class="text-xs text-[#5a5168]">Example action: ${escapeHtml(diagnostics.focusQuality.exampleAction)}</p>
      `;
    }

    const toggleBtn = document.getElementById('btn-toggle-other-qualities');
    const toggleIcon = document.getElementById('toggle-other-qualities-icon');
    const otherPanel = document.getElementById('other-qualities-panel');
    if (toggleBtn && otherPanel) {
      toggleBtn.setAttribute('aria-expanded', String(state.otherQualitiesExpanded));
      otherPanel.hidden = !state.otherQualitiesExpanded;
      if (toggleIcon) toggleIcon.textContent = state.otherQualitiesExpanded ? '−' : '+';
      otherPanel.innerHTML = diagnostics.rows
        .filter((r) => r.quality.name !== diagnostics.focusQuality.name)
        .map((r) => `
          <div class="flex items-center justify-between rounded-lg border border-[#d9cfe6] bg-white px-3 py-2 text-xs">
            <span class="font-semibold text-[#231a2e]">${escapeHtml(r.quality.name)}</span>
            <span class="font-mono-num text-[#5a5168]">${r.avg === null ? 'Unrated' : `Avg ${r.avg.toFixed(1)} · Gap ${r.spread.toFixed(1)}`}</span>
          </div>
        `).join('');
    }

    const compactBtn = document.getElementById('btn-compact-view');
    const stageSeats = document.getElementById('stage-seats');
    const stageRatings = document.getElementById('stage-ratings');
    if (compactBtn) compactBtn.setAttribute('aria-pressed', String(state.compactView));
    if (stageSeats) stageSeats.classList.toggle('is-collapsed', state.compactView);
    if (stageRatings) stageRatings.classList.toggle('is-collapsed', state.compactView);
  }

  function openPreview(text) {
    const panel = document.getElementById('export-preview-panel');
    const content = document.getElementById('export-preview-content');
    if (!panel || !content) return;
    content.textContent = text;
    panel.hidden = false;
  }

  document.addEventListener('DOMContentLoaded', () => {
    let state = loadState();
    render(state);

    document.querySelectorAll('.seat-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const seat = btn.dataset.seat;
        if (!seat) return;
        const exists = state.selectedLenses.includes(seat);
        if (exists && state.selectedLenses.length <= 1) {
          showToast('Keep at least one seat selected.');
          return;
        }
        state.selectedLenses = exists
          ? state.selectedLenses.filter((s) => s !== seat)
          : ALL_SEATS.filter((s) => s === seat || state.selectedLenses.includes(s));
        render(state);
      });
    });

    document.querySelectorAll('.quality-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        if (!tab.dataset.quality) return;
        state.activeQuality = tab.dataset.quality;
        render(state);
      });
    });

    document.getElementById('rating-controls')?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-rate-seat]');
      if (!btn) return;
      const seat = btn.dataset.rateSeat;
      const val = Number(btn.dataset.rateValue);
      if (!seat || Number.isNaN(val)) return;
      state.ratings[state.activeQuality][seat] = val;
      render(state);
    });

    document.getElementById('btn-toggle-other-qualities')?.addEventListener('click', () => {
      state.otherQualitiesExpanded = !state.otherQualitiesExpanded;
      render(state);
    });

    document.getElementById('btn-compact-view')?.addEventListener('click', () => {
      state.compactView = !state.compactView;
      render(state);
    });

    const copyHandler = async () => {
      const diagnostics = computeDiagnostics(state);
      const summary = buildSummaryText(state, diagnostics, false);
      try {
        await navigator.clipboard.writeText(summary);
        showToast('Readout summary copied.');
      } catch (_err) {
        openPreview(summary);
        showToast('Summary opened in preview for copying.');
      }
    };

    document.getElementById('btn-copy')?.addEventListener('click', copyHandler);
    document.getElementById('btn-results-copy')?.addEventListener('click', copyHandler);

    document.getElementById('btn-print-pdf')?.addEventListener('click', () => {
      const diagnostics = computeDiagnostics(state);
      openPreview(buildSummaryText(state, diagnostics, true));
      window.print();
    });

    document.getElementById('btn-export-rtf')?.addEventListener('click', () => {
      const diagnostics = computeDiagnostics(state);
      const plain = buildSummaryText(state, diagnostics, true).replace(/\n/g, '\\par\n');
      const rtf = `{\\rtf1\\ansi ${plain}}`;
      const blob = new Blob([rtf], { type: 'application/rtf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ch2e2-readout.rtf';
      link.click();
      URL.revokeObjectURL(url);
      showToast('Word (.rtf) readout exported.');
    });

    document.getElementById('btn-reset')?.addEventListener('click', () => {
      state = createDefaultState();
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (_err) {
        // Ignore storage errors
      }
      render(state);
      showToast('Readout reset to defaults.');
    });

    document.getElementById('btn-close-preview')?.addEventListener('click', () => {
      const panel = document.getElementById('export-preview-panel');
      if (panel) panel.hidden = true;
    });
  });
})();
