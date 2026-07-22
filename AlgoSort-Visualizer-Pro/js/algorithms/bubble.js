/**
 * bubble.js — Bubble Sort
 *
 * Repeatedly steps through the array, comparing adjacent elements and
 * swapping them if they're in the wrong order. Each full pass "bubbles"
 * the largest remaining element into its final position at the end.
 *
 * Time:  Best O(n) (already sorted, early-exit)  |  Avg/Worst O(n^2)
 * Space: O(1)
 * Stable: Yes
 */

import { STEP_TYPES, sortedAllStep } from "../animation.js";

/**
 * @param {number[]} inputArr
 * @param {{ recordSteps?: boolean }} [options] - set recordSteps:false for fast
 *   benchmark runs (Phase 5) where only the final counts/timing matter — this
 *   skips all step object allocation, which matters a lot at large n for an
 *   O(n^2) algorithm.
 * @returns {{ steps: object[], result: number[], comparisons: number, swaps: number, recursionDepth: number }}
 */
export function bubbleSort(inputArr, { recordSteps = true } = {}) {
  const arr = inputArr.slice();
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  const stats = () => ({ comparisons, swaps });

  for (let i = 0; i < n - 1; i++) {
    let swappedThisPass = false;

    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      if (recordSteps) {
        steps.push({
          type: STEP_TYPES.COMPARE,
          indices: [j, j + 1],
          note: `Compare a[${j}]=${arr[j]} with a[${j + 1}]=${arr[j + 1]}`,
          stats: stats(),
        });
      }

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        if (recordSteps) {
          steps.push({
            type: STEP_TYPES.SWAP,
            indices: [j, j + 1],
            note: `Swap: a[${j}] and a[${j + 1}] were out of order`,
            stats: stats(),
          });
        }
        swappedThisPass = true;
      }
    }

    if (recordSteps) {
      steps.push({
        type: STEP_TYPES.SORTED,
        indices: [n - i - 1],
        note: `a[${n - i - 1}] = ${arr[n - i - 1]} is now in its final position`,
        stats: stats(),
      });
    }

    if (!swappedThisPass) break; // already sorted — best-case early exit
  }

  if (recordSteps) steps.push({ ...sortedAllStep(n), stats: stats() });

  // Iterative algorithm — no recursion stack.
  return { steps, result: arr, comparisons, swaps, recursionDepth: 0 };
}
