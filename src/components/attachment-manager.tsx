import {
  Archive,
  Download,
  ExternalLink,
  Eye,
  File as FileIcon,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  List,
  Paperclip,
  Plus,
  Search,
  Trash2,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ACCEPT_ATTR,
  KIND_LABEL,
  checkFile,
  formatBytes,
  formatDate,
  normalizeLink,
} from "@/lib/attachment-rules";
import { downloadBlob } from "@/lib/export-word";
import {
  addFileAttachment,
  addLinkAttachment,
  deleteAttachment,
  useAttachments,
  useBlobUrl,
  type Attachment,
} from "@/lib/idb";
import { cn } from "@/lib/utils";

type SortKey = "newest" | "oldest" | "name" | "size";
const SORT_LABEL: Record<SortKey, string> = {
  newest: "الأحدث أولًا",
  oldest: "الأقدم أولًا",
  name: "الاسم",
  size: "الحجم",
};

export const KIND_ICON: Record<Attachment["kind"], LucideIcon> = {
  image: ImageIcon,
  pdf: FileText,
  office: FileSpreadsheet,
  text: FileIcon,
  archive: Archive,
  link: Link2,
};

export function openAttachment(a: Attachment) {
  if (a.kind === "link" && a.url) {
    window.open(a.url, "_blank", "noopener,noreferrer");
    return;
  }
  if (!a.blob) return;
  // الملفات النصية تُفتح كنص خام دائمًا
  const blob =
    a.kind === "text" ? new Blob([a.blob], { type: "text/plain;charset=utf-8" }) : a.blob;
  const url = URL.createObjectURL(blob);
  // رابط عادي دون noopener: سفاري لا يفتح الملفات المحلية معه
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "opener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 300_000);
}

export function downloadAttachment(a: Attachment) {
  if (!a.blob) return;
  // في الجوال تُفتح قائمة المشاركة وفيها «حفظ في الملفات»، لأن التنزيل المباشر لا يعمل في كل متصفحاته
  const file = new File([a.blob], a.name, { type: a.blob.type || a.mime });
  if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    const blob = a.blob;
    navigator.share({ files: [file] }).catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) downloadBlob(blob, a.name);
    });
    return;
  }
  downloadBlob(a.blob, a.name);
}

function Thumb({ item, className }: { item: Attachment; className?: string }) {
  const url = useBlobUrl(item.kind === "image" ? item.blob : undefined);
  const Icon = KIND_ICON[item.kind];
  if (url)
    return <img src={url} alt="" loading="lazy" className={cn("object-cover", className)} />;
  return (
    <div className={cn("grid place-items-center bg-teal-soft text-teal", className)}>
      <Icon className="size-1/2 max-h-8 max-w-8" />
    </div>
  );
}

function Preview({ item }: { item: Attachment }) {
  const url = useBlobUrl(item.kind === "image" || item.kind === "pdf" ? item.blob : undefined);
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    if (item.kind !== "text" || !item.blob) return;
    let cancelled = false;
    item.blob
      .slice(0, 200_000)
      .text()
      .then((t) => !cancelled && setText(t))
      .catch(() => !cancelled && setText(""));
    return () => {
      cancelled = true;
    };
  }, [item]);

  if (item.kind === "link")
    return (
      <div className="rounded-lg border border-border bg-muted p-4 text-sm">
        <p className="mb-1 text-muted-foreground">عنوان الرابط</p>
        <p dir="ltr" className="break-all text-left font-medium text-teal">
          {item.url}
        </p>
      </div>
    );
  if (item.kind === "image")
    return url ? (
      <img src={url} alt={item.name} className="mx-auto max-h-[65vh] rounded-lg object-contain" />
    ) : null;
  if (item.kind === "pdf")
    return url ? (
      <object
        data={url}
        type="application/pdf"
        aria-label={item.name}
        className="h-[65vh] w-full rounded-lg border border-border"
      >
        <p className="p-4 text-sm text-muted-foreground">
          تعذّر عرض الملف هنا. استخدمي «فتح» أو «تنزيل».
        </p>
      </object>
    ) : null;
  if (item.kind === "text")
    return (
      <pre
        dir="auto"
        className="max-h-[65vh] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-muted p-4 text-sm"
      >
        {text ?? "جارٍ التحميل…"}
        {item.size > 200_000 ? "\n\n… (عُرض أول الملف فقط)" : ""}
      </pre>
    );
  return (
    <div className="rounded-lg border border-dashed border-border bg-muted p-8 text-center text-sm text-muted-foreground">
      لا تتوفر معاينة داخل المنصة لهذا النوع من الملفات. استخدمي «فتح» أو «تنزيل».
    </div>
  );
}

