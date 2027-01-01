// بناء البرومبت من الحقول المدخلة فقط، دون أي تخمين أو استكمال.
import type { SchoolSettings } from "./local-store";

export type LetterType = "incoming" | "outgoing" | "circular";

export type LetterField = {
  key: string;
  label: string;
  type: "text" | "date" | "textarea";
  placeholder?: string;
};

export const LETTER_TYPES: Record<
  LetterType,
  { label: string; task: string; fields: LetterField[] }
> = {
  incoming: {
    label: "الوارد",
    task: "اقرأ نص الخطاب الوارد أدناه، ثم اكتب: (1) ملخصًا دقيقًا لمضمونه، (2) المطلوب من المدرسة والمواعيد المذكورة فيه إن وُجدت، (3) مسودة رد رسمي أو إجراء مناسب بحسب «المطلوب» المحدد.",
    fields: [
      { key: "number", label: "رقم الخطاب", type: "text" },
      { key: "date", label: "تاريخ الخطاب", type: "date" },
      { key: "party", label: "الجهة الوارد منها", type: "text" },
      { key: "subject", label: "الموضوع", type: "text" },
      {
        key: "request",
        label: "المطلوب",
        type: "textarea",
        placeholder: "مثال: تلخيص الخطاب وإعداد رد بالإفادة",
      },
      {
        key: "body",
        label: "نص الخطاب الوارد",
        type: "textarea",
        placeholder: "الصقي هنا نص الخطاب كما ورد",
      },
    ],
  },
  outgoing: {
    label: "الصادر",
    task: "اكتب خطابًا رسميًا صادرًا من المدرسة بصياغة إدارية فصيحة وموجزة، يتضمن النقاط المحددة أدناه فقط.",
    fields: [
      { key: "number", label: "رقم الخطاب", type: "text" },
      { key: "date", label: "تاريخ الخطاب", type: "date" },
      { key: "party", label: "الجهة المرسل إليها", type: "text" },
      { key: "subject", label: "الموضوع", type: "text" },
      { key: "reference", label: "الإشارة / المرجع", type: "text" },
      {
        key: "body",
        label: "النقاط المطلوب تضمينها",
        type: "textarea",
        placeholder: "اكتبي مضمون الخطاب في نقاط",
      },
      { key: "signer", label: "صفة واسم الموقِّع", type: "text" },
    ],
  },
  circular: {
    label: "التعاميم",
    task: "اكتب تعميمًا داخليًا رسميًا بصياغة واضحة ومباشرة، يتضمن النقاط المحددة أدناه فقط، مع بيان المطلوب من الفئة المستهدفة.",
    fields: [
      { key: "number", label: "رقم التعميم", type: "text" },
      { key: "date", label: "تاريخ التعميم", type: "date" },
      { key: "party", label: "الفئة المستهدفة", type: "text" },
      { key: "subject", label: "الموضوع", type: "text" },
      {
        key: "body",
        label: "مضمون التعميم",
        type: "textarea",
        placeholder: "اكتبي نقاط التعميم",
      },
      { key: "deadline", label: "موعد التنفيذ", type: "text" },
      { key: "signer", label: "صفة واسم الموقِّع", type: "text" },
    ],
  },
};

const SCHOOL_LABELS: [keyof SchoolSettings, string][] = [
  ["administration", "إدارة التعليم"],
  ["office", "مكتب التعليم"],
  ["school", "المدرسة"],
  ["principal", "مديرة المدرسة"],
  ["assistant", "المساعد الإداري"],
  ["year", "العام الدراسي"],
  ["code", "الرمز"],
];

export const MISSING_MARK = "[يُستكمل]";

export function buildPrompt(
  type: LetterType,
  values: Record<string, string>,
  school: SchoolSettings,
  attachmentNames: string[] = [],
): string {
  const def = LETTER_TYPES[type];
  const filled: string[] = [];
  const missing: string[] = [];
  for (const f of def.fields) {
    const v = (values[f.key] ?? "").trim();
    if (v) filled.push(f.type === "textarea" ? `${f.label}:\n${v}` : `${f.label}: ${v}`);
    else missing.push(f.label);
  }
  const schoolLines = SCHOOL_LABELS.flatMap(([k, label]) => {
    const v = school[k].trim();
    return v ? [`${label}: ${v}`] : [];
  });

  const parts = [
    "أنت مساعد صياغة للمراسلات الإدارية المدرسية باللغة العربية الفصحى.",
    `المهمة (${def.label}): ${def.task}`,
    [
      "ضوابط إلزامية:",
      "- اعتمد على البيانات الواردة في هذا الطلب فقط.",
      "- لا تخمّن ولا تختلق أي رقم أو تاريخ أو اسم أو جهة أو مرجع نظامي.",
      `- أي معلومة غير موجودة اكتب مكانها ${MISSING_MARK} ولا تستكملها من عندك.`,
      "- التزم بالأسلوب الرسمي الموجز، وأعد النص جاهزًا للطباعة دون شروح جانبية.",
    ].join("\n"),
  ];
  if (schoolLines.length) parts.push(`بيانات المدرسة:\n${schoolLines.join("\n")}`);
  parts.push(`بيانات الخطاب:\n${filled.length ? filled.join("\n") : "لم تُدخل بيانات."}`);
  if (attachmentNames.length)
    parts.push(
      `مرفقات أشار إليها المستخدم (أسماء فقط، ومحتواها غير مضمَّن في هذا الطلب):\n${attachmentNames.map((n) => `- ${n}`).join("\n")}`,
    );
  if (missing.length)
    parts.push(`حقول لم تُدخل (اكتب مكانها ${MISSING_MARK}):\n${missing.map((m) => `- ${m}`).join("\n")}`);
  return parts.join("\n\n");
}
