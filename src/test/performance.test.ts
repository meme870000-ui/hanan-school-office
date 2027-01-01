import { describe, expect, it } from "vitest";

import { CRITERIA, GOAL_SETS, progressOf, scoreOf, strengthOf, weightedPercent } from "@/lib/performance";

const all = CRITERIA.map((c) => c.key);

describe("قوة الشاهد وتحقق البند", () => {
  it("مجموع المعايير وأوزان كل مجموعة أهداف 100", () => {
    expect(scoreOf({ checks: all })).toBe(100);
    for (const s of GOAL_SETS) expect(s.goals.reduce((n, g) => n + g.weight, 0)).toBe(100);
  });
  it("الشاهد غير المطابق للبند ضعيف", () => {
    expect(strengthOf(undefined)).toBe("unrated");
    expect(strengthOf({ checks: all.filter((k) => k !== "match") })).toBe("weak");
    expect(strengthOf({ checks: ["match", "official"] })).toBe("medium");
    expect(strengthOf({ checks: all })).toBe("strong");
  });
  it("لا يُحتسب الضعيف ولا غير المقيّم في التحقق", () => {
    const p = progressOf([{ checks: all, units: 2 }, { checks: ["date"], units: 4 }, undefined], 6);
    expect([p.proven, p.percent, p.status]).toEqual([2, 33, "محقق جزئيًا"]);
    expect(progressOf([{ checks: all, units: 2 }], 1).status).toBe("تجاوز المستهدف");
    expect(progressOf([{ checks: all }, { checks: all }]).status).toBe("مدعومة");
  });
  it("المتوسط موزون", () => expect(weightedPercent([{ weight: 40, percent: 100 }, { weight: 60, percent: 0 }])).toBe(40));
});
