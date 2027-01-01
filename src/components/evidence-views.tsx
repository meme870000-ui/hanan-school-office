// بطاقات البنود بنسبة اكتمالها، وصفحة البند بشواهده المرقمة.
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronLeft, Download, ExternalLink, Printer, Trash2, Upload, X } from "lucide-react";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { KIND_ICON, downloadAttachment, openAttachment } from "@/components/attachment-manager";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ACCEPT_ATTR, checkFile } from "@/lib/attachment-rules";
import { countDone, evidenceCategory, looseCategory, percentDone, type EvidenceItem, type PerformanceItem } from "@/lib/evidence";
import { addFileAttachment, deleteAttachment, useAttachments, type Attachment } from "@/lib/idb";
import { cn } from "@/lib/utils";

const FRAME = "rounded-2xl border-2 border-primary bg-card shadow-sm outline outline-1 -outline-offset-[6px] outline-gold";

export function useFilled() {
  const { items } = useAttachments();
  const filled = useMemo(() => new Set(items.map((a) => a.category)), [items]);
  return { items, filled };
}

export function OverallCard({ percent }: { percent: number }) {
  return (
    <section aria-label="نسبة الإنجاز الكلي" className="rounded-2xl border-2 border-gold bg-primary p-6 text-primary-foreground">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gold">نسبة الإنجاز الكلي</h2>
        <p className="font-sans text-4xl font-bold text-gold">{percent}%</p>
      </div>
      <Bar percent={percent} label="نسبة الإنجاز الكلي" className="mt-4 bg-white/15" />
    </section>
  );
}

function Bar({ percent, label, className }: { percent: number; label: string; className?: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className={cn("h-3 overflow-hidden rounded-full", className)}>
      <div className="h-full rounded-full bg-gold transition-all" style={{ width: percent + "%" }} />
    </div>
  );
}

function Ring({ percent }: { percent: number }) {
  const length = 2 * Math.PI * 30;
  return (
    <span className="relative grid size-[4.5rem] shrink-0 place-items-center">
      <svg viewBox="0 0 72 72" aria-hidden className="absolute inset-0 -rotate-90">
        <circle cx="36" cy="36" r="30" fill="none" stroke="var(--gold-soft)" strokeWidth="7" />
        <circle cx="36" cy="36" r="30" fill="none" stroke="var(--gold)" strokeWidth="7" strokeDasharray={length} strokeDashoffset={length * (1 - percent / 100)} strokeLinecap={percent ? "round" : "butt"} />
      </svg>
      <span className="font-sans text-base font-bold text-primary">{percent}%</span>
    </span>
  );
}

export function ItemCard({ item, filled, to }: { item: PerformanceItem; filled: ReadonlySet<string>; to: "/competencies" | "/initiatives" }) {
  return (
    <Link to={to} search={{ item: item.id }} className={cn(FRAME, "flex items-center gap-4 p-5 transition-colors hover:bg-gold-soft focus-visible:ring-2 focus-visible:ring-gold")}>
      <Ring percent={percentDone(item, filled)} />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl font-bold leading-snug text-primary">{item.title}</span>
        <span className="mt-1 block text-sm text-gold-ink">الشواهد: {countDone(item, filled)} من {item.evidence.length}</span>
      </span>
      <ChevronLeft className="size-6 shrink-0 text-gold-ink print:hidden" />
    </Link>
  );
}

function FileRow({ file }: { file: Attachment }) {
  const [asking, setAsking] = useState(false);
  const Icon = KIND_ICON[file.kind];
  async function remove() {
    setAsking(false);
    try { await deleteAttachment(file.id); toast.success("تم حذف الشاهد"); } catch { toast.error("تعذّر حذف الشاهد"); }
  }
  return (
    <li className="flex items-center gap-2 rounded-lg border border-gold/60 bg-card px-3 py-1.5">
      <Icon className="size-5 shrink-0 text-gold-ink" />
      <span className="min-w-0 flex-1 truncate text-sm text-primary" title={file.name}>{file.name}</span>
      <span className="flex shrink-0 print:hidden">
        <Button type="button" variant="ghost" size="icon-sm" title="فتح" aria-label={"فتح " + file.name} onClick={() => openAttachment(file)}><ExternalLink /></Button>
        {file.kind !== "link" && <Button type="button" variant="ghost" size="icon-sm" title="تنزيل" aria-label={"تنزيل " + file.name} onClick={() => downloadAttachment(file)}><Download /></Button>}
        <Button type="button" variant="ghost" size="icon-sm" title="حذف" aria-label={"حذف " + file.name} className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setAsking(true)}><Trash2 /></Button>
      </span>
      <ConfirmDialog open={asking} title="حذف الشاهد؟" description={`سيُحذف «${file.name}» نهائيًا من هذا الجهاز.`} onConfirm={() => void remove()} onClose={() => setAsking(false)} />
    </li>
  );
}

