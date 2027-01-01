import { Link2, RefreshCw, UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { addInitiative, addLinkAttachment, refresh, uploadRaw, useCloud } from "@/lib/cloud";
import { listAttachments, type Attachment as LocalFile } from "@/lib/idb";
import { EMPTY_RECORDS, readStored, recordsKey, writeStored, type RecordItem } from "@/lib/local-store";

const BOX = "mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold bg-gold-soft p-4 text-primary print:hidden";
const MOVED = "moved-to-cloud";
const INITIATIVES = recordsKey("achievements.initiatives");

/** حالة الاتصال، وتنبيه الزائر بلا رابط خاص، ونقل ما حُفظ في الجهاز سابقًا */
export function CloudBar() {
  const { status, role } = useCloud();
  if (status === "loading") return <p role="status" className="mb-5 text-gold-ink print:hidden">جارٍ تحميل الملفات…</p>;
  if (status === "error") return <div role="alert" className={BOX}><p>تعذّر تحميل الملفات. تأكدي من الاتصال.</p><Button type="button" onClick={() => void refresh()} className="text-gold"><RefreshCw /> إعادة المحاولة</Button></div>;
  if (role === "guest") return <p className={BOX}>الشواهد لا تظهر من الرابط العام. افتحي المنصة من الرابط الخاص المرسل إليك.</p>;
  return role === "editor" ? <MoveLocal /> : null;
}

function MoveLocal() {
  const { items, initiatives } = useCloud();
  const [files, setFiles] = useState<LocalFile[]>([]);
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const moved = new Set([...readStored<string[]>(MOVED, []), ...items.map((a) => a.id), ...initiatives.map((i) => i.id)]);
    setRecords(readStored<RecordItem[]>(INITIATIVES, EMPTY_RECORDS).filter((r) => !moved.has(r.id)));
    listAttachments().then((all) => setFiles(all.filter((a) => !moved.has(a.id)))).catch(() => undefined);
  }, [items, initiatives]);
  if (!files.length && !records.length) return null;
  async function move() {
    setBusy(true);
    const done: string[] = [];
    let failed = 0;
    for (const r of records) { try { await addInitiative(r.values["title"] || "مبادرة", r.id, r.createdAt); done.push(r.id); } catch { failed++; } }
    for (const f of files) {
      try {
        if (f.kind === "link" && f.url) await addLinkAttachment(f.category, f.url, f.name, f.id, f.createdAt);
        else if (f.blob) await uploadRaw({ id: f.id, category: f.category, name: f.name, createdAt: f.createdAt }, f.blob);
        done.push(f.id);
      } catch { failed++; }
    }
    writeStored(MOVED, [...readStored<string[]>(MOVED, []), ...done]);
    await refresh();
    setBusy(false);
    if (failed) toast.error(`تعذّر نقل بعض الملفات، وعددها ${failed}`); else toast.success("نُقلت الملفات إلى المنصة");
  }
  return <div className={BOX}><p>في هذا الجهاز ملفات رُفعت سابقًا ولا تظهر للمديرة، وعددها {files.length + records.length}</p><Button type="button" disabled={busy} onClick={() => void move()} className="text-gold"><UploadCloud /> {busy ? "جارٍ النقل…" : "نقلها إلى المنصة"}</Button></div>;
}

export function ShareButton() {
  const { role, share } = useCloud();
  if (role !== "editor" || !share) return null;
  async function send() {
    const url = `${window.location.origin}/${share}.html`;
    if (window.matchMedia("(pointer: coarse)").matches && navigator.share) {
      try { await navigator.share({ title: "منصة حنان الإدارية", url }); return; }
      catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); toast.success("نُسخ رابط المشاهدة"); }
    catch { window.prompt("انسخي رابط المشاهدة", url); }
  }
  return <Button type="button" onClick={() => void send()} className="h-12 w-full border border-gold text-base text-gold print:hidden"><Link2 /> إرسال رابط المشاهدة للمديرة</Button>;
}
