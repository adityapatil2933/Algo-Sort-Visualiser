/**
 * app.js
 * Application bootstrap. Every page loads this as its module entry point
 * (or a thin page-specific script that imports from here). It mounts the
 * shared navbar/sidebar shell, wires up theme + navigation behavior, and
 * — on the dashboard — populates the algorithm and quick-action grids.
 *
 * NOTE: Sorting engine, statistics, charts, race mode etc. are intentionally
 * NOT wired here yet — they arrive in later phases (2–6) per the project plan.
 * This file currently covers Phase 1: Foundation & UI.
 */

import { mountLayout, buildAlgoCard, buildQuickActionCard, showToast, icon } from "./ui.js";
import { initThemeToggle } from "./theme.js";
import { initNavigation } from "./navigation.js";
import { qs, qsa, getCurrentPageId, getBasePrefix, debounce, readStorage, writeStorage, formatNumber, formatDuration, escapeHtml } from "./utils.js";
import { generateArray, cloneArray, DISTRIBUTIONS } from "./arrayGenerator.js";
import { BarRenderer, StepPlayer, speedToDelayMs } from "./animation.js";
import { StatsTracker } from "./statistics.js";
import { ComparisonChartManager } from "./charts.js";
import { RaceTrack, RaceController } from "./raceMode.js";
import { LiveInsightsPanel, ALGORITHM_INSIGHTS } from "./insights.js";
import { COMPLEXITY_NOTES, renderGrowthChart } from "./complexity.js";
import { loadHistory, addHistoryEntry, clearHistory, historyToCSV, downloadCSV } from "./history.js";
import { bubbleSort } from "./algorithms/bubble.js";
import { selectionSort } from "./algorithms/selection.js";
import { insertionSort } from "./algorithms/insertion.js";
import { mergeSort } from "./algorithms/merge.js";
import { quickSort } from "./algorithms/quick.js";
import { heapSort } from "./algorithms/heap.js";

/** Registry mapping an algorithm id to its step-generating implementation. */
const ALGORITHM_RUNNERS = {
  bubble: bubbleSort,
  selection: selectionSort,
  insertion: insertionSort,
  merge: mergeSort,
  quick: quickSort,
  heap: heapSort,
};

/** Static metadata for the 6 supported algorithms — the single source of
 *  truth consumed by the dashboard grid, theory page, and (in later phases)
 *  the compare/race selectors. */
export const ALGORITHMS = [
  {
    id: "bubble",
    name: "Bubble Sort",
    short: "BS",
    tagline: "Repeatedly swaps adjacent out-of-order elements.",
    best: "O(n)",
    average: "O(n\u00B2)",
    worst: "O(n\u00B2)",
    space: "O(1)",
    stable: true,
  },
  {
    id: "selection",
    name: "Selection Sort",
    short: "SS",
    tagline: "Selects the minimum each pass and places it in order.",
    best: "O(n\u00B2)",
    average: "O(n\u00B2)",
    worst: "O(n\u00B2)",
    space: "O(1)",
    stable: false,
  },
  {
    id: "insertion",
    name: "Insertion Sort",
    short: "IS",
    tagline: "Builds a sorted section by inserting one element at a time.",
    best: "O(n)",
    average: "O(n\u00B2)",
    worst: "O(n\u00B2)",
    space: "O(1)",
    stable: true,
  },
  {
    id: "merge",
    name: "Merge Sort",
    short: "MS",
    tagline: "Divide-and-conquer: split, sort recursively, merge.",
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    space: "O(n)",
    stable: true,
  },
  {
    id: "quick",
    name: "Quick Sort",
    short: "QS",
    tagline: "Partitions around a pivot, then recursively sorts sides.",
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n\u00B2)",
    space: "O(log n)",
    stable: false,
  },
  {
    id: "heap",
    name: "Heap Sort",
    short: "HS",
    tagline: "Builds a max-heap and repeatedly extracts the max.",
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    space: "O(1)",
    stable: false,
  },
];

