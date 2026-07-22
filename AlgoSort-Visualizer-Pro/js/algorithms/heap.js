/**
 * heap.js — Heap Sort
 *
 * Phase 1: build a max-heap from the array in place (bottom-up heapify).
 * Phase 2: repeatedly swap the root (current max) with the last element
 * of the unsorted region, shrink that region, and re-heapify the root.
 *
 * Time:  Best/Avg/Worst O(n log n) — very consistent, no bad input shape
 * Space: O(1) — sorts in place, only recursion stack for heapify (O(log n))
 * Stable: No
 */

import { STEP_TYPES, sortedAllStep } from "../animation.js";

/**
 * @param {number[]} inputArr
 * @param {{ recordSteps?: boolean }} [options] - see bubble.js for rationale.
 */
export function heapSort(inputArr, { recordSteps = true } = {}) {
  const arr = inputArr.slice();
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let maxDepth = 0;
  const stats = () => ({ comparisons, swaps });

  function heapify(size, root, depth) {
    maxDepth = Math.max(maxDepth, depth);
    let largest = root;
    const left = 2 * root + 1;
    const right = 2 * root + 2;

    if (left < size) {
      comparisons++;
      if (recordSteps) steps.push({ type: STEP_TYPES.COMPARE, indices: [left, largest], note: `Compare left child a[${left}] with a[${largest}]`, stats: stats() });
      if (arr[left] > arr[largest]) largest = left;
    }

    if (right < size) {
      comparisons++;
      if (recordSteps) steps.push({ type: STEP_TYPES.COMPARE, indices: [right, largest], note: `Compare right child a[${right}] with a[${largest}]`, stats: stats() });
      if (arr[right] > arr[largest]) largest = right;
    }

    if (largest !== root) {
      [arr[root], arr[largest]] = [arr[largest], arr[root]];
      swaps++;
      if (recordSteps) steps.push({ type: STEP_TYPES.SWAP, indices: [root, largest], note: "Sift down: swap parent with larger child", stats: stats() });
      heapify(size, largest, depth + 1);
    }
  }

  // Build max-heap: start from the last non-leaf node, heapify each up to the root.
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(n, i, 0);
  }

  // Repeatedly extract the max (root) into the sorted tail of the array.
  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    swaps++;
    if (recordSteps) {
      steps.push({ type: STEP_TYPES.SWAP, indices: [0, end], note: `Move max element to its final position ${end}`, stats: stats() });
      steps.push({ type: STEP_TYPES.SORTED, indices: [end], stats: stats() });
    }
    heapify(end, 0, 0);
  }

  if (recordSteps) {
    if (n > 0) steps.push({ type: STEP_TYPES.SORTED, indices: [0], stats: stats() });
    steps.push({ ...sortedAllStep(n), stats: stats() });
  }

  return { steps, result: arr, comparisons, swaps, recursionDepth: maxDepth };
}
