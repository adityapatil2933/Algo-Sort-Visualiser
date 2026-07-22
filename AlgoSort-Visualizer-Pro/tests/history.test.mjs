/**
 * tests/history.test.mjs
 * Tests historyToCSV() — the only piece of history.js that's pure logic
 * with no LocalStorage/DOM dependency, so it can run in plain Node.
 * (loadHistory/addHistoryEntry/downloadCSV require a browser environment
 * and are covered by manual/E2E testing instead — see README "Testing".)
 *
 * Run with:  node tests/history.test.mjs
 */

import { historyToCSV } from "../js/history.js";

let failures = 0;
function check(condition, message) {
  if (!condition) {
    failures++;
    console.log(`  \u2717 FAIL: ${message}`);
  }
}

console.log("Running AlgoSort Visualizer Pro — history CSV test suite\n");

const entries = [
  {
    timestamp: 1700000000000,
    source: "visualizer",
    algoName: "Quick Sort",
    arraySize: 50,
    distribution: "random",
    comparisons: 120,
    swaps: 45,
    executionTimeMs: 12.345,
    recursionDepth: 6,
    note: "",
  },
  {
    timestamp: 1700000001000,
    source: "race",
    algoName: 'Tricky, "quoted" name',
    arraySize: 30,
    distribution: "reversed",
    comparisons: 900,
    swaps: 30,
    executionTimeMs: 5,
    recursionDepth: 0,
    note: "Won vs Bubble Sort",
  },
];

const csv = historyToCSV(entries);
const lines = csv.split("\n");

check(lines.length === 3, "expected 1 header row + 2 data rows");
check(lines[0].startsWith("Timestamp,Source,Algorithm"), "header row missing or malformed");
check(lines[2].includes('"Tricky, ""quoted"" name"'), "comma/quote in a field was not CSV-escaped correctly");
check(lines[2].includes("Iterative"), "recursionDepth:0 should render as 'Iterative', not '0'");
check(lines[1].includes("6"), "non-zero recursionDepth should render as its number");
check(csv.includes("12.345") || csv.includes("12.345"), "execution time should be formatted with millisecond precision");

// Empty input should still produce just the header row, not throw.
const emptyCsv = historyToCSV([]);
check(emptyCsv.split("\n").length === 1, "empty entries array should produce only the header row");

console.log(failures === 0 ? "\nALL TESTS PASSED \u2714" : "\nTESTS FAILED \u2718");
process.exit(failures === 0 ? 0 : 1);
