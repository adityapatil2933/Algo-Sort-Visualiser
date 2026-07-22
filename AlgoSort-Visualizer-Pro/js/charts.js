/**
 * charts.js
 * Thin, theme-aware wrapper around Chart.js for the Compare page.
 * Chart.js itself is loaded globally via a CDN <script> tag in compare.html
 * (per the project's declared stack — no bundler, so no npm import here).
 */

const Chart = window.Chart;

const SERIES_COLOR = {
  comparisons: "#6366f1",
  swaps: "#ef4444",
  time: "#06b6d4",
};

/** Reads a CSS custom property from :root so charts match the active theme. */
function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function themedOptions(extra = {}) {
  const textColor = cssVar("--text-secondary") || "#a3acc2";
  const gridColor = cssVar("--border-subtle") || "#232a3a";
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 420 },
    plugins: {
      legend: { labels: { color: textColor, font: { family: "Inter", size: 12 } } },
      tooltip: {
        backgroundColor: cssVar("--bg-elevated") || "#1c2230",
        titleColor: cssVar("--text-primary") || "#eef1f8",
        bodyColor: textColor,
        borderColor: cssVar("--border-strong") || "#2e3648",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: { ticks: { color: textColor }, grid: { color: gridColor, drawBorder: false } },
      y: { beginAtZero: true, ticks: { color: textColor }, grid: { color: gridColor, drawBorder: false } },
    },
    ...extra,
  };
}

/**
 * Manages the two benchmark charts (comparisons/swaps + execution time) and
 * keeps them in sync with the current theme by re-rendering on 'themechange'.
 */
export class ComparisonChartManager {
  /**
   * @param {{ metricsCanvas: HTMLCanvasElement, timeCanvas: HTMLCanvasElement }} canvases
   */
  constructor({ metricsCanvas, timeCanvas }) {
    this.metricsCanvas = metricsCanvas;
    this.timeCanvas = timeCanvas;
    this.metricsChart = null;
    this.timeChart = null;
    this.lastResults = null;

    this._onThemeChange = () => {
      if (this.lastResults) this.update(this.lastResults);
    };
    document.addEventListener("themechange", this._onThemeChange);
  }

  /** @param {Array<{id:string, name:string, comparisons:number, swaps:number, timeMs:number}>} results */
  update(results) {
    if (!Chart) return; // Chart.js failed to load (e.g. offline) — fail silently, table still shows numbers.
    this.lastResults = results;
    this._renderMetrics(results);
    this._renderTime(results);
  }

  _renderMetrics(results) {
    if (!this.metricsCanvas) return;
    this.metricsChart?.destroy();
    this.metricsChart = new Chart(this.metricsCanvas, {
      type: "bar",
      data: {
        labels: results.map((r) => r.name),
        datasets: [
          { label: "Comparisons", data: results.map((r) => r.comparisons), backgroundColor: SERIES_COLOR.comparisons, borderRadius: 4, maxBarThickness: 46 },
          { label: "Swaps / Writes", data: results.map((r) => r.swaps), backgroundColor: SERIES_COLOR.swaps, borderRadius: 4, maxBarThickness: 46 },
        ],
      },
      options: themedOptions(),
    });
  }

  _renderTime(results) {
    if (!this.timeCanvas) return;
    this.timeChart?.destroy();
    this.timeChart = new Chart(this.timeCanvas, {
      type: "bar",
      data: {
        labels: results.map((r) => r.name),
        datasets: [
          {
            label: "Execution Time (ms)",
            data: results.map((r) => Number(r.timeMs.toFixed(4))),
            backgroundColor: SERIES_COLOR.time,
            borderRadius: 4,
            maxBarThickness: 46,
          },
        ],
      },
      options: themedOptions(),
    });
  }

  destroy() {
    this.metricsChart?.destroy();
    this.timeChart?.destroy();
    document.removeEventListener("themechange", this._onThemeChange);
  }
}
