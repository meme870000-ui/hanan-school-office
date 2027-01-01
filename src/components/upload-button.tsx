import { useBlocker } from "@tanstack/react-router";
import { Save, Upload, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ACCEPT_ATTR, checkFile, type FileKind } from "@/lib/attachment-rules";
import { addFileAttachment } from "@/lib/idb";
import { cn } from "@/lib/utils";

type Picked = { file: File; kind: FileKind };

/**
 * زر رفع ملفات. حقل الملف نفسه يغطي الزر ويستقبل الضغطة مباشرة،
 * لأن فتحه برمجيًا لا يعمل في بعض متصفحات الجوال والنوافذ المضمّنة.
 * لا يكتمل الرفع إلا بزر «حفظ»، ولا يُسمح بمغادرة الصفحة قبل الحفظ أو الإلغاء.
 */
export function UploadButton({ category, label, text, className }: { category: string; label: string; text: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<Picked[]>([]);
  const pending = picked.length > 0;

  useBlocker({
    disabled: !pending,
    enableBeforeUnload: pending,
    shouldBlockFn: () => { toast.error("لم يُحفظ الملف بعد. اضغطي «حفظ» أو «إلغاء» أولًا", { id: "unsaved" }); return true; },
  });

  function choose(files: File[]) {
    const ok: Picked[] = [];
    for (const file of files) {
      const check = checkFile(file);
      if (check.ok) ok.push({ file, kind: check.kind });
      else toast.error(`${file.name}: ${check.reason}`);
    }
    setPicked(ok);
  }

  async function save() {
    setBusy(true);
    const failed: Picked[] = [];
    for (const p of picked) {
      try { await addFileAttachment(category, p.file, p.kind); }
      catch (error) {
        failed.push(p);
        const full = error instanceof DOMException && error.name === "QuotaExceededError";
        toast.error(`${p.file.name}: ${full ? "مساحة التخزين ممتلئة" : "تعذّر الحفظ. افتحي المنصة في متصفح سفاري أو كروم دون وضع التصفح الخاص"}`, { duration: 9000 });
      }
    }
    const added = picked.length - failed.length;
    setPicked(failed);
    setBusy(false);
    if (added) toast.success(added === 1 ? "تم حفظ الملف" : `تم حفظ الملفات، وعددها ${added}`);
  }

  if (pending) return (
    <div role="group" aria-label={"حفظ " + label} className="relative space-y-3 rounded-xl border-2 border-gold bg-card p-4 text-start text-primary print:hidden">
      <p className="font-semibold text-destructive">لم يكتمل التحميل، اضغطي «حفظ»</p>
      <ul className="space-y-1 text-sm">{picked.map((p, i) => <li key={i} className="truncate" title={p.file.name}>{p.file.name}</li>)}</ul>
      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={() => void save()} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-gold px-4 text-lg font-bold text-gold-foreground hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60">
          <Save aria-hidden className="size-5" /> {busy ? "جارٍ الحفظ…" : "حفظ"}
        </button>
        <button type="button" disabled={busy} onClick={() => setPicked([])} className="inline-flex h-12 items-center justify-center gap-1 rounded-lg border border-primary/40 px-4 font-medium text-primary hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60">
          <X aria-hidden className="size-4" /> إلغاء
        </button>
      </div>
    </div>
  );

  return (
    <span className={cn("relative inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-lg border border-gold bg-primary px-4 text-base font-medium text-gold transition-colors focus-within:ring-2 focus-within:ring-gold focus-within:ring-offset-2 hover:bg-ink-deep print:hidden", className)}>
      <Upload aria-hidden className="size-5" />
      {text}
      <input
        type="file"
        multiple
        accept={ACCEPT_ATTR}
        aria-label={label}
        className="absolute inset-0 h-full w-full cursor-pointer text-[0] opacity-0 file:h-full file:w-full file:cursor-pointer"
        onChange={(e) => { const list = Array.from(e.target.files ?? []); e.target.value = ""; choose(list); }}
      />
    </span>
  );
}
