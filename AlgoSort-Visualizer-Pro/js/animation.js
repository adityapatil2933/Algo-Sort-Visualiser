/**
 * animation.js
 * Two responsibilities, kept in one file because they're tightly coupled:
 *
 * 1. BarRenderer — draws an array of numbers as bars inside a container,
 *    and can highlight specific indices with a semantic state (compare,
 *    swap, sorted, pivot, minmax) via CSS classes defined in style.css.
 *
 * 2. StepPlayer — a generic, algorithm-agnostic playback engine. It does
 *    NOT know anything about sorting; it just replays a pre-recorded list
 *    of "steps" against a renderer at a controllable speed, and supports
 *    play / pause / resume / step-forward / reset / seek-to-end.
 *
 * Phase 3 algorithms will produce the `steps` array consumed by StepPlayer
 * (each step: { type, indices, values?, meta? }). Phase 2 wires the engine
 * up end-to-end but the visualizer page only feeds it array-generation
 * events until real algorithms exist.
 */

import { clamp } from "./utils.js";

/** Semantic step types a StepPlayer understands. Algorithms (Phase 3) emit these. */
export const STEP_TYPES = Object.freeze({
  COMPARE: "compare",
  SWAP: "swap",
  OVERWRITE: "overwrite", // used by merge sort's auxiliary-array writes
  PIVOT: "pivot",
  MINMAX: "minmax", // current min/max candidate (selection sort)
  SORTED: "sorted", // mark index as finalized/sorted
  CLEAR: "clear", // clear transient highlight state
});

/** Maps a step type to the CSS state class applied to a bar. */
const STATE_CLASS = {
  [STEP_TYPES.COMPARE]: "compare",
  [STEP_TYPES.SWAP]: "swap",
  [STEP_TYPES.OVERWRITE]: "swap",
  [STEP_TYPES.PIVOT]: "pivot",
  [STEP_TYPES.MINMAX]: "minmax",
  [STEP_TYPES.SORTED]: "sorted",
};

/** Convenience step builder: marks every index in an array of given length as sorted. */
export function sortedAllStep(length, note = "Array fully sorted") {
  return {
    type: STEP_TYPES.SORTED,
    indices: Array.from({ length }, (_, i) => i),
    note,
  };
}

/* ---------------------------------------------------------------------- */
/*  BarRenderer                                                           */
/* ---------------------------------------------------------------------- */
export class BarRenderer {
  /**
   * @param {HTMLElement} container - element the bars are rendered into.
   */
  constructor(container) {
    this.container = container;
    this.bars = [];
    this.values = [];
    this.maxValue = 100;
  }

  /** Full (re)render — call when the underlying array identity changes. */
  setArray(values, { maxValue } = {}) {
    this.values = values.slice();
    this.maxValue = maxValue || Math.max(...values, 1);
    this.container.innerHTML = "";
    this.container.classList.add("viz-canvas");
    this.bars = this.values.map((value, index) => {
      const bar = document.createElement("div");
      bar.className = "viz-bar";
      bar.dataset.index = String(index);
      this._applyHeight(bar, value);
      if (this.values.length <= 60) {
        const label = document.createElement("span");
        label.className = "viz-bar-label";
        label.textContent = value;
        bar.appendChild(label);
      }
      this.container.appendChild(bar);
      return bar;
    });
  }

  _applyHeight(bar, value) {
    const pct = clamp((value / this.maxValue) * 100, 2, 100);
    bar.style.height = `${pct}%`;
  }

  /** Update a single bar's value (used for swap/overwrite steps). */
  setValue(index, value) {
    this.values[index] = value;
    const bar = this.bars[index];
    if (!bar) return;
    this._applyHeight(bar, value);
    const label = bar.querySelector(".viz-bar-label");
    if (label) label.textContent = value;
  }

  /** Swap two bars' displayed values (visual swap, not array mutation). */
  swapValues(i, j) {
    const vi = this.values[i];
    const vj = this.values[j];
    this.setValue(i, vj);
    this.setValue(j, vi);
  }

  /** Apply a semantic highlight state to a set of indices. */
  highlight(indices, stateType) {
    const cls = STATE_CLASS[stateType];
    if (!cls) return;
    indices.forEach((i) => this.bars[i]?.classList.add(cls));
  }

  /** Remove all transient highlight classes (keeps "sorted" persistent). */
  clearTransient() {
    this.bars.forEach((bar) => {
      bar.classList.remove("compare", "swap", "pivot", "minmax");
    });
  }

  /** Mark every bar as sorted (used on completion). */
  markAllSorted() {
    this.bars.forEach((bar) => bar.classList.add("sorted"));
  }

