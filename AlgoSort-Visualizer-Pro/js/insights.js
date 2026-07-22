/**
 * insights.js
 * Two responsibilities under the "Algorithm Insights" umbrella:
 *
 * 1. ALGORITHM_INSIGHTS — static theory content (how it works, pseudocode,
 *    real-world applications, advantages/disadvantages) for all 6 algorithms,
 *    consumed by the Theory page's accordion.
 *
 * 2. LiveInsightsPanel — turns the `note` field already attached to every
 *    step (since Phase 3) into a scrolling, plain-language log of what the
 *    algorithm is doing right now, shown on the Visualizer page as steps play.
 */

import { STEP_TYPES } from "./animation.js";
import { el } from "./utils.js";

/* ---------------------------------------------------------------------- */
/*  Static theory content                                                 */
/* ---------------------------------------------------------------------- */

export const ALGORITHM_INSIGHTS = {
  bubble: {
    howItWorks:
      "Bubble Sort repeatedly walks through the array, comparing each pair of adjacent elements and swapping them if they're out of order. Each full pass pushes the largest remaining unsorted element to its correct position at the end, the way a bubble rises to the surface.",
    pseudocode: `procedure bubbleSort(A, n)
  for i ← 0 to n - 2
    swapped ← false
    for j ← 0 to n - i - 2
      if A[j] > A[j + 1]
        swap A[j], A[j + 1]
        swapped ← true
    if not swapped
      break   // already sorted — stop early`,
    applications: [
      "Teaching sorting fundamentals and swap-based logic",
      "Checking whether a small or nearly-sorted list is already ordered (a single pass with no swaps proves it)",
      "Situations where code simplicity matters more than performance on tiny datasets",
    ],
    advantages: [
      "Extremely simple to understand and implement",
      "Stable — equal elements keep their original relative order",
      "In-place: O(1) extra memory",
      "Adaptive: runs in O(n) on nearly-sorted input thanks to the early-exit flag",
    ],
    disadvantages: [
      "O(n²) comparisons and swaps in the average and worst case",
      "Noticeably slower than Insertion Sort in practice despite sharing the same complexity class",
      "Not suitable for large datasets",
    ],
  },

  selection: {
    howItWorks:
      "Selection Sort splits the array into a sorted prefix and an unsorted remainder. On every pass it scans the entire remainder to find the minimum element, then swaps it into the next open slot at the front of the sorted prefix.",
    pseudocode: `procedure selectionSort(A, n)
  for i ← 0 to n - 2
    minIdx ← i
    for j ← i + 1 to n - 1
      if A[j] < A[minIdx]
        minIdx ← j
    if minIdx ≠ i
      swap A[i], A[minIdx]`,
    applications: [
      "Situations where writes are far more expensive than comparisons (e.g. flash memory) — it performs at most n-1 swaps total",
      "Small arrays or memory-constrained embedded systems",
      "Teaching invariant-based algorithm design (\"the prefix is always sorted\")",
    ],
    advantages: [
      "In-place: O(1) extra memory",
      "Minimizes the number of swaps — useful when writes are costly",
      "Simple, predictable O(n²) behavior regardless of input order",
    ],
    disadvantages: [
      "Always O(n²) comparisons, even on already-sorted input — no early exit",
      "Not stable in its typical implementation",
      "Outperformed by Insertion Sort in most practical cases",
    ],
  },

  insertion: {
    howItWorks:
      "Insertion Sort builds the final sorted array one element at a time. It takes the next unsorted element and shifts it leftward past every element in the sorted prefix that is greater than it, inserting it into its correct position — much like sorting playing cards in your hand.",
    pseudocode: `procedure insertionSort(A, n)
  for i ← 1 to n - 1
    key ← A[i]
    j ← i - 1
    while j ≥ 0 and A[j] > key
      A[j + 1] ← A[j]
      j ← j - 1
    A[j + 1] ← key`,
    applications: [
      "Sorting small arrays, or as the base case inside hybrid algorithms (Timsort and introsort switch to insertion sort below ~16 elements)",
      "Online sorting — efficiently inserting new elements into an already-sorted list as they arrive",
      "Nearly-sorted data, where it runs close to O(n)",
    ],
    advantages: [
      "Best-case O(n) on already-sorted data",
      "Stable and in-place",
      "Low overhead — fast in practice on small n despite an O(n²) worst case",
      "Online: can sort a stream of incoming elements incrementally",
    ],
    disadvantages: [
      "O(n²) comparisons and shifts on average and worst case",
      "Shifting elements one at a time is costly for large arrays",
      "Not competitive with O(n log n) algorithms at scale",
    ],
  },

  merge: {
    howItWorks:
      "Merge Sort recursively splits the array in half until each piece holds a single element, then merges pairs of sorted pieces back together in order — comparing the fronts of each half and taking the smaller one — until the whole array is one sorted sequence.",
    pseudocode: `procedure mergeSort(A, lo, hi)
  if lo ≥ hi
    return
  mid ← ⌊(lo + hi) / 2⌋
  mergeSort(A, lo, mid)
  mergeSort(A, mid + 1, hi)
  merge(A, lo, mid, hi)

procedure merge(A, lo, mid, hi)
  L ← A[lo..mid],  R ← A[mid+1..hi]
  i ← 0, j ← 0, k ← lo
  while i < |L| and j < |R|
    if L[i] ≤ R[j]:  A[k] ← L[i]; i ← i + 1
    else:            A[k] ← R[j]; j ← j + 1
    k ← k + 1
  copy any remaining elements of L or R into A`,
    applications: [
      "External sorting — sorting datasets too large for memory by merging sorted chunks from disk",
      "Sorting linked lists, where merge sort's sequential access pattern beats quicksort's random access",
      "Any application needing a guaranteed O(n log n) worst case and stability, e.g. stable multi-key sorts",
    ],
    advantages: [
      "Guaranteed O(n log n) in the best, average, and worst case — no bad input shape",
      "Stable — preserves the relative order of equal elements",
      "Highly parallelizable, since the two halves are independent",
      "Well suited to external/disk-based sorting",
    ],
    disadvantages: [
      "O(n) auxiliary space for the merge buffers — not in-place",
      "Slower constant factors than Quick Sort on small in-memory arrays",
      "Extra data movement (copying) compared to in-place algorithms",
    ],
  },

  quick: {
    howItWorks:
      "Quick Sort picks a pivot element and partitions the array so everything smaller than the pivot ends up on its left and everything larger on its right, dropping the pivot into its final sorted position. It then recursively applies the same process to the two partitions.",
    pseudocode: `procedure quickSort(A, lo, hi)
  if lo < hi
    p ← partition(A, lo, hi)
    quickSort(A, lo, p - 1)
    quickSort(A, p + 1, hi)

procedure partition(A, lo, hi)
  pivot ← A[hi]
  i ← lo - 1
  for j ← lo to hi - 1
    if A[j] < pivot
      i ← i + 1
      swap A[i], A[j]
  swap A[i + 1], A[hi]
  return i + 1`,
    applications: [
      "General-purpose in-memory sorting — the default in many standard libraries (often hybridized, e.g. introsort)",
      "Situations needing strong average-case performance with minimal extra memory",
      "Selection problems (the quickselect variant) — finding the k-th smallest element in average O(n)",
    ],
    advantages: [
      "Excellent average-case O(n log n) with small constant factors — often the fastest in practice",
      "In-place: only O(log n) auxiliary stack space",
      "Cache-friendly due to sequential in-place partitioning",
    ],
    disadvantages: [
      "O(n²) worst case on already-sorted/reversed input with a naive fixed pivot (see this app's \"Reversed\" distribution)",
      "Not stable",
      "Production use requires mitigation (randomized or median-of-three pivot selection) to avoid the worst case",
    ],
  },

  heap: {
    howItWorks:
      "Heap Sort first rearranges the array into a max-heap — a binary tree structure where every parent is larger than its children, stored implicitly inside the array. It then repeatedly swaps the root (the current maximum) with the last unsorted element and re-heapifies the shrinking heap.",
    pseudocode: `procedure heapSort(A, n)
  buildMaxHeap(A, n)
  for end ← n - 1 downto 1
    swap A[0], A[end]
    heapify(A, end, 0)

procedure heapify(A, size, root)
  largest ← root
  l ← 2·root + 1,  r ← 2·root + 2
  if l < size and A[l] > A[largest]: largest ← l
  if r < size and A[r] > A[largest]: largest ← r
  if largest ≠ root
    swap A[root], A[largest]
    heapify(A, size, largest)`,
    applications: [
      "Systems needing guaranteed O(n log n) with strictly O(1) extra memory (embedded/real-time systems)",
      "Implementing priority queues — the same heap structure powers heap-based priority queues directly",
      "Situations where worst-case predictability matters more than average-case speed",
    ],
    advantages: [
      "Guaranteed O(n log n) in every case — no worst-case blowup like Quick Sort",
      "In-place: O(1) auxiliary space",
      "Predictable, consistent performance across all input shapes",
    ],
    disadvantages: [
      "Not stable",
      "Poor cache locality — heap operations jump around the array non-sequentially, making it slower in practice than Quick Sort despite a similar Big-O",
      "More complex to implement correctly than the simpler O(n²) algorithms",
    ],
  },
};

