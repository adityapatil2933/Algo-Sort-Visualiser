/**
 * insertion.js — Insertion Sort
 *
 * Builds a sorted prefix one element at a time: takes the next unsorted
 * element and shifts it leftward past every already-sorted element that
 * is greater than it, inserting it into its correct position.
 *
 * Time:  Best O(n) (already sorted)  |  Avg/Worst O(n^2)
 * Space: O(1)
 * Stable: Yes
 */

import { STEP_TYPES, sortedAllStep } from "../animation.js";

/**
 * @param {number[]} inputArr
 * @param {{ recordSteps?: boolean }} [options] - see bubble.js for rationale.
 */
export function insertionSort(inputArr, { recordSteps = true } = {}) {
  const arr = inputArr.slice();
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  const stats = () => ({ comparisons, swaps });

  if (recordSteps && n > 0) {
    steps.push({ type: STEP_TYPES.SORTED, indices: [0], note: "A single element is trivially sorted", stats: stats() });
  }

  for (let i = 1; i < n; i++) {
    let j = i;
    if (recordSteps) steps.push({ type: STEP_TYPES.PIVOT, indices: [i], note: `Holding a[${i}]=${arr[i]} to insert into the sorted prefix`, stats: stats() });

    while (j > 0) {
      comparisons++;
      if (recordSteps) steps.push({ type: STEP_TYPES.COMPARE, indices: [j - 1, j], note: `Compare a[${j - 1}] with the held value`, stats: stats() });

      if (arr[j - 1] > arr[j]) {
        [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
        swaps++;
        if (recordSteps) steps.push({ type: STEP_TYPES.SWAP, indices: [j - 1, j], note: `Shift a[${j - 1}] right to make room`, stats: stats() });
        j--;
      } else {
        break;
      }
    }

    if (recordSteps) {
      steps.push({ type: STEP_TYPES.CLEAR, stats: stats() });
      steps.push({
        type: STEP_TYPES.SORTED,
        indices: Array.from({ length: i + 1 }, (_, k) => k),
        note: `Prefix a[0..${i}] is now sorted`,
        stats: stats(),
      });
    }
  }

  if (recordSteps) steps.push({ ...sortedAllStep(n), stats: stats() });

  return { steps, result: arr, comparisons, swaps, recursionDepth: 0 };
}
