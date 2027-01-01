// بنود الأداء الوظيفي وقواعد احتساب قوة الشاهد وتحقق البند.
import type { Competency } from "./competencies";

export type Goal = { id: string; title: string; text: string; measure: string; weight: number; target: number };
export type GoalSet = { id: string; label: string; goals: Goal[] };

// معرّفات البنود مفاتيح تخزين: لا تُغيَّر حتى لا تُفقد البيانات والشواهد المحفوظة.
export const GOAL_SETS: GoalSet[] = [
  {
    id: "programs",
    label: "البرامج والتنظيم والخطة",
    goals: [
      { id: "reports", title: "برنامج الغياب والتأخير والتقارير اليومية", text: "إعداد برنامج شامل للمدرسة يضم الغياب والتأخير للموظفين وطباعة التقارير اليومية خلال العام 2026", measure: "برنامج", weight: 40, target: 1 },
      { id: "files", title: "تنظيم الملفات والأنشطة المكتبية", text: "تنسيق وتنظيم الملفات والأنشطة المكتبية ثلاث مرات بمعدل مرة بداية كل فصل دراسي خلال العام 2026", measure: "تنسيق", weight: 20, target: 3 },
      { id: "letters", title: "برنامج الصادر والوارد والأرشفة", text: "عمل برنامج خاص بالصادر والوارد وجمع البيانات وحفظ الأرشيف في برنامج شامل للمدرسة لعام 2026", measure: "برنامج", weight: 20, target: 1 },
      { id: "plan", title: "الخطة التشغيلية", text: "إعداد الخطة التشغيلية الخاصة بالمدرسة وعمل تنظيم وتنسيق وجمع البيانات خلال العام 2026", measure: "إعداد خطة", weight: 20, target: 1 },
    ],
  },
  {
    id: "operations",
    label: "الخطابات والصيانة والمناوبة",
    goals: [
      { id: "outgoing-letters", title: "الخطابات والمعاملات الصادرة", text: "إنجاز وتصنيف (6) من الخطابات والمعاملات الرسمية الصادرة للإدارة حسب الفهرسة والتاريخ والجهة الصادرة لها خلال العام الدراسي الحالي 2026", measure: "خطابات ومعاملات صادرة", weight: 25, target: 6 },
      { id: "circulars-log", title: "سجل الاطلاع على التعاميم", text: "إعداد (1) سجل توثيق اطلاع منسوبي المدرسة على التعاميم الواردة خلال العام الدراسي الحالي 2026", measure: "سجل", weight: 25, target: 1 },
      { id: "maintenance", title: "متابعة أعمال الصيانة", text: "تحقيق متابعة فعالة لأعمال الصيانة بالمدرسة من خلال حصر الأعمال الفنية ورفع (6) من البلاغات المستحقة عبر نظام الدعم الموحد خلال العام الدراسي الحالي 2026", measure: "متابعة البلاغات", weight: 25, target: 6 },
      { id: "duty-reports", title: "تقارير الإشراف والمناوبة", text: "إعداد (4) تقارير للجولات الإشرافية والمناوبة وتوزيع المهام على المعلمات المناوبات حسب الدليل الإجرائي في كل فصل دراسي خلال العام الدراسي الحالي 2026", measure: "تقرير", weight: 25, target: 4 },
    ],
  },
];

export const evidenceCategory = (id: string) => "performance." + id;

export const CRITERIA = [
  { key: "match", points: 25, label: "يطابق البند مباشرة", fix: "اختاري شاهدًا يخص هذا البند نفسه" },
  { key: "official", points: 25, label: "صادر من نظام رسمي أو معتمد بتوقيع", fix: "أرفقي نسخة معتمدة أو مستخرجة من النظام الرسمي" },
  { key: "date", points: 20, label: "مؤرّخ ضمن دورة الأداء", fix: "أرفقي نسخة يظهر فيها تاريخ العمل" },
  { key: "name", points: 15, label: "يظهر فيه اسم الموظفة أو تكليفها", fix: "أرفقي معه قرار التكليف أو ما يثبت الاسم" },
  { key: "result", points: 15, label: "يبيّن النتيجة أو العدد", fix: "أرفقي معه ما يبيّن العدد المنجز أو الأثر" },
] as const;
export type CriterionKey = (typeof CRITERIA)[number]["key"];

