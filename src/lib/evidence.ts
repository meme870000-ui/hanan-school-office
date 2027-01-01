// الجدارات الأربع وأوزانها ووصفها السلوكي من نموذج الأداء الوظيفي، وبنود كل جدارة عبارات وصفها.
// أمثلة الشواهد بين القوسين مقترحة.
// ترتيب الشواهد ومعرّفات البنود مفاتيح تخزين: أضيفي الجديد في آخر القائمة ولا تغيّري الترتيب.
export type EvidenceItem = { title: string; hint: string };
export type PerformanceItem = { id: string; title: string; weight?: number; role?: string; definition?: string;
  /** بادئة مفاتيح الشواهد: تُغيَّر عند استبدال قائمة الشواهد حتى لا تُنسب الملفات السابقة إلى شاهد آخر */
  rev?: string; evidence: EvidenceItem[] };

const list = (...rows: [string, string][]): EvidenceItem[] => rows.map(([title, hint]) => ({ title, hint }));

export const COMPETENCIES: PerformanceItem[] = [
  { id: "responsibility", rev: "form-", title: "المسؤولية", weight: 20,
    definition: "القدرة على تحمل المسؤولية الفردية لتحقيق الأهداف بالجودة المطلوبة وفي الوقت المحدد.", evidence: list(
    ["تحمل المسؤولية الفردية لتحقيق الأهداف", "قرار تكليف باسمها وما أنجزته منه"],
    ["الإنجاز بالجودة المطلوبة", "عمل معتمد أو خالٍ من الملاحظات"],
    ["الإنجاز في الوقت المحدد", "سجل مهام فيه الموعد وتاريخ الإنجاز"]) },
  { id: "teamwork", rev: "form-", title: "العمل الجماعي", weight: 25,
    definition: "القدرة على العمل بشكل جماعي وبروح الفريق الواحد والمحافظة على علاقات جيدة داخل الوحدة التنظيمية وخارجها من أجل تحقيق الأهداف المشتركة.", evidence: list(
    ["العمل الجماعي بروح الفريق الواحد", "قرار لجنة ومحضر فيه دورها"],
    ["علاقات جيدة داخل المدرسة", "إفادة من رئيسة لجنة أو زميلة"],
    ["علاقات جيدة خارج المدرسة", "مراسلات أو تعاون مع إدارة التعليم أو جهة أخرى"],
    ["تحقيق الأهداف المشتركة", "تقرير عمل مشترك ونتيجته"]) },
  { id: "adaptability", rev: "form-", title: "المرونة للتغيير", weight: 30,
    definition: "القدرة على التكيف والعمل بشكل فعال في مختلف الظروف وفهم وجهات النظر المختلفة وقبول التغيير في متطلبات العمل.", evidence: list(
    ["التكيف والعمل بفعالية في مختلف الظروف", "تقرير إنجاز في فترة ضغط أو تغير إدارة"],
    ["فهم وجهات النظر المختلفة", "ملاحظة أو رأي وما عُدّل بناءً عليه"],
    ["قبول التغيير في متطلبات العمل", "تطبيق نظام أو تعميم أو إجراء جديد"]) },
  { id: "initiative", rev: "form-", title: "المبادرة", weight: 25,
    definition: "القدرة على إظهار الحرص الكافي لتحقيق أهداف العمل والرغبة في إنجاز مهام إضافية تخدم مصلحة العمل دون أن يطالب بذلك وتقديم أفكار ومقترحات جديدة نابعة من الرغبة في التحسين والتطوير.", evidence: list(
    ["الحرص على تحقيق أهداف العمل", "متابعة هدف حتى تحققه مع ما يثبته"],
    ["إنجاز مهام إضافية دون طلب", "عمل بدأته من نفسها ونتيجته"],
    ["تقديم أفكار ومقترحات جديدة", "مقترح مكتوب ومؤرخ وما نُفّذ منه"]) },
];

