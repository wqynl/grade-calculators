/**
 * 成绩计算引擎——纯函数、无副作用，全站所有计算器共用。
 * 数学基准：美国中学/大学通行的加权平均体系。
 */

/** 百分比 → 字母成绩（常见 10 分制，A+ 从 97 起） */
export function pctToLetter(pct: number): string {
  if (pct >= 97) return 'A+';
  if (pct >= 93) return 'A';
  if (pct >= 90) return 'A-';
  if (pct >= 87) return 'B+';
  if (pct >= 83) return 'B';
  if (pct >= 80) return 'B-';
  if (pct >= 77) return 'C+';
  if (pct >= 73) return 'C';
  if (pct >= 70) return 'C-';
  if (pct >= 67) return 'D+';
  if (pct >= 63) return 'D';
  if (pct >= 60) return 'D-';
  return 'F';
}

/** 百分比 → 4.0 绩点（unweighted，与 pctToLetter 同区间） */
export function pctToGpaPoints(pct: number): number {
  if (pct >= 93) return 4.0;
  if (pct >= 90) return 3.7;
  if (pct >= 87) return 3.3;
  if (pct >= 83) return 3.0;
  if (pct >= 80) return 2.7;
  if (pct >= 77) return 2.3;
  if (pct >= 73) return 2.0;
  if (pct >= 70) return 1.7;
  if (pct >= 67) return 1.3;
  if (pct >= 63) return 1.0;
  if (pct >= 60) return 0.7;
  return 0.0;
}

/** 字母成绩 → 4.0 绩点（unweighted 标准表） */
export function letterToPoints(letter: string): number | null {
  const table: Record<string, number> = {
    'A+': 4.0, A: 4.0, 'A-': 3.7,
    'B+': 3.3, B: 3.0, 'B-': 2.7,
    'C+': 2.3, C: 2.0, 'C-': 1.7,
    'D+': 1.3, D: 1.0, 'D-': 0.7,
    F: 0.0,
    // 2026-10-31：E 按 failing 处理（=F 的 0.0）——密歇根系/佛州系等校用 E 代替 F，
    // 通用计算器此前报"读不懂"（用户实测两页行为不一致）；0 分数学等价，静默接受
    E: 0.0,
  };
  const key = letter.trim().toUpperCase();
  return key in table ? table[key] : null;
}

/** 档位下限表（G3 分档行 + G2 字母输入共用同一处定义——阈值与 pctToLetter 严格同源，
    两处漂移会让速查表、结果瓦片、FAQ 三处数字打架，见竞品审计实施约束）。
    只放 5 个主档：分档行与快捷药丸的粒度，A−/B− 等"半档"不在 tier 行里（pctToLetter 照常识别）。 */
export const LETTER_FLOORS: Array<{ letter: string; floor: number }> = [
  { letter: 'A', floor: 93 },
  { letter: 'A-', floor: 90 },
  { letter: 'B+', floor: 87 },
  { letter: 'B', floor: 83 },
  { letter: 'C', floor: 73 },
];

/** 字母成绩 → 档位下限百分比（G2：目标可填字母）。完整 13 档都接受，
    阈值与 pctToLetter 同源（A+ 97 / A 93 / A− 90 / B+ 87 / B 83 / B− 80 / C+ 77 / C 73 / C− 70 / D+ 67 / D 63 / D− 60 / F 0）。
    大小写不敏感；无法识别返回 null（调用方保持上一次结果，不猜）。 */
export function letterToPctFloor(letter: string): number | null {
  const table: Record<string, number> = {
    'A+': 97, A: 93, 'A-': 90,
    'B+': 87, B: 83, 'B-': 80,
    'C+': 77, C: 73, 'C-': 70,
    'D+': 67, D: 63, 'D-': 60,
    F: 0, E: 0,
  };
  const key = letter.trim().toUpperCase();
  return key in table ? table[key] : null;
}

/**
 * 模式 1（考完算总分）：已知考前的当前成绩、期末得分、期末权重，
 * 求课程最终成绩。
 * 公式：final = current × (1 − w) + exam × w
 */
export function courseGradeAfterFinal(current: number, examScore: number, finalWeightPct: number): number {
  const w = finalWeightPct / 100;
  return current * (1 - w) + examScore * w;
}

/**
 * 模式 2（核心场景）：期末要考多少才能达到目标成绩。
 * 公式：needed = (desired − current × (1 − w)) / w
 */
export function neededOnFinal(current: number, desired: number, finalWeightPct: number): number {
  const w = finalWeightPct / 100;
  return (desired - current * (1 - w)) / w;
}

