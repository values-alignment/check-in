/* ==========================================================================
   CH²E² Check-In Readout Controller (js/app.js)
   Baseline: 5-file architecture (ch2e2-final-5files)
   ========================================================================== */

(function () {
  const STORAGE_KEY =
    document.body?.dataset?.storageKey || 'ch2e2-final-5files';
  const LEGACY_STORAGE_KEYS = ['ch2e2_strict_structure'];

  const STAGES = ['welcome', 'lenses', 'factors', 'generating', 'results'];

  // Canonical C -> H -> H -> E -> E order matching #pentad on index.html
  const QUALITIES = [
    {
      code: 'C',
      name: 'Cooperation',
      weight: 1.0,
      anchor: false,
      subtitle: 'Sharing the work and coordinating steps cleanly rather than passing delays or extra duties along.',
      twoWeekHabit: 'Pair on one cross-seat handoff before final sign-off.',
      exampleAction: 'Review acceptance criteria together at draft stage.'
    },
    {
      code: 'H',
      name: 'Honour',
      weight: 1.5,
      anchor: true,
      subtitle: 'Matching everyday decisions and actions to what is promised—even when chasing numbers on paper looks better.',
      twoWeekHabit: 'Confirm every shared commitment in writing before closing out a meeting.',
      exampleAction: 'Summarize owners and due dates in one bulleted recap.'
    },
    {
      code: 'H',
      name: 'Harmony',
      weight: 1.0,
      anchor: false,
      subtitle: 'Resolving disagreements and tricky customer cases smoothly without rigid rules or gridlock getting in the way.',
      twoWeekHabit: 'Surface unspoken policy friction during weekly check-ins.',
      exampleAction: 'Align incentive notes with stated team priorities.'
    },
    {
      code: 'E',
      name: 'Endurance',
      weight: 1.5,
      anchor: true,
      subtitle: 'Holding up under steady pressure over time without relying on late nights, burning out, or constant heroics.',
      twoWeekHabit: 'Protect one buffer block per week to clear carryover blockers.',
      exampleAction: 'Cap sprint scope when review queues exceed two days.'
    },
    {
      code: 'E',
      name: 'Enthusiasm',
      weight: 1.0,
      anchor: false,
      subtitle: 'Bringing real care and constructive energy to the work rather than just checking boxes or going through the motions.',
      twoWeekHabit: 'Highlight one tangible customer or team win per readout.',
      exampleAction: 'Tie a routine task back to its real-world outcome.'
    }
  ];

  const SEAT_META = [
    { key: 'You', label: 'You', desc: 'Your day-to-day seat doing the work', color: '#c2410c' },
    { key: 'Your Team', label: 'Your Team', desc: 'Immediate peers and handoffs', color: '#7851a9' },
    { key: 'Your Department', label: 'Your Department', desc: 'Targets, queues, and local rules', color: '#2e8b9a' },
    { key: 'Leadership / Organization', label: 'Leadership / Organization', desc: 'Stated promises and outward priorities', color: '#3e9b6e' }
  ];

  const ALL_SEATS = SEAT_META.map((s) => s.key);
  const DEFAULT_SEATS = ['You', 'Your Team'];

  let toastTimer = null;
  let previewOpen = false;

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
      stage: 'welcome',
      contextLabel: '',
      selectedLenses: [...DEFAULT_SEATS],
      hiddenSeats: [],
      activeQualityIndex: 0,
      ratings: createDefaultRatings(),
      otherQualitiesExpanded: false,
      compactView: false,
      resultsView: 'map',
      tablePinned: false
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
    const base = createDefaultState();
    try {
      let rawSource = window.localStorage.getItem(STORAGE_KEY);
      let migratedFromLegacy = false;

      if (!rawSource) {
        for (const legacyKey of LEGACY_STORAGE_KEYS) {
          const legacyRaw = window.localStorage.getItem(legacyKey);
          if (legacyRaw) {
            rawSource = legacyRaw;
            migratedFromLegacy = true;
            break;
          }
        }
      }

      if (!rawSource) return base;

      const parsed = JSON.parse(rawSource);
      if (!parsed || typeof parsed !== 'object') return base;

      const selectedLenses = Array.isArray(parsed.selectedLenses)
        ? parsed.selectedLenses.filter((s) => ALL_SEATS.includes(s))
        : base.selectedLenses;

      const hiddenSeats = Array.isArray(parsed.hiddenSeats)
        ? parsed.hiddenSeats.filter((s) => ALL_SEATS.includes(s))
        : [];

      const ratings = createDefaultRatings();
      for (const q of QUALITIES) {
        for (const seat of ALL_SEATS) {
          const val = parsed.ratings?.[q.name]?.[seat];
          ratings[q.name][seat] = typeof val === 'number' && val >= 1 && val <= 5 ? val : null;
        }
      }

      let activeQualityIndex = typeof parsed.activeQualityIndex === 'number'
        ? Math.max(0, Math.min(QUALITIES.length - 1, parsed.activeQualityIndex))
        : 0;

      if (typeof parsed.activeQuality === 'string') {
        const idx = QUALITIES.findIndex((q) => q.name === parsed.activeQuality);
        if (idx >= 0) activeQualityIndex = idx;
      }

      const stage = STAGES.includes(parsed.stage) ? parsed.stage : 'welcome';
      const compactView = Boolean(
        parsed.compactView ?? parsed.shellCollapsed ?? parsed.headerCompact
      );

      const state = {
        stage,
        contextLabel: typeof parsed.contextLabel === 'string' ? parsed.contextLabel : '',
        selectedLenses: selectedLenses.length ? selectedLenses : [...DEFAULT_SEATS],
        hiddenSeats,
        activeQualityIndex,
        ratings,
        otherQualitiesExpanded: Boolean(parsed.otherQualitiesExpanded),
        compactView,
        resultsView: parsed.resultsView === 'table' ? 'table' : 'map',
        tablePinned: Boolean(parsed.tablePinned)
      };

      if (migratedFromLegacy) {
        saveState(state);
      }

      return state;
    } catch (_err) {
      return base;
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
    const banner = document.getElementById('toast-banner');
    if (!banner) return;
    banner.textContent = message;
    banner.classList.remove('hidden');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      banner.classList.add('hidden');
    }, 2600);
  }

  function computeDiagnostics(state) {
    const seats = state.selectedLenses;
    let weightedSum = 0;
    let weightTotal = 0;

    const rows = QUALITIES.map((q) => {
      const vals = seats
        .map((seat) => state.ratings[q.name]?.[seat])
        .filter((v) => typeof v === 'number');
      const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
      const spread = vals.length > 1 ? Math.max(...vals) - Math.min(...vals) : 0;
      const weightedAvg = avg !== null ? avg * q.weight : null;

      if (avg !== null) {
        weightedSum += avg * q.weight;
        weightTotal += q.weight;
      }

      return { quality: q, avg, weightedAvg, spread, count: vals.length };
    });

    const overallReadout = weightTotal > 0 ? weightedSum / weightTotal : 3.0;
    const ratedRows = rows.filter((r) => r.avg !== null);

    const focusRow = ratedRows.length
      ? [...ratedRows].sort((a, b) => (a.weightedAvg ?? 99) - (b.weightedAvg ?? 99) || b.spread - a.spread)[0]
      : rows[0];

    const maxGapRow = ratedRows.length
      ? [...ratedRows].sort((a, b) => b.spread - a.spread)[0]
      : rows[0];

    const topSyncRow = ratedRows.length
      ? [...ratedRows].sort((a, b) => (b.avg ?? 0) - (a.avg ?? 0) || a.spread - b.spread)[0]
      : null;

    const foundationRows = rows.filter((r) => r.anchor);
    const foundationLow = foundationRows.some((r) => r.avg !== null && r.avg < 3.0);
    const maxSpread = Math.max(0, ...rows.map((r) => r.spread));
    const bifurcation = foundationLow || maxSpread >= 2
      ? 'Consistently Strained'
      : 'Aligned and Holding Steady';

    return {
      rows,
      overallReadout,
      focusQuality: focusRow.quality,
      maxGap: maxGapRow ? maxGapRow.spread : 0,
      maxGapName: maxGapRow && maxGapRow.spread > 0 ? maxGapRow.quality.name : 'Even across seats',
      topSyncName: topSyncRow && topSyncRow.avg !== null ? `${topSyncRow.quality.name} (${topSyncRow.avg.toFixed(1)})` : 'Balanced',
      foundationLow,
      bifurcation
    };
  }

  function buildSingleViewpointNoticeHtml(selectedLenses) {
    if (!Array.isArray(selectedLenses) || selectedLenses.length > 1) return '';
    const activeSeat = escapeHtml(selectedLenses[0] || 'Current seat');
    return `
      <div class="rounded-2xl border border-[#d9cfe6] bg-white px-4 py-3 text-xs text-[#231a2e]" role="note">
        <strong class="font-bold">Single-seat snapshot (${activeSeat}):</strong>
        Gap comparisons appear once you select at least one additional viewpoint in Step 1.
      </div>
    `;
  }

  function buildSummaryText(state, diagnostics, includeAllQualities) {
    const lines = [
      'CH²E² readout:',
      ...(state.contextLabel ? [`Context: ${state.contextLabel}`] : []),
      `Weighted Readout: ${diagnostics.overallReadout.toFixed(1)} / 5`,
      `Status: ${diagnostics.bifurcation}`,
      `Viewpoints: ${state.selectedLenses.join(', ')}`,
      `Focus Next Step · ${diagnostics.focusQuality.name}: ${diagnostics.focusQuality.twoWeekHabit}`
    ];

    if (includeAllQualities) {
      for (const row of diagnostics.rows) {
        const avgLabel = row.avg === null ? 'unrated' : row.avg.toFixed(1);
        lines.push(`- ${row.quality.name} (${row.quality.weight}×): avg ${avgLabel}, gap ${row.spread.toFixed(1)}`);
      }
    }
    return lines.join('\n');
  }

  function renderShellChrome(state) {
    const toggleBtn = document.getElementById('btn-toggle-app-shell');
    const progressWrap = document.getElementById('app-header-progress-wrap');
    const footer = document.getElementById('app-footer');

    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', String(!state.compactView));
      toggleBtn.setAttribute('aria-pressed', String(state.compactView));
      toggleBtn.textContent = state.compactView ? 'Full View' : 'Compact View';
    }
    if (progressWrap) {
      progressWrap.classList.toggle('hidden', state.compactView);
    }
    if (footer) {
      footer.classList.toggle('hidden', state.compactView);
    }
  }

  function renderProgressBar(state) {
    const wrap = document.getElementById('app-header-progress-wrap');
    if (!wrap) return;

    const steps = [
      { id: 'welcome', label: '0. Start' },
      { id: 'lenses', label: '1. Viewpoints' },
      { id: 'factors', label: '2. 5 Qualities' },
      { id: 'results', label: '3. Readout' }
    ];

    const currentOrder = state.stage === 'generating' ? 2 : steps.findIndex((s) => s.id === state.stage);

    wrap.innerHTML = steps.map((step, idx) => {
      const isActive = idx === currentOrder;
      const isDone = idx < currentOrder;
      const classes = isActive
        ? 'bg-[#7851a9] text-white border-[#7851a9]'
        : isDone
          ? 'bg-[#ede7f5] text-[#5b3a85] border-[#c4aee0]'
          : 'bg-white text-[#5a5168] border-[#d9cfe6]';
      return `
        <div class="rounded-lg border px-2.5 py-1.5 text-[11px] font-bold text-center truncate ${classes}">
          ${escapeHtml(step.label)}
        </div>
      `;
    }).join('');
  }

  function renderStageVisibility(state) {
    const map = {
      welcome: 'stage-welcome',
      lenses: 'stage-lenses',
      factors: 'stage-factors',
      generating: 'stage-generating',
      results: 'stage-results'
    };

    Object.entries(map).forEach(([stageKey, id]) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', state.stage !== stageKey);
    });
  }

  function renderLensGrid(state) {
    const grid = document.getElementById('step1-lens-grid');
    if (!grid) return;

    grid.innerHTML = SEAT_META.map((seat) => {
      const selected = state.selectedLenses.includes(seat.key);
      return `
        <button
          type="button"
          data-seat="${escapeHtml(seat.key)}"
          aria-pressed="${String(selected)}"
          class="seat-toggle text-left rounded-2xl border p-4 transition cursor-pointer flex items-start justify-between gap-3 ${
            selected
              ? 'bg-[#7851a9] text-white border-[#7851a9] shadow-sm'
              : 'bg-[#faf8fc] text-[#231a2e] border-[#d9cfe6] hover:bg-[#f4f0f9]'
          }"
        >
          <div>
            <div class="text-sm font-bold">${escapeHtml(seat.label)}</div>
            <div class="text-xs mt-0.5 ${selected ? 'text-white/85' : 'text-[#5a5168]'}">${escapeHtml(seat.desc)}</div>
          </div>
          <span class="text-xs font-mono-num font-bold shrink-0">${selected ? 'ON' : 'OFF'}</span>
        </button>
      `;
    }).join('');
  }

  function renderFactorsStage(state) {
    const activeQ = QUALITIES[state.activeQualityIndex] || QUALITIES[0];
    const tabsEl = document.getElementById('factor-tabs');

    if (tabsEl) {
      tabsEl.innerHTML = QUALITIES.map((q, idx) => {
        const selected = idx === state.activeQualityIndex;
        return `
          <button
            type="button"
            role="tab"
            data-quality-index="${idx}"
            aria-selected="${String(selected)}"
            class="quality-tab rounded-xl border px-2 py-2 text-xs font-bold transition cursor-pointer ${
              selected
                ? 'bg-[#7851a9] text-white border-[#7851a9]'
                : 'bg-[#f4f0f9] text-[#231a2e] border-[#d9cfe6] hover:bg-[#ede7f5]'
            }"
          >
            ${escapeHtml(q.code)} · ${escapeHtml(q.name.slice(0, 4))}
          </button>
        `;
      }).join('');
    }

    const stepBadge = document.getElementById('factor-step-badge');
    const anchorBadge = document.getElementById('factor-anchor-badge');
    const titleEl = document.getElementById('factor-title');
    const subtitleEl = document.getElementById('factor-subtitle');
    const cueEl = document.getElementById('quality-instruction-cue');
    const stepCueEl = document.getElementById('quality-step-cue');

    if (stepBadge) stepBadge.textContent = `Quality ${state.activeQualityIndex + 1} of ${QUALITIES.length}`;
    if (anchorBadge) {
      anchorBadge.textContent = 'Foundation · 1.5×';
      anchorBadge.classList.toggle('hidden', !activeQ.anchor);
    }
    if (titleEl) titleEl.textContent = `${activeQ.name} (${activeQ.code})`;
    if (subtitleEl) subtitleEl.textContent = activeQ.subtitle;
    if (cueEl) {
      cueEl.textContent = `Quality ${state.activeQualityIndex + 1} of ${QUALITIES.length} · Rate each selected viewpoint below, then tap Next Quality.`;
    }

    const container = document.getElementById('perspectives-container');
    if (container) {
      container.innerHTML = state.selectedLenses.map((seat) => {
        const current = state.ratings[activeQ.name]?.[seat] ?? null;
        return `
          <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ebe4f2] bg-[#faf8fc] px-4 py-3">
            <span class="text-sm font-semibold text-[#231a2e]">${escapeHtml(seat)} · ${escapeHtml(activeQ.name)}</span>
            <div class="flex items-center gap-1.5" role="group" aria-label="${escapeHtml(seat)} rating for ${escapeHtml(activeQ.name)}">
              ${[1, 2, 3, 4, 5].map((n) => `
                <button
                  type="button"
                  class="font-mono-num h-8 w-8 rounded-lg border text-xs font-bold transition cursor-pointer ${
                    current === n
                      ? 'bg-[#7851a9] text-white border-[#7851a9]'
                      : 'btn-secondary'
                  }"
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

    if (stepCueEl) {
      const ratedCount = state.selectedLenses.filter(
        (seat) => typeof state.ratings[activeQ.name]?.[seat] === 'number'
      ).length;
      const allRated = ratedCount === state.selectedLenses.length;
      stepCueEl.classList.toggle('hidden', !allRated);
      if (allRated) {
        stepCueEl.textContent = `All ${ratedCount} selected viewpoint(s) rated for ${activeQ.name}.`;
      }
    }

    const nextBtn = document.getElementById('btn-next-factor');
    if (nextBtn) {
      nextBtn.textContent = state.activeQualityIndex === QUALITIES.length - 1
        ? 'Finish Rating →'
        : 'Next Quality →';
    }
  }

  function renderPentadMap(state, diagnostics) {
    const svg = document.getElementById('pentad-svg');
    if (!svg) return;

    const cx = 280;
    const cy = 220;
    const maxR = 135;

    const pointsFor = (values) => QUALITIES.map((q, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / QUALITIES.length;
      const raw = values[i];
      const norm = typeof raw === 'number' ? Math.max(0.15, raw / 5) : 0.15;
      const r = maxR * norm;
      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
    }).join(' ');

    const gridPolys = [1, 2, 3, 4, 5].map((level) => {
      const r = (maxR * level) / 5;
      const pts = QUALITIES.map((_, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / QUALITIES.length;
        return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
      }).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#d9cfe6" stroke-width="${level === 5 ? 1.5 : 1}" />`;
    }).join('');

    const axisLabels = QUALITIES.map((q, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / QUALITIES.length;
      const lx = cx + (maxR + 36) * Math.cos(angle);
      const ly = cy + (maxR + 30) * Math.sin(angle);
      const tag = q.anchor ? `${q.name} (1.5×)` : q.name;
      return `
        <line x1="${cx}" y1="${cy}" x2="${(cx + maxR * Math.cos(angle)).toFixed(1)}" y2="${(cy + maxR * Math.sin(angle)).toFixed(1)}" stroke="#ebe4f2" stroke-width="1" />
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="700" fill="${q.anchor ? '#b45309' : '#231a2e'}">${escapeHtml(tag)}</text>
      `;
    }).join('');

    const visibleSeats = state.selectedLenses.filter((seat) => !state.hiddenSeats.includes(seat));
    const seatPolys = visibleSeats.map((seat) => {
      const meta = SEAT_META.find((m) => m.key === seat) || { color: '#7851a9' };
      const vals = QUALITIES.map((q) => state.ratings[q.name]?.[seat]);
      const pts = pointsFor(vals);
      return `
        <polygon points="${pts}" fill="${meta.color}" fill-opacity="0.16" stroke="${meta.color}" stroke-width="2" />
      `;
    }).join('');

    svg.innerHTML = `${gridPolys}${axisLabels}${seatPolys}`;
    void diagnostics;
  }

  function renderScoreMatrix(state, diagnostics) {
    const head = document.getElementById('score-matrix-head');
    const body = document.getElementById('score-matrix-body');
    if (!head || !body) return;

    head.innerHTML = `
      <tr class="text-[11px] uppercase tracking-wider text-[#5a5168] border-b border-[#d9cfe6]">
        <th class="py-2 pr-3 font-bold">Quality</th>
        ${state.selectedLenses.map((seat) => `<th class="py-2 px-2 font-bold">${escapeHtml(seat)}</th>`).join('')}
        <th class="py-2 px-2 font-bold">Avg</th>
        <th class="py-2 pl-2 font-bold">Gap</th>
      </tr>
    `;

    body.innerHTML = diagnostics.rows.map((row) => {
      const cells = state.selectedLenses.map((seat) => {
        const val = state.ratings[row.quality.name]?.[seat];
        return `<td class="py-2 px-2 text-[#231a2e]">${typeof val === 'number' ? val : '—'}</td>`;
      }).join('');
      const avgLabel = row.avg === null ? '—' : row.avg.toFixed(1);
      return `
        <tr>
          <td class="py-2 pr-3 font-sans font-semibold text-[#231a2e]">${escapeHtml(row.quality.name)}${row.quality.anchor ? ' · 1.5×' : ''}</td>
          ${cells}
          <td class="py-2 px-2 text-[#5a5168]">${avgLabel}</td>
          <td class="py-2 pl-2 text-[#5a5168]">${row.spread.toFixed(1)}</td>
        </tr>
      `;
    }).join('');
  }

  function renderPrimaryFrame(state) {
    const showTable = state.resultsView === 'table' && !state.tablePinned;
    const mapView = document.getElementById('frame-map-view');
    const tableView = document.getElementById('frame-table-view');
    const pinBanner = document.getElementById('pin-notice-banner');
    const pinBtn = document.getElementById('btn-pin-table');
    const pinLabel = document.getElementById('pin-label');
    const flipBtn = document.getElementById('btn-flip-view');
    const flipLabel = document.getElementById('flip-label');
    const flipBadge = document.getElementById('flip-badge');
    const chevron = document.getElementById('accordion-chevron');
    const accordionLabel = document.getElementById('accordion-label');
    const titleEl = document.getElementById('primary-card-title');

    if (mapView) mapView.classList.toggle('hidden', showTable);
    if (tableView) tableView.classList.toggle('hidden', !(showTable || state.tablePinned));

    if (pinBanner) pinBanner.classList.toggle('hidden', !state.tablePinned);
    if (pinBtn) {
      pinBtn.setAttribute('aria-pressed', String(state.tablePinned));
      pinBtn.classList.toggle('bg-[#ede7f5]', state.tablePinned);
    }
    if (pinLabel) pinLabel.textContent = state.tablePinned ? 'Pinned Below' : 'Pin Table Below';

    if (flipBtn) {
      flipBtn.setAttribute('aria-pressed', String(showTable));
      flipBtn.disabled = state.tablePinned;
    }
    if (flipLabel) flipLabel.textContent = showTable ? 'Alignment Map' : 'Numbers Table';
    if (flipBadge) flipBadge.textContent = showTable ? 'Map' : 'Show';

    if (chevron) chevron.style.transform = state.tablePinned ? 'rotate(90deg)' : '';
    if (accordionLabel) {
      accordionLabel.textContent = state.tablePinned
        ? 'Collapse Check-In by the Numbers Below Map'
        : 'Expand Check-In by the Numbers Below Map';
    }
    if (titleEl) {
      titleEl.textContent = showTable ? 'Check-In by the Numbers' : 'Your Alignment Map';
    }
  }

  function renderResults(state) {
    const diagnostics = computeDiagnostics(state);

    const subtitleEl = document.getElementById('results-subtitle');
    if (subtitleEl) {
      const ctx = state.contextLabel ? `${state.contextLabel} · ` : '';
      subtitleEl.textContent = `${ctx}${diagnostics.bifurcation} across ${state.selectedLenses.length} viewpoint(s).`;
    }

    const readoutEl = document.getElementById('metric-weighted-avg');
    if (readoutEl) readoutEl.textContent = `${diagnostics.overallReadout.toFixed(1)} / 5`;

    const gapEl = document.getElementById('metric-max-gap');
    if (gapEl) gapEl.textContent = `${diagnostics.maxGap.toFixed(1)} pts`;

    const gapNameEl = document.getElementById('metric-max-gap-name');
    if (gapNameEl) gapNameEl.textContent = diagnostics.maxGapName;

    const topFactorEl = document.getElementById('metric-top-factor');
    if (topFactorEl) topFactorEl.textContent = diagnostics.topSyncName;

    const noticeEl = document.getElementById('single-viewpoint-notice');
    if (noticeEl) noticeEl.innerHTML = buildSingleViewpointNoticeHtml(state.selectedLenses);

    const legendEl = document.getElementById('legend-toggles');
    if (legendEl) {
      legendEl.innerHTML = state.selectedLenses.map((seat) => {
        const meta = SEAT_META.find((m) => m.key === seat) || { color: '#7851a9' };
        const visible = !state.hiddenSeats.includes(seat);
        return `
          <button
            type="button"
            data-toggle-seat="${escapeHtml(seat)}"
            aria-pressed="${String(visible)}"
            class="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              visible
                ? 'bg-white border-[#d9cfe6] text-[#231a2e]'
                : 'bg-[#f4f0f9] border-[#ebe4f2] text-[#8a8199]'
            }"
          >
            <span class="flex items-center gap-2 truncate">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${meta.color};opacity:${visible ? 1 : 0.35}"></span>
              <span class="truncate">${escapeHtml(seat)}</span>
            </span>
            <span class="font-mono-num text-[11px]">${visible ? 'Shown' : 'Hidden'}</span>
          </button>
        `;
      }).join('');
    }

    renderPentadMap(state, diagnostics);
    renderScoreMatrix(state, diagnostics);
    renderPrimaryFrame(state);

    const focusTitleEl = document.getElementById('focus-next-step-title');
    if (focusTitleEl) focusTitleEl.textContent = `Focus Next Step · ${diagnostics.focusQuality.name}`;

    const insightsEl = document.getElementById('insights-container');
    if (insightsEl) {
      const foundationNote = diagnostics.foundationLow
        ? '<p class="rounded-lg border border-[#d97706] bg-[#fcf3df] px-3 py-2 text-xs text-[#231a2e]"><strong>Foundation Check:</strong> Honour or Endurance averages below 3.0 across your selected viewpoints.</p>'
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
            <span class="font-semibold text-[#231a2e]">${escapeHtml(r.quality.name)}${r.quality.anchor ? ' · 1.5×' : ''}</span>
            <span class="font-mono-num text-[#5a5168]">${r.avg === null ? 'Unrated' : `Avg ${r.avg.toFixed(1)} · Gap ${r.spread.toFixed(1)}`}</span>
          </div>
        `).join('');
    }
  }

  function renderPreviewModal(state) {
    const modal = document.getElementById('pdf-preview-modal');
    const body = document.getElementById('pdf-modal-body');
    if (!modal || !body) return;

    modal.classList.toggle('hidden', !previewOpen);
    if (!previewOpen) return;

    const diagnostics = computeDiagnostics(state);
    body.innerHTML = `
      <pre class="whitespace-pre-wrap font-mono-num text-xs bg-[#faf8fc] border border-[#d9cfe6] rounded-2xl p-4">${escapeHtml(buildSummaryText(state, diagnostics, true))}</pre>
    `;
  }

  function triggerPrint(state) {
    const stamp = document.getElementById('print-timestamp');
    if (stamp) {
      const ctx = state.contextLabel ? ` · ${state.contextLabel}` : '';
      stamp.textContent = `Generated ${new Date().toLocaleString()}${ctx}`;
    }
    window.print();
  }

  function triggerRtfDownload(state) {
    const diagnostics = computeDiagnostics(state);
    const plain = buildSummaryText(state, diagnostics, true)
      .replace(/\\/g, '\\\\')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/\n/g, '\\par\n');
    const rtf = `{\\rtf1\\ansi ${plain}}`;
    const blob = new Blob([rtf], { type: 'application/rtf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ch2e2-readout.rtf';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Word (.rtf) readout exported.');
  }

  function render(state) {
    saveState(state);
    renderShellChrome(state);
    renderProgressBar(state);
    renderStageVisibility(state);
    renderLensGrid(state);
    renderFactorsStage(state);
    renderResults(state);
    renderPreviewModal(state);
  }

  document.addEventListener('DOMContentLoaded', () => {
    let state = loadState();
    const contextInput = document.getElementById('context-input');
    if (contextInput) contextInput.value = state.contextLabel;

    render(state);

    contextInput?.addEventListener('input', (e) => {
      state.contextLabel = e.target.value;
      saveState(state);
    });

    document.getElementById('btn-start-checkin')?.addEventListener('click', () => {
      state.stage = 'lenses';
      render(state);
    });

    document.getElementById('btn-back-to-welcome')?.addEventListener('click', () => {
      state.stage = 'welcome';
      render(state);
    });

    document.getElementById('btn-select-all-lenses')?.addEventListener('click', () => {
      state.selectedLenses = [...ALL_SEATS];
      state.hiddenSeats = [];
      render(state);
    });

    document.getElementById('btn-select-you-org')?.addEventListener('click', () => {
      state.selectedLenses = ['You', 'Leadership / Organization'];
      state.hiddenSeats = [];
      render(state);
    });

    document.getElementById('step1-lens-grid')?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-seat]');
      if (!btn) return;
      const seat = btn.dataset.seat;
      const exists = state.selectedLenses.includes(seat);
      if (exists && state.selectedLenses.length <= 1) {
        showToast('Keep at least one viewpoint selected.');
        return;
      }
      state.selectedLenses = exists
        ? state.selectedLenses.filter((s) => s !== seat)
        : ALL_SEATS.filter((s) => s === seat || state.selectedLenses.includes(s));
      render(state);
    });

    document.getElementById('btn-go-to-factors')?.addEventListener('click', () => {
      state.activeQualityIndex = 0;
      state.stage = 'factors';
      render(state);
    });

    document.getElementById('factor-tabs')?.addEventListener('click', (event) => {
      const tab = event.target.closest('[data-quality-index]');
      if (!tab) return;
      state.activeQualityIndex = Number(tab.dataset.qualityIndex) || 0;
      render(state);
    });

    document.getElementById('perspectives-container')?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-rate-seat]');
      if (!btn) return;
      const activeQ = QUALITIES[state.activeQualityIndex] || QUALITIES[0];
      const seat = btn.dataset.rateSeat;
      const val = Number(btn.dataset.rateValue);
      if (!seat || Number.isNaN(val)) return;
      state.ratings[activeQ.name][seat] = val;
      render(state);
    });

    document.getElementById('btn-prev-factor')?.addEventListener('click', () => {
      if (state.activeQualityIndex > 0) {
        state.activeQualityIndex -= 1;
      } else {
        state.stage = 'lenses';
      }
      render(state);
    });

    document.getElementById('btn-next-factor')?.addEventListener('click', () => {
      if (state.activeQualityIndex < QUALITIES.length - 1) {
        state.activeQualityIndex += 1;
      } else {
        state.stage = 'generating';
      }
      render(state);
    });

    document.getElementById('btn-back-to-last-factor')?.addEventListener('click', () => {
      state.activeQualityIndex = QUALITIES.length - 1;
      state.stage = 'factors';
      render(state);
    });

    document.getElementById('btn-view-my-results')?.addEventListener('click', () => {
      state.stage = 'results';
      render(state);
    });

    document.getElementById('btn-edit-lenses')?.addEventListener('click', () => {
      state.stage = 'lenses';
      render(state);
    });

    document.getElementById('btn-edit-scores')?.addEventListener('click', () => {
      state.stage = 'factors';
      render(state);
    });

    document.getElementById('btn-toggle-app-shell')?.addEventListener('click', () => {
      state.compactView = !state.compactView;
      render(state);
    });

    document.getElementById('btn-flip-view')?.addEventListener('click', () => {
      if (state.tablePinned) return;
      state.resultsView = state.resultsView === 'map' ? 'table' : 'map';
      render(state);
    });

    const togglePin = () => {
      state.tablePinned = !state.tablePinned;
      render(state);
    };

    document.getElementById('btn-pin-table')?.addEventListener('click', togglePin);
    document.getElementById('btn-accordion-toggle')?.addEventListener('click', togglePin);
    document.getElementById('btn-unpin-inline')?.addEventListener('click', () => {
      state.tablePinned = false;
      render(state);
    });

    document.getElementById('legend-toggles')?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-toggle-seat]');
      if (!btn) return;
      const seat = btn.dataset.toggleSeat;
      if (!seat) return;
      const hidden = state.hiddenSeats.includes(seat);
      state.hiddenSeats = hidden
        ? state.hiddenSeats.filter((s) => s !== seat)
        : [...state.hiddenSeats, seat];
      render(state);
    });

    document.getElementById('btn-toggle-other-qualities')?.addEventListener('click', () => {
      state.otherQualitiesExpanded = !state.otherQualitiesExpanded;
      render(state);
    });

    const copyHandler = async () => {
      const diagnostics = computeDiagnostics(state);
      const summary = buildSummaryText(state, diagnostics, false);
      try {
        await navigator.clipboard.writeText(summary);
        showToast('CH²E² readout summary copied.');
      } catch (_err) {
        previewOpen = true;
        renderPreviewModal(state);
        showToast('Summary opened in preview for copying.');
      }
    };

    document.getElementById('btn-copy')?.addEventListener('click', copyHandler);
    document.getElementById('btn-results-copy')?.addEventListener('click', copyHandler);

    const openPrintPreview = () => {
      previewOpen = true;
      renderPreviewModal(state);
    };

    document.getElementById('btn-print')?.addEventListener('click', openPrintPreview);
    document.getElementById('btn-results-print')?.addEventListener('click', openPrintPreview);
    document.getElementById('btn-modal-print-now')?.addEventListener('click', () => triggerPrint(state));
    document.getElementById('btn-modal-close')?.addEventListener('click', () => {
      previewOpen = false;
      renderPreviewModal(state);
    });

    const exportRtf = () => triggerRtfDownload(state);
    document.getElementById('btn-doc')?.addEventListener('click', exportRtf);
    document.getElementById('btn-results-doc')?.addEventListener('click', exportRtf);
    document.getElementById('btn-modal-download-rtf')?.addEventListener('click', exportRtf);

    document.getElementById('btn-reset')?.addEventListener('click', () => {
      state = createDefaultState();
      if (contextInput) contextInput.value = '';
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (_err) {
        // Ignore storage errors
      }
      render(state);
      showToast('CH²E² readout reset to defaults.');
    });
  });
})();