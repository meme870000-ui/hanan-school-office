import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, Download, ExternalLink, Trash2, Upload } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app-shell";
import { KIND_ICON, downloadAttachment, openAttachment } from "@/components/attachment-manager";
import { CategoryPage } from "@/components/category-page";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EvidenceRating, RequirementList } from "@/components/evidence-rating";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ACCEPT_ATTR, checkFile } from "@/lib/attachment-rules";
import { COMPETENCIES, COMPETENCY_GUIDE_URL, type Competency } from "@/lib/competencies";
import { addFileAttachment, deleteAttachment, useAttachments, type Attachment } from "@/lib/idb";
import { EMPTY_RECORDS, recordsKey, useStored, type RecordItem } from "@/lib/local-store";
import { GOAL_SETS, SLOTS, arrangeSlots, evidenceCategory, type Rating, type Ratings } from "@/lib/performance";
import { COMPETENCIES_CATEGORY } from "@/lib/sections";
import { cn } from "@/lib/utils";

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
const SAVE_ERROR = "تعذّر الحفظ على هذا الجهاز";

type Item = {
  id: string; title: string; description: string; weight: number; measure?: string; target?: number;
  competency?: Competency; practices?: string[]; evidence?: string[]; strongEvidence?: string[]; template?: string;
};
type Shared = { items: Attachment[]; ratings: Ratings; setRatings: (next: (prev: Ratings) => Ratings) => boolean };

/** خانة شاهد واحدة: رفع، أو عرض الملف المرفوع مع فتحه وتنزيله وحذفه */
function EvidenceSlot({ label, slot, file, item, ratings, setRatings }: { label: string; slot?: number; file?: Attachment | undefined; item: Item } & Omit<Shared, "items">) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);

  async function upload(picked: File | undefined) {
    if (!picked) return;
    const check = checkFile(picked);
    if (!check.ok) { toast.error(check.reason); return; }
    setBusy(true);
    try {
      const id = await addFileAttachment(evidenceCategory(item.id), picked, check.kind);
      if (slot !== undefined) setRatings(prev => ({ ...prev, [id]: { ...prev[id], slot } }));
      toast.success("تم رفع " + label);
    } catch { toast.error("تعذّر حفظ الملف، وقد تكون مساحة التخزين ممتلئة"); }
    setBusy(false);
  }
  async function remove() {
    setAsking(false);
    if (!file) return;
    try { await deleteAttachment(file.id); toast.success("تم حذف الشاهد"); } catch { toast.error("تعذّر حذف الشاهد"); }
  }

  if (!file) return <div className="min-w-0">
    <input ref={input} type="file" accept={ACCEPT_ATTR} className="sr-only" tabIndex={-1} aria-label={"ملف " + label + "، " + item.title} onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; void upload(f); }} />
    <button type="button" disabled={busy} onClick={() => input.current?.click()} aria-label={"رفع " + label + "، " + item.title}
      className="flex h-full min-h-36 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-gold bg-card p-4 text-primary transition-colors hover:border-primary hover:bg-gold-soft">
      <span className="grid size-14 place-items-center rounded-full bg-primary text-gold ring-2 ring-gold ring-offset-2 ring-offset-card"><Upload className="size-6" /></span>
      <span className="text-lg font-bold">{label}</span>
      <span className="text-sm text-gold-ink">{busy ? "جارٍ الرفع…" : "اضغطي للرفع"}</span>
    </button>
  </div>;

  const Icon = KIND_ICON[file.kind];
  return <div className="flex min-w-0 flex-col gap-3 rounded-xl border-2 border-primary bg-card p-4">
    <div className="flex items-center gap-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gold-soft text-primary ring-2 ring-gold"><Icon className="size-6" /></span>
      <div className="min-w-0">
        <p className="text-lg font-bold text-primary">{label}</p>
        <p className="truncate text-sm text-gold-ink" title={file.name}>{file.name}</p>
      </div>
    </div>
    <div className="flex justify-center gap-2 border-t border-gold/60 pt-3">
      <Button type="button" variant="ghost" size="icon" title="فتح" aria-label={"فتح " + file.name} onClick={() => openAttachment(file)}><ExternalLink /></Button>
      {file.kind !== "link" && <Button type="button" variant="ghost" size="icon" title="تنزيل" aria-label={"تنزيل " + file.name} onClick={() => downloadAttachment(file)}><Download /></Button>}
      <Button type="button" variant="ghost" size="icon" title="حذف" aria-label={"حذف " + file.name} className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setAsking(true)}><Trash2 /></Button>
    </div>
    <EvidenceRating item={file} rating={ratings[file.id]} measure={item.measure} competency={item.competency} onChange={(next: Rating) => { if (!setRatings(prev => ({ ...prev, [file.id]: next }))) toast.error(SAVE_ERROR); }} />
    <ConfirmDialog open={asking} title="حذف الشاهد؟" description={`سيُحذف «${file.name}» نهائيًا من هذا الجهاز.`} onConfirm={() => void remove()} onClose={() => setAsking(false)} />
  </div>;
}

