import { describe, expect, it } from "vitest";

import { COMPETENCIES, type PerformanceItem, baseCategory, evidenceCategory, isRemovedGoal, overallPercent, percentDone } from "@/lib/evidence";

const fill = (item: PerformanceItem, n: number) => Array.from({ length: n }, (_, i) => evidenceCategory(item, i));

describe("اكتمال الشواهد", () => {
  it("أوزان الجدارات 100", () => {
    expect(COMPETENCIES.reduce((n, i) => n + (i.weight ?? 0), 0)).toBe(100);
  });
  it("تُحسب النسبة من الشواهد المتوفرة وبحسب الأوزان", () => {
    const c = COMPETENCIES[0]!;
    expect(percentDone(c, new Set(fill(c, 1)))).toBe(33);
    expect(overallPercent(COMPETENCIES, new Set(fill(c, c.evidence.length)))).toBe(20);
    expect(overallPercent(COMPETENCIES, new Set(COMPETENCIES.flatMap((x) => fill(x, x.evidence.length))))).toBe(100);
  });
  it("الملفات القديمة غير المصنفة لا تُحتسب", () => {
    expect(percentDone(COMPETENCIES[0]!, new Set([baseCategory("responsibility"), "performance.responsibility/0"]))).toBe(0);
    expect([isRemovedGoal("performance.plan/1"), isRemovedGoal("performance.initiative-plan/1")]).toEqual([true, false]);
  });
});
