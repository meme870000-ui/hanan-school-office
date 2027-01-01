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
import { INITIATIVE_EVIDENCE, PROGRAMS, belongsTo, type PerformanceItem } from "@/lib/evidence";
import { addInitiative, deleteAttachment, deleteInitiative, useCloud, type Initiative } from "@/lib/cloud";

export const Route = createFileRoute("/initiatives")({
  validateSearch: (search: Record<string, unknown>): { item?: string } => (typeof search["item"] === "string" ? { item: search["item"] } : {}),
  head: () => ({ meta: [{ title: "المبادرات | منصة حنان" }] }),
  component: InitiativesPage,
});

const STORAGE = "achievements.initiatives";
const itemOf = (r: Initiative): PerformanceItem => ({ id: "initiative-" + r.id, title: r.title, evidence: INITIATIVE_EVIDENCE });

function InitiativesPage() {
  const { item: selected } = Route.useSearch();
  const navigate = useNavigate();
  const { items, filled } = useFilled();
  const { initiatives: records, role } = useCloud();
  const canEdit = role === "editor";
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [asking, setAsking] = useState(false);
  const program = PROGRAMS.find((p) => p.id === selected);
  const open = records.find((r) => itemOf(r).id === selected);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = name.trim();
    if (!title) { toast.error("اكتبي اسم المبادرة"); return; }
    setBusy(true);
    try { await addInitiative(title); setName(""); } catch { toast.error("لم تُحفظ المبادرة. تأكدي من الاتصال"); }
    setBusy(false);
  }
  async function remove(record: Initiative) {
    setAsking(false);
    try {
      for (const a of items.filter((x) => belongsTo(itemOf(record).id, x.category))) await deleteAttachment(a.id);
      await deleteInitiative(record.id);
      toast.success("تم حذف المبادرة");
      void navigate({ to: "/initiatives", search: {} });
    } catch { toast.error("تعذّر حذف المبادرة"); }
  }

  if (program) return <ItemDetail key={program.id} item={program} items={items} filled={filled} back="/initiatives" />;
  if (open) return (
    <ItemDetail key={open.id} item={itemOf(open)} items={items} filled={filled} back="/initiatives">
      {canEdit && <Button type="button" variant="ghost" className="h-12 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setAsking(true)}><Trash2 /> حذف المبادرة</Button>}
      <ConfirmDialog open={asking} title="حذف المبادرة؟" description={`ستُحذف «${itemOf(open).title}» وشواهدها نهائيًا من المنصة.`} onConfirm={() => void remove(open)} onClose={() => setAsking(false)} />
    </ItemDetail>
  );
  return (
    <div className="space-y-5">
      <PageHeader title="المبادرات" />
      {PROGRAMS.map((p) => <ItemCard key={p.id} item={p} filled={filled} to="/initiatives" />)}
      {records.map((r) => <ItemCard key={r.id} item={itemOf(r)} filled={filled} to="/initiatives" />)}
      {canEdit && <form onSubmit={(e) => void add(e)} className="flex flex-wrap gap-3 print:hidden">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="مبادرة جديدة" aria-label="اسم المبادرة" className="h-12 min-w-40 flex-1 border-gold bg-card text-base" />
        <Button type="submit" disabled={busy} className="h-12 border border-gold px-6 text-base text-gold"><Plus /> إضافة</Button>
      </form>}
      {canEdit && items.some((a) => a.category === STORAGE) && <AttachmentManager category={STORAGE} title="مرفقات سابقة" />}
    </div>
  );
}