/** بيانات البند المكتوبة: المنجز والتقييم الذاتي والمثال */
function ItemForm({ item }: { item: Item }) {
  const { id, title, target, template, competency } = item;
  const [saved, setSaved] = useStored<Values>("performance." + id, EMPTY);
  const [draft, setDraft] = useState<Values | null>(null);
  const values = draft ?? saved;
  const change = (key: string, value: string) => setDraft(prev => ({ ...(prev ?? saved), [key]: value }));
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!setSaved(values)) { toast.error(SAVE_ERROR); return; }
    setDraft(null);
    toast.success("تم الحفظ على هذا الجهاز");
  }
  return <form onSubmit={save} className="mt-3 space-y-3">
    {competency ? <>
      <label className="block space-y-1 text-sm"><span>مثال من العمل والنتيجة</span><Textarea rows={6} value={values["example"] ?? ""} onChange={e => change("example", e.target.value)} /></label>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" size="sm" disabled={!template || Boolean(values["example"]?.trim())} onClick={() => change("example", template ?? "")}>إدراج صيغة جاهزة</Button>
        <p className="text-sm text-muted-foreground">أكملي الفراغات بما أُنجز فعلًا وله شاهد.</p>
      </div>
      <label className="block space-y-1 text-sm"><span>خطوة التطوير القادمة</span><Input value={values["next"] ?? ""} onChange={e => change("next", e.target.value)} /></label>
    </> : <>
      <label className="block space-y-1 text-sm"><span>اسم الهدف</span><Input value={values["title"] ?? title} onChange={e => change("title", e.target.value)} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        {([["target","المستهدف"],["actual","المنجز"]] as const).map(([key,label]) => <label key={key} className="block space-y-1 text-sm"><span>{label}</span><Input type="number" min="0" step="1" value={values[key] ?? (key === "target" ? String(target ?? "") : "")} onChange={e => change(key,e.target.value)} /></label>)}
      </div>
    </>}
    <div className="grid gap-3 sm:grid-cols-2">
      {([["self","التقييم الذاتي"],["expected","التقييم المتوقع"]] as const).map(([key,label]) => <label key={key} className="block space-y-1 text-sm"><span>{label}</span><select className="block w-full rounded-md border border-input bg-background p-2" value={values[key] ?? ""} onChange={e => change(key,e.target.value)}><option value="">لم يُسجّل</option>{[1,2,3,4,5].map(score => <option key={score} value={score}>{score} من 5</option>)}</select></label>)}
    </div>
    <p className="text-sm text-muted-foreground">تقدير شخصي للمتابعة، والدرجة المعتمدة هي الظاهرة في نظام فارس.</p>
    {saved["manager"] && <p className="text-sm text-muted-foreground">درجة سُجّلت سابقًا في خانة تقييم المديرة: {saved["manager"]} من 5</p>}
    <Button type="submit">حفظ البيانات</Button>
  </form>;
}

function More({ title, children }: { title: string; children: React.ReactNode }) {
  return <details className="rounded-xl border border-gold/70 bg-card p-3"><summary className="cursor-pointer font-semibold text-primary">{title}</summary>{children}</details>;
}

