// تعريف أقسام المنصة وفئاتها وحقول سجلاتها في مكان واحد.
export type FieldDef = {
  key: string;
  label: string;
  type: "text" | "date" | "textarea";
  primary?: boolean;
};

export type CategoryDef = {
  slug: string;
  /** مفتاح التخزين المستقل لمرفقات وسجلات الفئة */
  storageKey: string;
  title: string;
  description: string;
  recordNoun: string;
  fields: FieldDef[];
};

const notes: FieldDef = { key: "notes", label: "ملاحظات", type: "textarea" };
const date = (label = "التاريخ"): FieldDef => ({ key: "date", label, type: "date" });

export const TASK_CATEGORIES: CategoryDef[] = [
  {
    slug: "outgoing",
    storageKey: "tasks.outgoing",
    title: "الصادر",
    description: "سجل الخطابات الصادرة من المدرسة ومرفقاتها.",
    recordNoun: "خطاب صادر",
    fields: [
      { key: "subject", label: "الموضوع", type: "text", primary: true },
      { key: "number", label: "رقم الصادر", type: "text" },
      date(),
      { key: "party", label: "الجهة المرسل إليها", type: "text" },
      notes,
    ],
  },
  {
    slug: "incoming",
    storageKey: "tasks.incoming",
    title: "الوارد",
    description: "سجل الخطابات الواردة إلى المدرسة ومرفقاتها.",
    recordNoun: "خطاب وارد",
    fields: [
      { key: "subject", label: "الموضوع", type: "text", primary: true },
      { key: "number", label: "رقم الوارد", type: "text" },
      date(),
      { key: "party", label: "الجهة الوارد منها", type: "text" },
      notes,
    ],
  },
  {
    slug: "reports",
    storageKey: "tasks.reports",
    title: "التقارير",
    description: "التقارير الإدارية المعدّة ومرفقاتها.",
    recordNoun: "تقرير",
    fields: [
      { key: "title", label: "عنوان التقرير", type: "text", primary: true },
      date(),
      { key: "party", label: "الجهة المعنية", type: "text" },
      notes,
    ],
  },
  {
    slug: "behavior",
    storageKey: "tasks.behavior",
    title: "رصد السلوك المتميز",
    description: "رصد السلوكيات المتميزة وشواهدها.",
    recordNoun: "رصد",
    fields: [
      { key: "student", label: "اسم الطالبة", type: "text", primary: true },
      { key: "grade", label: "الصف / الفصل", type: "text" },
      { key: "behavior", label: "السلوك المتميز", type: "text" },
      date(),
      notes,
    ],
  },
  {
    slug: "staff-reports",
    storageKey: "tasks.staff-reports",
    title: "اطلاع الموظفات على التقارير",
    description: "توثيق اطلاع الموظفات على التقارير والتعاميم.",
    recordNoun: "اطلاع",
    fields: [
      { key: "employee", label: "اسم الموظفة", type: "text", primary: true },
      { key: "report", label: "التقرير / التعميم", type: "text" },
      date("تاريخ الاطلاع"),
      notes,
    ],
  },
];