document.addEventListener("DOMContentLoaded", () => {
  mountLayout();
  initThemeToggle();
  initNavigation();
  initGlobalSearch();

  const page = getCurrentPageId();
  if (page === "index") initDashboard();
  if (page === "visualizer") initVisualizerPage();
  if (page === "compare") initComparePage();
  if (page === "race") initRacePage();
  if (page === "theory") initTheoryPage();
  if (page === "history") initHistoryPage();
});

/** Populates the dashboard's algorithm grid + quick actions (index.html only). */
function initDashboard() {
  const algoGrid = qs("[data-algo-grid]");
  if (algoGrid) {
    algoGrid.innerHTML = "";
    ALGORITHMS.forEach((algo) => {
      const card = buildAlgoCard(algo);
      card.addEventListener("click", () => {
        window.location.href = `pages/visualizer.html?algo=${algo.id}`;
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          card.click();
        }
      });
      algoGrid.appendChild(card);
    });
  }

  const quickActions = qs("[data-quick-actions]");
  if (quickActions) {
    const prefix = getBasePrefix();
    const actions = [
      { href: `${prefix}pages/visualizer.html`, iconName: "visualizer", title: "Start Visualizing", desc: "Watch any algorithm sort step by step." },
      { href: `${prefix}pages/compare.html`, iconName: "compare", title: "Compare Algorithms", desc: "Benchmark performance side by side." },
      { href: `${prefix}pages/race.html`, iconName: "race", title: "Race Mode", desc: "Two algorithms, one array, one winner." },
      { href: `${prefix}pages/theory.html`, iconName: "theory", title: "Study Theory", desc: "Pseudocode, complexity & applications." },
      { href: `${prefix}pages/history.html`, iconName: "history", title: "View History", desc: "Revisit past runs saved locally." },
      { href: `${prefix}pages/about.html`, iconName: "about", title: "About the Project", desc: "Architecture, stack & credits." },
    ];
    quickActions.innerHTML = "";
    actions.forEach((action) => quickActions.appendChild(buildQuickActionCard(action)));
  }
}

/**
 * Phase 2 — Visualization Engine.
 * Wires up the visualizer page: array generation, bar rendering, size/speed
 * controls, distribution selection, shuffle and reset. Play/Step remain
 * disabled until Phase 3 supplies real algorithm step sequences to the
 * already-built StepPlayer engine.
 */