/** أهداف أزيلت من الصفحة. تبقى معرّفاتها لعرض ما رُفع فيها من قبل. */
const REMOVED_GOALS = ["reports", "files", "letters", "plan", "outgoing-letters", "circulars-log", "maintenance", "duty-reports"];
export const isRemovedGoal = (category: string) => REMOVED_GOALS.some((id) => belongsTo(id, category));

export const INITIATIVE_EVIDENCE = list(
  ["فكرة المبادرة وأهدافها", "وصف مختصر أو نموذج المبادرة"],
  ["اعتماد المبادرة", "موافقة المديرة أو قرار التكليف"],
  ["تنفيذ المبادرة", "صور أو نماذج من التنفيذ"],
  ["أثر المبادرة", "تقرير النتائج بالأرقام"],
  ["المشاركة والتقدير", "كشف المشاركات أو شهادة شكر"]);

/** برامج المدرسة التي تشارك فيها حنان، ودورها كما ورد في ملف كل برنامج */
export const PROGRAMS: PerformanceItem[] = [
  { id: "initiative-program-safety", title: "برنامج سلامة مطمئنة", role: "مساندة للبرنامج: تنفيذ الجولة الأسبوعية الشاملة للنظافة، وتسجيل الأعطال والملاحظات في سجل البلاغات الموحد، والمشاركة في الفحص الشامل مع مسؤولة الأمن والسلامة.", evidence: list(
    ["ملف البرنامج", "ملف البرنامج معتمدًا، وفيه اسمها ودورها"],
    ["سجل البلاغات الموحد", "رقم البلاغ وتاريخه وموعد معالجته"],
    ["الجولة الأسبوعية للنظافة", "قوائم الجولات بتواريخها"],
    ["الفحص الشامل", "قائمة الفحص الموحدة في بداية البرنامج ونهايته"],
    ["خطابات الرفع والتذكير", "ما رُفع لإدارة التعليم وتاريخ متابعته"],
    ["القياس قبل التنفيذ وبعده", "عدد الأعطال وملاحظات النظافة المتكررة"]) },
  { id: "initiative-program-services", title: "برنامج خدمات تستجيب للاحتياج", role: "مساندة للبرنامج: جمع مصادر تحليل الاحتياج، وسجل البلاغات، وإجابات استبانة الطالبات، والمشاركة في متابعة ما رُفع لإدارة التعليم.", evidence: list(
    ["ملف البرنامج", "ملف البرنامج معتمدًا، وفيه اسمها ودورها"],
    ["مصادر تحليل الاحتياج", "ما جمعته من استبانات وبلاغات ونتائج فحص"],
    ["سجل البلاغات الموحد", "ملاحظات المرافق والفصول ومعالجتها"],
    ["استبانة الطالبات", "ملخص الإجابات قبل البرنامج وبعده دون أسماء"],
    ["متابعة ما رُفع لإدارة التعليم", "خطابات الرفع وما استُكمل من أجهزة وأدوات"]) },
];

export const baseCategory = (id: string) => "performance." + id;
export const belongsTo = (id: string, category: string) => category === baseCategory(id) || category.startsWith(baseCategory(id) + "/");
export const evidenceCategory = (item: Pick<PerformanceItem, "id" | "rev">, index: number) => `${baseCategory(item.id)}/${item.rev ?? ""}${index}`;

export function countDone(item: PerformanceItem, filled: ReadonlySet<string>): number {
  return item.evidence.filter((_, i) => filled.has(evidenceCategory(item, i))).length;
}
export function percentDone(item: PerformanceItem, filled: ReadonlySet<string>): number {
  return Math.floor((countDone(item, filled) / item.evidence.length) * 100);
}
/** متوسط النسب بحسب الأوزان */
export function overallPercent(items: PerformanceItem[], filled: ReadonlySet<string>): number {
  const total = items.reduce((n, i) => n + (i.weight ?? 1), 0);
  if (!total) return 0;
  return Math.floor(items.reduce((n, i) => n + ((i.weight ?? 1) * countDone(i, filled)) / i.evidence.length, 0) / total * 100 + 1e-9);
}
