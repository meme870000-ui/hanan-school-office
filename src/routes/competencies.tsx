import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app-shell";
import { AttachmentManager } from "@/components/attachment-manager";
import { Bar, EvidenceRating, ProgressBlock, RequirementList } from "@/components/evidence-rating";
import { CategoryPage } from "@/components/category-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { COMPETENCIES, COMPETENCY_GUIDE_URL, REQUIRED_LEVEL, type Competency } from "@/lib/competencies";
import { useAttachments, type Attachment } from "@/lib/idb";
import { readStored, useHydrated, useStored, useStoreVersion } from "@/lib/local-store";
import { CRITERIA, GOAL_SETS, competencyProgress, evidenceCategory, goalProgress, weightedPercent, type Ratings } from "@/lib/performance";
import { COMPETENCIES_CATEGORY } from "@/lib/sections";

export const Route = createFileRoute("/competencies")({
  head: () => ({ meta: [{ title: "الأهداف والجدارات | منصة حنان" }] }),
  component: PerformancePage,
});

const helpers = [
  { id:"responsibility", practices:["الالتزام بالدوام الرسمي والأنظمة والتعليمات.","إنجاز المهام الإدارية وفق الخطط المحددة.","متابعة الأعمال والتأكد من اكتمالها ودقتها.","المحافظة على سرية المعلومات والوثائق.","تحمل مسؤولية المهام الموكلة ومعالجة الملاحظات."], evidence:["سجلات متابعة الأعمال","تقارير الإنجاز","نماذج المهام المنجزة","سجلات الحضور والانصراف"], strongEvidence:["كشف بالمهام المسندة فيه تاريخ الطلب وتاريخ الإنجاز","نسبة ما أُنجز في موعده","تقرير الحضور من النظام الرسمي"], template:"أنجزت ........ بتاريخ ........، وعددها ........، قبل الموعد المحدد وهو ........، ونتج عن ذلك ........ (مرفق ....)." },
  { id:"teamwork", practices:["التعاون مع فريق العمل لإنجاز المهام المشتركة.","المشاركة في اللجان وفرق العمل.","تبادل الخبرات والمعارف مع الزملاء.","المساهمة في تنظيم الفعاليات والأنشطة المدرسية.","تقديم الدعم والمساندة للزملاء عند الحاجة."], evidence:["محاضر الاجتماعات","قرارات تشكيل اللجان","تقارير المشاركة في الأنشطة","شهادات الشكر والتقدير"], strongEvidence:["قرار تشكيل اللجنة وفيه الاسم والمهمة المسندة","نموذج مما سُلّم فعلًا ضمن عمل اللجنة","إفادة من رئيسة اللجنة"], template:"شاركت في ........ بتاريخ ........، وكانت مهمتي ........، وسلّمت ........، ونتج عن ذلك ........ (مرفق ....)." },
  { id:"adaptability", practices:["التكيف مع التحديثات في الأنظمة الإلكترونية.","الاستجابة الإيجابية للتعليمات والإجراءات الجديدة.","تقبل الملاحظات والاستفادة منها في تحسين الأداء.","إعادة ترتيب أولويات العمل وفق المستجدات.","اكتساب مهارات جديدة لمواكبة التطورات الإدارية."], evidence:["شهادات الدورات التدريبية","تقارير تطبيق الإجراءات الجديدة","نماذج تطوير أساليب العمل","توثيق استخدام الأنظمة الإلكترونية"], strongEvidence:["شهادة الدورة ومعها نموذج عمل طُبّق فيه ما ورد فيها","ملاحظة وُجّهت وما عُدّل بعدها","سجل حُوّل من ورقي إلى إلكتروني مع العدد والتاريخ"], template:"عند تطبيق ........ بتاريخ ........، تعلّمت ........ وعدّلت طريقة العمل في ........، ونتج عن ذلك ........ (مرفق ....)." },
  { id:"initiative", practices:["اقتراح حلول لتسهيل الإجراءات الإدارية.","المبادرة إلى تنظيم الملفات والسجلات إلكترونيًا.","تقديم أفكار تطويرية لتحسين جودة العمل.","المشاركة في تنفيذ المبادرات المدرسية.","استباق المشكلات الإدارية ووضع الحلول المناسبة."], evidence:["نماذج المبادرات المنفذة","تقارير التحسين والتطوير","صور توثيقية للأعمال المنجزة","نماذج المقترحات التطويرية"], strongEvidence:["صفحة واحدة توضح المشكلة والمقترح وما نُفّذ والنتيجة بالأرقام","ما يثبت صاحبة الفكرة وتاريخ تقديمها","مقارنة قبل التنفيذ وبعده"], template:"لاحظت ........، فاقترحت ........ بتاريخ ........، ونُفّذ ........، وكانت النتيجة ........ بعد أن كانت ........ (مرفق ....)." },
];
const competencies = COMPETENCIES.map(c => {
  const { practices, evidence, strongEvidence, template } = helpers.find(h => h.id === c.id)!;
  return { id: c.id, title: c.title, weight: c.weight, description: c.definition, competency: c, practices, evidence, strongEvidence, template };
});