function initVisualizerPage() {
  const canvas = qs("[data-visualizer-canvas]");
  if (!canvas) return;

  const algoSelect = qs("[data-algo-select]");
  const sizeInput = qs("[data-array-size]");
  const sizeValue = qs("[data-array-size-value]");
  const speedInput = qs("[data-speed]");
  const speedValue = qs("[data-speed-value]");
  const distChips = qsa("[data-distribution]");
  const shuffleBtn = qs('[data-action="shuffle"]');
  const resetBtn = qs('[data-action="reset"]');
  const stepBtn = qs('[data-action="step"]');
  const playBtn = qs('[data-action="play"]');
  const badge = qs("#active-algo-badge");

  // Inject icons for the transport/action buttons (kept out of raw HTML to
  // avoid duplicating the SVG set defined once in ui.js).
  if (shuffleBtn) shuffleBtn.innerHTML = icon("shuffle");
  if (resetBtn) resetBtn.innerHTML = icon("reset");
  if (stepBtn) stepBtn.innerHTML = icon("step");
  if (playBtn) playBtn.innerHTML = icon("play");

  qsa("[data-stat-icon]").forEach((el) => {
    const map = { comparisons: "compare", swaps: "shuffle", time: "clock", recursion: "layers", complexity: "theory", memory: "memory" };
    el.innerHTML = icon(map[el.dataset.statIcon] || "info");
  });

  const stats = new StatsTracker({
    comparisons: qs('[data-stat="comparisons"]'),
    swaps: qs('[data-stat="swaps"]'),
    time: qs('[data-stat="time"]'),
    recursion: qs('[data-stat="recursion"]'),
    complexity: qs('[data-stat="complexity"]'),
    memory: qs('[data-stat="memory"]'),
  });
  const insightsPanel = new LiveInsightsPanel(qs("[data-insight-log]"));

  const renderer = new BarRenderer(canvas);
  const player = new StepPlayer(renderer, {
    onStep: (step, cursor) => {
      stats.recordStep(step);
      insightsPanel.addStep(step, cursor);
    },
    onStateChange: (playerState) => {
      if (playBtn) playBtn.innerHTML = icon(playerState.playing ? "pause" : "play");
      if (playBtn) playBtn.disabled = playerState.total === 0;
      if (stepBtn) stepBtn.disabled = playerState.total === 0 || playerState.finished;
      if (playerState.playing) stats.startClock();
      else stats.pauseClock();
    },
    onComplete: () => {
      showToast("Sorting complete!", "success", 2200);
      renderer.celebrate();
      const snap = stats.getSnapshot();
      const meta = ALGORITHMS.find((a) => a.id === (algoSelect?.value || "bubble"));
      addHistoryEntry({
        source: "visualizer",
        algoId: algoSelect?.value || "bubble",
        algoName: meta?.name || "Unknown",
        arraySize: state.original.length,
        distribution: state.distribution,
        comparisons: snap.comparisons,
        swaps: snap.swaps,
        executionTimeMs: snap.elapsedMs,
        recursionDepth: state.recursionDepth || 0,
      });
    },
  });

  const state = {
    size: Number(sizeInput?.value ?? 40),
    speed: Number(speedInput?.value ?? 5),
    distribution: "random",
    array: [],
    original: [],
    recursionDepth: 0,
  };
  player.setSpeed(state.speed);

  // Preselect algorithm from ?algo= query param (linked from dashboard/theory cards).
  const params = new URLSearchParams(window.location.search);
  const requestedAlgo = params.get("algo");
  if (requestedAlgo && algoSelect && ALGORITHMS.some((a) => a.id === requestedAlgo)) {
    algoSelect.value = requestedAlgo;
  }
  updateBadge();

  function updateBadge() {
    if (!badge || !algoSelect) return;
    const meta = ALGORITHMS.find((a) => a.id === algoSelect.value);
    badge.textContent = meta ? meta.name : "—";
  }

  /** Recomputes the step sequence for the currently selected algorithm against
   *  the current *original* array, without generating a new array. */
  function recomputeSteps() {
    const algoId = algoSelect?.value || "bubble";
    const runner = ALGORITHM_RUNNERS[algoId] || bubbleSort;
    const meta = ALGORITHMS.find((a) => a.id === algoId);
    const { steps, recursionDepth } = runner(state.original);
    state.recursionDepth = recursionDepth;
    renderer.setArray(state.original);
    player.load(steps);
    stats.resetLive();
    stats.setStaticInfo({ algoMeta: meta, arraySize: state.original.length, recursionDepth });
    insightsPanel.reset();
  }

  function regenerate({ toast = false } = {}) {
    state.array = generateArray(state.size, state.distribution);
    state.original = cloneArray(state.array);
    recomputeSteps();
    if (toast) showToast(`Generated a new ${state.distribution.replace("-", " ")} array (n=${state.size})`, "info", 2000);
  }

  const debouncedRegenerate = debounce(() => regenerate(), 250);

  algoSelect?.addEventListener("change", () => {
    updateBadge();
    recomputeSteps();
  });

  sizeInput?.addEventListener("input", () => {
    state.size = Number(sizeInput.value);
    if (sizeValue) sizeValue.textContent = String(state.size);
    debouncedRegenerate();
  });

  speedInput?.addEventListener("input", () => {
    state.speed = Number(speedInput.value);
    if (speedValue) speedValue.textContent = `${state.speed}x`;
    player.setSpeed(state.speed);
  });

  distChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      distChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.distribution = chip.dataset.distribution;
      regenerate();
    });
  });

  shuffleBtn?.addEventListener("click", () => regenerate({ toast: true }));

  resetBtn?.addEventListener("click", () => {
    player.reset(state.original);
    stats.resetLive();
    insightsPanel.reset();
    showToast("Array reset to its original order.", "info", 1800);
  });

  playBtn?.addEventListener("click", () => player.toggle());
  stepBtn?.addEventListener("click", () => player.stepForward());

  // Initial paint.
  regenerate();
}

