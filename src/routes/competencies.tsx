import { createFileRoute } from "@tanstack/react-router";

import { ShareButton } from "@/components/cloud-bar";
import { PageHeader } from "@/components/app-shell";
import { CategoryPage } from "@/components/category-page";
import { FileList, ItemCard, ItemDetail, OverallCard, useFilled } from "@/components/evidence-views";
import { useCanEdit } from "@/lib/cloud";
import { COMPETENCIES, isRemovedGoal, overallPercent } from "@/lib/evidence";
import { EMPTY_RECORDS, recordsKey, useStored, type RecordItem } from "@/lib/local-store";
import { COMPETENCIES_CATEGORY } from "@/lib/sections";

export const Route = createFileRoute("/competencies")({
  validateSearch: (search: Record<string, unknown>): { item?: string } => (typeof search["item"] === "string" ? { item: search["item"] } : {}),
  head: () => ({ meta: [{ title: "الجدارات | منصة حنان" }] }),
  component: CompetenciesPage,
});

function CompetenciesPage() {
  const { item: selected } = Route.useSearch();
  const { items, filled } = useFilled();
  const canEdit = useCanEdit();
  const [oldRecords] = useStored<RecordItem[]>(recordsKey(COMPETENCIES_CATEGORY.storageKey), EMPTY_RECORDS);
  const open = COMPETENCIES.find((i) => i.id === selected);
  if (open) return <ItemDetail key={open.id} item={open} items={items} filled={filled} back="/competencies" />;

  const hasOld = canEdit && (oldRecords.length > 0 || items.some((a) => a.category === COMPETENCIES_CATEGORY.storageKey));
  return (
    <div className="space-y-5">
      <OverallCard percent={overallPercent(COMPETENCIES, filled)} />
      <ShareButton />
      <PageHeader title="الجدارات" />
      {COMPETENCIES.map((i) => <ItemCard key={i.id} item={i} filled={filled} to="/competencies" />)}
      <FileList title="شواهد الأهداف السابقة" files={items.filter((a) => isRemovedGoal(a.category))} />
      {hasOld && <details className="rounded-xl border border-gold/70 bg-card p-3 print:hidden"><summary className="cursor-pointer font-semibold text-primary">الشواهد والسجلات السابقة</summary><div className="mt-4"><CategoryPage category={COMPETENCIES_CATEGORY} /></div></details>}
    </div>
  );
}