export const ACHIEVEMENT_CATEGORIES: CategoryDef[] = [
  {
    slug: "courses",
    storageKey: "achievements.courses",
    title: "الدورات",
    description: "الدورات التدريبية وشهاداتها.",
    recordNoun: "دورة",
    fields: [
      { key: "title", label: "اسم الدورة", type: "text", primary: true },
      { key: "party", label: "الجهة المقدِّمة", type: "text" },
      date(),
      { key: "hours", label: "عدد الساعات", type: "text" },
      notes,
    ],
  },
  {
    slug: "volunteering",
    storageKey: "achievements.volunteering",
    title: "الفرص التطوعية",
    description: "الفرص التطوعية وما يوثقها.",
    recordNoun: "فرصة تطوعية",
    fields: [
      { key: "title", label: "الفرصة التطوعية", type: "text", primary: true },
      { key: "party", label: "الجهة", type: "text" },
      date(),
      { key: "hours", label: "عدد الساعات", type: "text" },
      notes,
    ],
  },
  {
    slug: "assignments",
    storageKey: "achievements.assignments",
    title: "تكليفاتي",
    description: "التكليفات الرسمية وخطاباتها.",
    recordNoun: "تكليف",
    fields: [
      { key: "title", label: "التكليف", type: "text", primary: true },
      { key: "party", label: "الجهة المكلِّفة", type: "text" },
      date(),
      notes,
    ],
  },
  {
    slug: "certificates",
    storageKey: "achievements.certificates",
    title: "شهادات الشكر والتقدير",
    description: "شهادات الشكر والتقدير وصورها.",
    recordNoun: "شهادة",
    fields: [
      { key: "title", label: "الشهادة", type: "text", primary: true },
      { key: "party", label: "الجهة المانحة", type: "text" },
      date(),
      notes,
    ],
  },
  {
    slug: "competencies-reports",
    storageKey: "achievements.competencies-reports",
    title: "الجدارات والتقارير",
    description: "شواهد الجدارات والتقارير المرتبطة بها.",
    recordNoun: "بند",
    fields: [{ key: "title", label: "العنوان", type: "text", primary: true }, date(), notes],
  },
  {
    slug: "initiatives",
    storageKey: "achievements.initiatives",
    title: "المبادرات والمشاركات",
    description: "المبادرات والمشاركات وتوثيقها.",
    recordNoun: "مبادرة أو مشاركة",
    fields: [
      { key: "title", label: "المبادرة / المشاركة", type: "text", primary: true },
      { key: "role", label: "الدور", type: "text" },
      date(),
      notes,
    ],
  },
  {
    slug: "works",
    storageKey: "achievements.works",
    title: "الأعمال والمهام",
    description: "الأعمال والمهام المنجزة وشواهدها.",
    recordNoun: "عمل أو مهمة",
    fields: [{ key: "title", label: "العمل / المهمة", type: "text", primary: true }, date(), notes],
  },
];

export const COMPETENCIES_CATEGORY: CategoryDef = {
  slug: "competencies",
  storageKey: "competencies",
  title: "جداراتي",
  description: "الجدارات المهنية وشواهدها.",
  recordNoun: "جدارة",
  fields: [
    { key: "title", label: "الجدارة", type: "text", primary: true },
    { key: "level", label: "المستوى", type: "text" },
    { key: "evidence", label: "الشواهد", type: "textarea" },
  ],
};

export const EXTRA_STORAGE = [
  { storageKey: "cv", title: "السيرة الذاتية" },
  { storageKey: "correspondence", title: "مساعد المراسلات" },
];

/** اسم القسم الظاهر لكل مفتاح تخزين مع مسار صفحته */
export function describeStorageKey(key: string): {
  title: string;
  group: string;
  to: "/" | "/correspondence" | "/competencies" | "/initiatives" | "/tasks/$category" | "/achievements/$category";
  category?: string;
} {
  const task = TASK_CATEGORIES.find((c) => c.storageKey === key);
  if (task)
    return { title: task.title, group: "المهام والأعمال", to: "/tasks/$category", category: task.slug };
  const ach = ACHIEVEMENT_CATEGORIES.find((c) => c.storageKey === key);
  if (ach)
    return { title: ach.title, group: "إنجازاتي", to: "/achievements/$category", category: ach.slug };
  if (key.startsWith("performance.initiative-"))
    return { title: "شواهد المبادرات", group: "المبادرات", to: "/initiatives" };
  if (key.startsWith("performance."))
    return { title: "شواهد الأداء", group: "الأهداف والجدارات", to: "/competencies" };
  if (key === "competencies") return { title: "جداراتي", group: "جداراتي", to: "/competencies" };
  if (key === "correspondence")
    return { title: "مساعد المراسلات", group: "مساعد المراسلات", to: "/correspondence" };
  return { title: "السيرة الذاتية", group: "السيرة الذاتية", to: "/" };
}
