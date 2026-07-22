/**
 * merge.js — Merge Sort
 *
 * Classic divide-and-conquer: recursively splits the array in half, sorts
 * each half, then merges the two sorted halves back together using an
 * auxiliary buffer. Merging is visualized via OVERWRITE steps, since values
 * are copied back into the original index range rather than swapped in place.
 *
 * Time:  Best/Avg/Worst O(n log n) — no early exit, but no worst-case blowup either
 * Space: O(n) auxiliary buffer
 * Stable: Yes
 */

import { STEP_TYPES, sortedAllStep } from "../animation.js";

/**
 * @param {number[]} inputArr
 * @param {{ recordSteps?: boolean }} [options] - see bubble.js for rationale.
 */
export function mergeSort(inputArr, { recordSteps = true } = {}) {
  const arr = inputArr.slice();
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let writes = 0; // merge sort has no "swaps" in the classic sense; we track auxiliary writes instead
  let maxDepth = 0;
  const stats = () => ({ comparisons, swaps: writes });

  function merge(lo, mid, hi) {
    const left = arr.slice(lo, mid + 1);
    const right = arr.slice(mid + 1, hi + 1);
    let i = 0;
    let j = 0;
    let k = lo;

    while (i < left.length && j < right.length) {
      comparisons++;
      if (recordSteps) {
        steps.push({
          type: STEP_TYPES.COMPARE,
          indices: [lo + i, mid + 1 + j],
          note: `Compare left[${i}]=${left[i]} with right[${j}]=${right[j]}`,
          stats: stats(),
        });
      }

      if (left[i] <= right[j]) {
        arr[k] = left[i];
        writes++;
        if (recordSteps) steps.push({ type: STEP_TYPES.OVERWRITE, indices: [k], value: left[i], note: `Place ${left[i]} from left half`, stats: stats() });
        i++;
      } else {
        arr[k] = right[j];
        writes++;
        if (recordSteps) steps.push({ type: STEP_TYPES.OVERWRITE, indices: [k], value: right[j], note: `Place ${right[j]} from right half`, stats: stats() });
        j++;
      }
      k++;
    }

    while (i < left.length) {
      arr[k] = left[i];
      writes++;
      if (recordSteps) steps.push({ type: STEP_TYPES.OVERWRITE, indices: [k], value: left[i], note: `Copy remaining left value ${left[i]}`, stats: stats() });
      i++;
      k++;
    }

    while (j < right.length) {
      arr[k] = right[j];
      writes++;
      if (recordSteps) steps.push({ type: STEP_TYPES.OVERWRITE, indices: [k], value: right[j], note: `Copy remaining right value ${right[j]}`, stats: stats() });
      j++;
      k++;
    }
  }

  function sortRange(lo, hi, depth) {
    maxDepth = Math.max(maxDepth, depth);
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    sortRange(lo, mid, depth + 1);
    sortRange(mid + 1, hi, depth + 1);
    merge(lo, mid, hi);
  }

  if (n > 1) sortRange(0, n - 1, 0);
  if (recordSteps) steps.push({ ...sortedAllStep(n), stats: stats() });

  return { steps, result: arr, comparisons, swaps: writes, recursionDepth: maxDepth };
}
