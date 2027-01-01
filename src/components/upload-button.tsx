import { Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ACCEPT_ATTR, checkFile } from "@/lib/attachment-rules";
import { addFileAttachment } from "@/lib/idb";
import { cn } from "@/lib/utils";

/**
 * زر رفع ملفات. حقل الملف نفسه يغطي الزر ويستقبل الضغطة مباشرة،
 * لأن فتحه برمجيًا لا يعمل في بعض متصفحات الجوال والنوافذ المضمّنة.
 */
export function UploadButton({ category, label, text, className }: { category: string; label: string; text: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  async function upload(picked: File[]) {
    if (!picked.length) return;
    setBusy(true);
    let added = 0;
    for (const file of picked) {
      const check = checkFile(file);
      if (!check.ok) { toast.error(`${file.name}: ${check.reason}`); continue; }
      try { await addFileAttachment(category, file, check.kind); added++; }
      catch (error) {
        const full = error instanceof DOMException && error.name === "QuotaExceededError";
        toast.error(`${file.name}: ${full ? "مساحة التخزين ممتلئة" : "تعذّر الحفظ. افتحي المنصة في متصفح سفاري أو كروم دون وضع التصفح الخاص"}`, { duration: 9000 });
      }
    }
    setBusy(false);
    if (added) toast.success(added === 1 ? "تم حفظ الملف" : `تم حفظ الملفات، وعددها ${added}`);
  }
  return (
    <span className={cn("relative inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-lg border border-gold bg-primary px-4 text-base font-medium text-gold transition-colors focus-within:ring-2 focus-within:ring-gold focus-within:ring-offset-2 hover:bg-ink-deep print:hidden", busy && "opacity-60", className)}>
      <Upload aria-hidden className="size-5" />
      {busy ? "جارٍ الحفظ…" : text}
      <input
        type="file"
        multiple
        accept={ACCEPT_ATTR}
        disabled={busy}
        aria-label={label}
        className="absolute inset-0 h-full w-full cursor-pointer text-[0] opacity-0 file:h-full file:w-full file:cursor-pointer"
        onChange={(e) => { const list = Array.from(e.target.files ?? []); e.target.value = ""; void upload(list); }}
      />
    </span>
  );
}