/* ---------------------------------------------------------------------- */
/*  Live Insights Panel (Visualizer page)                                 */
/* ---------------------------------------------------------------------- */

const TYPE_LABEL = {
  [STEP_TYPES.COMPARE]: "Compare",
  [STEP_TYPES.SWAP]: "Swap",
  [STEP_TYPES.OVERWRITE]: "Write",
  [STEP_TYPES.PIVOT]: "Pivot",
  [STEP_TYPES.MINMAX]: "Candidate",
  [STEP_TYPES.SORTED]: "Sorted",
  [STEP_TYPES.CLEAR]: "—",
};

const TYPE_BADGE_CLASS = {
  [STEP_TYPES.COMPARE]: "badge-warning",
  [STEP_TYPES.SWAP]: "badge-danger",
  [STEP_TYPES.OVERWRITE]: "badge-danger",
  [STEP_TYPES.PIVOT]: "badge-info",
  [STEP_TYPES.MINMAX]: "badge-info",
  [STEP_TYPES.SORTED]: "badge-success",
  [STEP_TYPES.CLEAR]: "",
};

/**
 * Renders a live, auto-scrolling, plain-language log of algorithm operations
 * as the StepPlayer replays them. Purely presentational — it has no opinion
 * on *when* it's fed steps, app.js wires it to StepPlayer's onStep callback.
 */