/** 即使期末满分也够不到 desired 时的「最好可能成绩」 */
export function bestPossible(current: number, finalWeightPct: number): number {
  return courseGradeAfterFinal(current, 100, finalWeightPct);
}

/** 期末 0 分时的「保底成绩」 */
export function worstPossible(current: number, finalWeightPct: number): number {
  return courseGradeAfterFinal(current, 0, finalWeightPct);
}

/** 模式 3（多部分期末）：各部分按权重合成期末总分 */
export function multipartScore(parts: { score: number; weightPct: number }[]): number | null {
  const totalW = parts.reduce((s, p) => s + p.weightPct, 0);
  // 防御：权重和为 NaN/0/负数时宁可无结果，也不能输出 NaN
  if (parts.length === 0 || !Number.isFinite(totalW) || totalW <= 0) return null;
  return parts.reduce((s, p) => s + p.score * (p.weightPct / totalW), 0);
}

/** 模式 4（点数制）：当前百分比 */
export function pointsPercentage(earned: number, totalSoFar: number): number | null {
  if (totalSoFar <= 0) return null;
  return (earned / totalSoFar) * 100;
}

/** 模式 4（点数制）：要达到目标百分比，剩余点数中需要拿到多少 */
export function pointsNeeded(targetPct: number, earned: number, totalSoFar: number, remaining: number): number {
  const grandTotal = totalSoFar + remaining;
  return (targetPct / 100) * grandTotal - earned;
}

/** 模式 5（drop lowest）：去掉最低 n 个分数后的平均分 */
export function dropLowestAverage(scores: number[], dropCount: number): number | null {
  if (scores.length - dropCount <= 0) return null;
  const sorted = [...scores].sort((a, b) => a - b);
  const kept = sorted.slice(dropCount);
  return kept.reduce((s, x) => s + x, 0) / kept.length;
}

/**
 * 模式 6（分类加权 / semester）：多类别加权总分。
 * score 为 null 的类别（成绩未出）按剩余权重归一化忽略，
 * 这样「只填了部分类别」也能给出当前加权分。
 */
export function weightedAverage(
  categories: { score: number | null; weightPct: number }[],
): number | null {
  const scored = categories.filter((c) => c.score !== null && Number.isFinite(c.weightPct) && c.weightPct > 0);
  const totalW = scored.reduce((s, c) => s + c.weightPct, 0);
  if (scored.length === 0 || totalW <= 0) return null;
  return scored.reduce((s, c) => s + (c.score as number) * (c.weightPct / totalW), 0);
}

/** GPA：按学分加权的绩点平均 */
export function gpaFromCourses(courses: { points: number; credits: number }[]): number | null {
  const totalCredits = courses.reduce((s, c) => s + c.credits, 0);
  if (courses.length === 0 || totalCredits <= 0) return null;
  return courses.reduce((s, c) => s + c.points * c.credits, 0) / totalCredits;
}

/** 学期合成（semester grade）：如 Q1 40% + Q2 40% + Final 20%，权重自动归一 */
export function semesterGrade(parts: { name: string; score: number | null; weightPct: number }[]): number | null {
  return weightedAverage(parts);
}

/* ===================== 累计 GPA（2026-11-24 GPA 工具矩阵） ===================== */

/** 一段已完成的学业记录：GPA + 已获得的 GPA 学分 */
export interface GpaRecord { gpa: number; credits: number }

/**
 * 成绩输入解析（组件共用）：有本校 scale 时先查精确键——修复 UW/MSU 纯数字 scale
 * （键是 "4.0"/"3.9"/"3.5"）此前被当成百分比路径处理、返回 null 的 bug。
 * 键查不到再走字母 → 百分比（百分比先转标准字母再查本校表）。
 */
export function parseGradeInput(v: string, scale?: Record<string, number>): number | null {
  const s = v.trim();
  if (!s) return null;
  if (scale) {
    const k = s.toUpperCase();
    if (k in scale) return scale[k];
  }
  if (/^[a-zA-Z][+-]?$/.test(s) || /^[A-Z]{1,2}$/.test(s.toUpperCase())) {
    if (scale) return scale[s.toUpperCase()] ?? null;
    return letterToPoints(s);
  }
  const n = Number(s);
  if (Number.isFinite(n) && n >= 0 && n <= 150) {
    if (scale) return scale[pctToLetter(n)] ?? null;
    return pctToGpaPoints(n);
  }
  return null;
}

/**
 * 新累计 GPA：先前累计 + 本学期课程 → 新累计。
 * prior.credits = 0 视为无先前记录，返回本学期 GPA；无课程且先前有学分 → null。
 */
