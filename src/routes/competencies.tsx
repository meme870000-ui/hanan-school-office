import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app-shell";
import { AttachmentManager } from "@/components/attachment-manager";
import { CategoryPage } from "@/components/category-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStored } from "@/lib/local-store";
import { COMPETENCIES_CATEGORY } from "@/lib/sections";

export const Route = createFileRoute("/competencies")({
  head: () => ({ meta: [{ title: "الأهداف والجدارات | منصة حنان" }] }),
  component: PerformancePage,
});

const goals = [
  ["reports", "متابعة التقارير", "إعداد التقارير ومراجعتها ومتابعة ما يلزم بشأنها."],
  ["files", "تنظيم الملفات والأنشطة", "تنظيم الملفات وتوثيق الأنشطة الإدارية."],
  ["letters", "الصادر والوارد والأرشفة", "تسجيل المعاملات وتصنيفها وحفظها للرجوع إليها."],
  ["plan", "الخطة التشغيلية", "إعداد الخطة التشغيلية وتنظيم بياناتها ومتابعة تحديثها."],
] as const;

const competencies = [
  { id:"responsibility", title:"المسؤولية", description:"الالتزام بأداء المهام والمسؤوليات الوظيفية بكفاءة ودقة، وتحمل مسؤولية النتائج، والحرص على إنجاز الأعمال في الوقت المحدد.", practices:["الالتزام بالدوام الرسمي والأنظمة والتعليمات.","إنجاز المهام الإدارية وفق الخطط المحددة.","متابعة الأعمال والتأكد من اكتمالها ودقتها.","المحافظة على سرية المعلومات والوثائق.","تحمل مسؤولية المهام الموكلة ومعالجة الملاحظات."], evidence:["سجلات متابعة الأعمال","تقارير الإنجاز","نماذج المهام المنجزة","سجلات الحضور والانصراف"], strongEvidence:["كشف بالمهام المسندة فيه تاريخ الطلب وتاريخ الإنجاز","نسبة ما أُنجز في موعده","تقرير الحضور من النظام الرسمي"], template:"أنجزت ........ بتاريخ ........، وعددها ........، قبل الموعد المحدد وهو ........، ونتج عن ذلك ........ (مرفق ....)." },
  { id:"teamwork", title:"العمل الجماعي", description:"التعاون الفعّال مع الزملاء والمشاركة في تحقيق الأهداف المشتركة وتعزيز بيئة عمل إيجابية.", practices:["التعاون مع فريق العمل لإنجاز المهام المشتركة.","المشاركة في اللجان وفرق العمل.","تبادل الخبرات والمعارف مع الزملاء.","المساهمة في تنظيم الفعاليات والأنشطة المدرسية.","تقديم الدعم والمساندة للزملاء عند الحاجة."], evidence:["محاضر الاجتماعات","قرارات تشكيل اللجان","تقارير المشاركة في الأنشطة","شهادات الشكر والتقدير"], strongEvidence:["قرار تشكيل اللجنة وفيه الاسم والمهمة المسندة","نموذج مما سُلّم فعلًا ضمن عمل اللجنة","إفادة من رئيسة اللجنة"], template:"شاركت في ........ بتاريخ ........، وكانت مهمتي ........، وسلّمت ........، ونتج عن ذلك ........ (مرفق ....)." },
  { id:"adaptability", title:"المرونة للتغيير", description:"القدرة على التكيف مع المتغيرات الوظيفية والتعامل الإيجابي مع المستجدات وتطوير أساليب العمل بما يحقق الكفاءة والجودة.", practices:["التكيف مع التحديثات في الأنظمة الإلكترونية.","الاستجابة الإيجابية للتعليمات والإجراءات الجديدة.","تقبل الملاحظات والاستفادة منها في تحسين الأداء.","إعادة ترتيب أولويات العمل وفق المستجدات.","اكتساب مهارات جديدة لمواكبة التطورات الإدارية."], evidence:["شهادات الدورات التدريبية","تقارير تطبيق الإجراءات الجديدة","نماذج تطوير أساليب العمل","توثيق استخدام الأنظمة الإلكترونية"], strongEvidence:["شهادة الدورة ومعها نموذج عمل طُبّق فيه ما ورد فيها","ملاحظة وُجّهت وما عُدّل بعدها","سجل حُوّل من ورقي إلى إلكتروني مع العدد والتاريخ"], template:"عند تطبيق ........ بتاريخ ........، تعلّمت ........ وعدّلت طريقة العمل في ........، ونتج عن ذلك ........ (مرفق ....)." },
  { id:"initiative", title:"المبادرة", description:"القدرة على تقديم الأفكار والمقترحات الإبداعية والمبادرة إلى تنفيذ الأعمال التي تسهم في تطوير الأداء وتحسين بيئة العمل.", practices:["اقتراح حلول لتسهيل الإجراءات الإدارية.","المبادرة إلى تنظيم الملفات والسجلات إلكترونيًا.","تقديم أفكار تطويرية لتحسين جودة العمل.","المشاركة في تنفيذ المبادرات المدرسية.","استباق المشكلات الإدارية ووضع الحلول المناسبة."], evidence:["نماذج المبادرات المنفذة","تقارير التحسين والتطوير","صور توثيقية للأعمال المنجزة","نماذج المقترحات التطويرية"], strongEvidence:["صفحة واحدة توضح المشكلة والمقترح وما نُفّذ والنتيجة بالأرقام","ما يثبت صاحبة الفكرة وتاريخ تقديمها","مقارنة قبل التنفيذ وبعده"], template:"لاحظت ........، فاقترحت ........ بتاريخ ........، ونُفّذ ........، وكانت النتيجة ........ بعد أن كانت ........ (مرفق ....)." },
];