type Values = Record<string, string>;
const EMPTY: Values = {};
const EMPTY_RATINGS: Ratings = {};
const targetOf = (saved: Values, fallback: number) => Number(saved.target) > 0 ? Number(saved.target) : fallback;

type Row = { id: string; title: string; weight: number; target?: number; competency?: Competency };
const ratingsOf = (id: string, items: Attachment[], ratings: Ratings) => items.filter(a => a.category === evidenceCategory(id)).map(a => ratings[a.id]);

/** تقدم بند واحد من شواهده المحفوظة */
function rowProgress(row: Pick<Row, "id" | "target" | "competency">, saved: Values, items: Attachment[], ratings: Ratings) {
  const own = ratingsOf(row.id, items, ratings);
  return row.competency ? competencyProgress(row.competency, own) : goalProgress(own, targetOf(saved, row.target ?? 1));
}

function SummaryRow({ row, items, ratings }: { row: Row; items: Attachment[]; ratings: Ratings }) {
  const { id, title, weight } = row;
  const [saved] = useStored<Values>("performance." + id, EMPTY);
  const progress = rowProgress(row, saved, items, ratings);
  return <li><a href={"#item-" + id} className="block space-y-1.5 rounded-lg p-2 hover:bg-muted">
    <span className="flex flex-wrap justify-between gap-2 text-sm"><span className="font-semibold">{title} <span className="font-normal text-muted-foreground">(الوزن {weight}%)</span></span><span>{progress.status} · {progress.percent}%</span></span>
    <Bar value={progress.percent} label={"تحقق " + title} />
  </a></li>;
}
function PerformanceCard({ id, title, description, weight, measure, target, competency, items, ratings, setRatings, practices, evidence, strongEvidence, template }: {
  id: string; title: string; description: string; weight: number; measure?: string; target?: number; competency?: Competency;
  items: Attachment[]; ratings: Ratings; setRatings: (next: (prev: Ratings) => Ratings) => boolean; practices?: string[]; evidence?: string[]; strongEvidence?: string[]; template?: string;
}) {
  const [saved, setSaved] = useStored<Values>("performance." + id, EMPTY);
  const [draft, setDraft] = useState<Values | null>(null);
  const values = draft ?? saved;
  const change = (key: string, value: string) => setDraft(prev => ({ ...(prev ?? saved), [key]: value }));
  const goalTarget = target === undefined ? undefined : targetOf(saved, target);
  const remaining = goalTarget !== undefined && saved.actual ? Math.max(0, goalTarget - Number(saved.actual)) : null;
  const progress = rowProgress({ id, ...(target === undefined ? {} : { target }), ...(competency ? { competency } : {}) }, saved, items, ratings);
  const unproven = target !== undefined && saved.actual ? Number(saved.actual) - progress.proven : 0;
  const [showFiles, setShowFiles] = useState(false);
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!setSaved(values)) { toast.error("تعذّر الحفظ على هذا الجهاز"); return; }
    setDraft(null);
    toast.success("تم الحفظ على هذا الجهاز");
  }
  return (
    <article id={"item-" + id} className="card-elegant scroll-mt-20 min-w-0 space-y-4 border-t-4 border-t-gold p-4 sm:p-6">
      <h3 className="text-xl font-bold text-primary">{saved.title || title}</h3>
      <p className="text-base leading-relaxed">{description}</p>
      <p className="text-sm text-muted-foreground">الوزن النسبي {weight}%{measure && ` · معيار القياس: ${measure} · المستهدف: ${goalTarget}`}{competency && ` · المستوى المطلوب: ${REQUIRED_LEVEL}`}</p>
      <ProgressBlock progress={progress} measure={measure} />
      {competency && <RequirementList competency={competency} ratings={ratingsOf(id, items, ratings)} />}
      {unproven > 0 && <p className="rounded-lg bg-gold-soft p-3 text-sm text-gold-foreground">المنجز المسجّل {saved.actual}، والمثبت بالشواهد {progress.proven}. أرفقي ما يثبت الباقي.</p>}
      {practices && <details className="rounded-xl border border-border p-3">
        <summary className="cursor-pointer font-semibold">الممارسات والشواهد المقترحة</summary>
        <ul className="mt-3 list-disc space-y-1 ps-5 text-sm">{practices.map(item => <li key={item}>{item}</li>)}</ul>
        <p className="mt-3 text-sm font-semibold">الشواهد المقترحة</p>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">{evidence?.map(item => <li key={item}>{item}</li>)}</ul>
        <p className="mt-3 text-sm font-semibold">شواهد أقوى</p>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">{strongEvidence?.map(item => <li key={item}>{item}</li>)}</ul>
        <p className="mt-3 text-sm text-muted-foreground">أخفي أسماء الطالبات وبياناتهن قبل رفع أي شاهد.</p>
      </details>}
      <form onSubmit={save} className="space-y-3">
        {practices ? <>
          <label className="block space-y-1 text-sm"><span>مثال من العمل والنتيجة</span><Textarea rows={6} value={values.example ?? ""} onChange={e => change("example", e.target.value)} /></label>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="outline" size="sm" disabled={!template || Boolean(values.example?.trim())} onClick={() => change("example", template ?? "")}>إدراج صيغة جاهزة</Button>
            <p className="text-sm text-muted-foreground">أكملي الفراغات بما أُنجز فعلًا وله شاهد.</p>
          </div>
          <label className="block space-y-1 text-sm"><span>خطوة التطوير القادمة</span><Input value={values.next ?? ""} onChange={e => change("next", e.target.value)} /></label>
        </> : <>
          <label className="block space-y-1 text-sm"><span>اسم الهدف</span><Input value={values.title ?? title} onChange={e => change("title", e.target.value)} /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            {([["target","المستهدف"],["actual","المنجز"]] as const).map(([key,label]) => <label key={key} className="block space-y-1 text-sm"><span>{label}</span><Input type="number" min="0" step="1" value={values[key] ?? (key === "target" ? String(target ?? "") : "")} onChange={e => change(key,e.target.value)} /></label>)}
          </div>
          <p className="text-sm text-muted-foreground">{remaining === null ? "أدخلي المنجز لحساب المتبقي." : "المتبقي حسب آخر حفظ: " + remaining}</p>
        </>}
        <div className="grid gap-3 sm:grid-cols-2">
          {([["self","التقييم الذاتي"],["expected","التقييم المتوقع"]] as const).map(([key,label]) => <label key={key} className="block space-y-1 text-sm"><span>{label}</span><select className="block w-full rounded-md border border-input bg-background p-2" value={values[key] ?? ""} onChange={e => change(key,e.target.value)}><option value="">لم يُسجّل</option>{[1,2,3,4,5].map(score => <option key={score} value={score}>{score} من 5</option>)}</select></label>)}
        </div>
        <p className="text-sm text-muted-foreground">تقدير شخصي للمتابعة، والدرجة المعتمدة هي الظاهرة في نظام فارس.</p>
        {saved.manager && <p className="text-sm text-muted-foreground">درجة سُجّلت سابقًا في خانة تقييم المديرة: {saved.manager} من 5</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit">حفظ البيانات</Button>
          <Button type="button" variant="outline" aria-expanded={showFiles} onClick={() => setShowFiles(!showFiles)}>{showFiles ? "إخفاء الشواهد" : `إرفاق الشواهد وتقييمها (${progress.total})`}</Button>
        </div>
      </form>
      {showFiles && <AttachmentManager category={evidenceCategory(id)} title="شواهد البند" renderExtra={a => <EvidenceRating item={a} rating={ratings[a.id]} measure={measure} competency={competency} onChange={next => { if (!setRatings(prev => ({ ...prev, [a.id]: next }))) toast.error("تعذّر الحفظ على هذا الجهاز"); }} />} />}
    </article>
  );
}

