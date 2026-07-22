/**
 * raceMode.js
 * Drives Race Mode: two algorithms sort the exact same array simultaneously,
 * each on its own BarRenderer/StepPlayer pair (reused as-is from animation.js —
 * no need for race-specific rendering logic). Because both players run at the
 * same speed setting, the one with fewer total steps naturally finishes first
 * in real wall-clock time — a fair, visually honest race.
 *
 * RaceTrack wraps a single racer (renderer + player + live stat display).
 * RaceController owns a pair of RaceTracks and decides the winner once both
 * have finished, comparing measured finish time first and total step count
 * as a tie-breaker.
 */

import { BarRenderer, StepPlayer } from "./animation.js";
import { formatDuration, formatNumber } from "./utils.js";

export class RaceTrack {
  /**
   * @param {object} elements - canvas + status/stat DOM nodes for this racer.
   */
  constructor(elements) {
    this.el = elements;
    this.renderer = new BarRenderer(elements.canvas);
    this.player = new StepPlayer(this.renderer, {
      onStep: (step) => this._onStep(step),
      onStateChange: (state) => this._onStateChange(state),
      onComplete: () => this._onComplete(),
    });
    this.algoId = null;
    this.algoName = "";
    this.recursionDepth = 0;
    this.comparisons = 0;
    this.swaps = 0;
    this.finishTimeMs = null;
    this._startedAt = null;
    this.onFinish = null; // assigned by RaceController
  }

  /** Loads a fresh algorithm + step sequence for this racer, ready to start. */
  setup({ algoId, algoName, original, steps, recursionDepth = 0 }) {
    this.algoId = algoId;
    this.algoName = algoName;
    this.recursionDepth = recursionDepth;
    this.comparisons = 0;
    this.swaps = 0;
    this.finishTimeMs = null;
    this._startedAt = null;
    this.renderer.setArray(original);
    this.player.load(steps);
    if (this.el.name) this.el.name.textContent = algoName;
    this._setStatus("Ready", "badge");
    this._paint();
  }

  setSpeed(speed) {
    this.player.setSpeed(speed);
  }

  start() {
    this._startedAt = performance.now();
    this.player.play();
  }

  /** Rewinds this racer to its original array without changing the loaded algorithm. */
  reset(original) {
    this.player.reset(original);
    this.comparisons = 0;
    this.swaps = 0;
    this.finishTimeMs = null;
    this._startedAt = null;
    this._setStatus("Ready", "badge");
    this._paint();
  }

  get totalSteps() {
    return this.player.steps.length;
  }

  _onStep(step) {
    if (step?.stats) {
      this.comparisons = step.stats.comparisons ?? this.comparisons;
      this.swaps = step.stats.swaps ?? this.swaps;
    }
    this._paint();
  }

  _onStateChange(state) {
    if (this.finishTimeMs === null) {
      if (state.playing) this._setStatus("Running…", "badge badge-info");
      else if (state.cursor === 0) this._setStatus("Ready", "badge");
      else this._setStatus("Paused", "badge badge-warning");
    }
    this._paint();
  }

  _onComplete() {
    this.finishTimeMs = performance.now() - (this._startedAt ?? performance.now());
    this._setStatus("Finished", "badge badge-success");
    this._paint();
    this.renderer.celebrate();
    this.onFinish?.(this);
  }

  _setStatus(text, className) {
    if (!this.el.status) return;
    this.el.status.textContent = text;
    this.el.status.className = className;
  }

  _paint() {
    const total = this.totalSteps;
    const cursor = this.player.cursor;
    if (this.el.comparisons) this.el.comparisons.textContent = formatNumber(this.comparisons);
    if (this.el.swaps) this.el.swaps.textContent = formatNumber(this.swaps);
    if (this.el.progress) this.el.progress.textContent = total ? `${Math.round((cursor / total) * 100)}%` : "0%";
    if (this.el.progressBar) this.el.progressBar.style.width = total ? `${(cursor / total) * 100}%` : "0%";
    if (this.el.time && this.finishTimeMs !== null) this.el.time.textContent = formatDuration(this.finishTimeMs);
  }
}

export class RaceController {
  /**
   * @param {RaceTrack} trackA
   * @param {RaceTrack} trackB
   * @param {{ onWinner?: (result: object) => void, onBothReset?: () => void }} handlers
   */
  constructor(trackA, trackB, handlers = {}) {
    this.trackA = trackA;
    this.trackB = trackB;
    this.handlers = handlers;
    this._finishedCount = 0;
    trackA.onFinish = () => this._handleFinish();
    trackB.onFinish = () => this._handleFinish();
  }

  /** @param {{ original: number[], a: {algoId, algoName, steps}, b: {algoId, algoName, steps} }} config */
  setup({ original, a, b }) {
    this._finishedCount = 0;
    this.trackA.setup({ algoId: a.algoId, algoName: a.algoName, original, steps: a.steps, recursionDepth: a.recursionDepth });
    this.trackB.setup({ algoId: b.algoId, algoName: b.algoName, original, steps: b.steps, recursionDepth: b.recursionDepth });
  }

  setSpeed(speed) {
    this.trackA.setSpeed(speed);
    this.trackB.setSpeed(speed);
  }

  start() {
    this._finishedCount = 0;
    this.trackA.start();
    this.trackB.start();
  }

  reset(original) {
    this._finishedCount = 0;
    this.trackA.reset(original);
    this.trackB.reset(original);
    this.handlers.onBothReset?.();
  }

  get isRunning() {
    return this.trackA.player.playing || this.trackB.player.playing;
  }

  _handleFinish() {
    this._finishedCount++;
    if (this._finishedCount < 2) return;

    const { trackA, trackB } = this;
    let winner = null;
    let tie = false;

    if (trackA.finishTimeMs < trackB.finishTimeMs) winner = trackA;
    else if (trackB.finishTimeMs < trackA.finishTimeMs) winner = trackB;
    else if (trackA.totalSteps !== trackB.totalSteps) {
      // Extremely close/equal measured time — break the tie on total operations.
      winner = trackA.totalSteps < trackB.totalSteps ? trackA : trackB;
    } else {
      tie = true;
    }

    this.handlers.onWinner?.({
      winner,
      loser: winner === trackA ? trackB : trackA,
      tie,
      trackA,
      trackB,
    });
  }
}
