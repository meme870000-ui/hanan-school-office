import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  ImagePlus,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Printer,
  Trash2,
  UserRound,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app-shell";
import { AttachmentManager } from "@/components/attachment-manager";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_FILE_BYTES } from "@/lib/attachment-rules";
import { putAsset, removeAsset, useAssetUrl } from "@/lib/idb";
import { PHOTO_ASSET, newId, useStored } from "@/lib/local-store";
import { cn } from "@/lib/utils";
import { WelcomeCover } from "@/components/welcome-cover";

// الصفحة الأولى: السيرة الذاتية.
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { view?: "cv" } =>
    search.view === "cv" ? { view: "cv" } : {},
  head: () => ({
    meta: [
      { title: "منصة حنان الإدارية" },
      { name: "description", content: "السيرة الذاتية للأستاذة حنان الجاسر: تحرير البيانات والبنود والطباعة." },
      { property: "og:title", content: "السيرة الذاتية | منصة حنان" },
      { property: "og:description", content: "السيرة الذاتية للأستاذة حنان الجاسر: تحرير البيانات والبنود والطباعة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return Route.useSearch().view === "cv" ? <CvPage /> : <WelcomeCover />;
}

type CvItem = { id: string; text: string };
type CvSection = { id: string; title: string; items: CvItem[] };
type Cv = {
  name: string;
  title: string;
  workplace: string;
  phone: string;
  email: string;
  city: string;
  summary: string;
  sections: CvSection[];
};

// لا تُضاف أي معلومات غير ما ذكرته صاحبة المنصة: الاسم والمسمى فقط، والبنود فارغة.
const DEFAULT_CV: Cv = {
  name: "حنان الجاسر",
  title: "مساعد إداري مدرسي",
  workplace: "",
  phone: "",
  email: "",
  city: "",
  summary: "",
  sections: [
    { id: "edu", title: "المؤهلات العلمية", items: [] },
    { id: "exp", title: "الخبرات العملية", items: [] },
    { id: "courses", title: "الدورات التدريبية", items: [] },
    { id: "skills", title: "المهارات", items: [] },
  ],
};

const BASIC: { key: Exclude<keyof Cv, "sections" | "summary">; label: string; type?: string; ltr?: boolean }[] = [
  { key: "name", label: "الاسم" },
  { key: "title", label: "المسمى الوظيفي" },
  { key: "workplace", label: "جهة العمل" },
  { key: "city", label: "المدينة" },
  { key: "phone", label: "رقم الجوال", type: "tel", ltr: true },
  { key: "email", label: "البريد الإلكتروني", type: "email", ltr: true },
];

function move<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  if (item === undefined) return list;
  copy.splice(target, 0, item);
  return copy;
}

function CvPage() {
  const [cv, setCv] = useStored<Cv>("cv", DEFAULT_CV);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const photo = useAssetUrl(PHOTO_ASSET);
  const photoRef = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState<
    { kind: "photo" } | { kind: "section"; id: string; title: string } | null
  >(null);

  const update = (fn: (prev: Cv) => Cv) => {
    if (!setCv(fn)) toast.error("تعذّر الحفظ على هذا الجهاز");
  };
  const updateSection = (id: string, fn: (s: CvSection) => CvSection) =>
    update((p) => ({ ...p, sections: p.sections.map((s) => (s.id === id ? fn(s) : s)) }));

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("اختاري ملف صورة");
    if (file.size > MAX_FILE_BYTES) return void toast.error("حجم الصورة يتجاوز 25 ميجابايت");
    try {
      await putAsset(PHOTO_ASSET, file);
      toast.success("تم حفظ الصورة");
    } catch {
      toast.error("تعذّر حفظ الصورة على هذا الجهاز");
    }
  }

  const contacts = [
    { Icon: Phone, value: cv.phone, ltr: true },
    { Icon: Mail, value: cv.email, ltr: true },
    { Icon: MapPin, value: cv.city, ltr: false },
  ].filter((c) => c.value.trim());
  const printable = cv.sections.filter(
    (s) => s.title.trim() && s.items.some((i) => i.text.trim()),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="السيرة الذاتية"
        description="تُحفظ التعديلات تلقائيًا على هذا الجهاز."
        actions={
          <>
            <div className="flex rounded-md border border-input bg-card p-0.5" role="group" aria-label="وضع العرض">
              <Button size="sm" variant={mode === "edit" ? "default" : "ghost"} aria-pressed={mode === "edit"} onClick={() => setMode("edit")}>
                <Pencil />
                تحرير
              </Button>
              <Button size="sm" variant={mode === "preview" ? "default" : "ghost"} aria-pressed={mode === "preview"} onClick={() => setMode("preview")}>
                <Eye />
                معاينة
              </Button>
            </div>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer />
              طباعة
            </Button>
          </>
        }
      />

      {mode === "edit" && (
        <div className="space-y-6 print:hidden">
          <section className="card-elegant p-4 sm:p-6">
            <h2 className="mb-4 text-xl font-bold text-primary">البيانات الأساسية</h2>
            <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
              <div className="flex flex-col items-center gap-3">
                <div className="grid size-32 place-items-center overflow-hidden rounded-full border-2 border-gold bg-background text-muted-foreground">
                  {photo ? (
                    <img src={photo} alt="الصورة الشخصية" className="size-full object-cover" />
                  ) : (
                    <UserRound className="size-14" />
                  )}
                </div>
                <input
                  ref={photoRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  aria-label="اختيار الصورة الشخصية"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    void onPhoto(f);
                  }}
                />
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => photoRef.current?.click()}>
                    <ImagePlus />
                    {photo ? "تغيير الصورة" : "رفع صورة"}
                  </Button>
                  {photo && (
                    <Button size="icon-sm" variant="ghost" aria-label="إزالة الصورة" className="text-destructive hover:text-destructive" onClick={() => setConfirm({ kind: "photo" })}>
                      <Trash2 />
                    </Button>
                  )}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {BASIC.map((f) => (
                  <div key={f.key} className="grid gap-2">
                    <Label htmlFor={`cv-${f.key}`}>{f.label}</Label>
                    <Input
                      id={`cv-${f.key}`}
                      type={f.type ?? "text"}
                      dir={f.ltr ? "ltr" : "rtl"}
                      className={cn(f.ltr && "text-right")}
                      value={cv[f.key]}
                      onChange={(e) => update((p) => ({ ...p, [f.key]: e.target.value }))}
                    />
                  </div>
                ))}
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="cv-summary">نبذة مختصرة</Label>
                  <Textarea
                    id="cv-summary"
                    rows={3}
                    value={cv.summary}
                    onChange={(e) => update((p) => ({ ...p, summary: e.target.value }))}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="card-elegant p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-primary">بنود السيرة</h2>
              <Button
                variant="outline"
                onClick={() =>
                  update((p) => ({ ...p, sections: [...p.sections, { id: newId(), title: "", items: [] }] }))
                }
              >
                <Plus />
                إضافة قسم
              </Button>
            </div>
            {cv.sections.length === 0 && (
              <p className="py-4 text-center text-sm text-muted-foreground">لا توجد أقسام. أضيفي قسمًا للبدء.</p>
            )}
            <div className="space-y-4">
              {cv.sections.map((s, si) => (
                <div key={s.id} className="rounded-xl border border-border bg-background p-3 sm:p-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                    <Input
                      aria-label="عنوان القسم"
                      placeholder="عنوان القسم"
                      className="bg-card font-semibold"
                      value={s.title}
                      onChange={(e) => updateSection(s.id, (x) => ({ ...x, title: e.target.value }))}
                    />
                    <div className="flex shrink-0">
                      <Button size="icon-sm" variant="ghost" aria-label="تحريك القسم للأعلى" disabled={si === 0} onClick={() => update((p) => ({ ...p, sections: move(p.sections, si, -1) }))}>
                        <ArrowUp />
                      </Button>
                      <Button size="icon-sm" variant="ghost" aria-label="تحريك القسم للأسفل" disabled={si === cv.sections.length - 1} onClick={() => update((p) => ({ ...p, sections: move(p.sections, si, 1) }))}>
                        <ArrowDown />
                      </Button>
                      <Button size="icon-sm" variant="ghost" aria-label="حذف القسم" className="text-destructive hover:text-destructive" onClick={() => setConfirm({ kind: "section", id: s.id, title: s.title })}>
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {s.items.map((it, ii) => (
                      <li key={it.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                        <Textarea
                          aria-label={`بند في ${s.title || "القسم"}`}
                          placeholder="نص البند"
                          rows={1}
                          className="min-h-9 bg-card"
                          value={it.text}
                          onChange={(e) =>
                            updateSection(s.id, (x) => ({
                              ...x,
                              items: x.items.map((i) => (i.id === it.id ? { ...i, text: e.target.value } : i)),
                            }))
                          }
                        />
                        <div className="flex shrink-0">
                          <Button size="icon-sm" variant="ghost" aria-label="تحريك البند للأعلى" disabled={ii === 0} onClick={() => updateSection(s.id, (x) => ({ ...x, items: move(x.items, ii, -1) }))}>
                            <ArrowUp />
                          </Button>
                          <Button size="icon-sm" variant="ghost" aria-label="تحريك البند للأسفل" disabled={ii === s.items.length - 1} onClick={() => updateSection(s.id, (x) => ({ ...x, items: move(x.items, ii, 1) }))}>
                            <ArrowDown />
                          </Button>
                          <Button size="icon-sm" variant="ghost" aria-label="حذف البند" className="text-destructive hover:text-destructive" onClick={() => updateSection(s.id, (x) => ({ ...x, items: x.items.filter((i) => i.id !== it.id) }))}>
                            <Trash2 />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="mt-2 text-teal hover:text-teal"
                    onClick={() => updateSection(s.id, (x) => ({ ...x, items: [...x.items, { id: newId(), text: "" }] }))}
                  >
                    <Plus />
                    إضافة بند
                  </Button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      <article
        aria-label="معاينة السيرة الذاتية"
        className={cn(
          "print-sheet card-elegant mx-auto max-w-3xl overflow-hidden",
          mode === "edit" && "hidden print:block",
        )}
      >
        <header className="surface-ink relative p-6 sm:p-8 print:bg-none print:p-0 print:text-foreground">
          <div className="pattern-geo pointer-events-none absolute inset-0 opacity-10 print:hidden" />
          <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:text-start">
            {photo && (
              <img src={photo} alt="" className="size-28 shrink-0 rounded-full border-2 border-gold object-cover" />
            )}
            <div className="min-w-0 flex-1">
              <h2 className="break-words text-3xl font-bold text-gold print:text-foreground">{cv.name || "الاسم"}</h2>
              {cv.title && <p className="mt-1 text-base">{cv.title}</p>}
              {cv.workplace && <p className="text-sm opacity-85">{cv.workplace}</p>}
              {contacts.length > 0 && (
                <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm sm:justify-start">
                  {contacts.map(({ Icon, value, ltr }) => (
                    <li key={value} className="flex items-center gap-1.5">
                      <Icon className="size-4 text-gold print:text-foreground" />
                      <span dir={ltr ? "ltr" : "rtl"} className="break-all">{value}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </header>
        <div className="gold-rule print:my-4" />
        <div className="space-y-6 p-6 sm:p-8 print:p-0">
          {cv.summary.trim() && (
            <section>
              <h3 className="mb-2 border-b border-border pb-1 text-xl font-bold text-primary">نبذة</h3>
              <p className="whitespace-pre-wrap break-words text-sm leading-7">{cv.summary}</p>
            </section>
          )}
          {printable.map((s) => (
            <section key={s.id} className="break-inside-avoid">
              <h3 className="mb-2 border-b border-border pb-1 text-xl font-bold text-primary">{s.title}</h3>
              <ul className="list-disc space-y-1.5 pr-5 text-sm leading-7 marker:text-gold">
                {s.items
                  .filter((i) => i.text.trim())
                  .map((i) => (
                    <li key={i.id} className="whitespace-pre-wrap break-words">{i.text}</li>
                  ))}
              </ul>
            </section>
          ))}
          {!cv.summary.trim() && printable.length === 0 && (
            <p className="text-center text-sm text-muted-foreground print:hidden">
              لم تُضف بنود بعد. انتقلي إلى «تحرير» لإضافة بياناتك.
            </p>
          )}
        </div>
      </article>

      <AttachmentManager category="cv" title="مرفقات السيرة الذاتية" />

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.kind === "photo" ? "إزالة الصورة؟" : "حذف القسم؟"}
        description={
          confirm?.kind === "section"
            ? `سيُحذف قسم «${confirm.title || "بدون عنوان"}» وجميع بنوده.`
            : "ستُحذف الصورة الشخصية من هذا الجهاز."
        }
        onConfirm={() => {
          if (confirm?.kind === "photo") void removeAsset(PHOTO_ASSET);
          if (confirm?.kind === "section") {
            const id = confirm.id;
            update((p) => ({ ...p, sections: p.sections.filter((s) => s.id !== id) }));
          }
          setConfirm(null);
        }}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}
