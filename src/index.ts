/**
 * grade-calculators — pure grade and GPA math for US high school and college.
 *
 * Every function is a pure function with no side effects and no dependencies.
 * Percentages are 0-100 numbers; weights are percentage points (25 means 25%).
 * Functions return `null` when the input cannot produce a meaningful answer
 * (division by zero, empty arrays, unparseable grade strings) rather than
 * throwing, so callers can render an inline message instead of crashing.
 *
 * @example
 * ```ts
 * import { neededOnFinal, bestPossible, worstPossible } from 'grade-calculators';
 *
 * neededOnFinal(85, 90, 30);  // 101.67 — the 90 is out of reach
 * bestPossible(85, 30);       // 89.5   — even a perfect final tops out here
 * worstPossible(85, 30);      // 59.5   — and a zero lands here
 * ```
 */

export * from './grade.ts';
export * from './words.ts';