  /** Remove every semantic state class from every bar. */
  resetStates() {
    this.bars.forEach((bar) => {
      bar.classList.remove("compare", "swap", "pivot", "minmax", "sorted");
    });
  }

  /** Plays a brief staggered "pulse" across every bar — called on sort completion. */
  celebrate() {
    this.bars.forEach((bar, i) => {
      bar.style.animationDelay = `${Math.min(i * 6, 600)}ms`;
      bar.classList.add("sorted-pulse");
    });
    setTimeout(() => {
      this.bars.forEach((bar) => {
        bar.classList.remove("sorted-pulse");
        bar.style.animationDelay = "";
      });
    }, 1000);
  }
}

/* ---------------------------------------------------------------------- */
/*  StepPlayer                                                            */
/* ---------------------------------------------------------------------- */

/** Maps a 1-10 UI speed value to a per-step delay in ms (higher = faster). */
export function speedToDelayMs(speed) {
  const s = clamp(speed, 1, 10);
  // 1 -> ~700ms per step (slow, easy to follow), 10 -> ~8ms (near-instant)
  const minDelay = 8;
  const maxDelay = 700;
  const t = (s - 1) / 9; // 0..1
  return Math.round(maxDelay - t * (maxDelay - minDelay));
}

export class StepPlayer {
  /**
   * @param {BarRenderer} renderer
   * @param {object} [handlers] - optional callbacks: onStep(step, index), onComplete(), onStateChange(state)
   */
  constructor(renderer, handlers = {}) {
    this.renderer = renderer;
    this.handlers = handlers;
    this.steps = [];
    this.cursor = 0;
    this.speed = 5;
    this.playing = false;
    this._timer = null;
  }

  /** Load a fresh list of steps and reset the cursor. Does not auto-play. */
  load(steps) {
    this.pause();
    this.steps = steps;
    this.cursor = 0;
    this._emitState();
  }

  setSpeed(speed) {
    this.speed = clamp(speed, 1, 10);
  }

  get isFinished() {
    return this.cursor >= this.steps.length;
  }

  play() {
    if (this.playing || this.isFinished) return;
    this.playing = true;
    this._emitState();
    this._loop();
  }

  pause() {
    this.playing = false;
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
    }
    this._emitState();
  }

  toggle() {
    this.playing ? this.pause() : this.play();
  }

  /** Advance exactly one step (used for manual step-through / while paused). */
  stepForward() {
    if (this.isFinished) return false;
    const step = this.steps[this.cursor];
    this._applyStep(step);
    this.cursor += 1;
    this.handlers.onStep?.(step, this.cursor);
    if (this.isFinished) {
      this.pause();
      this.handlers.onComplete?.();
    }
    this._emitState();
    return true;
  }

  /** Reset playback to the beginning without changing the loaded steps. */
  reset(originalArray) {
    this.pause();
    this.cursor = 0;
    if (originalArray && this.renderer) {
      this.renderer.setArray(originalArray);
    }
    this.renderer?.resetStates();
    this._emitState();
  }

  _loop() {
    if (!this.playing) return;
    const advanced = this.stepForward();
    if (!advanced || this.isFinished) return;
    this._timer = setTimeout(() => this._loop(), speedToDelayMs(this.speed));
  }

  _applyStep(step) {
    if (!this.renderer) return;
    switch (step.type) {
      case STEP_TYPES.COMPARE:
        this.renderer.clearTransient();
        this.renderer.highlight(step.indices, STEP_TYPES.COMPARE);
        break;
      case STEP_TYPES.SWAP:
        this.renderer.clearTransient();
        this.renderer.highlight(step.indices, STEP_TYPES.SWAP);
        if (step.indices.length === 2) {
          this.renderer.swapValues(step.indices[0], step.indices[1]);
        }
        break;
      case STEP_TYPES.OVERWRITE:
        this.renderer.clearTransient();
        this.renderer.highlight(step.indices, STEP_TYPES.OVERWRITE);
        if (typeof step.value === "number" && step.indices.length === 1) {
          this.renderer.setValue(step.indices[0], step.value);
        }
        break;
      case STEP_TYPES.PIVOT:
        this.renderer.highlight(step.indices, STEP_TYPES.PIVOT);
        break;
      case STEP_TYPES.MINMAX:
        this.renderer.highlight(step.indices, STEP_TYPES.MINMAX);
        break;
      case STEP_TYPES.SORTED:
        this.renderer.highlight(step.indices, STEP_TYPES.SORTED);
        break;
      case STEP_TYPES.CLEAR:
        this.renderer.clearTransient();
        break;
      default:
        break;
    }
  }

  _emitState() {
    this.handlers.onStateChange?.({
      playing: this.playing,
      cursor: this.cursor,
      total: this.steps.length,
      finished: this.isFinished,
    });
  }
}