type Values = Record<string, string>;
const EMPTY: Values = {};
function PerformanceCard({ id, title, description, practices, evidence, strongEvidence, template }: {
  id: string; title: string; description: string; practices?: string[]; evidence?: string[]; strongEvidence?: string[]; template?: string;
}) {
  const [saved, setSaved] = useStored<Values>("performance." + id, EMPTY);
  const [draft, setDraft] = useState<Values | null>(null);
  const values = draft ?? saved;
  const change = (key: string, value: string) => setDraft(prev => ({ ...(prev ?? saved), [key]: value }));
  const remaining = saved.target && saved.actual ? Math.max(0, Number(saved.target) - Number(saved.actual)) : null;
  const [showFiles, setShowFiles] = useState(false);
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!setSaved(values)) { toast.error("تعذّر الحفظ على هذا الجهاز"); return; }
    setDraft(null);
    toast.success("تم الحفظ على هذا الجهاز");
  }
  return (
    <article className="card-elegant min-w-0 space-y-4 border-t-4 border-t-gold p-4 sm:p-6">
      <h3 className="text-xl font-bold text-primary">{saved.title || title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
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
            {([["target","المستهدف"],["actual","المنجز"]] as const).map(([key,label]) => <label key={key} className="block space-y-1 text-sm"><span>{label}</span><Input type="number" min="0" step="1" value={values[key] ?? ""} onChange={e => change(key,e.target.value)} /></label>)}
          </div>
          <p className="text-sm text-muted-foreground">{remaining === null ? "أدخلي المستهدف والمنجز لحساب المتبقي." : "المتبقي حسب آخر حفظ: " + remaining}</p>
        </>}
        <div className="grid gap-3 sm:grid-cols-2">
          {([["self","التقييم الذاتي"],["expected","التقييم المتوقع"]] as const).map(([key,label]) => <label key={key} className="block space-y-1 text-sm"><span>{label}</span><select className="block w-full rounded-md border border-input bg-background p-2" value={values[key] ?? ""} onChange={e => change(key,e.target.value)}><option value="">لم يُسجّل</option>{[1,2,3,4,5].map(score => <option key={score} value={score}>{score} من 5</option>)}</select></label>)}
        </div>
        <p className="text-sm text-muted-foreground">تقدير شخصي للمتابعة، والدرجة المعتمدة هي الظاهرة في نظام فارس.</p>
        {saved.manager && <p className="text-sm text-muted-foreground">درجة سُجّلت سابقًا في خانة تقييم المديرة: {saved.manager} من 5</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit">حفظ البيانات</Button>
          <Button type="button" variant="outline" aria-expanded={showFiles} onClick={() => setShowFiles(!showFiles)}>{showFiles ? "إخفاء الشواهد" : "إضافة شاهد أو عرضه"}</Button>
        </div>
      </form>
      {showFiles && <AttachmentManager category={"performance." + id} />}
    </article>
  );
}

function PerformancePage() {
  return <div className="space-y-6">
    <PageHeader title="الأهداف والجدارات" description="سجّلي إنجازك وأضيفي شواهده. تُحفظ البيانات على هذا الجهاز ولا تُرسل إلى نظام التقييم الرسمي." />
    <nav aria-label="أقسام الأداء" className="flex flex-wrap gap-4 text-sm font-semibold text-primary">
      <a className="underline underline-offset-4" href="#performance-goals">أهداف الأداء</a>
      <a className="underline underline-offset-4" href="#job-competencies">الجدارات الوظيفية</a>
    </nav>
    <section id="performance-goals" className="space-y-3">
      <h2 className="text-2xl font-bold text-primary">أهداف الأداء</h2>
      <div className="grid gap-4 xl:grid-cols-2">{goals.map(([id,title,description]) => <PerformanceCard key={id} id={id} title={title} description={description} />)}</div>
    </section>
    <section id="job-competencies" className="space-y-3">
      <h2 className="text-2xl font-bold text-primary">الجدارات الوظيفية للكادر الإداري</h2>
      <div className="grid gap-4 xl:grid-cols-2">{competencies.map(item => <PerformanceCard key={item.id} {...item} />)}</div>
    </section>
    <details className="card-elegant p-4"><summary className="cursor-pointer font-bold text-primary">الشواهد والسجلات السابقة</summary><div className="mt-4"><CategoryPage category={COMPETENCIES_CATEGORY} /></div></details>
  </div>;
}
