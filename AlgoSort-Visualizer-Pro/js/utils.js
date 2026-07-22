/**
 * utils.js
 * Small, dependency-free helper functions shared across the app.
 * Keeping these pure and generic avoids duplicated logic in every module.
 */

/** Shorthand querySelector, scoped optionally to a root node. */
export const qs = (selector, root = document) => root.querySelector(selector);

/** Shorthand querySelectorAll returning a real array. */
export const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/** Create a DOM element with attributes/children in one call. */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "html") node.innerHTML = value;
    else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value !== undefined && value !== null) {
      node.setAttribute(key, value);
    }
  }
  for (const child of [].concat(children)) {
    if (child === null || child === undefined) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

/** Debounce a function call by `wait` ms. */
export function debounce(fn, wait = 200) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/** Clamp a number between min and max. */
export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/** Random integer in [min, max] inclusive. */
export const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/** Sleep helper for async animation loops. */
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Format milliseconds into a readable string (e.g. "1.24 ms" / "2.31 s"). */
export function formatDuration(ms) {
  if (ms < 1) return `${(ms * 1000).toFixed(0)} µs`;
  if (ms < 1000) return `${ms.toFixed(2)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

/** Format large numbers with thousands separators. */
export const formatNumber = (num) => new Intl.NumberFormat("en-US").format(num);

/** Format a byte count into a human-readable string (B / KB / MB). */
export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Estimate rough memory footprint (bytes) for auxiliary space, given O(n) class. */
export function estimateMemory(n, spaceComplexity) {
  const bytesPerElement = 8; // assume 64-bit numbers
  switch (spaceComplexity) {
    case "O(1)":
      return bytesPerElement; // constant aux
    case "O(log n)":
      return Math.ceil(Math.log2(Math.max(n, 2))) * bytesPerElement;
    case "O(n)":
      return n * bytesPerElement;
    default:
      return bytesPerElement;
  }
}

/** Simple pub/sub event bus used to decouple modules. */
export class EventBus {
  constructor() {
    this.listeners = new Map();
  }
  on(event, handler) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(handler);
    return () => this.off(event, handler);
  }
  off(event, handler) {
    this.listeners.get(event)?.delete(handler);
  }
  emit(event, payload) {
    this.listeners.get(event)?.forEach((handler) => handler(payload));
  }
}

/** Read a JSON value from localStorage safely. */
export function readStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/** Write a JSON value to localStorage safely. */
export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Escapes HTML-significant characters so text can be safely inserted via innerHTML. */
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Returns the current page's identifier based on the filename, used for nav highlighting. */
export function getCurrentPageId() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  return path.replace(".html", "") || "index";
}

/** Determine relative path prefix depending on whether we're in /pages/ or root. */
export function getBasePrefix() {
  return window.location.pathname.includes("/pages/") ? "../" : "";
}
