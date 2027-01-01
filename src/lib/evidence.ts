// الجدارات الأربع وأوزانها ووصفها السلوكي من نموذج الأداء الوظيفي، وبنود كل جدارة عبارات وصفها.
// ما يُكتب بعد عنوان كل بند هو المطلوب رفعه فيه، وهو مقترح وليس من النموذج.
// ترتيب الشواهد ومعرّفات البنود مفاتيح تخزين: أضيفي الجديد في آخر القائمة ولا تغيّري الترتيب.
/** need: المطلوب رفعه في البند */
export type EvidenceItem = { title: string; need: string[] };
export type PerformanceItem = { id: string; title: string; weight?: number; role?: string; definition?: string;
  /** بادئة مفاتيح الشواهد: تُغيَّر عند استبدال قائمة الشواهد حتى لا تُنسب الملفات السابقة إلى شاهد آخر */
  rev?: string; evidence: EvidenceItem[] };

const list = (...rows: [string, ...string[]][]): EvidenceItem[] => rows.map(([title, ...need]) => ({ title, need }));

export const COMPETENCIES: PerformanceItem[] = [
  { id: "responsibility", rev: "form-", title: "المسؤولية", weight: 20,
    definition: "القدرة على تحمل المسؤولية الفردية لتحقيق الأهداف بالجودة المطلوبة وفي الوقت المحدد.", evidence: list(
    ["تحمل المسؤولية الفردية لتحقيق الأهداف", "قرار تكليف", "تقرير إنجاز"],
    ["الإنجاز بالجودة المطلوبة", "نموذج عمل معتمد", "توقيع المديرة"],
    ["الإنجاز في الوقت المحدد", "سجل مهام بالتواريخ", "نموذج عمل منجز"]) },
  { id: "teamwork", rev: "form-", title: "العمل الجماعي", weight: 25,
    definition: "القدرة على العمل بشكل جماعي وبروح الفريق الواحد والمحافظة على علاقات جيدة داخل الوحدة التنظيمية وخارجها من أجل تحقيق الأهداف المشتركة.", evidence: list(
    ["العمل الجماعي بروح الفريق الواحد", "تكليف أو قرار لجنة", "محضر اجتماع", "صفحة لجان الاختبارات"],
    ["علاقات جيدة داخل المدرسة", "إفادات الزميلات", "تكليف بتغطية زميلة", "شهادة شكر", "محضر اجتماع"],
    ["علاقات جيدة خارج المدرسة", "بلاغات الصيانة", "خطابات الرفع والتذكير", "صفحة التواصل الخارجي"],
    ["تحقيق الأهداف المشتركة", "تقرير فعالية", "شهادة شكر", "صفحة الأعمال المشتركة"]) },
  { id: "adaptability", rev: "form-", title: "المرونة للتغيير", weight: 30,
    definition: "القدرة على التكيف والعمل بشكل فعال في مختلف الظروف وفهم وجهات النظر المختلفة وقبول التغيير في متطلبات العمل.", evidence: list(
    ["التكيف والعمل بفعالية في مختلف الظروف", "تقرير إنجاز", "أعمال مؤرخة"],
    ["فهم وجهات النظر المختلفة", "الملاحظة المكتوبة", "العمل بعد التعديل"],
    ["قبول التغيير في متطلبات العمل", "التعميم الجديد", "ما يثبت التطبيق"]) },
  { id: "initiative", rev: "form-", title: "المبادرة", weight: 25,
    definition: "القدرة على إظهار الحرص الكافي لتحقيق أهداف العمل والرغبة في إنجاز مهام إضافية تخدم مصلحة العمل دون أن يطالب بذلك وتقديم أفكار ومقترحات جديدة نابعة من الرغبة في التحسين والتطوير.", evidence: list(
    ["الحرص على تحقيق أهداف العمل", "سجل متابعة", "تقرير النتيجة"],
    ["إنجاز مهام إضافية دون طلب", "تقرير العمل الإضافي", "نموذج منه"],
    ["تقديم أفكار ومقترحات جديدة", "المقترح مكتوبًا", "ما نُفّذ منه"]) },
];

/** أهداف أزيلت من الصفحة. تبقى معرّفاتها لعرض ما رُفع فيها من قبل. */
const REMOVED_GOALS = ["reports", "files", "letters", "plan", "outgoing-letters", "circulars-log", "maintenance", "duty-reports"];
export const isRemovedGoal = (category: string) => REMOVED_GOALS.some((id) => belongsTo(id, category));

export const INITIATIVE_EVIDENCE = list(
  ["فكرة المبادرة وأهدافها", "نموذج المبادرة"],
  ["اعتماد المبادرة", "موافقة المديرة", "قرار تكليف"],
  ["تنفيذ المبادرة", "صور التنفيذ", "تقرير"],
  ["أثر المبادرة", "تقرير النتائج"],
  ["المشاركة والتقدير", "كشف المشاركات", "شهادة شكر"]);

/** برامج المدرسة التي تشارك فيها حنان، ودورها كما ورد في ملف كل برنامج */
export const PROGRAMS: PerformanceItem[] = [
  { id: "initiative-program-safety", title: "برنامج سلامة مطمئنة", role: "مساندة للبرنامج: تنفيذ الجولة الأسبوعية الشاملة للنظافة، وتسجيل الأعطال والملاحظات في سجل البلاغات الموحد، والمشاركة في الفحص الشامل مع مسؤولة الأمن والسلامة.", evidence: list(
    ["ملف البرنامج", "ملف البرنامج معتمدًا"],
    ["سجل البلاغات الموحد", "رقم البلاغ وتاريخه", "تاريخ المعالجة"],
    ["الجولة الأسبوعية للنظافة", "قوائم الجولات"],
    ["الفحص الشامل", "قائمة الفحص في البداية", "قائمة الفحص في النهاية"],
    ["خطابات الرفع والتذكير", "الخطابات", "تاريخ المتابعة"],
    ["القياس قبل التنفيذ وبعده", "عدد الأعطال", "ملاحظات النظافة"]) },
  { id: "initiative-program-services", title: "برنامج خدمات تستجيب للاحتياج", role: "مساندة للبرنامج: جمع مصادر تحليل الاحتياج، وسجل البلاغات، وإجابات استبانة الطالبات، والمشاركة في متابعة ما رُفع لإدارة التعليم.", evidence: list(
    ["ملف البرنامج", "ملف البرنامج معتمدًا"],
    ["مصادر تحليل الاحتياج", "الاستبانات", "البلاغات", "نتائج الفحص"],
    ["سجل البلاغات الموحد", "رقم البلاغ وتاريخه", "تاريخ المعالجة"],
    ["استبانة الطالبات", "ملخص قبل البرنامج", "ملخص بعد البرنامج"],
    ["متابعة ما رُفع لإدارة التعليم", "خطابات الرفع", "ما استُكمل"]) },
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
