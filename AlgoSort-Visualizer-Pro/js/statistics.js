/**
 * statistics.js
 * Drives the Statistics Dashboard on the visualizer page.
 *
 * Two kinds of numbers are shown:
 *  - STATIC, known the instant steps are generated (before any playback):
 *    Time Complexity (average-case) and Memory Estimate (auxiliary space).
 *    Recursion Depth is also static — it's a property of the algorithm run
 *    against this particular array, not something that "counts up" visually.
 *  - LIVE, updated as the StepPlayer replays each step: Comparisons, Swaps,
 *    and a running Execution Time stopwatch tied to actual playback.
 *
 * This module has no opinion on *when* it's called — app.js wires it to
 * StepPlayer's callbacks and to the play/pause/reset controls.
 */

import { formatNumber, formatDuration, formatBytes, estimateMemory } from "./utils.js";

export class StatsTracker {
  /**
   * @param {object} elements - DOM nodes for each stat's value display.
   *   Expected keys: comparisons, swaps, time, recursion, complexity, memory.
   *   Any key may be omitted/null if that card isn't present on the page.
   */
  constructor(elements = {}) {
    this.el = elements;
    this.comparisons = 0;
    this.swaps = 0;
    this.accumulatedMs = 0;
    this.clockStartedAt = null;
    this._rafHandle = null;
  }

  /** Sets the values that are known immediately once steps are (re)computed. */
  setStaticInfo({ algoMeta, arraySize, recursionDepth = 0 }) {
    if (this.el.complexity && algoMeta) {
      this.el.complexity.textContent = algoMeta.average;
      this.el.complexity.title = `Best ${algoMeta.best} · Avg ${algoMeta.average} · Worst ${algoMeta.worst}`;
    }
    if (this.el.memory && algoMeta) {
      this.el.memory.textContent = formatBytes(estimateMemory(arraySize, algoMeta.space));
      this.el.memory.title = `Estimated auxiliary space for ${algoMeta.space} at n=${arraySize}`;
    }
    if (this.el.recursion) {
      this.el.recursion.textContent = recursionDepth > 0 ? formatNumber(recursionDepth) : "Iterative";
    }
  }

  /** Zeroes live counters (comparisons/swaps/time) — call on reset or regenerate. */
  resetLive() {
    this.comparisons = 0;
    this.swaps = 0;
    this.accumulatedMs = 0;
    this._stopClock();
    this.clockStartedAt = null;
    this._paintLive();
  }

  /** Feed a step exactly as StepPlayer applies it, to update live counters. */
  recordStep(step) {
    if (step?.stats) {
      this.comparisons = step.stats.comparisons ?? this.comparisons;
      this.swaps = step.stats.swaps ?? this.swaps;
    }
    this._paintLive();
  }

  /** Starts (or resumes) the execution-time stopwatch. */
  startClock() {
    if (this.clockStartedAt !== null) return;
    this.clockStartedAt = performance.now();
    this._tick();
  }

  /** Pauses the stopwatch, banking elapsed time so far. */
  pauseClock() {
    if (this.clockStartedAt === null) return;
    this.accumulatedMs += performance.now() - this.clockStartedAt;
    this.clockStartedAt = null;
    this._stopClock();
  }

  _stopClock() {
    if (this._rafHandle !== null) {
      cancelAnimationFrame(this._rafHandle);
      this._rafHandle = null;
    }
  }

  _tick() {
    this._paintLive();
    if (this.clockStartedAt !== null) {
      this._rafHandle = requestAnimationFrame(() => this._tick());
    }
  }

  _currentElapsedMs() {
    const liveSlice = this.clockStartedAt !== null ? performance.now() - this.clockStartedAt : 0;
    return this.accumulatedMs + liveSlice;
  }

  _paintLive() {
    if (this.el.comparisons) this.el.comparisons.textContent = formatNumber(this.comparisons);
    if (this.el.swaps) this.el.swaps.textContent = formatNumber(this.swaps);
    if (this.el.time) this.el.time.textContent = formatDuration(this._currentElapsedMs());
  }

  /** Returns a plain snapshot of the current live numbers (used for History recording). */
  getSnapshot() {
    return {
      comparisons: this.comparisons,
      swaps: this.swaps,
      elapsedMs: this._currentElapsedMs(),
    };
  }
}