/** checks: ما تحقق من المعايير. units: كم يثبت الشاهد من المستهدف (للأهداف). reqs: متطلبات الجدارة التي يثبتها. slot: خانة الشاهد في البند. */
export type Rating = { checks?: CriterionKey[]; units?: number; reqs?: string[]; slot?: number };
export type Ratings = Record<string, Rating>;
export type Strength = "unrated" | "weak" | "medium" | "strong";
export const STRENGTH_LABEL: Record<Strength, string> = { unrated: "لم يُقيّم", weak: "ضعيف", medium: "متوسط", strong: "قوي" };

export function scoreOf(rating?: Rating): number {
  return CRITERIA.reduce((n, c) => n + (rating?.checks?.includes(c.key) ? c.points : 0), 0);
}

/** الشاهد الذي لا يطابق البند ضعيف مهما اكتملت بقية معاييره */
export function strengthOf(rating?: Rating): Strength {
  const score = scoreOf(rating);
  if (!score) return "unrated";
  if (score < 50 || !rating?.checks?.includes("match")) return "weak";
  return score >= 80 ? "strong" : "medium";
}

export function unitsOf(rating?: Rating): number {
  const n = rating?.units ?? 1;
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export type Progress = { total: number; strong: number; medium: number; weak: number; unrated: number; proven: number; needed: number; percent: number; status: string };

const counts = (ratings: (Rating | undefined)[]) => {
  const count = { strong: 0, medium: 0, weak: 0, unrated: 0 };
  for (const r of ratings) count[strengthOf(r)]++;
  return { total: ratings.length, ...count };
};
/** الشاهد القوي والمتوسط فقط يُحتسب في التحقق */
export const isCounted = (r?: Rating) => strengthOf(r) === "strong" || strengthOf(r) === "medium";
const percentOf = (proven: number, needed: number) => (needed > 0 ? Math.min(100, Math.floor((proven / needed) * 100)) : 0);

/** الهدف: مجموع ما تثبته الشواهد المحتسبة من المستهدف */
export function goalProgress(ratings: (Rating | undefined)[], needed: number): Progress {
  const proven = ratings.reduce((n, r) => n + (isCounted(r) ? unitsOf(r) : 0), 0);
  const status = proven <= 0 ? "لم يثبت بعد" : proven > needed ? "تجاوز المستهدف" : proven >= needed ? "محقق" : "محقق جزئيًا";
  return { ...counts(ratings), proven, needed, percent: percentOf(proven, needed), status };
}

export type RequirementState = "proven" | "weak" | "none";
export function requirementState(id: string, ratings: (Rating | undefined)[]): RequirementState {
  const linked = ratings.filter((r) => r?.reqs?.includes(id));
  if (linked.some(isCounted)) return "proven";
  return linked.length ? "weak" : "none";
}

/** الجدارة: عدد متطلبات المستوى المطلوب المثبتة بشواهد محتسبة */
export function competencyProgress(competency: Competency, ratings: (Rating | undefined)[]): Progress {
  const required = competency.levels.filter((l) => l.required).flatMap((l) => l.requirements);
  const proven = required.filter((r) => requirementState(r.id, ratings) === "proven").length;
  const status = proven === 0 ? "تحتاج شواهد" : proven === required.length ? "مكتملة" : "مكتملة جزئيًا";
  return { ...counts(ratings), proven, needed: required.length, percent: percentOf(proven, required.length), status };
}

export const SLOTS = ["الشاهد الأول", "الشاهد الثاني", "الشاهد الثالث"];

/** يوزع الشواهد على الخانات الثلاث: المحددة أولًا، ثم ما سبق رفعه دون خانة بترتيب إضافته */
export function arrangeSlots<T extends { id: string; createdAt: number }>(items: T[], ratings: Ratings): { slots: (T | undefined)[]; extra: T[] } {
  const slots: (T | undefined)[] = SLOTS.map(() => undefined);
  const rest: T[] = [];
  for (const item of [...items].sort((a, b) => a.createdAt - b.createdAt)) {
    const slot = ratings[item.id]?.slot;
    if (slot !== undefined && slot in slots && !slots[slot]) slots[slot] = item;
    else rest.push(item);
  }
  const extra: T[] = [];
  for (const item of rest) {
    const free = slots.findIndex((x) => !x);
    if (free >= 0) slots[free] = item;
    else extra.push(item);
  }
  return { slots, extra };
}
