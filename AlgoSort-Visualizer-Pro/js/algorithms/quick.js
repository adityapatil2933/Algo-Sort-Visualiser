/**
 * quick.js — Quick Sort
 *
 * Divide-and-conquer using in-place partitioning (Lomuto scheme, last
 * element as pivot): every element less than the pivot is moved to its
 * left, then the pivot is dropped into the gap — which is now its final
 * sorted position — and the two sides are recursively sorted.
 *
 * Time:  Best/Avg O(n log n)  |  Worst O(n^2) (already-sorted/reversed input
 *        with a naive last-element pivot — the "Reversed" distribution in
 *        this app deliberately demonstrates this)
 * Space: O(log n) recursion stack (in-place partitioning)
 * Stable: No
 */

import { STEP_TYPES, sortedAllStep } from "../animation.js";

/**
 * @param {number[]} inputArr
 * @param {{ recordSteps?: boolean }} [options] - see bubble.js for rationale.
 */
export function quickSort(inputArr, { recordSteps = true } = {}) {
  const arr = inputArr.slice();
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let maxDepth = 0;
  const stats = () => ({ comparisons, swaps });

  function partition(lo, hi) {
    const pivotValue = arr[hi];
    if (recordSteps) steps.push({ type: STEP_TYPES.PIVOT, indices: [hi], note: `Pivot chosen: a[${hi}]=${pivotValue}`, stats: stats() });

    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      comparisons++;
      if (recordSteps) steps.push({ type: STEP_TYPES.COMPARE, indices: [j, hi], note: `Compare a[${j}] with pivot`, stats: stats() });

      if (arr[j] < pivotValue) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          if (recordSteps) steps.push({ type: STEP_TYPES.SWAP, indices: [i, j], note: `Move a[${j}] into the "less than pivot" region`, stats: stats() });
        }
      }
    }

    if (i + 1 !== hi) {
      [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
      swaps++;
      if (recordSteps) steps.push({ type: STEP_TYPES.SWAP, indices: [i + 1, hi], note: "Drop pivot into its final sorted position", stats: stats() });
    }

    if (recordSteps) {
      steps.push({ type: STEP_TYPES.CLEAR, stats: stats() });
      steps.push({ type: STEP_TYPES.SORTED, indices: [i + 1], note: `Pivot value now permanently at index ${i + 1}`, stats: stats() });
    }
    return i + 1;
  }

  function sortRange(lo, hi, depth) {
    maxDepth = Math.max(maxDepth, depth);
    if (lo < hi) {
      const p = partition(lo, hi);
      sortRange(lo, p - 1, depth + 1);
      sortRange(p + 1, hi, depth + 1);
    } else if (lo === hi && recordSteps) {
      steps.push({ type: STEP_TYPES.SORTED, indices: [lo], stats: stats() });
    }
  }

  if (n > 0) sortRange(0, n - 1, 0);
  if (recordSteps) steps.push({ ...sortedAllStep(n), stats: stats() });

  return { steps, result: arr, comparisons, swaps, recursionDepth: maxDepth };
}