export class LiveInsightsPanel {
  /**
   * @param {HTMLElement} logContainer
   * @param {{ maxEntries?: number }} [opts]
   */
  constructor(logContainer, { maxEntries = 60 } = {}) {
    this.container = logContainer;
    this.maxEntries = maxEntries;
    this.entryCount = 0;
  }

  /** Clears the log and shows a neutral placeholder message. */
  reset(message = "Press Play or Step to see a live explanation of each operation here.") {
    this.entryCount = 0;
    if (!this.container) return;
    this.container.innerHTML = "";
    this.container.appendChild(
      el("div", { class: "insight-entry" }, [
        el("span", { class: "insight-step" }, "--"),
        el("span", { class: "text-secondary" }, message),
      ])
    );
  }

  /** Appends a log entry for a single applied step. Skips silent CLEAR steps. */
  addStep(step, cursor) {
    if (!this.container || !step) return;
    if (step.type === STEP_TYPES.CLEAR || !step.note) return;

    // First real entry replaces the placeholder message.
    if (this.entryCount === 0) this.container.innerHTML = "";

    const label = TYPE_LABEL[step.type] || step.type;
    const badgeClass = TYPE_BADGE_CLASS[step.type] || "";

    const entry = el("div", { class: "insight-entry" }, [
      el("span", { class: "insight-step" }, `#${cursor}`),
      el("span", { class: `badge ${badgeClass}`, style: "flex-shrink:0;" }, label),
      el("span", { class: "text-secondary" }, step.note),
    ]);

    this.container.prepend(entry);
    this.entryCount++;

    // Trim old entries so the DOM doesn't grow unbounded on long runs.
    while (this.container.children.length > this.maxEntries) {
      this.container.removeChild(this.container.lastElementChild);
    }
  }
}