/**
 * Phase 5 — Performance Comparison.
 * Wires up the compare page: multi-algorithm selection, input size / distribution
 * controls, a benchmark run that executes each algorithm's pure JS implementation
 * (no animation) against an identical array and times it with performance.now(),
 * Chart.js visualizations of the results, a results table, and the static
 * complexity reference table.
 */
function initComparePage() {
  const chipGroup = qs("[data-compare-select]");
  const distGroup = qs("[data-compare-distribution]");
  const sizeInput = qs("[data-compare-size]");
  const sizeValue = qs("[data-compare-size-value]");
  const runBtn = qs('[data-action="run-benchmark"]');
  const metricsCanvas = qs("[data-chart-metrics]");
  const timeCanvas = qs("[data-chart-time]");
  const resultsBody = qs("[data-benchmark-table] tbody");
  const complexityBody = qs("[data-complexity-table] tbody");

  if (!chipGroup) return; // not on the compare page

  // Static complexity reference table — populated once from the shared ALGORITHMS metadata.
  if (complexityBody) {
    complexityBody.innerHTML = ALGORITHMS.map(
      (a) => `<tr>
        <td><strong>${a.name}</strong></td>
        <td class="mono">${a.best}</td>
        <td class="mono">${a.average}</td>
        <td class="mono">${a.worst}</td>
        <td class="mono">${a.space}</td>
        <td>${a.stable ? "Yes" : "No"}</td>
      </tr>`
    ).join("");
  }

  let distribution = "random";
  const chartManager = new ComparisonChartManager({ metricsCanvas, timeCanvas });

  sizeInput?.addEventListener("input", () => {
    if (sizeValue) sizeValue.textContent = sizeInput.value;
  });

  qsa("[data-algo]", chipGroup).forEach((chip) => {
    chip.addEventListener("click", () => chip.classList.toggle("active"));
  });

  qsa("[data-distribution]", distGroup).forEach((chip) => {
    chip.addEventListener("click", () => {
      qsa("[data-distribution]", distGroup).forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      distribution = chip.dataset.distribution;
    });
  });

  runBtn?.addEventListener("click", () => runBenchmark());

  function getSelectedAlgoIds() {
    return qsa("[data-algo].active", chipGroup).map((c) => c.dataset.algo);
  }

  function runBenchmark() {
    const selectedIds = getSelectedAlgoIds();
    if (selectedIds.length === 0) {
      showToast("Select at least one algorithm to benchmark.", "error", 2500);
      return;
    }

    const size = Number(sizeInput?.value ?? 200);
    const baseArray = generateArray(size, distribution);

    runBtn.disabled = true;
    runBtn.textContent = "Running…";

    // Defer to the next tick so the "Running…" state actually paints before
    // any potentially slow (e.g. n=2000 bubble sort) synchronous run blocks the thread.
    setTimeout(() => {
      const results = selectedIds.map((id) => {
        const runner = ALGORITHM_RUNNERS[id];
        const meta = ALGORITHMS.find((a) => a.id === id);
        const t0 = performance.now();
        const { comparisons, swaps, recursionDepth } = runner(baseArray, { recordSteps: false });
        const t1 = performance.now();
        return { id, name: meta.name, comparisons, swaps, timeMs: t1 - t0, recursionDepth };
      });

      chartManager.update(results);
      renderResultsTable(results);

      results.forEach((r) => {
        addHistoryEntry({
          source: "benchmark",
          algoId: r.id,
          algoName: r.name,
          arraySize: size,
          distribution,
          comparisons: r.comparisons,
          swaps: r.swaps,
          executionTimeMs: r.timeMs,
          recursionDepth: r.recursionDepth || 0,
        });
      });

      runBtn.disabled = false;
      runBtn.textContent = "Run Benchmark";
      showToast(`Benchmarked ${results.length} algorithm${results.length > 1 ? "s" : ""} on n=${size}.`, "success", 2200);
    }, 30);
  }

  function renderResultsTable(results) {
    if (!resultsBody) return;
    resultsBody.innerHTML = results
      .map(
        (r) => `<tr>
          <td><strong>${r.name}</strong></td>
          <td class="mono">${formatNumber(r.comparisons)}</td>
          <td class="mono">${formatNumber(r.swaps)}</td>
          <td class="mono">${formatDuration(r.timeMs)}</td>
          <td class="mono">${r.recursionDepth > 0 ? formatNumber(r.recursionDepth) : "Iterative"}</td>
        </tr>`
      )
      .join("");
  }

  // Paint an initial benchmark on load so the page isn't empty.
  runBenchmark();
}

