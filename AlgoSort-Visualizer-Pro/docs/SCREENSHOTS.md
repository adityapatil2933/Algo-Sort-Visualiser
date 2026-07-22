# Screenshots

This repo doesn't ship pre-rendered screenshots — they need to be captured from a real browser, so they're accurate to whatever theme/data is on screen at capture time rather than being faked. Here's the recommended way to add them.

## Recommended shots

Serve the site locally (`npm run serve`, then open `http://localhost:8000`) and capture:

1. **Dashboard** (`index.html`) — hero + algorithm grid, dark theme
2. **Visualizer** (`pages/visualizer.html`) — mid-sort, with the bar colors (comparing/swapping/sorted) clearly visible, plus the live stats and insights panel
3. **Compare** (`pages/compare.html`) — after running a benchmark, showing both charts and the results table
4. **Race Mode** (`pages/race.html`) — mid-race with both tracks visible, or the winner banner after a race finishes
5. **Theory** (`pages/theory.html`) — the growth chart plus an expanded accordion item showing pseudocode
6. **Light theme** — any one of the above pages with the theme toggled, to show both themes are supported
7. **Mobile viewport** — the sidebar drawer open on a narrow (~375px) viewport

## Where they go

Save them into `assets/screenshots/` using descriptive names, e.g.:

```
assets/screenshots/dashboard-dark.png
assets/screenshots/visualizer-sorting.png
assets/screenshots/compare-benchmark.png
assets/screenshots/race-winner.png
assets/screenshots/theory-accordion.png
assets/screenshots/mobile-sidebar.png
```

## Adding them to the README

Once captured, add a section like this to `README.md` (after the feature list):

```markdown
## Screenshots

| Dashboard | Visualizer |
|---|---|
| ![Dashboard](assets/screenshots/dashboard-dark.png) | ![Visualizer](assets/screenshots/visualizer-sorting.png) |

| Compare | Race Mode |
|---|---|
| ![Compare](assets/screenshots/compare-benchmark.png) | ![Race Mode](assets/screenshots/race-winner.png) |
```

Keep each image under ~500KB (PNG, or WebP for smaller file size) so the README stays fast to load on GitHub.
