import { createFileRoute } from "@tanstack/react-router";
import { Copy, Eraser, FileDown, Info, Printer, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app-shell";
import { AttachmentManager } from "@/components/attachment-manager";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { exportWord } from "@/lib/export-word";
import { useAttachments } from "@/lib/cloud";
import { useAssetUrl } from "@/lib/idb";
import { DEFAULT_SETTINGS, LOGO_ASSET, SETTINGS_KEY, useStored } from "@/lib/local-store";
import { LETTER_TYPES, buildPrompt, type LetterType } from "@/lib/prompt-builder";

export const Route = createFileRoute("/correspondence")({
  head: () => ({
    meta: [
      { title: "مساعد المراسلات الذكي | منصة حنان" },
      { name: "description", content: "توليد برومبت للوارد والصادر والتعاميم ثم لصق النتيجة وطباعتها وتصديرها." },
      { property: "og:title", content: "مساعد المراسلات الذكي | منصة حنان" },
      { property: "og:description", content: "توليد برومبت للوارد والصادر والتعاميم ثم لصق النتيجة وطباعتها وتصديرها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Correspondence,
});

type Draft = {
  type: LetterType;
  values: Record<LetterType, Record<string, string>>;
  prompt: Record<LetterType, string>;
  result: Record<LetterType, string>;
};
const EMPTY_DRAFT: Draft = {
  type: "incoming",
  values: { incoming: {}, outgoing: {}, circular: {} },
  prompt: { incoming: "", outgoing: "", circular: "" },
  result: { incoming: "", outgoing: "", circular: "" },
};
const TYPES = Object.keys(LETTER_TYPES) as LetterType[];

function Correspondence() {
  const [draft, setDraft] = useStored<Draft>("correspondence.draft", EMPTY_DRAFT);
  const [settings] = useStored(SETTINGS_KEY, DEFAULT_SETTINGS);
  const { items } = useAttachments("correspondence");
  const logo = useAssetUrl(LOGO_ASSET);
  const [confirmClear, setConfirmClear] = useState(false);

  const type = draft.type;
  const def = LETTER_TYPES[type];
  const values = draft.values[type];
  const prompt = draft.prompt[type];
  const result = draft.result[type];

  const patch = (fn: (d: Draft) => Draft) => {
    if (!setDraft(fn)) toast.error("تعذّر الحفظ على هذا الجهاز");
  };

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      toast.success("تم نسخ البرومبت");
    } catch {
      toast.error("تعذّر النسخ تلقائيًا. حدّدي النص وانسخيه يدويًا.");
    }
  }

  const headerLines = [settings.administration, settings.office, settings.school].filter((l) => l.trim());
  const metaLines = [
    values["number"] ? `الرقم: ${values["number"]}` : "",
    values["date"] ? `التاريخ: ${values["date"]}` : "",
  ].filter(Boolean);

  async function onExport() {
    try {
      await exportWord({
        fileName: `${def.label}-${values["number"] || "خطاب"}.docx`,
        headerLines,
        metaLines,
        title: values["subject"] ?? "",
        body: result,
      });
      toast.success("تم تصدير ملف Word");
    } catch {
      toast.error("تعذّر تصدير الملف");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="مساعد المراسلات الذكي"
        description="يجهّز برومبت من الحقول التي تدخلينها فقط، ثم تلصقين النتيجة للطباعة والتصدير."
      />

      <div className="space-y-6 print:hidden">
        <p className="flex gap-2 rounded-xl border border-gold bg-gold-soft p-3 text-sm text-gold-foreground">
          <Info className="mt-1 size-4 shrink-0" />
          المنصة لا تعالج الخطابات آليًا ولا تقرأ الملفات المرفوعة. انسخي البرومبت إلى مساعد الذكاء الاصطناعي الذي تستخدمينه، ثم الصقي الناتج هنا.
        </p>

        <div className="flex flex-wrap gap-2" role="group" aria-label="نوع المراسلة">
          {TYPES.map((t) => (
            <Button key={t} variant={t === type ? "default" : "outline"} aria-pressed={t === type} onClick={() => patch((d) => ({ ...d, type: t }))}>
              {LETTER_TYPES[t].label}
            </Button>
          ))}
        </div>

        <section className="card-elegant p-4 sm:p-6" aria-label="حقول الخطاب">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-primary">حقول الخطاب</h2>
            <Button variant="ghost" size="sm" onClick={() => setConfirmClear(true)}>
              <Eraser />
              مسح الحقول
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {def.fields.map((f) => {
              const id = `letter-${type}-${f.key}`;
              const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                patch((d) => ({
                  ...d,
                  values: { ...d.values, [type]: { ...d.values[type], [f.key]: e.target.value } },
                }));
              return (
                <div key={id} className={f.type === "textarea" ? "grid gap-2 sm:col-span-2" : "grid gap-2"}>
                  <Label htmlFor={id}>{f.label}</Label>
                  {f.type === "textarea" ? (
                    <Textarea id={id} rows={f.key === "body" ? 6 : 3} value={values[f.key] ?? ""} onChange={onChange} {...(f.placeholder ? { placeholder: f.placeholder } : {})} />
                  ) : (
                    <Input id={id} type={f.type} value={values[f.key] ?? ""} onChange={onChange} />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <AttachmentManager category="correspondence" title="ملفات الخطاب" />

        <section className="card-elegant p-4 sm:p-6" aria-label="البرومبت">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-primary">البرومبت</h2>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  patch((d) => ({
                    ...d,
                    prompt: { ...d.prompt, [type]: buildPrompt(type, values, settings, items.map((a) => a.name)) },
                  }));
                  toast.success("تم توليد البرومبت");
                }}
              >
                <Sparkles />
                توليد البرومبت
              </Button>
              <Button variant="outline" disabled={!prompt} onClick={() => void copyPrompt()}>
                <Copy />
                نسخ
              </Button>
            </div>
          </div>
          <Textarea
            aria-label="نص البرومبت"
            readOnly
            rows={10}
            value={prompt}
            placeholder="اضغطي «توليد البرومبت» بعد تعبئة الحقول."
            className="bg-muted text-sm leading-7"
          />
        </section>

        <section className="card-elegant p-4 sm:p-6" aria-label="النتيجة">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-primary">النتيجة</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={!result.trim()} onClick={() => window.print()}>
                <Printer />
                طباعة
              </Button>
              <Button disabled={!result.trim()} onClick={() => void onExport()}>
                <FileDown />
                تصدير Word
              </Button>
            </div>
          </div>
          <Textarea
            aria-label="نص النتيجة"
            rows={12}
            value={result}
            placeholder="الصقي هنا النص الناتج ثم راجعيه قبل الطباعة."
            className="leading-7"
            onChange={(e) => patch((d) => ({ ...d, result: { ...d.result, [type]: e.target.value } }))}
          />
        </section>
      </div>

      <article className="hidden print:block">
        <header className="mb-6 flex items-start justify-between gap-4 border-b border-foreground pb-3">
          <div className="text-sm font-semibold leading-7">
            {headerLines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          {logo && <img src={logo} alt="" className="size-20 object-contain" />}
          <div className="text-sm leading-7">
            {metaLines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
        </header>
        {values["subject"] && <h2 className="mb-4 text-center text-xl font-bold">{values["subject"]}</h2>}
        <p className="whitespace-pre-wrap break-words text-base leading-9">{result}</p>
      </article>

      <ConfirmDialog
        open={confirmClear}
        title="مسح الحقول؟"
        description={`ستُمسح حقول وبرومبت ونتيجة «${def.label}».`}
        confirmLabel="مسح"
        onConfirm={() => {
          patch((d) => ({
            ...d,
            values: { ...d.values, [type]: {} },
            prompt: { ...d.prompt, [type]: "" },
            result: { ...d.result, [type]: "" },
          }));
          setConfirmClear(false);
        }}
        onClose={() => setConfirmClear(false)}
      />
    </div>
  );
}