/**
 * Phase 6 — Algorithm Race Mode.
 * Two algorithms sort the exact same array simultaneously via two independent
 * StepPlayer instances orchestrated by RaceController (raceMode.js). Because
 * both run at the same speed, whichever needs fewer total operations finishes
 * first — a fair, visually honest race, with the winner declared automatically.
 */
function initRacePage() {
  const canvasA = qs("[data-race-canvas-a]");
  const canvasB = qs("[data-race-canvas-b]");
  if (!canvasA || !canvasB) return; // not on the race page

  const selectA = qs("[data-race-select-a]");
  const selectB = qs("[data-race-select-b]");
  const sizeInput = qs("[data-race-size]");
  const sizeValue = qs("[data-race-size-value]");
  const speedInput = qs("[data-race-speed]");
  const speedValue = qs("[data-race-speed-value]");
  const distGroup = qs("[data-race-distribution]");
  const startBtn = qs('[data-action="start-race"]');
  const shuffleBtn = qs('[data-action="race-shuffle"]');
  const resetBtn = qs('[data-action="race-reset"]');
  const winnerCard = qs("[data-race-winner-card]");

  if (shuffleBtn) shuffleBtn.innerHTML = icon("shuffle");
  if (resetBtn) resetBtn.innerHTML = icon("reset");

  const trackA = new RaceTrack({
    canvas: canvasA,
    name: qs("[data-race-name-a]"),
    status: qs("[data-race-status-a]"),
    comparisons: qs("[data-race-comparisons-a]"),
    swaps: qs("[data-race-swaps-a]"),
    progress: qs("[data-race-progress-a]"),
    progressBar: qs("[data-race-progressbar-a]"),
  });
  const trackB = new RaceTrack({
    canvas: canvasB,
    name: qs("[data-race-name-b]"),
    status: qs("[data-race-status-b]"),
    comparisons: qs("[data-race-comparisons-b]"),
    swaps: qs("[data-race-swaps-b]"),
    progress: qs("[data-race-progress-b]"),
    progressBar: qs("[data-race-progressbar-b]"),
  });

  const race = new RaceController(trackA, trackB, {
    onWinner: (result) => renderWinner(result),
    onBothReset: () => renderWinnerPlaceholder(),
  });

  const state = {
    size: Number(sizeInput?.value ?? 50),
    speed: Number(speedInput?.value ?? 5),
    distribution: "random",
    original: [],
  };
  race.setSpeed(state.speed);

  function buildRaceSteps(algoId, original) {
    const runner = ALGORITHM_RUNNERS[algoId] || bubbleSort;
    const meta = ALGORITHMS.find((a) => a.id === algoId);
    const { steps, recursionDepth } = runner(original);
    return { algoId, algoName: meta.name, steps, recursionDepth };
  }

  function loadRace() {
    race.setup({
      original: state.original,
      a: buildRaceSteps(selectA.value, state.original),
      b: buildRaceSteps(selectB.value, state.original),
    });
    renderWinnerPlaceholder();
  }

  function regenerateArray({ toast = false } = {}) {
    state.original = generateArray(state.size, state.distribution);
    loadRace();
    if (toast) showToast(`New race array generated (n=${state.size}, ${state.distribution.replace("-", " ")}).`, "info", 2000);
  }

  function setRunningUI(running) {
    if (startBtn) {
      startBtn.disabled = running;
      startBtn.textContent = running ? "Racing…" : "Start Race";
    }
  }

  function renderWinnerPlaceholder() {
    if (!winnerCard) return;
    winnerCard.innerHTML = `
      <div class="empty-state">
        <span>${icon("race")}</span>
        <h3>Ready to race</h3>
        <p class="text-muted">Press "Start Race" — both algorithms will sort the exact same array at the same speed.</p>
      </div>`;
  }

  function renderWinner({ winner, loser, tie }) {
    setRunningUI(false);
    if (!winnerCard) return;

    const recordRaceEntry = (track, resultNote) =>
      addHistoryEntry({
        source: "race",
        algoId: track.algoId,
        algoName: track.algoName,
        arraySize: state.original.length,
        distribution: state.distribution,
        comparisons: track.comparisons,
        swaps: track.swaps,
        executionTimeMs: track.finishTimeMs ?? 0,
        recursionDepth: track.recursionDepth || 0,
        note: resultNote,
      });

    if (tie) {
      recordRaceEntry(trackA, `Tied vs ${trackB.algoName}`);
      recordRaceEntry(trackB, `Tied vs ${trackA.algoName}`);
      winnerCard.innerHTML = `
        <div class="winner-banner">
          <span class="winner-trophy">${icon("trophy")}</span>
          <div>
            <h3 style="margin-bottom:0.25rem;">It's a tie!</h3>
            <p class="text-muted">Both ${trackA.algoName} and ${trackB.algoName} finished in the same time with the same operation count.</p>
          </div>
        </div>`;
      showToast("Race ended in a tie!", "info", 2200);
      return;
    }

    recordRaceEntry(winner, `Won vs ${loser.algoName}`);
    recordRaceEntry(loser, `Lost vs ${winner.algoName}`);

    winnerCard.innerHTML = `
      <div class="winner-banner">
        <span class="winner-trophy">${icon("trophy")}</span>
        <div>
          <h3 style="margin-bottom:0.25rem;">${winner.algoName} wins!</h3>
          <p class="text-muted">
            Finished in ${formatDuration(winner.finishTimeMs)} using ${formatNumber(winner.comparisons)} comparisons and ${formatNumber(winner.swaps)} swaps —
            versus ${loser.algoName} at ${formatDuration(loser.finishTimeMs ?? 0)} with ${formatNumber(loser.comparisons)} comparisons and ${formatNumber(loser.swaps)} swaps.
          </p>
        </div>
      </div>`;
    showToast(`${winner.algoName} wins the race!`, "success", 2600);
  }

  const debouncedRegenerate = debounce(() => regenerateArray(), 250);

  selectA?.addEventListener("change", loadRace);
  selectB?.addEventListener("change", loadRace);

  sizeInput?.addEventListener("input", () => {
    state.size = Number(sizeInput.value);
    if (sizeValue) sizeValue.textContent = String(state.size);
    debouncedRegenerate();
  });

  speedInput?.addEventListener("input", () => {
    state.speed = Number(speedInput.value);
    if (speedValue) speedValue.textContent = `${state.speed}x`;
    race.setSpeed(state.speed);
  });

  qsa("[data-distribution]", distGroup).forEach((chip) => {
    chip.addEventListener("click", () => {
      qsa("[data-distribution]", distGroup).forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.distribution = chip.dataset.distribution;
      regenerateArray();
    });
  });

  shuffleBtn?.addEventListener("click", () => regenerateArray({ toast: true }));

  resetBtn?.addEventListener("click", () => {
    race.reset(state.original);
    setRunningUI(false);
  });

  startBtn?.addEventListener("click", () => {
    if (race.isRunning) return;
    setRunningUI(true);
    renderWinnerPlaceholder();
    race.reset(state.original);
    race.start();
  });

  // Initial paint.
  regenerateArray();
}