export function cumulativeGpa(prior: GpaRecord, courses: { points: number; credits: number }[]): number | null {
  const termCredits = courses.reduce((s, c) => s + c.credits, 0);
  const termPoints = courses.reduce((s, c) => s + c.points * c.credits, 0);
  const totalCredits = prior.credits + termCredits;
  if (!Number.isFinite(totalCredits) || totalCredits <= 0) return null;
  if (courses.length === 0 && prior.credits > 0) return null;
  return (prior.gpa * prior.credits + termPoints) / totalCredits;
}

/** 要在 newCredits 门新课上达到 target 累计，本学期需要的 GPA。可能超上限，由调用方标注"不可达"。 */
export function gpaNeededForTarget(prior: GpaRecord, newCredits: number, target: number): number | null {
  if (!Number.isFinite(newCredits) || newCredits <= 0) return null;
  const total = prior.credits + newCredits;
  return (target * total - prior.gpa * prior.credits) / newCredits;
}

/** 新学分修完后累计 GPA 的最好/最坏情形（上限 maxPoints，下限 0）。 */
export function cumulativeGpaRange(prior: GpaRecord, newCredits: number, maxPoints: number): { best: number; worst: number } {
  const total = prior.credits + newCredits;
  const base = prior.gpa * prior.credits;
  return {
    best: (base + maxPoints * newCredits) / total,
    worst: base / total,
  };
}

/** 合并多段记录（转学/多校）：学分加权。 */
export function combineGpas(records: GpaRecord[]): number | null {
  const total = records.reduce((s, r) => s + r.credits, 0);
  if (records.length === 0 || total <= 0) return null;
  return records.reduce((s, r) => s + r.gpa * r.credits, 0) / total;
}

/* ===================== GPA scale 换算（/gpa-converter/） ===================== */

export type GpaSystem = 'std' | 'std43' | 'w10' | 'w05' | 'plain';

/** 字母在某命名系统下的绩点。字母不在该系统 → null（如 'AB' 在 std43）。 */
export function gradePointsOnScale(letter: string, system: GpaSystem): number | null {
  const L = letter.trim().toUpperCase();
  const base = letterToPoints(L);
  if (base === null) return null;
  if (system === 'plain') {
    // 无 ±：基字母取整点（A 4 / B 3 / C 2 / D 1 / F 0）
    const m: Record<string, number> = { A: 4, B: 3, C: 2, D: 1, F: 0, E: 0 };
    return m[L[0]] ?? null;
  }
  const bonus = system === 'w10' ? 1 : system === 'w05' ? 0.5 : 0;
  if (system === 'std43' && L === 'A+') return 4.3;
  if (L === 'F' || L === 'E') return 0;
  return base + bonus;
}

/** 加权 GPA 数字无法精确反推非加权：给出诚实区间 [gpa − bonus, min(gpa, 4.0)]。 */
export function weightedToUnweightedRange(gpa: number, bonus: number): { min: number; max: number } | null {
  if (!Number.isFinite(gpa) || !Number.isFinite(bonus) || bonus <= 0) return null;
  const min = Math.max(0, gpa - bonus);
  const max = Math.min(gpa, 4.0);
  if (min > max) return null;
  return { min, max };
}

/** GPA 数字落在哪个字母带（4.0 标准表）：不大于 points 的最大表值。超出 [0,4] → null。 */
export function gpaToPercentBand(points: number): { letter: string; min: number; max: number } | null {
  if (!Number.isFinite(points) || points < 0 || points > 4.0) return null;
  const table: [string, number][] = [
    ['A', 4.0], ['A-', 3.7], ['B+', 3.3], ['B', 3.0], ['B-', 2.7],
    ['C+', 2.3], ['C', 2.0], ['C-', 1.7], ['D+', 1.3], ['D', 1.0], ['D-', 0.7], ['F', 0.0],
  ];
  const bands: Record<string, [number, number]> = {
    'A+': [97, 100], A: [93, 100], 'A-': [90, 92], 'B+': [87, 89], B: [83, 86], 'B-': [80, 82],
    'C+': [77, 79], C: [73, 76], 'C-': [70, 72], 'D+': [67, 69], D: [63, 66], 'D-': [60, 62], F: [0, 59],
  };
  const hit = table.find(([, p]) => points >= p);
  if (!hit) return null;
  const b = bands[hit[0]];
  return { letter: hit[0], min: b[0], max: b[1] };
}

/** LSAC 口径：quarter 学时 → semester 学时（官方：× .67）。 */
export function quarterToSemesterHours(q: number): number {
  return Math.round(q * 0.67 * 100) / 100;
}
