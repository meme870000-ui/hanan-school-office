import { Download, ExternalLink, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { KIND_ICON, downloadAttachment, openAttachment } from "@/components/attachment-manager";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { UploadButton } from "@/components/upload-button";
import { KIND_LABEL, formatBytes } from "@/lib/attachment-rules";
import { deleteAttachment, useAttachments, useCanEdit, type Attachment } from "@/lib/cloud";

const CATEGORY = "cv";

function FileCard({ file }: { file: Attachment }) {
  const [asking, setAsking] = useState(false);
  const image = file.kind === "image" ? file.src : undefined;
  const canEdit = useCanEdit();
  const Icon = KIND_ICON[file.kind];
  async function remove() {
    setAsking(false);
    try { await deleteAttachment(file.id); toast.success("تم حذف الملف"); } catch { toast.error("تعذّر حذف الملف"); }
  }
  return (
    <li className="frame-elegant space-y-4 p-5">
      {image && <img src={image} alt={file.name} className="max-h-[70vh] w-full rounded-lg object-contain" />}
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold bg-gold-soft text-primary"><Icon className="size-6" /></span>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-primary" title={file.name}>{file.name}</p>
          <p className="text-sm text-gold-ink">{KIND_LABEL[file.kind]}{file.kind !== "link" && " · " + formatBytes(file.size)}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button type="button" className="border border-gold text-gold" onClick={() => openAttachment(file)}><ExternalLink /> فتح</Button>
        {file.kind !== "link" && <Button type="button" variant="outline" className="border-gold text-primary" onClick={() => downloadAttachment(file)}><Download /> تنزيل</Button>}
        {canEdit && <Button type="button" variant="ghost" size="icon" title="حذف" aria-label={"حذف " + file.name} className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setAsking(true)}><Trash2 /></Button>}
      </div>
      <ConfirmDialog open={asking} title="حذف الملف؟" description={`سيُحذف «${file.name}» نهائيًا من المنصة.`} onConfirm={() => void remove()} onClose={() => setAsking(false)} />
    </li>
  );
}

export function AboutPage() {
  const { items } = useAttachments(CATEGORY);
  const files = [...items].sort((a, b) => b.createdAt - a.createdAt);
  return (
    <div className="space-y-5">
      <section aria-labelledby="about-title" className="rail relative overflow-hidden rounded-[1.125rem] border-2 border-gold px-6 py-10 text-center shadow-xl shadow-primary/20">
        <div aria-hidden className="pattern-geo pointer-events-none absolute inset-0 opacity-15" />
        <h1 id="about-title" className="relative text-4xl font-bold text-gold sm:text-5xl">نبذة</h1>
        <div aria-hidden className="gold-rule relative mx-auto my-6 w-32" />
        <UploadButton category={CATEGORY} label="تحميل ملف النبذة" text="تحميل ملف" className="h-12 border-0 bg-gold px-8 text-lg font-semibold text-gold-foreground hover:bg-gold-soft" />
      </section>
      {files.length > 0 && <ul className="space-y-4">{files.map((f) => <FileCard key={f.id} file={f} />)}</ul>}
    </div>
  );
}
