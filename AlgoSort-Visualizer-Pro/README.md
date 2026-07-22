# AlgoSort Visualizer Pro

An interactive, production-quality sorting algorithm visualizer built with **HTML5, CSS3, vanilla JavaScript (ES6 Modules), Chart.js, and LocalStorage**, with **C++ reference implementations** of every algorithm for DSA study and resume purposes.

> **Status: All 8 phases complete.** Foundation & UI · Visualization Engine · Sorting Algorithms (JS + C++) · Statistics Dashboard · Performance Comparison · Race Mode · Theory & Insights · Final Polish.

## Algorithms

Bubble Sort · Selection Sort · Insertion Sort · Merge Sort · Quick Sort · Heap Sort

Each is implemented twice:
- **JavaScript** (`js/algorithms/`) — step-based generators that drive the live visualization, statistics, and insights panel.
- **C++** (`cpp/`) — standalone, documented reference implementations. Not used at runtime; included for DSA study and as a resume artifact.

## Features

- **Visualizer** — step-by-step animation of any of the 6 algorithms, with adjustable array size (5–150), speed (1×–10×), 4 array distributions (Random / Nearly Sorted / Reversed / Few Unique), Play/Pause/Step/Shuffle/Reset, and a color-coded legend (comparing, swapping, pivot, min/max candidate, sorted).
- **Live Statistics** — Comparisons, Swaps, a real pausable Execution Time stopwatch, average-case Time Complexity, an estimated Memory footprint, and Recursion Depth — all updating live as each step plays.
- **Live Insights Panel** — a plain-language, auto-scrolling log explaining exactly what each operation is doing as it happens.
- **Compare** — benchmark any combination of algorithms against the identical array (up to n=2000), with Chart.js bar charts for Comparisons/Swaps and Execution Time, plus an exact-figures results table.
- **Race Mode** — two algorithms sort the exact same array simultaneously at the same speed; the one needing fewer operations finishes first, and the winner is declared automatically with a full stat breakdown.
- **Theory** — how each algorithm works, correct pseudocode, per-case complexity reasoning, real-world applications, and honest advantages/disadvantages, plus a chart visualizing why O(n²) diverges so sharply from O(n log n).
- **History** — every completed run (Visualizer, Race, or Benchmark) is saved to LocalStorage, filterable by source, and exportable to CSV. Nothing ever leaves your browser.
- **Dark/Light theme**, fully responsive (desktop/tablet/mobile with an off-canvas sidebar drawer), zero external runtime dependencies besides the Chart.js CDN.

## Running locally

Because the app uses native ES6 modules (`import`/`export`), it must be served over HTTP — opening `index.html` directly via `file://` will not work in most browsers.

```bash
npm run serve
# or: python3 -m http.server 8000
# then visit http://localhost:8000
```

Any static file server works (VS Code "Live Server", `npx serve`, etc.).

## Testing

```bash
npm test
```

Runs a dependency-free, 1,000+ check correctness suite covering all 6 algorithms across 4 array distributions and 6 sizes (including edge cases), plus CSV export logic. See [`docs/TESTING.md`](docs/TESTING.md) for full details on what's covered and the manual/headless-testing approach used during development.

## Deployment

A ready-to-use GitHub Actions workflow (`.github/workflows/deploy.yml`) deploys this static site to GitHub Pages on every push to `main`, gated by the test suite. See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the one-time setup.

## C++ reference implementations

```bash
cd cpp
g++ -std=c++17 -O2 -o bubble bubble.cpp && ./bubble
# same pattern for selection.cpp, insertion.cpp, merge.cpp, quick.cpp, heap.cpp
```

Each prints before/after arrays, comparison/swap counts, and timing.

## Screenshots

Not checked into the repo (see [`docs/SCREENSHOTS.md`](docs/SCREENSHOTS.md) for why and how to add your own) — capture them from a running instance with `npm run serve`.

## Project structure

```
AlgoSort-Visualizer-Pro/
├── index.html                  # Dashboard
├── pages/
│   ├── visualizer.html          # Step-by-step visualization + live stats + insights
│   ├── compare.html              # Chart.js benchmark comparisons
│   ├── race.html                  # Two-algorithm head-to-head race
│   ├── theory.html                 # Pseudocode, complexity, applications, pros/cons
│   ├── history.html                 # LocalStorage run history + CSV export
│   └── about.html                    # Architecture, stack, roadmap
├── css/                          # style.css imports every component stylesheet
├── js/
│   ├── app.js                     # Entry point — mounts layout, dispatches per-page init
│   ├── ui.js                       # Reusable navbar/sidebar/card/toast components
│   ├── theme.js                     # Dark/light mode
│   ├── navigation.js                 # Sidebar collapse + mobile drawer
│   ├── animation.js                   # BarRenderer + StepPlayer playback engine
│   ├── arrayGenerator.js               # Array generation (4 distributions)
│   ├── statistics.js                    # Live Statistics Dashboard
│   ├── charts.js                         # Chart.js wrapper for Compare
│   ├── raceMode.js                        # Race Mode orchestration
│   ├── insights.js                         # Theory content + Live Insights Panel
│   ├── complexity.js                        # Complexity reasoning + growth chart
│   ├── history.js                            # LocalStorage history + CSV export
│   ├── utils.js                               # Shared helpers
│   └── algorithms/                             # bubble/selection/insertion/merge/quick/heap.js
├── cpp/                            # C++ reference implementations (6 files)
├── tests/                           # Dependency-free Node test suite
├── docs/                             # Deployment, testing, and screenshot guides
├── .github/workflows/deploy.yml       # GitHub Pages CI/CD
├── package.json
└── LICENSE
```

## Roadmap (all complete)

| Phase | Scope | Status |
|-------|-------|--------|
| 1 | Foundation & UI | ✅ |
| 2 | Visualization Engine | ✅ |
| 3 | Sorting Algorithms (JS + C++) | ✅ |
| 4 | Statistics Dashboard | ✅ |
| 5 | Performance Comparison (Chart.js) | ✅ |
| 6 | Algorithm Race Mode | ✅ |
| 7 | Theory & Insights | ✅ |
| 8 | Final Polish | ✅ |

## License

MIT — see [LICENSE](./LICENSE).
