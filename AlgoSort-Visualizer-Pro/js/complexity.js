/**
 * complexity.js
 * Everything under the "Complexity" umbrella that isn't just the Big-O
 * tags already in ALGORITHMS (app.js):
 *
 * 1. COMPLEXITY_NOTES — plain-language reasoning for *why* each algorithm's
 *    best/average/worst case is what it is, shown in the Theory accordion.
 *
 * 2. Growth-curve helpers + a Chart.js renderer that plots O(n), O(n log n),
 *    and O(n²) side by side, so the abstract Big-O differences in the
 *    complexity table become a visible, concrete gap.
 */

const Chart = window.Chart;

export const COMPLEXITY_NOTES = {
  bubble: {
    best: "Best case O(n): if the array is already sorted, a single pass makes zero swaps, the early-exit flag fires, and the algorithm stops immediately.",
    average: "Average case O(n²): roughly half of all adjacent pairs are out of order, so the nested loops still run close to their full n²/2 comparisons.",
    worst: "Worst case O(n²): a reverse-sorted array forces every adjacent pair to be swapped on every single pass.",
  },
  selection: {
    best: "Best case O(n²): selection sort always scans the entire unsorted remainder to find the minimum, even if the array is already sorted — there's no early exit.",
    average: "Average case O(n²): the inner scan for the minimum runs in full regardless of how the input elements are arranged.",
    worst: "Worst case O(n²): the number of comparisons is identical for every input order — only the number of swaps changes.",
  },
  insertion: {
    best: "Best case O(n): on an already-sorted array, every element only needs a single comparison against its predecessor before it's confirmed in place.",
    average: "Average case O(n²): on average, each new element needs to shift past about half of the already-sorted prefix.",
    worst: "Worst case O(n²): a reverse-sorted array forces every new element to shift all the way to the front.",
  },
  merge: {
    best: "Best case O(n log n): the divide-and-merge structure is identical regardless of input order — merging two sorted halves always takes linear time at each of the log n levels.",
    average: "Average case O(n log n): same reasoning as best case — merge sort has no input shape that changes its recursion structure.",
    worst: "Worst case O(n log n): even a reverse-sorted array is split and merged in exactly the same number of steps.",
  },
  quick: {
    best: "Best case O(n log n): if the pivot happens to split the array into two roughly equal halves every time, the recursion depth is log n, matching merge sort.",
    average: "Average case O(n log n): across random pivot placements, partitions are unbalanced but not consistently so, averaging out to log n levels of recursion.",
    worst: "Worst case O(n²): with a fixed last-element pivot, an already-sorted or reverse-sorted array produces the most unbalanced possible split every single time — one side empty, one side n-1 elements — collapsing the recursion into a linear chain.",
  },
  heap: {
    best: "Best case O(n log n): building the heap is O(n), and every one of the n extraction steps costs O(log n) to re-heapify — this doesn't change based on input order.",
    average: "Average case O(n log n): heap operations are shape-driven, not data-driven, so the average matches the best and worst case.",
    worst: "Worst case O(n log n): unlike Quick Sort, no input arrangement can force heap sort into quadratic behavior — the heap's structure guarantees log n height regardless.",
  },
};

/** Approximate operation counts for a given complexity class at size n — used to draw the growth curves. */
function opsFor(bigO, n) {
  switch (bigO) {
    case "n":
      return n;
    case "nlogn":
      return n <= 1 ? 0 : n * Math.log2(n);
    case "n2":
      return n * n;
    default:
      return 0;
  }
}

/** Builds { labels, n, nlogn, n2 } sample series from 1..maxN for the growth chart. */
export function buildGrowthSeries(maxN = 100, points = 20) {
  const step = Math.max(1, Math.floor(maxN / points));
  const labels = [];
  const n = [];
  const nlogn = [];
  const n2 = [];
  for (let x = 1; x <= maxN; x += step) {
    labels.push(x);
    n.push(Math.round(opsFor("n", x)));
    nlogn.push(Math.round(opsFor("nlogn", x)));
    n2.push(Math.round(opsFor("n2", x)));
  }
  return { labels, n, nlogn, n2 };
}

function cssVar(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

/**
 * Renders (or re-renders) a line chart comparing O(n), O(n log n), and O(n²)
 * growth on the given canvas. Returns the Chart instance (or null if Chart.js
 * isn't available), so the caller can destroy/replace it on theme change.
 */
export function renderGrowthChart(canvas, { maxN = 100 } = {}) {
  if (!Chart || !canvas) return null;
  const { labels, n, nlogn, n2 } = buildGrowthSeries(maxN, 20);
  const textColor = cssVar("--text-secondary", "#a3acc2");
  const gridColor = cssVar("--border-subtle", "#232a3a");

  return new Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        { label: "O(n) — e.g. best-case Insertion Sort", data: n, borderColor: "#22c55e", backgroundColor: "transparent", tension: 0.3, pointRadius: 0 },
        { label: "O(n log n) — Merge / Quick / Heap Sort", data: nlogn, borderColor: "#06b6d4", backgroundColor: "transparent", tension: 0.3, pointRadius: 0 },
        { label: "O(n²) — Bubble / Selection / Insertion Sort", data: n2, borderColor: "#ef4444", backgroundColor: "transparent", tension: 0.3, pointRadius: 0 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { labels: { color: textColor, font: { family: "Inter", size: 11 } } },
        tooltip: {
          backgroundColor: cssVar("--bg-elevated", "#1c2230"),
          titleColor: cssVar("--text-primary", "#eef1f8"),
          bodyColor: textColor,
          borderColor: cssVar("--border-strong", "#2e3648"),
          borderWidth: 1,
        },
      },
      scales: {
        x: { title: { display: true, text: "Input size (n)", color: textColor }, ticks: { color: textColor }, grid: { color: gridColor } },
        y: { title: { display: true, text: "Approximate operations", color: textColor }, ticks: { color: textColor }, grid: { color: gridColor } },
      },
    },
  });
}
