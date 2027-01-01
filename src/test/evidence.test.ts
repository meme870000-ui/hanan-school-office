import { describe, expect, it } from "vitest";

import { COMPETENCIES, GOAL_SETS, evidenceCategory, looseCategory, overallPercent, percentDone } from "@/lib/evidence";

const fill = (id: string, n: number) => Array.from({ length: n }, (_, i) => evidenceCategory(id, i));

describe("اكتمال الشواهد", () => {
  it("أوزان الجدارات وكل مجموعة أهداف 100", () => {
    for (const items of [COMPETENCIES, ...GOAL_SETS.map((g) => g.goals)]) expect(items.reduce((n, i) => n + (i.weight ?? 0), 0)).toBe(100);
  });
  it("تُحسب النسبة من الشواهد المتوفرة وبحسب الأوزان", () => {
    const c = COMPETENCIES[0]!;
    expect(percentDone(c, new Set(fill(c.id, 2)))).toBe(25);
    expect(overallPercent(COMPETENCIES, new Set(fill(c.id, c.evidence.length)))).toBe(20);
    expect(overallPercent(COMPETENCIES, new Set(COMPETENCIES.flatMap((x) => fill(x.id, x.evidence.length))))).toBe(100);
  });
  it("الملفات القديمة غير المصنفة لا تُحتسب", () => {
    expect(percentDone(COMPETENCIES[0]!, new Set([looseCategory("responsibility")]))).toBe(0);
  });
});
