import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/app-shell";
import { CategoryPage } from "@/components/category-page";
import { ItemCard, ItemDetail, OverallCard, useFilled } from "@/components/evidence-views";
import { Button } from "@/components/ui/button";
import { COMPETENCIES, GOAL_SETS, overallPercent } from "@/lib/evidence";
import { EMPTY_RECORDS, recordsKey, useStored, type RecordItem } from "@/lib/local-store";
import { COMPETENCIES_CATEGORY } from "@/lib/sections";

export const Route = createFileRoute("/competencies")({
  validateSearch: (search: Record<string, unknown>): { item?: string } => (typeof search["item"] === "string" ? { item: search["item"] } : {}),
  head: () => ({ meta: [{ title: "الجدارات | منصة حنان" }] }),
  component: CompetenciesPage,
});

const ALL = [...COMPETENCIES, ...GOAL_SETS.flatMap((g) => g.goals)];

function CompetenciesPage() {
  const { item: selected } = Route.useSearch();
  const { items, filled } = useFilled();
  const [setId, chooseSet] = useStored<string>("performance-goal-set", GOAL_SETS[0]!.id);
  const [oldRecords] = useStored<RecordItem[]>(recordsKey(COMPETENCIES_CATEGORY.storageKey), EMPTY_RECORDS);
  const open = ALL.find((i) => i.id === selected);
  if (open) return <ItemDetail key={open.id} item={open} items={items} filled={filled} back="/competencies" />;

  const set = GOAL_SETS.find((g) => g.id === setId) ?? GOAL_SETS[0]!;
  // الأهداف والجدارات مناصفة كما في تقييم 2026
  const overall = Math.floor((overallPercent(COMPETENCIES, filled) + overallPercent(set.goals, filled)) / 2);
  const hasOld = oldRecords.length > 0 || items.some((a) => a.category === COMPETENCIES_CATEGORY.storageKey);
  return (
    <div className="space-y-5">
      <OverallCard percent={overall} />
      <PageHeader title="الجدارات" />
      {COMPETENCIES.map((i) => <ItemCard key={i.id} item={i} filled={filled} to="/competencies" />)}
      <h2 className="pt-6 text-2xl font-bold text-primary sm:text-3xl">الأهداف</h2>
      <div role="group" aria-label="مجموعة الأهداف" className="flex flex-wrap gap-2 print:hidden">
        {GOAL_SETS.map((g) => <Button key={g.id} type="button" variant={g === set ? "default" : "outline"} aria-pressed={g === set} className={g === set ? "border border-gold text-gold" : "border-gold text-primary"} onClick={() => chooseSet(g.id)}>{g.label}</Button>)}
      </div>
      {set.goals.map((i) => <ItemCard key={i.id} item={i} filled={filled} to="/competencies" />)}
      {hasOld && <details className="rounded-xl border border-gold/70 bg-card p-3 print:hidden"><summary className="cursor-pointer font-semibold text-primary">الشواهد والسجلات السابقة</summary><div className="mt-4"><CategoryPage category={COMPETENCIES_CATEGORY} /></div></details>}
    </div>
  );
}
