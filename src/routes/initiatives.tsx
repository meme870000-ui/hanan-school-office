import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app-shell";
import { AttachmentManager } from "@/components/attachment-manager";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ItemCard, ItemDetail, useFilled } from "@/components/evidence-views";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { INITIATIVE_EVIDENCE, PROGRAMS, looseCategory, type PerformanceItem } from "@/lib/evidence";
import { deleteAttachment } from "@/lib/idb";
import { EMPTY_RECORDS, newId, recordsKey, useStored, type RecordItem } from "@/lib/local-store";

export const Route = createFileRoute("/initiatives")({
  validateSearch: (search: Record<string, unknown>): { item?: string } => (typeof search["item"] === "string" ? { item: search["item"] } : {}),
  head: () => ({ meta: [{ title: "المبادرات | منصة حنان" }] }),
  component: InitiativesPage,
});

// نفس مخزن «المبادرات والمشاركات» السابق حتى يبقى ما سُجّل فيه.
const STORAGE = "achievements.initiatives";
const itemOf = (r: RecordItem): PerformanceItem => ({ id: "initiative-" + r.id, title: r.values["title"] || "مبادرة", evidence: INITIATIVE_EVIDENCE });

function InitiativesPage() {
  const { item: selected } = Route.useSearch();
  const navigate = useNavigate();
  const { items, filled } = useFilled();
  const [records, setRecords] = useStored<RecordItem[]>(recordsKey(STORAGE), EMPTY_RECORDS);
  const [name, setName] = useState("");
  const [asking, setAsking] = useState(false);
  const program = PROGRAMS.find((p) => p.id === selected);
  const open = records.find((r) => itemOf(r).id === selected);

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = name.trim();
    if (!title) { toast.error("اكتبي اسم المبادرة"); return; }
    if (!setRecords((prev) => [...prev, { id: newId(), createdAt: Date.now(), values: { title } }])) { toast.error("تعذّر الحفظ على هذا الجهاز"); return; }
    setName("");
  }
  async function remove(record: RecordItem) {
    setAsking(false);
    const base = looseCategory(itemOf(record).id);
    try {
      for (const a of items.filter((x) => x.category === base || x.category.startsWith(base + "/"))) await deleteAttachment(a.id);
      setRecords((prev) => prev.filter((r) => r.id !== record.id));
      toast.success("تم حذف المبادرة");
      void navigate({ to: "/initiatives", search: {} });
    } catch { toast.error("تعذّر حذف المبادرة"); }
  }

  if (program) return <ItemDetail key={program.id} item={program} items={items} filled={filled} back="/initiatives" />;
  if (open) return (
    <ItemDetail key={open.id} item={itemOf(open)} items={items} filled={filled} back="/initiatives">
      <Button type="button" variant="ghost" className="h-12 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setAsking(true)}><Trash2 /> حذف المبادرة</Button>
      <ConfirmDialog open={asking} title="حذف المبادرة؟" description={`ستُحذف «${itemOf(open).title}» وشواهدها نهائيًا من هذا الجهاز.`} onConfirm={() => void remove(open)} onClose={() => setAsking(false)} />
    </ItemDetail>
  );
  return (
    <div className="space-y-5">
      <PageHeader title="المبادرات" />
      {PROGRAMS.map((p) => <ItemCard key={p.id} item={p} filled={filled} to="/initiatives" />)}
      {records.map((r) => <ItemCard key={r.id} item={itemOf(r)} filled={filled} to="/initiatives" />)}
      <form onSubmit={add} className="flex flex-wrap gap-3 print:hidden">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="مبادرة جديدة" aria-label="اسم المبادرة" className="h-12 min-w-40 flex-1 border-gold bg-card text-base" />
        <Button type="submit" className="h-12 border border-gold px-6 text-base text-gold"><Plus /> إضافة</Button>
      </form>
      {items.some((a) => a.category === STORAGE) && <AttachmentManager category={STORAGE} title="مرفقات سابقة" />}
    </div>
  );
}
