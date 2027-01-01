import { createFileRoute } from "@tanstack/react-router";
import { Download, ExternalLink, Files, HardDrive, Link2, ListChecks, Paperclip } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/app-shell";
import { KIND_ICON, downloadAttachment, openAttachment } from "@/components/attachment-manager";
import { Button } from "@/components/ui/button";
import { KIND_LABEL, formatBytes, formatDate } from "@/lib/attachment-rules";
import { useAttachments, type Attachment } from "@/lib/cloud";
import {
  EMPTY_RECORDS,
  readStored,
  recordsKey,
  useHydrated,
  useStoreVersion,
  type RecordItem,
} from "@/lib/local-store";
import {
  ACHIEVEMENT_CATEGORIES,
  COMPETENCIES_CATEGORY,
  TASK_CATEGORIES,
  describeStorageKey,
} from "@/lib/sections";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "لوحة التحكم | منصة حنان" },
      { name: "description", content: "عدادات المرفقات والسجلات وأحدث ما أُضيف." },
      { property: "og:title", content: "لوحة التحكم | منصة حنان" },
      { property: "og:description", content: "عدادات المرفقات والسجلات وأحدث ما أُضيف." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const RECORD_KEYS = [...TASK_CATEGORIES, ...ACHIEVEMENT_CATEGORIES, COMPETENCIES_CATEGORY].map((c) =>
  recordsKey(c.storageKey),
);
const KINDS: Attachment["kind"][] = ["image", "pdf", "office", "text", "archive", "link"];

function Dashboard() {
  const { items, status } = useAttachments();
  const hydrated = useHydrated();
  const version = useStoreVersion();
  const [usage, setUsage] = useState<number | null>(null);

  const recordsTotal = useMemo(() => {
    if (!hydrated) return 0;
    return RECORD_KEYS.reduce((n, k) => n + readStored<RecordItem[]>(k, EMPTY_RECORDS).length, 0);
    // version يعيد الحساب عند أي تعديل محلي
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, version]);

  useEffect(() => {
    let cancelled = false;
    navigator.storage
      ?.estimate?.()
      .then((e) => !cancelled && setUsage(e.usage ?? null))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [items.length]);

  const files = items.filter((a) => a.kind !== "link");
  const links = items.length - files.length;
  const filesBytes = files.reduce((n, a) => n + a.size, 0);
  const latest = [...items].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8);
  const byKind = KINDS.map((k) => ({ kind: k, count: items.filter((a) => a.kind === k).length }));
  const max = Math.max(1, ...byKind.map((k) => k.count));

  const stats = [
    { label: "إجمالي المرفقات", value: String(items.length), Icon: Paperclip, id: "total" },
    { label: "الملفات", value: String(files.length), Icon: Files, id: "files" },
    { label: "الروابط", value: String(links), Icon: Link2, id: "links" },
    { label: "بنود السجلات", value: String(recordsTotal), Icon: ListChecks, id: "records" },
    {
      label: "حجم الملفات",
      value: formatBytes(filesBytes),
      Icon: HardDrive,
      id: "size",
      hint: usage !== null ? `المساحة المستخدمة في المتصفح: ${formatBytes(usage)}` : undefined,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="لوحة التحكم" description="ملخص ما حُفظ على هذا الجهاز." />

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {stats.map(({ label, value, Icon, id, hint }) => (
          <li key={id} className="card-elegant relative overflow-hidden p-4">
            <span className="absolute inset-y-0 right-0 w-1 bg-gold" />
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 truncate text-xs font-medium text-muted-foreground">{label}</p>
              <Icon className="size-5 shrink-0 text-teal" />
            </div>
            <p data-testid={`stat-${id}`} className="mt-2 font-display text-3xl font-bold text-primary">
              {value}
            </p>
            {hint && <p className="mt-1 text-[11px] leading-4 text-muted-foreground">{hint}</p>}
          </li>
        ))}
      </ul>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="card-elegant p-4 sm:p-6" aria-label="أحدث المرفقات">
          <h2 className="mb-3 text-xl font-bold text-primary">أحدث المرفقات</h2>
          {status === "loading" && <p className="py-6 text-center text-sm text-muted-foreground">جارٍ التحميل…</p>}
          {status === "error" && (
            <p className="rounded-lg bg-destructive/10 p-4 text-center text-sm text-destructive">
              تعذّر الوصول إلى مساحة التخزين المحلية في هذا المتصفح.
            </p>
          )}
          {status === "ready" && latest.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">لم تُضف مرفقات بعد.</p>
          )}
          <ul className="divide-y divide-border">
            {latest.map((a) => {
              const Icon = KIND_ICON[a.kind];
              const where = describeStorageKey(a.category);
              return (
                <li key={a.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <span className="grid size-10 place-items-center rounded-lg bg-teal-soft text-teal">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold" title={a.name}>{a.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {where.group === where.title ? where.title : `${where.group} · ${where.title}`} ·{" "}
                      {formatDate(a.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0">
                    <Button variant="ghost" size="icon-sm" aria-label={`فتح ${a.name}`} onClick={() => openAttachment(a)}>
                      <ExternalLink />
                    </Button>
                    {a.kind !== "link" && (
                      <Button variant="ghost" size="icon-sm" aria-label={`تنزيل ${a.name}`} onClick={() => downloadAttachment(a)}>
                        <Download />
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card-elegant p-4 sm:p-6" aria-label="المرفقات حسب النوع">
          <h2 className="mb-4 text-xl font-bold text-primary">حسب النوع</h2>
          <ul className="space-y-3">
            {byKind.map(({ kind, count }) => (
              <li key={kind}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{KIND_LABEL[kind]}</span>
                  <span className="font-semibold">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-teal" style={{ width: `${(count / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
