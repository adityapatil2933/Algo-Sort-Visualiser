# Testing

## Running the automated suite

```bash
npm test
# or individually:
node tests/algorithms.test.mjs
node tests/history.test.mjs
```

No dependencies or build step required — both files are plain Node ES modules that import directly from `js/`.

## What's covered

### `tests/algorithms.test.mjs`
For all 6 algorithms × 4 array distributions (Random, Nearly Sorted, Reversed, Few Unique) × 6 sizes (including 0/1/2-element edge cases) — **1,008 checks total**:

- **Correctness** — the returned array is properly sorted, in both `recordSteps: true` (used by the Visualizer/Race pages) and `recordSteps: false` (used by the Compare/Benchmark page) modes.
- **Parity** — the fast benchmark path (`recordSteps: false`, which skips step recording for performance) produces byte-for-byte identical comparison counts, swap counts, and recursion depth to the fully-instrumented visualization path. This guards against the benchmark numbers silently drifting from what the visualizer actually shows.
- **Step replay fidelity** — replaying only the `swap`/`overwrite` operations from the recorded steps against a fresh copy of the input reconstructs the *exact* final array. This is what actually matters for correctness of the on-screen animation: it proves the bar movements the user watches are the same operations that produce the real answer.
- **Monotonic stats** — the cumulative `{comparisons, swaps}` snapshot attached to every step never decreases, and the final step's snapshot matches the algorithm's returned totals exactly (this is what the Live Statistics dashboard reads from).

### `tests/history.test.mjs`
Tests `historyToCSV()` — comma/quote escaping, correct `"Iterative"` labeling for recursion-depth-0 (non-recursive) algorithms, and correct handling of an empty history.

## What isn't in the automated suite (and why)

Most of the app is DOM-driven (rendering bars, wiring buttons, LocalStorage, real-time playback timing), which plain Node can't exercise without a browser. During development this was covered with **headless `jsdom` simulations** for:
- Full Visualizer page bootstrap + stepping a sort to completion + confirming the History entry is recorded correctly in `localStorage`
- Race Mode: a full Bubble vs Quick Sort race at real timings, confirming the lower-step-count algorithm wins, live stats update mid-race, and reset behaves correctly
- Theory page: accordion rendering, toggle interaction, and correct HTML-escaping of pseudocode
- Live Insights Panel: entries appear correctly as Step/Play advance

These aren't checked into the repo as permanent `jsdom`-dependent tests, to keep `npm test` dependency-free and instant. The same approach (`npm install jsdom`, mount a minimal DOM, dispatch `DOMContentLoaded`, drive the UI, assert on `document.querySelector` results) is the recommended pattern if you want to extend coverage.

## Manual QA checklist

Before a release, it's worth clicking through:
- [ ] All 6 algorithms sort correctly on Random / Nearly Sorted / Reversed / Few Unique at a few array sizes
- [ ] Dark/Light theme toggle persists across a reload
- [ ] Mobile sidebar drawer opens/closes correctly at a narrow viewport
- [ ] Race Mode declares a sensible winner and the loser's bars still finish animating
- [ ] Compare page benchmark completes quickly even at n=2000
- [ ] History page filters, CSV export, and Clear History all work, and Clear asks for confirmation
