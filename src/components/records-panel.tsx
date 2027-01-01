import { ListChecks, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { EMPTY_RECORDS, newId, recordsKey, useStored, type RecordItem } from "@/lib/local-store";
import type { CategoryDef } from "@/lib/sections";

export function RecordsPanel({ category }: { category: CategoryDef }) {
  const [records, setRecords] = useStored<RecordItem[]>(
    recordsKey(category.storageKey),
    EMPTY_RECORDS,
  );
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<RecordItem | "new" | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState<RecordItem | null>(null);

  const primary = category.fields.find((f) => f.primary) ?? category.fields[0];
  const others = category.fields.filter((f) => f !== primary);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? records.filter((r) => Object.values(r.values).some((v) => v.toLowerCase().includes(q)))
      : records;
    return [...list].sort((a, b) => b.createdAt - a.createdAt);
  }, [records, query]);

  function startEdit(r: RecordItem | "new") {
    setDraft(r === "new" ? {} : { ...r.values });
    setError("");
    setEditing(r);
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!primary || !editing) return;
    const values: Record<string, string> = {};
    for (const f of category.fields) {
      const v = (draft[f.key] ?? "").trim();
      if (v) values[f.key] = v;
    }
    if (!values[primary.key]) {
      setError(`حقل «${primary.label}» مطلوب`);
      return;
    }
    const ok =
      editing === "new"
        ? setRecords((prev) => [...prev, { id: newId(), createdAt: Date.now(), values }])
        : setRecords((prev) => prev.map((r) => (r.id === editing.id ? { ...r, values } : r)));
    if (!ok) {
      setError("تعذّر الحفظ على هذا الجهاز");
      return;
    }
    toast.success(editing === "new" ? "تمت الإضافة" : "تم حفظ التعديل");
    setEditing(null);
  }

  if (!primary) return null;

  return (
    <section className="card-elegant p-4 sm:p-6 print:hidden" aria-label="السجل">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold text-primary">
          <ListChecks className="size-5 text-teal" />
          السجل
          <span
            data-testid="records-count"
            className="rounded-full bg-gold-soft px-2.5 py-0.5 font-sans text-xs font-semibold text-gold-foreground"
          >
            {records.length}
          </span>
        </h2>
        <Button onClick={() => startEdit("new")}>
          <Plus />
          إضافة {category.recordNoun}
        </Button>
      </div>

      {records.length > 0 && (
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث في السجل"
            aria-label="بحث في السجل"
            className="bg-card pr-9"
          />
        </div>
      )}

      {records.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">لا توجد بنود مسجلة بعد.</p>
      ) : shown.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">لا توجد نتائج مطابقة للبحث.</p>
      ) : (
        <ul className="divide-y divide-border">
          {shown.map((r) => (
            <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 py-3">
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold">{r.values[primary.key]}</p>
                <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                  {others.map((f) =>
                    r.values[f.key] ? (
                      <div key={f.key} className="flex min-w-0 gap-1">
                        <dt className="shrink-0">{f.label}:</dt>
                        <dd className="min-w-0 whitespace-pre-wrap break-words text-foreground">
                          {r.values[f.key]}
                        </dd>
                      </div>
                    ) : null,
                  )}
                </dl>
              </div>
              <div className="flex shrink-0 gap-0.5">
                <Button variant="ghost" size="icon-sm" aria-label={`تعديل ${r.values[primary.key] ?? ""}`} onClick={() => startEdit(r)}>
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`حذف ${r.values[primary.key] ?? ""}`}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setToDelete(r)}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto">
          <form onSubmit={save} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>
                {editing === "new" ? `إضافة ${category.recordNoun}` : `تعديل ${category.recordNoun}`}
              </DialogTitle>
              <DialogDescription>{category.title}</DialogDescription>
            </DialogHeader>
            {category.fields.map((f) => {
              const id = `rec-${category.storageKey}-${f.key}`;
              const common = {
                id,
                value: draft[f.key] ?? "",
                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                  setDraft((d) => ({ ...d, [f.key]: e.target.value }));
                  setError("");
                },
              };
              return (
                <div key={f.key} className="grid gap-2">
                  <Label htmlFor={id}>
                    {f.label}
                    {f === primary && <span className="text-destructive"> *</span>}
                  </Label>
                  {f.type === "textarea" ? (
                    <Textarea {...common} rows={3} />
                  ) : (
                    <Input {...common} type={f.type} />
                  )}
                </div>
              );
            })}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                إلغاء
              </Button>
              <Button type="submit">حفظ</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!toDelete}
        title="حذف البند؟"
        description={toDelete ? `سيُحذف «${toDelete.values[primary.key] ?? ""}» من السجل.` : ""}
        onConfirm={() => {
          if (toDelete) setRecords((prev) => prev.filter((r) => r.id !== toDelete.id));
          setToDelete(null);
          toast.success("تم حذف البند");
        }}
        onClose={() => setToDelete(null)}
      />
    </section>
  );
}