export function AttachmentManager({
  category,
  title = "المرفقات",
}: {
  category: string;
  title?: string;
}) {
  const { items, status } = useAttachments(category);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<"list" | "grid">("list");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkName, setLinkName] = useState("");
  const [linkError, setLinkError] = useState("");
  const [preview, setPreview] = useState<Attachment | null>(null);
  const [toDelete, setToDelete] = useState<Attachment | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? items.filter(
          (a) => a.name.toLowerCase().includes(q) || (a.url ?? "").toLowerCase().includes(q),
        )
      : [...items];
    list.sort((a, b) => {
      if (sort === "newest") return b.createdAt - a.createdAt;
      if (sort === "oldest") return a.createdAt - b.createdAt;
      if (sort === "size") return b.size - a.size;
      return a.name.localeCompare(b.name, "ar");
    });
    return list;
  }, [items, query, sort]);

  async function handleFiles(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    let added = 0;
    const rejected: string[] = [];
    for (const file of files) {
      const check = checkFile(file);
      if (!check.ok) {
        rejected.push(`${file.name}: ${check.reason}`);
        continue;
      }
      try {
        await addFileAttachment(category, file, check.kind);
        added++;
      } catch {
        rejected.push(`${file.name}: تعذّر الحفظ (قد تكون مساحة التخزين ممتلئة)`);
      }
    }
    setBusy(false);
    if (added) toast.success(added === 1 ? "تم رفع الملف" : `تم رفع ${added} ملفات`);
    if (rejected.length)
      toast.error("لم تُرفع بعض الملفات", { description: rejected.join("\n"), duration: 9000 });
  }

  async function submitLink(e: React.FormEvent) {
    e.preventDefault();
    const url = normalizeLink(linkUrl);
    if (!url) {
      setLinkError("أدخلي رابطًا صحيحًا يبدأ بـ http:// أو https://");
      return;
    }
    try {
      await addLinkAttachment(category, url, linkName);
      toast.success("تمت إضافة الرابط");
      setLinkOpen(false);
      setLinkUrl("");
      setLinkName("");
      setLinkError("");
    } catch {
      setLinkError("تعذّر حفظ الرابط على هذا الجهاز");
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    try {
      await deleteAttachment(toDelete.id);
      toast.success("تم حذف المرفق");
    } catch {
      toast.error("تعذّر حذف المرفق");
    }
    setToDelete(null);
  }

  const actions = (a: Attachment) => (
    <div className="flex shrink-0 items-center gap-0.5">
      <Button variant="ghost" size="icon-sm" aria-label={`معاينة ${a.name}`} title="معاينة" onClick={() => setPreview(a)}>
        <Eye />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label={`فتح ${a.name}`} title="فتح" onClick={() => openAttachment(a)}>
        <ExternalLink />
      </Button>
      {a.kind !== "link" && (
        <Button variant="ghost" size="icon-sm" aria-label={`تنزيل ${a.name}`} title="تنزيل" onClick={() => downloadAttachment(a)}>
          <Download />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`حذف ${a.name}`}
        title="حذف"
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => setToDelete(a)}
      >
        <Trash2 />
      </Button>
    </div>
  );

  const meta = (a: Attachment) =>
    [KIND_LABEL[a.kind], a.kind === "link" ? null : formatBytes(a.size), formatDate(a.createdAt)]
      .filter(Boolean)
      .join(" · ");

  return (
    <section className="card-elegant p-4 sm:p-6 print:hidden" aria-label={title}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold text-primary">
          <Paperclip className="size-5 text-teal" />
          {title}
          <span
            data-testid="attachments-count"
            className="rounded-full bg-gold-soft px-2.5 py-0.5 font-sans text-xs font-semibold text-gold-foreground"
          >
            {items.length}
          </span>
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => inputRef.current?.click()} disabled={busy}>
            <Upload />
            {busy ? "جارٍ الرفع…" : "رفع ملفات"}
          </Button>
          <Button variant="outline" onClick={() => setLinkOpen(true)}>
            <Plus />
            إضافة رابط
          </Button>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT_ATTR}
        className="sr-only"
        aria-label={`اختيار ملفات ${title}`}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          void handleFiles(files);
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFiles(Array.from(e.dataTransfer.files));
        }}
        className={cn(
          "mb-4 rounded-xl border border-dashed px-4 py-3 text-center text-xs text-muted-foreground transition-colors",
          dragging ? "border-teal bg-teal-soft text-accent-foreground" : "border-input bg-muted/60",
        )}
      >
        اسحبي الملفات وأفلتيها هنا · حتى 25 ميجابايت للملف · صور، PDF، Office، نصوص، أرشيف
      </div>

      {items.length > 0 && (
        <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="بحث في المرفقات"
              aria-label="بحث في المرفقات"
              className="bg-card pr-9"
            />
          </div>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="bg-card sm:w-40" aria-label="فرز المرفقات">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {SORT_LABEL[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex rounded-md border border-input bg-card p-0.5" role="group" aria-label="طريقة العرض">
            <Button
              variant={view === "list" ? "default" : "ghost"}
              size="icon-sm"
              aria-label="عرض قائمة"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
            >
              <List />
            </Button>
            <Button
              variant={view === "grid" ? "default" : "ghost"}
              size="icon-sm"
              aria-label="عرض شبكة"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
            >
              <LayoutGrid />
            </Button>
          </div>
        </div>
      )}

      {status === "loading" && <p className="py-6 text-center text-sm text-muted-foreground">جارٍ التحميل…</p>}
      {status === "error" && (
        <p className="rounded-lg bg-destructive/10 p-4 text-center text-sm text-destructive">
          تعذّر الوصول إلى مساحة التخزين المحلية في هذا المتصفح.
        </p>
      )}
      {status === "ready" && items.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">لا توجد مرفقات في هذه الفئة بعد.</p>
      )}
      {status === "ready" && items.length > 0 && shown.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">لا توجد نتائج مطابقة للبحث.</p>
      )}

      {view === "list" ? (
        <ul className="divide-y divide-border">
          {shown.map((a) => (
            <li key={a.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
              <Thumb item={a} className="size-11 rounded-lg" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold" title={a.name}>
                  {a.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">{meta(a)}</p>
              </div>
              <div className="col-span-2 justify-self-end sm:col-span-1">{actions(a)}</div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((a) => (
            <li key={a.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-background">
              <button type="button" onClick={() => setPreview(a)} aria-label={`معاينة ${a.name}`} className="block">
                <Thumb item={a} className="aspect-[4/3] w-full" />
              </button>
              <div className="min-w-0 p-2.5">
                <p className="truncate text-sm font-semibold" title={a.name}>
                  {a.name}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">{meta(a)}</p>
                <div className="mt-1 flex justify-end">{actions(a)}</div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent>
          <form onSubmit={submitLink} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>إضافة رابط</DialogTitle>
              <DialogDescription>تُقبل الروابط التي تبدأ بـ http أو https فقط.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor={`link-url-${category}`}>الرابط</Label>
              <Input
                id={`link-url-${category}`}
                dir="ltr"
                inputMode="url"
                placeholder="https://"
                value={linkUrl}
                onChange={(e) => {
                  setLinkUrl(e.target.value);
                  setLinkError("");
                }}
                aria-invalid={!!linkError}
              />
              {linkError && (
                <p role="alert" className="text-xs text-destructive">
                  {linkError}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`link-name-${category}`}>عنوان الرابط (اختياري)</Label>
              <Input id={`link-name-${category}`} value={linkName} onChange={(e) => setLinkName(e.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setLinkOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit">حفظ الرابط</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
          {preview && (
            <>
              <DialogHeader>
                <DialogTitle className="break-words pl-6 leading-7">{preview.name}</DialogTitle>
                <DialogDescription>{meta(preview)}</DialogDescription>
              </DialogHeader>
              <Preview item={preview} />
              <DialogFooter>
                {preview.kind !== "link" && (
                  <Button variant="outline" onClick={() => downloadAttachment(preview)}>
                    <Download />
                    تنزيل
                  </Button>
                )}
                <Button onClick={() => openAttachment(preview)}>
                  <ExternalLink />
                  فتح
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!toDelete}
        title="حذف المرفق؟"
        description={toDelete ? `سيُحذف «${toDelete.name}» نهائيًا من هذا الجهاز.` : ""}
        onConfirm={() => void confirmDelete()}
        onClose={() => setToDelete(null)}
      />
    </section>
  );
}
