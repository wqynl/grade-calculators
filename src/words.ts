/**
 * 字数 ⇄ 页数换算引擎。
 * 基准值来自学术写作通用口径（A4/Letter、标准页边距），
 * 每页词数 = 字体基准 × 字号修正 ÷ 行距系数；手写页固定低密度。
 */

export type FontKey = 'tnr' | 'arial' | 'calibri' | 'georgia' | 'cambria' | 'courier';
export type SpacingKey = 'single' | '1.5' | 'double';

export interface PageParams {
  font: FontKey;
  size: 10 | 11 | 12 | 13 | 14;
  spacing: SpacingKey;
  handwritten: boolean;
}

/** 单倍行距、12pt 下每页词数基准（全站统一口径：TNR 12pt 双倍行距 = 250 词/页）。
 *  2026-11-18 扩展（用户抓出 3 字体不够）：+Georgia（学术衬线，略宽于 TNR）、
 *  +Cambria（Word 默认衬线，近 TNR）、+Courier New（等宽，代码作业场景，占位显著更宽） */
const FONT_BASE: Record<FontKey, number> = {
  tnr: 500,
  arial: 460,
  calibri: 550,
  georgia: 470,
  cambria: 480,
  courier: 380,
};

/** 字号相对 12pt 的密度系数（字号越大每页词越少）。2026-11-18 补 10pt/13pt 档 */
const SIZE_FACTOR: Record<number, number> = {
  10: 1.18,
  11: 1.1,
  12: 1,
  13: 0.92,
  14: 0.85,
};

const SPACING_DIVISOR: Record<SpacingKey, number> = {
  single: 1,
  '1.5': 1.5,
  double: 2,
};

const HANDWRITTEN_PER_PAGE = 200;

/** 每页可容纳词数（估算） */
export function wordsPerPage(p: PageParams): number {
  if (p.handwritten) return HANDWRITTEN_PER_PAGE;
  return (FONT_BASE[p.font] * SIZE_FACTOR[p.size]) / SPACING_DIVISOR[p.spacing];
}

/** 字数 → 页数 */
export function wordsToPages(words: number, p: PageParams): number {
  return words / wordsPerPage(p);
}

/** 页数 → 字数 */
export function pagesToWords(pages: number, p: PageParams): number {
  return pages * wordsPerPage(p);
}
