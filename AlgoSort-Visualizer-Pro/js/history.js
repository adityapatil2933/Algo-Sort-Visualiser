/**
 * history.js
 * Persists a record of every completed sort (from the Visualizer, Race Mode,
 * and Compare/Benchmark pages) to LocalStorage, and exports it as CSV.
 * Nothing here ever leaves the browser — no network calls, no analytics.
 */

import { readStorage, writeStorage } from "./utils.js";

const HISTORY_KEY = "algosort-history";
const MAX_ENTRIES = 200;

/**
 * @typedef {object} HistoryEntry
 * @property {string} id
 * @property {number} timestamp - ms since epoch
 * @property {"visualizer"|"race"|"benchmark"} source
 * @property {string} algoId
 * @property {string} algoName
 * @property {number} arraySize
 * @property {string} [distribution]
 * @property {number} comparisons
 * @property {number} swaps
 * @property {number} executionTimeMs
 * @property {number} recursionDepth
 * @property {string} [note]
 */

/** Returns all stored history entries, most recent first. */
export function loadHistory() {
  return readStorage(HISTORY_KEY, []);
}

/** Adds a new entry to the front of history, trimming to MAX_ENTRIES. */
export function addHistoryEntry(entry) {
  const entries = loadHistory();
  const full = {
    id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
    ...entry,
  };
  entries.unshift(full);
  const trimmed = entries.slice(0, MAX_ENTRIES);
  writeStorage(HISTORY_KEY, trimmed);
  return trimmed;
}

/** Wipes all stored history. */
export function clearHistory() {
  writeStorage(HISTORY_KEY, []);
}

const CSV_HEADERS = [
  "Timestamp",
  "Source",
  "Algorithm",
  "Array Size",
  "Distribution",
  "Comparisons",
  "Swaps",
  "Execution Time (ms)",
  "Recursion Depth",
  "Note",
];

function csvEscape(value) {
  const str = String(value ?? "");
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

/** Serializes an array of history entries into a CSV string. */
export function historyToCSV(entries) {
  const rows = entries.map((e) => [
    new Date(e.timestamp).toISOString(),
    e.source,
    e.algoName,
    e.arraySize,
    e.distribution ?? "",
    e.comparisons,
    e.swaps,
    typeof e.executionTimeMs === "number" ? e.executionTimeMs.toFixed(3) : "",
    e.recursionDepth > 0 ? e.recursionDepth : "Iterative",
    e.note ?? "",
  ]);
  return [CSV_HEADERS, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
}

/** Triggers a browser download of the given CSV content. */
export function downloadCSV(filename, csvContent) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