function Overview({ title, rows, items, ratings }: { title: string; rows: Row[]; items: Attachment[]; ratings: Ratings }) {
  return <div className="space-y-2">
    <h3 className="text-lg font-bold text-primary">{title}: {useOverall(rows, items, ratings)}%</h3>
    <ul className="space-y-1">{rows.map(r => <SummaryRow key={r.id} row={r} items={items} ratings={ratings} />)}</ul>
  </div>;
}

/** المتوسط الموزون بحسب أوزان البنود */
function useOverall(rows: Row[], items: Attachment[], ratings: Ratings) {
  useStoreVersion();
  const hydrated = useHydrated();
  return weightedPercent(rows.map(r => {
    const saved = hydrated ? readStored<Values>("performance." + r.id, EMPTY) : EMPTY;
    return { weight: r.weight, percent: rowProgress(r, saved, items, ratings).percent };
  }));
}

function PerformancePage() {
  const { items } = useAttachments();
  const [ratings, setRatings] = useStored<Ratings>("evidence-ratings", EMPTY_RATINGS);
  const [setId, chooseSet] = useStored<string>("performance-goal-set", GOAL_SETS[0]!.id);
  const goals = (GOAL_SETS.find(g => g.id === setId) ?? GOAL_SETS[0]!).goals;
  const shared = { items, ratings, setRatings };
  return <div className="space-y-6">
    <PageHeader title="الأهداف والجدارات" description="سجّلي إنجازك وأضيفي شواهده. تُحفظ البيانات على هذا الجهاز ولا تُرسل إلى نظام التقييم الرسمي." />
    <nav aria-label="أقسام الأداء" className="flex flex-wrap gap-4 text-sm font-semibold text-primary">
      <a className="underline underline-offset-4" href="#performance-goals">أهداف الأداء</a>
      <a className="underline underline-offset-4" href="#job-competencies">الجدارات الوظيفية</a>
    </nav>
    <section aria-label="ملخص التحقق" className="card-elegant space-y-4 p-4 sm:p-6">
      <h2 className="text-2xl font-bold text-primary">ملخص التحقق بالشواهد</h2>
      <div className="grid gap-4 xl:grid-cols-2">
        <Overview title="الأهداف" rows={goals} {...shared} />
        <Overview title="الجدارات" rows={competencies} {...shared} />
      </div>
      <details className="rounded-xl border border-border p-3 text-sm"><summary className="cursor-pointer font-semibold">كيف تُحسب قوة الشاهد؟</summary>
        <ul className="mt-3 list-disc space-y-1 ps-5">{CRITERIA.map(c => <li key={c.key}>{c.label}: {c.points}%</li>)}</ul>
        <p className="mt-3">قوي من 80%، ومتوسط من 50%، وما دون ذلك ضعيف. والشاهد الذي لا يطابق البند يُعد ضعيفًا. يُحتسب في التحقق الشاهد القوي والمتوسط فقط. وتكتمل الجدارة حين يكون لكل متطلب من متطلباتها شاهد محتسب، ومتطلبات المستوى الخامس إضافية للتميز.</p>
        <p className="mt-2 text-muted-foreground">هذا مقياس إرشادي لترتيب الشواهد، وليس معيارًا رسميًا ولا درجة تقييم.</p>
      </details>
    </section>
    <section id="performance-goals" className="space-y-3">
      <h2 className="text-2xl font-bold text-primary">أهداف الأداء</h2>
      <div role="group" aria-label="مجموعة الأهداف" className="flex flex-wrap gap-2">
        {GOAL_SETS.map(g => <Button key={g.id} type="button" variant={g.goals === goals ? "default" : "outline"} aria-pressed={g.goals === goals} onClick={() => chooseSet(g.id)}>{g.label}</Button>)}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">{goals.map(({ text, ...goal }) => <PerformanceCard key={goal.id} {...goal} description={text} {...shared} />)}</div>
    </section>
    <section id="job-competencies" className="space-y-3">
      <h2 className="text-2xl font-bold text-primary">الجدارات الوظيفية للكادر الإداري</h2>
      <p className="text-base leading-relaxed">افتحي مستويات كل جدارة لمعرفة متطلباتها، ثم أرفقي الشاهد وحددي المتطلبات التي يثبتها. المتطلبات ملخصة من <a className="text-teal underline underline-offset-4" href={COMPETENCY_GUIDE_URL} target="_blank" rel="noopener noreferrer">دليل الجدارات السلوكية بوزارة التعليم (أغسطس 2026)</a>، وأمثلة الشواهد مقترحة من المنصة.</p>
      <p className="text-sm text-muted-foreground">في جدارة المرونة جُمعت متطلبات المستويات من الثالث إلى الخامس في قائمة واحدة وتُحتسب كلها، ويُرجع إلى الدليل لمعرفة مستوى كل منها.</p>
      <div className="grid gap-4 xl:grid-cols-2">{competencies.map(item => <PerformanceCard key={item.id} {...item} {...shared} />)}</div>
    </section>
    <details className="card-elegant p-4"><summary className="cursor-pointer font-bold text-primary">الشواهد والسجلات السابقة</summary><div className="mt-4"><CategoryPage category={COMPETENCIES_CATEGORY} /></div></details>
  </div>;
}
