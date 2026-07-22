/**
 * selection.js — Selection Sort
 *
 * On each pass, scans the unsorted remainder to find the minimum element
 * and swaps it into place at the front of that remainder. Unlike bubble
 * sort, it performs at most n-1 swaps total, at the cost of always
 * scanning the full remainder even if already sorted.
 *
 * Time:  Best/Avg/Worst O(n^2) — no early exit possible
 * Space: O(1)
 * Stable: No (the swap can move an equal element past another equal one)
 */

import { STEP_TYPES, sortedAllStep } from "../animation.js";

/**
 * @param {number[]} inputArr
 * @param {{ recordSteps?: boolean }} [options] - see bubble.js for rationale.
 */
export function selectionSort(inputArr, { recordSteps = true } = {}) {
  const arr = inputArr.slice();
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  const stats = () => ({ comparisons, swaps });

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    if (recordSteps) steps.push({ type: STEP_TYPES.MINMAX, indices: [minIdx], note: `Assume a[${i}] is the minimum so far`, stats: stats() });

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      if (recordSteps) steps.push({ type: STEP_TYPES.COMPARE, indices: [minIdx, j], note: `Compare current min a[${minIdx}] with a[${j}]`, stats: stats() });

      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        if (recordSteps) {
          steps.push({ type: STEP_TYPES.CLEAR, stats: stats() });
          steps.push({ type: STEP_TYPES.MINMAX, indices: [minIdx], note: `New minimum candidate: a[${minIdx}]=${arr[minIdx]}`, stats: stats() });
        }
      }
    }

    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      swaps++;
      if (recordSteps) steps.push({ type: STEP_TYPES.SWAP, indices: [i, minIdx], note: `Swap minimum into position ${i}`, stats: stats() });
    }

    if (recordSteps) {
      steps.push({ type: STEP_TYPES.CLEAR, stats: stats() });
      steps.push({ type: STEP_TYPES.SORTED, indices: [i], note: `a[${i}]=${arr[i]} is now in its final position`, stats: stats() });
    }
  }

  if (recordSteps) steps.push({ ...sortedAllStep(n), stats: stats() });

  return { steps, result: arr, comparisons, swaps, recursionDepth: 0 };
}
