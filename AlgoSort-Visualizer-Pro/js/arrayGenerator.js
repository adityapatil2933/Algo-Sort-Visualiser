/**
 * arrayGenerator.js
 * Produces the raw integer arrays fed into the visualizer / algorithms.
 * Kept fully decoupled from rendering — algorithms and animation code only
 * ever see plain arrays of numbers.
 */

import { randomInt } from "./utils.js";

export const DISTRIBUTIONS = ["random", "nearly-sorted", "reversed", "few-unique"];

const MIN_VALUE = 5;
const MAX_VALUE = 100;

/**
 * Generates an array of `size` integers in [MIN_VALUE, MAX_VALUE] following
 * the requested distribution shape.
 */
export function generateArray(size, distribution = "random") {
  switch (distribution) {
    case "nearly-sorted":
      return nearlySorted(size);
    case "reversed":
      return reversed(size);
    case "few-unique":
      return fewUnique(size);
    case "random":
    default:
      return random(size);
  }
}

function baseSortedRamp(size) {
  // Evenly spread values across the value range so bar heights are legible
  // at any array size, then we shuffle/perturb depending on distribution.
  const arr = [];
  for (let i = 0; i < size; i++) {
    const t = size === 1 ? 0 : i / (size - 1);
    arr.push(Math.round(MIN_VALUE + t * (MAX_VALUE - MIN_VALUE)));
  }
  return arr;
}

function random(size) {
  const arr = baseSortedRamp(size);
  // Fisher-Yates shuffle
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function reversed(size) {
  return baseSortedRamp(size).reverse();
}

function nearlySorted(size) {
  const arr = baseSortedRamp(size);
  // Perform a small number of local swaps (~8% of length, min 1) to keep it
  // "nearly" sorted rather than fully random.
  const swaps = Math.max(1, Math.round(size * 0.08));
  for (let s = 0; s < swaps; s++) {
    const i = randomInt(0, arr.length - 1);
    const j = clampIndex(i + randomInt(-2, 2), arr.length);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fewUnique(size) {
  const uniqueCount = Math.max(2, Math.min(6, Math.round(size / 8)));
  const values = [];
  for (let i = 0; i < uniqueCount; i++) {
    const t = uniqueCount === 1 ? 0 : i / (uniqueCount - 1);
    values.push(Math.round(MIN_VALUE + t * (MAX_VALUE - MIN_VALUE)));
  }
  const arr = [];
  for (let i = 0; i < size; i++) {
    arr.push(values[randomInt(0, values.length - 1)]);
  }
  return arr;
}

function clampIndex(i, length) {
  if (i < 0) return 0;
  if (i > length - 1) return length - 1;
  return i;
}

/** Deep-clones an array (used to snapshot "original" state for Reset). */
export function cloneArray(arr) {
  return arr.slice();
}
