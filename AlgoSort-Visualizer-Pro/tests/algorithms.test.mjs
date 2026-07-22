/**
 * tests/algorithms.test.mjs
 * Dependency-free correctness suite for all 6 sorting algorithms. Runs in
 * plain Node (no browser, no build step, no npm install required) since the
 * algorithm modules only touch arrays and the STEP_TYPES constants — no DOM.
 *
 * Checks, for every algorithm × every array distribution × several sizes
 * (including 0/1/2-element edge cases):
 *   1. The returned `result` array is correctly sorted.
 *   2. `recordSteps: false` (used by the Compare/Benchmark page) produces
 *      IDENTICAL comparisons/swaps/recursionDepth to `recordSteps: true`
 *      (used by the Visualizer/Race pages) — the fast path must never
 *      silently diverge from the animated path.
 *   3. Replaying the recorded steps' swap/overwrite operations against a
 *      copy of the input reconstructs the exact same final array — i.e.
 *      the visual playback the user watches is faithful to the real result.
 *   4. Cumulative stats attached to steps are monotonically non-decreasing
 *      and the final step's stats match the returned totals exactly.
 *
 * Run with:  node tests/algorithms.test.mjs
 */

import { bubbleSort } from "../js/algorithms/bubble.js";
import { selectionSort } from "../js/algorithms/selection.js";
import { insertionSort } from "../js/algorithms/insertion.js";
import { mergeSort } from "../js/algorithms/merge.js";
import { quickSort } from "../js/algorithms/quick.js";
import { heapSort } from "../js/algorithms/heap.js";
import { generateArray } from "../js/arrayGenerator.js";

const ALGORITHMS = { bubbleSort, selectionSort, insertionSort, mergeSort, quickSort, heapSort };
const DISTRIBUTIONS = ["random", "nearly-sorted", "reversed", "few-unique"];
const SIZES = [0, 1, 2, 5, 37, 100];

let failures = 0;
let totalChecks = 0;

function fail(message) {
  failures++;
  console.log(`  \u2717 FAIL: ${message}`);
}

function check(condition, message) {
  totalChecks++;
  if (!condition) fail(message);
}

console.log("Running AlgoSort Visualizer Pro — algorithm test suite\n");

for (const [name, fn] of Object.entries(ALGORITHMS)) {
  for (const dist of DISTRIBUTIONS) {
    for (const size of SIZES) {
      const arr = generateArray(size, dist);
      const expected = [...arr].sort((a, b) => a - b);
      const label = `${name} / ${dist} / n=${size}`;

      const withSteps = fn(arr, { recordSteps: true });
      const noSteps = fn(arr, { recordSteps: false });

      check(JSON.stringify(withSteps.result) === JSON.stringify(expected), `${label}: incorrect sort result (recordSteps:true)`);
      check(JSON.stringify(noSteps.result) === JSON.stringify(expected), `${label}: incorrect sort result (recordSteps:false)`);

      check(
        withSteps.comparisons === noSteps.comparisons &&
          withSteps.swaps === noSteps.swaps &&
          withSteps.recursionDepth === noSteps.recursionDepth,
        `${label}: recordSteps:false stats diverge from recordSteps:true`
      );
      check(noSteps.steps.length === 0, `${label}: recordSteps:false should produce zero step objects`);

      // Step replay fidelity: apply only swap/overwrite ops to a fresh copy.
      const sim = arr.slice();
      let prevComparisons = 0;
      let prevSwaps = 0;
      let monotonic = true;
      for (const step of withSteps.steps) {
        if (step.type === "swap" && step.indices.length === 2) {
          const [i, j] = step.indices;
          [sim[i], sim[j]] = [sim[j], sim[i]];
        } else if (step.type === "overwrite" && step.indices.length === 1) {
          sim[step.indices[0]] = step.value;
        }
        if (step.stats) {
          if (step.stats.comparisons < prevComparisons || step.stats.swaps < prevSwaps) monotonic = false;
          prevComparisons = step.stats.comparisons;
          prevSwaps = step.stats.swaps;
        }
      }
      check(JSON.stringify(sim) === JSON.stringify(withSteps.result), `${label}: step replay does not match final result`);
      check(monotonic, `${label}: cumulative step stats are not monotonically non-decreasing`);

      const lastStats = withSteps.steps.length ? withSteps.steps[withSteps.steps.length - 1].stats : { comparisons: 0, swaps: 0 };
      check(
        lastStats.comparisons === withSteps.comparisons && lastStats.swaps === withSteps.swaps,
        `${label}: final step stats don't match returned totals`
      );
    }
  }
  console.log(`  \u2713 ${name}: ${DISTRIBUTIONS.length * SIZES.length} configurations checked`);
}

console.log(`\n${totalChecks} checks run, ${failures} failed.`);
console.log(failures === 0 ? "ALL TESTS PASSED \u2714" : "TESTS FAILED \u2718");
process.exit(failures === 0 ? 0 : 1);
