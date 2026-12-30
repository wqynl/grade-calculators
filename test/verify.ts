/**
 * Known-answer tests for grade-calculators.
 * Every assertion was checked by hand against the formula; run with `npm test`.
 */
import {
  courseGradeAfterFinal,
  neededOnFinal,
  bestPossible,
  worstPossible,
  multipartScore,
  pointsPercentage,
  pointsNeeded,
  dropLowestAverage,
  weightedAverage,
  gpaFromCourses,
  semesterGrade,
  pctToLetter,
  pctToGpaPoints,
  letterToPoints,
  letterToPctFloor,
  parseGradeInput,
  cumulativeGpa,
  gpaNeededForTarget,
  cumulativeGpaRange,
  combineGpas,
  gradePointsOnScale,
  weightedToUnweightedRange,
  gpaToPercentBand,
  quarterToSemesterHours,
  LETTER_FLOORS,
} from '../src/grade.ts';
import { wordsPerPage, wordsToPages, pagesToWords } from '../src/words.ts';

let failed = 0;
let passed = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.01) {
  const ok = typeof want === 'number' && typeof got === 'number'
    ? Math.abs(got - want) <= tol
    : got === want;
  if (!ok) {
    failed++;
    console.error(`  not ok - ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
  } else {
    passed++;
    console.log(`  ok - ${name}`);
  }
}

/* --- what do I need on the final (the core formula) --- */
console.log('# neededOnFinal');
eq('hold an 85 with a 30% final', neededOnFinal(85, 85, 30), 85);
eq('85 to 88 with a 30% final', neededOnFinal(85, 88, 30), 95);
eq('85 to 90 with a 30% final — out of reach', neededOnFinal(85, 90, 30), 101.6667);
eq('91 down to a 90 with a 20% final', neededOnFinal(91, 90, 20), 86);
eq('70 to a 60 passing line', neededOnFinal(70, 60, 30), 36.6667);
eq('89.5 to 90 with a 20% final', neededOnFinal(89.5, 90, 20), 92);

/* --- grade after the final --- */
console.log('# courseGradeAfterFinal / best / worst');
eq('85 with an 88 final, 30%', courseGradeAfterFinal(85, 88, 30), 85.9);
eq('78 with a 95 final, 40%', courseGradeAfterFinal(78, 95, 40), 84.8);
eq('88 with a 100 final, 10%', courseGradeAfterFinal(88, 100, 10), 89.2);
eq('best possible from 85, 30% final', bestPossible(85, 30), 89.5);
eq('worst possible from 85, 30% final', worstPossible(85, 30), 59.5);

/* --- multipart final --- */
console.log('# multipartScore');
eq('90 at 60% + 80 at 40%', multipartScore([{ score: 90, weightPct: 60 }, { score: 80, weightPct: 40 }]), 86);

/* --- points-based classes --- */
console.log('# points');
eq('percentage: 382 of 420', pointsPercentage(382, 420), 90.9524);
eq('needed: target 90, 382/420, 100 left', pointsNeeded(90, 382, 420, 100), 86);
eq('needed: target 90, 412/500, 300 left (needs 308 — unreachable)', pointsNeeded(90, 412, 500, 300), 308);

/* --- drop lowest --- */
console.log('# dropLowestAverage');
eq('drop 1 of [85,92,78,90,66]', dropLowestAverage([85, 92, 78, 90, 66], 1), 86.25);
eq('drop 0 keeps the plain average', dropLowestAverage([85, 92, 78], 0), 85);

/* --- weighted gradebook --- */
console.log('# weightedAverage');
eq('complete gradebook', weightedAverage([{ score: 95, weightPct: 20 }, { score: 88, weightPct: 30 }, { score: 84, weightPct: 20 }, { score: 91, weightPct: 30 }]), 89.5);
eq('final not yet graded — remaining weights renormalize', weightedAverage([{ score: 95, weightPct: 20 }, { score: 88, weightPct: 30 }, { score: 84, weightPct: 20 }, { score: null, weightPct: 30 }]), 88.8571);

/* --- GPA from courses --- */
console.log('# gpaFromCourses');
eq('A (3cr) + C (1cr)', gpaFromCourses([{ points: 4, credits: 3 }, { points: 2, credits: 1 }]), 3.5);

/* --- semester grade --- */
console.log('# semesterGrade');
eq('Q1 88, Q2 91, final not graded', semesterGrade([{ name: 'q1', score: 88, weightPct: 40 }, { name: 'q2', score: 91, weightPct: 40 }, { name: 'f', score: null, weightPct: 20 }]), 89.5);
eq('Q1 84, Q2 89, final 100', semesterGrade([{ name: 'q1', score: 84, weightPct: 40 }, { name: 'q2', score: 89, weightPct: 40 }, { name: 'f', score: 100, weightPct: 20 }]), 89.2);

/* --- letter / point conversion --- */
console.log('# letter and point conversion');
eq('90 is an A-', pctToLetter(90), 'A-');
eq('93 is an A', pctToLetter(93), 'A');
eq('86 is a B', pctToLetter(86), 'B');
eq('59.9 is an F', pctToLetter(59.9), 'F');
eq('92 is 3.7', pctToGpaPoints(92), 3.7);
eq('86 is 3.0', pctToGpaPoints(86), 3);
eq('A- is 3.7', letterToPoints('A-'), 3.7);
eq('lowercase b+ is accepted', letterToPoints('b+'), 3.3);
eq('letter floors are the five quick-pick pills', LETTER_FLOORS.length, 5);
eq('floor of B+ is 87', letterToPctFloor('B+'), 87);

/* --- words to pages --- */
console.log('# words to pages');
const D = { font: 'tnr' as const, size: 12 as const, spacing: 'double' as const, handwritten: false };
eq('TNR 12 double-spaced holds 250 words', wordsPerPage(D), 250);
eq('TNR 12 single-spaced holds 500 words', wordsPerPage({ ...D, spacing: 'single' }), 500);
eq('handwritten holds 200 words', wordsPerPage({ ...D, handwritten: true }), 200);
eq('1500 words double-spaced is 6 pages', wordsToPages(1500, D), 6);
eq('500 words double-spaced is 2 pages', wordsToPages(500, D), 2);
eq('5 double-spaced pages is 1250 words', pagesToWords(5, D), 1250);

/* --- cumulative GPA --- */
console.log('# cumulative GPA');
eq('3.2 over 60 credits + A, B+, A- at 3 credits each', cumulativeGpa({ gpa: 3.2, credits: 60 }, [{ points: 4, credits: 3 }, { points: 3.3, credits: 3 }, { points: 3.7, credits: 3 }]), 3.2609);
eq('no prior credits falls back to the term GPA', cumulativeGpa({ gpa: 3.0, credits: 0 }, [{ points: 4, credits: 3 }, { points: 3, credits: 3 }]), 3.5);
eq('prior credits but no new courses returns null', cumulativeGpa({ gpa: 3.0, credits: 60 }, []), null);
eq('LSAC 4.33-scale term', cumulativeGpa({ gpa: 3.4, credits: 90 }, [{ points: 4.33, credits: 3 }, { points: 4, credits: 3 }, { points: 3.33, credits: 3 }]), 3.4442);
eq('3.0 over 60cr needs 4.0 to reach 3.2 with 15cr', gpaNeededForTarget({ gpa: 3.0, credits: 60 }, 15, 3.2), 4.0);
eq('3.0 over 60cr needs 5.5 for 3.5 — unreachable', gpaNeededForTarget({ gpa: 3.0, credits: 60 }, 15, 3.5), 5.5);
eq('already at target needs only to hold', gpaNeededForTarget({ gpa: 3.5, credits: 90 }, 15, 3.5), 3.5);
eq('3.8 over 90cr needs 2.4 to land at 3.6', gpaNeededForTarget({ gpa: 3.8, credits: 90 }, 15, 3.6), 2.4);
eq('zero new credits returns null', gpaNeededForTarget({ gpa: 3.0, credits: 60 }, 0, 3.2), null);
const rg = cumulativeGpaRange({ gpa: 3.2, credits: 60 }, 15, 4.0);
eq('range ceiling with a perfect term', rg?.best, 3.36);
eq('range floor with a zero term', rg?.worst, 2.56);
eq('combine 3.0/30cr + 3.8/60cr', combineGpas([{ gpa: 3.0, credits: 30 }, { gpa: 3.8, credits: 60 }]), 3.5333);

/* --- parsing grade input, with and without a school-specific scale --- */
console.log('# parseGradeInput');
const UW_SCALE: Record<string, number> = { '4.0': 4, '3.9': 3.9, '3.8': 3.8, '3.7': 3.7 };
const MSU_SCALE: Record<string, number> = { '4.0': 4, '3.5': 3.5, '3.0': 3 };
const UT_SCALE: Record<string, number> = { A: 4, 'A-': 3.67, 'B+': 3.33, B: 3, F: 0 };
const UMICH_SCALE: Record<string, number> = { 'A+': 4, A: 4, 'A-': 3.7, E: 0 };
const UMD_SCALE: Record<string, number> = { A: 4, 'A-': 3.7, XF: 0 };
eq('numeric 3.7 on a numeric scale', parseGradeInput('3.7', UW_SCALE), 3.7);
eq('numeric 4.0 on a numeric scale', parseGradeInput('4.0', MSU_SCALE), 4);
eq('92 on a letter-plus scale resolves to A-', parseGradeInput('92', UT_SCALE), 3.67);
eq('A+ on a scale that caps at 4.0', parseGradeInput('A+', UMICH_SCALE), 4);
eq('XF is a failing grade at UMD', parseGradeInput('XF', UMD_SCALE), 0);
eq('b+ with no scale', parseGradeInput('b+'), 3.3);
eq('empty string returns null', parseGradeInput(''), null);
eq('unknown letter returns null', parseGradeInput('Z'), null);
eq('92 with no scale resolves to A-', parseGradeInput('92'), 3.7);

/* --- GPA scale conversion --- */
console.log('# scale conversion');
eq('A+ on a 4.3 scale', gradePointsOnScale('A+', 'std43'), 4.3);
eq('A+ on a 4.0 scale', gradePointsOnScale('A+', 'std'), 4.0);
eq('B with a +1.0 weighted bonus', gradePointsOnScale('B', 'w10'), 4.0);
eq('B with a +0.5 weighted bonus', gradePointsOnScale('B', 'w05'), 3.5);
eq('A- on a plain (no plus/minus) scale', gradePointsOnScale('A-', 'plain'), 4.0);
eq('F never gets a weighted bonus', gradePointsOnScale('F', 'w10'), 0);
eq('malformed letter returns null', gradePointsOnScale('AB', 'std43'), null);
eq('weighted 4.5 (+1.0 bonus) maps to 3.5-4.0 unweighted', JSON.stringify(weightedToUnweightedRange(4.5, 1.0)), JSON.stringify({ min: 3.5, max: 4.0 }));
eq('weighted 3.0 (+1.0 bonus) maps to 2.0-3.0', JSON.stringify(weightedToUnweightedRange(3.0, 1.0)), JSON.stringify({ min: 2.0, max: 3.0 }));
eq('weighted 2.0 (+0.5 bonus) maps to 1.5-2.0', JSON.stringify(weightedToUnweightedRange(2.0, 0.5)), JSON.stringify({ min: 1.5, max: 2.0 }));
eq('3.45 sits in the B+ band (87-89)', JSON.stringify(gpaToPercentBand(3.45)), JSON.stringify({ letter: 'B+', min: 87, max: 89 }));
eq('4.0 sits in the A band (93-100)', JSON.stringify(gpaToPercentBand(4.0)), JSON.stringify({ letter: 'A', min: 93, max: 100 }));
eq('2.0 sits in the C band (73-76)', JSON.stringify(gpaToPercentBand(2.0)), JSON.stringify({ letter: 'C', min: 73, max: 76 }));
eq('4.5 is off the unweighted scale', gpaToPercentBand(4.5), null);
eq('negative GPA returns null', gpaToPercentBand(-1), null);
eq('45 quarter hours is 30.15 semester hours', quarterToSemesterHours(45), 30.15);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
