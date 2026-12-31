# grade-calculators

Pure, dependency-free grade and GPA math for US high school and college.

30 exported functions covering the questions students actually ask: *what do I need on my final*, *what's my grade if I score X*, *what's my GPA after this semester*, *is my target still reachable*. Every function is pure, synchronous, and returns `null` instead of throwing when the inputs can't produce a meaningful answer.

```bash
npm install github:wqynl/grade-calculators
```

```ts
import { neededOnFinal, bestPossible, worstPossible, pctToLetter } from 'grade-calculators';

neededOnFinal(85, 90, 30);   // 101.67 — a 90 needs 101.67%, so it's out of reach
bestPossible(85, 30);        // 89.5   — even a perfect final tops out here
worstPossible(85, 30);       // 59.5   — and a zero lands here
pctToLetter(89.5);           // 'B+'
```

## Why this exists

Grade calculators look trivial until you handle the real cases: ungraded categories that must renormalize, plus/minus letter scales that vary by school, weighted GPAs that can't be converted back to a single number, and gradebook portals that quietly count an untaken final as a zero. This package is the engine behind [finalsolver.com](https://finalsolver.com) — 280 pages of grade and GPA tools covering 129 US universities — extracted so you don't have to re-derive it.

## Install

```bash
npm install github:wqynl/grade-calculators
```

Installed straight from GitHub — this package is not published to npm. No dependencies. Ships TypeScript source; run it through your bundler or Node's `--experimental-strip-types`.

## API

### The final exam question

| Function | What it answers |
|---|---|
| `neededOnFinal(current, desired, finalWeightPct)` | The score you need on the final to land at `desired`. Values over 100 mean the target is unreachable. |
| `courseGradeAfterFinal(current, examScore, finalWeightPct)` | Your overall grade given a specific final-exam score. |
| `bestPossible(current, finalWeightPct)` | Ceiling — scoring 100 on the final. |
| `worstPossible(current, finalWeightPct)` | Floor — scoring 0. |
| `multipartScore(parts)` | A final split into sections (multiple choice + essay, say). |

```ts
neededOnFinal(85, 88, 30);              // 95
courseGradeAfterFinal(85, 88, 30);      // 85.9
bestPossible(85, 30);                   // 89.5
worstPossible(85, 30);                  // 59.5
multipartScore([{ score: 90, weightPct: 60 }, { score: 80, weightPct: 40 }]);  // 86
```

### Gradebook styles

| Function | What it answers |
|---|---|
| `weightedAverage(categories)` | Weighted categories. Pass `score: null` for anything ungraded and the remaining weights renormalize. |
| `pointsPercentage(earned, possibleSoFar)` | Points-based class: earned ÷ possible. |
| `pointsNeeded(targetPct, earned, possibleSoFar, remaining)` | How many of the remaining points you need. |
| `dropLowestAverage(scores, dropCount)` | Average after dropping the N weakest scores. |
| `semesterGrade(parts)` | Quarter/trimester + final assembly. `score: null` omits a part. |

```ts
// Homework 20%, quizzes 30%, tests 20%, final 30% (not yet graded) — weights renormalize
weightedAverage([
  { score: 95, weightPct: 20 },
  { score: 88, weightPct: 30 },
  { score: 84, weightPct: 20 },
  { score: null, weightPct: 30 },
]);  // 88.857

dropLowestAverage([85, 92, 78, 90, 66], 1);  // 86.25
```

### GPA

| Function | What it answers |
|---|---|
| `gpaFromCourses(courses)` | Credit-weighted GPA from `{ points, credits }[]`. |
| `cumulativeGpa(prior, courses)` | Cumulative GPA after a new term. |
| `gpaNeededForTarget(prior, newCredits, target)` | The term GPA needed to reach a target cumulative. |
| `cumulativeGpaRange(prior, newCredits, maxPoints)` | Best and worst cumulative outcomes for a coming term. |
| `combineGpas(records)` | Merge several GPA records (transfer credit, multiple institutions). |
| `quarterToSemesterHours(q)` | Quarter hours → semester hours. |

```ts
cumulativeGpa({ gpa: 3.2, credits: 60 }, [
  { points: 4, credits: 3 },
  { points: 3.3, credits: 3 },
  { points: 3.7, credits: 3 },
]);  // 3.2609 — two GPAs never simply average

gpaNeededForTarget({ gpa: 3.0, credits: 60 }, 15, 3.5);  // 5.5 — unreachable
cumulativeGpaRange({ gpa: 3.2, credits: 60 }, 15, 4.0);  // { best: 3.36, worst: 2.56 }
```

### Letter and scale conversion

| Function | What it answers |
|---|---|
| `pctToLetter(pct)` | Percentage → letter on the common ± scale (A+ from 97). |
| `pctToGpaPoints(pct)` | Percentage → 4.0-scale points. |
| `letterToPoints(letter)` | Letter → points, case-insensitive. |
| `letterToPctFloor(letter)` | Letter → the lowest percentage in that band. |
| `parseGradeInput(value, scale?)` | Accepts `"B+"`, `"b+"`, `"92"`, `"3.7"` — with an optional school-specific scale. |
| `gradePointsOnScale(letter, system)` | Points on one of five systems: `std` (4.0), `std43` (4.3), `w10` (+1.0 honors), `w05` (+0.5), `plain` (no ±). |
| `weightedToUnweightedRange(gpa, bonus)` | A weighted GPA maps to a *range* of unweighted values, never one number. |
| `gpaToPercentBand(points)` | Points → `{ letter, min, max }` percentage band. |

```ts
parseGradeInput('b+');                                    // 3.3
parseGradeInput('92', { A: 4, 'A-': 3.67, B: 3 });        // 3.67
gradePointsOnScale('B', 'w10');                           // 4.0
weightedToUnweightedRange(4.5, 1.0);                      // { min: 3.5, max: 4.0 }
gpaToPercentBand(3.45);                                   // { letter: 'B+', min: 87, max: 89 }
```

### Words ↔ pages

| Function | What it answers |
|---|---|
| `wordsPerPage(params)` | Words per page for a font/size/spacing combination. |
| `wordsToPages(words, params)` | Word count → page count. |
| `pagesToWords(pages, params)` | Page count → word count. |

```ts
const params = { font: 'tnr', size: 12, spacing: 'double', handwritten: false };

wordsPerPage(params);     // 250 — the standard academic default
wordsToPages(1500, params); // 6
pagesToWords(5, params);    // 1250
```

## Conventions

- **Percentages are 0-100**, weights are percentage points (`25` means 25%), not fractions.
- **`null` means "no meaningful answer"** — division by zero, empty input, unparseable grade string. Callers render an inline message rather than catching an exception.
- **Nothing is rounded internally.** Format at the edge; the engine stays exact.
- **Letters are case-insensitive** everywhere (`'b+'` and `'B+'` both work).

## Testing

```bash
npm test
```

75 known-answer tests. Every assertion was checked by hand against the formula.

## License

MIT © 2026 [FinalSolver](https://finalsolver.com)
