import { describe, expect, it } from "vitest";

import { CRITERIA, GOAL_SETS, arrangeSlots, competencyProgress, goalProgress, requirementState, scoreOf, strengthOf } from "@/lib/performance";
import { COMPETENCIES } from "@/lib/competencies";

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
    const p = goalProgress([{ checks: all, units: 2 }, { checks: ["date"], units: 4 }, undefined], 6);
    expect([p.proven, p.percent, p.status]).toEqual([2, 33, "محقق جزئيًا"]);
    expect(goalProgress([{ checks: all, units: 2 }], 1).status).toBe("تجاوز المستهدف");
  });
  it("الجدارة تكتمل بإثبات كل متطلبات المستوى المطلوب", () => {
    const ids = COMPETENCIES.flatMap((c) => c.levels.flatMap((l) => l.requirements.map((r) => r.id)));
    expect(new Set(ids).size).toBe(ids.length);
    expect(COMPETENCIES.reduce((n, c) => n + c.weight, 0)).toBe(100);
    const c = COMPETENCIES[0]!;
    const required = c.levels.filter((l) => l.required).flatMap((l) => l.requirements.map((r) => r.id));
    expect(required).toHaveLength(16);
    expect(competencyProgress(c, [{ checks: all, reqs: required }]).status).toBe("مكتملة");
    expect(competencyProgress(c, [{ checks: all, reqs: required.slice(0, 15) }]).percent).toBe(93);
    expect(competencyProgress(c, [{ checks: ["date"], reqs: required }]).percent).toBe(0);
    expect(requirementState(required[0]!, [{ checks: ["date"], reqs: required }])).toBe("weak");
  });
  it("يحفظ كل شاهد خانته ويضع غير المحدد في الفارغ", () => {
    const at = (id: string, createdAt: number) => ({ id, createdAt });
    const { slots, extra } = arrangeSlots([at("a", 1), at("b", 2), at("c", 3), at("d", 4)], { c: { slot: 0 } });
    expect(slots.map((x) => x?.id)).toEqual(["c", "a", "b"]);
    expect(extra.map((x) => x.id)).toEqual(["d"]);
    expect(arrangeSlots([at("z", 1)], { z: { slot: 2 } }).slots.map((x) => x?.id)).toEqual([undefined, undefined, "z"]);
  });
});