function EvidenceCard({ number, evidence, category, files }: { number: number; evidence: EvidenceItem; category: string; files: Attachment[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const done = files.length > 0;
  async function upload(picked: File[]) {
    setBusy(true);
    let added = 0;
    for (const file of picked) {
      const check = checkFile(file);
      if (!check.ok) { toast.error(`${file.name}: ${check.reason}`); continue; }
      try { await addFileAttachment(category, file, check.kind); added++; }
      catch { toast.error(`${file.name}: تعذّر الحفظ، وقد تكون مساحة التخزين ممتلئة`); }
    }
    setBusy(false);
    if (added) toast.success(added === 1 ? "تم رفع الشاهد" : `تم رفع ${added} شواهد`);
  }
  return (
    <li className={cn(FRAME, "break-inside-avoid space-y-4 p-5")}>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-sans text-lg font-bold text-gold">{number}</span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold text-primary">{evidence.title}</h2>
          <p className="text-sm text-gold-ink">({evidence.hint})</p>
        </div>
      </div>
      <div className="space-y-3 rounded-xl bg-background p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={cn("flex items-center gap-2 font-semibold", done ? "text-teal" : "text-destructive")}>
            {done ? <Check className="size-5" /> : <X className="size-5" />}
            {done ? `متوفر، عدد الشواهد ${files.length}` : "غير متوفر"}
          </p>
          <input ref={input} type="file" multiple accept={ACCEPT_ATTR} className="sr-only" tabIndex={-1} aria-label={"ملف " + evidence.title} onChange={(e) => { const list = Array.from(e.target.files ?? []); e.target.value = ""; void upload(list); }} />
          <Button type="button" disabled={busy} onClick={() => input.current?.click()} aria-label={"رفع شاهد: " + evidence.title} className="h-11 border border-gold text-base text-gold print:hidden"><Upload />{busy ? "جارٍ الرفع…" : done ? "إضافة" : "رفع"}</Button>
        </div>
        {done && <ul className="space-y-2">{files.map((f) => <FileRow key={f.id} file={f} />)}</ul>}
      </div>
    </li>
  );
}

export function ItemDetail({ item, items, filled, back, children }: { item: PerformanceItem; items: Attachment[]; filled: ReadonlySet<string>; back: "/competencies" | "/initiatives"; children?: ReactNode }) {
  const percent = percentDone(item, filled);
  const loose = items.filter((a) => a.category === looseCategory(item.id));
  const of = (category: string) => items.filter((a) => a.category === category);
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <Link to={back} search={{}} aria-label="رجوع" className="grid size-12 shrink-0 place-items-center rounded-xl border-2 border-gold bg-card text-primary hover:bg-gold-soft print:hidden"><ArrowRight className="size-6" /></Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">{item.title}{item.weight !== undefined && <span className="ms-2 font-sans text-lg text-gold-ink">({item.weight}%)</span>}</h1>
          <p className="text-gold-ink">{countDone(item, filled)} من {item.evidence.length} مكتمل</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Bar percent={percent} label="نسبة اكتمال الشواهد" className="flex-1 bg-gold-soft" />
        <span className="rounded-lg bg-primary px-3 py-1.5 font-sans font-bold text-gold">{percent}%</span>
      </div>
      <ol className="space-y-4">
        {item.evidence.map((e, i) => <EvidenceCard key={i} number={i + 1} evidence={e} category={evidenceCategory(item.id, i)} files={of(evidenceCategory(item.id, i))} />)}
      </ol>
      {loose.length > 0 && <section className={cn(FRAME, "space-y-3 p-5")}><h2 className="text-xl font-bold text-primary">شواهد أخرى</h2><ul className="space-y-2">{loose.map((f) => <FileRow key={f.id} file={f} />)}</ul></section>}
      <div className="flex flex-wrap justify-center gap-3 print:hidden">
        <Button type="button" variant="outline" className="h-12 border-2 border-primary px-8 text-base text-primary" onClick={() => window.print()}><Printer /> طباعة</Button>
        {children}
      </div>
    </div>
  );
}