function ItemPanel({ item, number, items, ratings, setRatings }: { item: Item; number: number } & Shared) {
  const [open, setOpen] = useState(false);
  const [saved] = useStored<Values>("performance." + item.id, EMPTY);
  const own = items.filter(a => a.category === evidenceCategory(item.id));
  const { slots, extra } = arrangeSlots(own, ratings);
  const filled = slots.filter(Boolean).length;
  const shared = { item, ratings, setRatings };
  return <article id={"item-" + item.id} className="overflow-hidden rounded-2xl border-2 border-primary bg-card shadow-sm outline outline-1 -outline-offset-[6px] outline-gold">
    <h3>
      <button type="button" aria-expanded={open} aria-controls={"panel-" + item.id} onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 p-5 text-start transition-colors hover:bg-gold-soft sm:gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary font-sans text-lg font-bold text-gold ring-2 ring-gold ring-offset-2 ring-offset-card">{number}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-xl font-bold leading-snug text-primary">{saved["title"] || item.title}</span>
          <span className="mt-1 flex items-center gap-2 font-sans text-sm font-normal text-gold-ink">
            <span aria-hidden className="flex gap-1">{slots.map((s, i) => <span key={i} className={cn("size-2.5 rounded-full border border-gold-ink", s && "bg-gold-ink")} />)}</span>
            الشواهد {filled} من {SLOTS.length}
          </span>
        </span>
        <ChevronDown className={cn("size-6 shrink-0 text-gold-ink transition-transform", open && "rotate-180")} />
      </button>
    </h3>
    {open && <div id={"panel-" + item.id} className="space-y-4 border-t-2 border-gold bg-background p-5">
      <p className="text-base leading-relaxed text-primary">{item.description}</p>
      <div className="grid gap-4 md:grid-cols-3">
        {slots.map((file, slot) => <EvidenceSlot key={slot + (file?.id ?? "")} label={SLOTS[slot]!} slot={slot} file={file} {...shared} />)}
        {extra.map(file => <EvidenceSlot key={file.id} label="شاهد إضافي" file={file} {...shared} />)}
      </div>
      {item.competency && <More title="متطلبات الجدارة">
        <div className="mt-3 space-y-3">
          <RequirementList competency={item.competency} ratings={own.map(a => ratings[a.id])} />
          <p className="text-sm text-muted-foreground">ملخصة من <a className="text-teal underline underline-offset-4" href={COMPETENCY_GUIDE_URL} target="_blank" rel="noopener noreferrer">دليل الجدارات السلوكية بوزارة التعليم (أغسطس 2026)</a>، وأمثلة الشواهد مقترحة من المنصة.{item.id === "adaptability" && " جُمعت متطلبات المستويات من الثالث إلى الخامس في قائمة واحدة، ويُرجع إلى الدليل لمعرفة مستوى كل منها."}</p>
        </div>
      </More>}
      {item.practices && <More title="الممارسات والشواهد المقترحة">
        {([["الممارسات", item.practices], ["الشواهد المقترحة", item.evidence], ["شواهد أقوى", item.strongEvidence]] as const).map(([label, list]) => <div key={label}>
          <p className="mt-3 text-sm font-semibold">{label}</p>
          <ul className="mt-1 list-disc space-y-1 ps-5 text-sm">{list?.map(x => <li key={x}>{x}</li>)}</ul>
        </div>)}
        <p className="mt-3 text-sm text-muted-foreground">أخفي أسماء الطالبات وبياناتهن قبل رفع أي شاهد.</p>
      </More>}
      <More title="بيانات البند"><p className="mt-3 text-sm text-gold-ink">الوزن النسبي {item.weight}%{item.measure && ` · معيار القياس: ${item.measure} · المستهدف: ${Number(saved["target"]) > 0 ? saved["target"] : item.target}`}</p><ItemForm item={item} /></More>
    </div>}
  </article>;
}

function SectionTitle({ children }: { children: string }) {
  return <div className="flex items-center gap-4"><h2 className="shrink-0 text-2xl font-bold text-primary sm:text-3xl">{children}</h2><span aria-hidden className="h-0.5 flex-1 bg-gold" /></div>;
}

function PerformancePage() {
  const { items } = useAttachments();
  const [ratings, setRatings] = useStored<Ratings>("evidence-ratings", EMPTY_RATINGS);
  const [setId, chooseSet] = useStored<string>("performance-goal-set", GOAL_SETS[0]!.id);
  const [oldRecords] = useStored<RecordItem[]>(recordsKey(COMPETENCIES_CATEGORY.storageKey), EMPTY_RECORDS);
  const goals = (GOAL_SETS.find(g => g.id === setId) ?? GOAL_SETS[0]!).goals;
  const shared = { items, ratings, setRatings };
  const hasOld = oldRecords.length > 0 || items.some(a => a.category === COMPETENCIES_CATEGORY.storageKey);
  return <div className="space-y-8">
    <PageHeader title="الأهداف والجدارات" description="اضغطي على الهدف أو الجدارة لإرفاق شواهدها. تُحفظ الملفات على هذا الجهاز." />
    <section id="performance-goals" className="space-y-4">
      <SectionTitle>أهداف الأداء</SectionTitle>
      <div role="group" aria-label="مجموعة الأهداف" className="flex flex-wrap gap-2">
        {GOAL_SETS.map(g => <Button key={g.id} type="button" variant={g.goals === goals ? "default" : "outline"} aria-pressed={g.goals === goals} className={g.goals === goals ? "border border-gold text-gold" : "border-gold text-primary"} onClick={() => chooseSet(g.id)}>{g.label}</Button>)}
      </div>
      {goals.map(({ text, ...goal }, i) => <ItemPanel key={goal.id} number={i + 1} item={{ ...goal, description: text }} {...shared} />)}
    </section>
    <section id="job-competencies" className="space-y-4">
      <SectionTitle>الجدارات الوظيفية</SectionTitle>
      {competencies.map((item, i) => <ItemPanel key={item.id} number={i + 1} item={item} {...shared} />)}
    </section>
    {hasOld && <More title="الشواهد والسجلات السابقة"><div className="mt-4"><CategoryPage category={COMPETENCIES_CATEGORY} /></div></More>}
  </div>;
}