/**
 * Phase 7 — Theory & Algorithm Insights.
 * Populates the algorithm grid (deep-links into the visualizer), renders the
 * O(n)/O(n log n)/O(n²) growth-comparison chart, and builds the in-depth
 * accordion (how it works, complexity reasoning, pseudocode, applications,
 * advantages/disadvantages) from the static content in insights.js/complexity.js.
 */
function initTheoryPage() {
  const grid = qs("[data-theory-grid]");
  const accordionContainer = qs("[data-theory-accordion]");
  const growthCanvas = qs("[data-growth-chart]");
  if (!accordionContainer) return; // not on the theory page

  if (grid) {
    grid.innerHTML = "";
    ALGORITHMS.forEach((algo) => {
      const card = buildAlgoCard(algo);
      card.addEventListener("click", () => {
        window.location.href = `visualizer.html?algo=${algo.id}`;
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          card.click();
        }
      });
      grid.appendChild(card);
    });
  }

  if (growthCanvas) {
    let chartInstance = renderGrowthChart(growthCanvas);
    document.addEventListener("themechange", () => {
      chartInstance?.destroy();
      chartInstance = renderGrowthChart(growthCanvas);
    });
  }

  accordionContainer.innerHTML = ALGORITHMS.map((algo, idx) => buildAccordionItemHTML(algo, idx === 0)).join("");
  accordionContainer.addEventListener("click", (e) => {
    const header = e.target.closest("[data-accordion-toggle]");
    if (!header) return;
    const item = header.closest(".accordion-item");
    const isOpen = item.classList.toggle("open");
    header.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

function buildAccordionItemHTML(algo, isOpen) {
  const insight = ALGORITHM_INSIGHTS[algo.id];
  const notes = COMPLEXITY_NOTES[algo.id];
  const listItems = (arr) => arr.map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  return `
    <div class="accordion-item ${isOpen ? "open" : ""}">
      <button class="accordion-header" data-accordion-toggle aria-expanded="${isOpen ? "true" : "false"}">
        <span class="accordion-header-left">
          <span class="algo-icon">${algo.short}</span>
          <h3>${algo.name}</h3>
        </span>
        <span class="accordion-chevron">${icon("chevron")}</span>
      </button>
      <div class="accordion-panel">
        <div class="accordion-panel-inner">
          <p>${escapeHtml(insight.howItWorks)}</p>

          <div>
            <div class="theory-subhead">Complexity Reasoning</div>
            <div class="theory-complexity-notes">
              <div class="tcn-item"><strong>Best — ${algo.best}</strong>${escapeHtml(notes.best)}</div>
              <div class="tcn-item"><strong>Average — ${algo.average}</strong>${escapeHtml(notes.average)}</div>
              <div class="tcn-item"><strong>Worst — ${algo.worst}</strong>${escapeHtml(notes.worst)}</div>
            </div>
          </div>

          <div>
            <div class="theory-subhead">Pseudocode</div>
            <pre><code>${escapeHtml(insight.pseudocode)}</code></pre>
          </div>

          <div class="theory-two-col">
            <div>
              <div class="theory-subhead">Applications</div>
              <ul class="theory-list applications">${listItems(insight.applications)}</ul>
            </div>
            <div>
              <div class="theory-subhead">Advantages</div>
              <ul class="theory-list advantages">${listItems(insight.advantages)}</ul>
              <div class="theory-subhead" style="margin-top:0.75rem;">Disadvantages</div>
              <ul class="theory-list disadvantages">${listItems(insight.disadvantages)}</ul>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

/**
 * Phase 8 — History (LocalStorage) & CSV export.
 * Renders every recorded run (Visualizer/Race/Benchmark), with a source
 * filter, a live entry count, CSV export of the currently filtered view,
 * and a confirm-before-clear destructive action.
 */
function initHistoryPage() {
  const content = qs("[data-history-content]");
  const countEl = qs("[data-history-count]");
  const filterGroup = qs("[data-history-filter]");
  const exportBtn = qs('[data-action="export-csv"]');
  const clearBtn = qs('[data-action="clear-history"]');
  if (!content) return; // not on the history page

  let activeSource = "all";

  const SOURCE_LABEL = { visualizer: "Visualizer", race: "Race", benchmark: "Benchmark" };
  const SOURCE_BADGE_CLASS = { visualizer: "badge-info", race: "badge-warning", benchmark: "badge-success" };

  function getFilteredEntries() {
    const all = loadHistory();
    return activeSource === "all" ? all : all.filter((e) => e.source === activeSource);
  }

  function render() {
    const entries = getFilteredEntries();
    if (countEl) countEl.textContent = `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;

    if (entries.length === 0) {
      content.innerHTML = `
        <div class="card empty-state">
          <span>${icon("history")}</span>
          <h3>No history yet</h3>
          <p class="text-muted">Run a sort on the Visualizer, Race, or Compare page — it'll show up here automatically.</p>
        </div>`;
      return;
    }

    const rows = entries
      .map((e) => {
        const badgeClass = SOURCE_BADGE_CLASS[e.source] || "";
        const label = SOURCE_LABEL[e.source] || e.source;
        const date = new Date(e.timestamp);
        return `<tr>
          <td class="text-muted">${date.toLocaleString()}</td>
          <td><span class="badge ${badgeClass}">${label}</span></td>
          <td><strong>${e.algoName}</strong></td>
          <td class="mono">${formatNumber(e.arraySize)}</td>
          <td class="text-muted">${e.distribution ? e.distribution.replace("-", " ") : "—"}</td>
          <td class="mono">${formatNumber(e.comparisons)}</td>
          <td class="mono">${formatNumber(e.swaps)}</td>
          <td class="mono">${formatDuration(e.executionTimeMs)}</td>
          <td class="mono">${e.recursionDepth > 0 ? formatNumber(e.recursionDepth) : "Iterative"}</td>
          <td class="text-muted">${e.note || "—"}</td>
        </tr>`;
      })
      .join("");

    content.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>When</th><th>Source</th><th>Algorithm</th><th>Size</th><th>Distribution</th>
              <th>Comparisons</th><th>Swaps</th><th>Time</th><th>Recursion</th><th>Note</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  qsa("[data-source]", filterGroup).forEach((chip) => {
    chip.addEventListener("click", () => {
      qsa("[data-source]", filterGroup).forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeSource = chip.dataset.source;
      render();
    });
  });

  exportBtn?.addEventListener("click", () => {
    const entries = getFilteredEntries();
    if (entries.length === 0) {
      showToast("Nothing to export for this filter.", "error", 2200);
      return;
    }
    const csv = historyToCSV(entries);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    downloadCSV(`algosort-history-${stamp}.csv`, csv);
    showToast(`Exported ${entries.length} ${entries.length === 1 ? "entry" : "entries"} to CSV.`, "success", 2200);
  });

  clearBtn?.addEventListener("click", () => {
    if (loadHistory().length === 0) {
      showToast("History is already empty.", "info", 1800);
      return;
    }
    const confirmed = window.confirm("Clear all saved run history? This cannot be undone.");
    if (!confirmed) return;
    clearHistory();
    render();
    showToast("History cleared.", "info", 2000);
  });

  render();
}

/** Minimal global search — filters visible nav links; full command palette can come later. */
function initGlobalSearch() {
  const input = qs("[data-global-search]");
  if (!input) return;
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && input.value.trim()) {
      const match = ALGORITHMS.find((a) => a.name.toLowerCase().includes(input.value.trim().toLowerCase()));
      const prefix = getBasePrefix();
      if (match) {
        window.location.href = `${prefix}pages/visualizer.html?algo=${match.id}`;
      } else {
        showToast(`No algorithm found matching "${input.value.trim()}"`, "info");
      }
    }
  });
}
