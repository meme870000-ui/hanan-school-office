import { useState } from "react";

import type { Competency } from "@/lib/competencies";
import type { Attachment } from "@/lib/idb";
import { CRITERIA, STRENGTH_LABEL, scoreOf, strengthOf, requirementState, unitsOf, type Progress, type Rating, type RequirementState, type Strength } from "@/lib/performance";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const TONE: Record<Strength, string> = {
  strong: "bg-teal text-teal-foreground",
  medium: "bg-gold-soft text-gold-foreground",
  weak: "bg-destructive/10 text-destructive",
  unrated: "bg-muted text-muted-foreground",
};

export function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
      <div className="h-full rounded-full bg-teal transition-all" style={{ width: value + "%" }} />
    </div>
  );
}

export function EvidenceRating({ item, rating, measure, competency, onChange }: {
  item: Attachment; rating?: Rating | undefined; measure?: string | undefined; competency?: Competency | undefined; onChange: (next: Rating) => void;
}) {
  const strength = strengthOf(rating);
  const [startOpen] = useState(strength === "unrated");
  const checks = rating?.checks ?? [];
  const reqs = rating?.reqs ?? [];
  const missing = CRITERIA.filter((c) => !checks.includes(c.key));
  return (
    <details className="rounded-lg border border-border bg-background p-3" open={startOpen}>
      <summary className="cursor-pointer text-sm font-semibold">
        قوة الشاهد: <span className={cn("rounded-full px-2.5 py-0.5 text-sm", TONE[strength])}>{STRENGTH_LABEL[strength]}{strength !== "unrated" && " · " + scoreOf(rating) + "%"}</span>
      </summary>
      <fieldset className="mt-3 space-y-2">
        <legend className="mb-2 text-sm text-muted-foreground">حددي ما ينطبق على هذا الشاهد:</legend>
        {CRITERIA.map((c) => (
          <label key={c.key} className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 accent-teal"
              checked={checks.includes(c.key)}
              onChange={(e) => onChange({ ...rating, checks: e.target.checked ? [...checks, c.key] : checks.filter((k) => k !== c.key) })}
            />
            <span>{c.label}</span>
          </label>
        ))}
      </fieldset>
      {measure && (
        <div className="mt-3 space-y-1 text-sm">
          <label htmlFor={"units-" + item.id}>كم يثبت هذا الشاهد من المستهدف؟ ({measure})</label>
          <Input id={"units-" + item.id} type="number" min="0" step="1" className="max-w-28" value={rating?.units ?? unitsOf(rating)} onChange={(e) => onChange({ ...rating, units: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} />
          <p className="text-muted-foreground">اكتبي 0 إذا كان يثبت عملًا سبق إثباته بشاهد آخر.</p>
        </div>
      )}
      {competency && (
        <details className="mt-3 rounded-lg border border-border p-3">
          <summary className="cursor-pointer text-sm font-semibold">المتطلبات التي يثبتها هذا الشاهد ({reqs.length})</summary>
          <p className="mt-2 text-sm text-muted-foreground">اختاري ما يثبته الشاهد فعلًا، ويمكن أن يثبت أكثر من متطلب.</p>
          {competency.levels.map((l) => (
            <fieldset key={l.label} className="mt-3 space-y-2">
              <legend className="mb-1 text-sm font-semibold text-primary">{l.label}</legend>
              {l.requirements.map((r) => (
                <label key={r.id} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 shrink-0 accent-teal"
                    checked={reqs.includes(r.id)}
                    onChange={(e) => onChange({ ...rating, reqs: e.target.checked ? [...reqs, r.id] : reqs.filter((k) => k !== r.id) })}
                  />
                  <span>{r.text}</span>
                </label>
              ))}
            </fieldset>
          ))}
        </details>
      )}
      {item.kind !== "pdf" && (
        <p className="mt-3 rounded-lg bg-gold-soft p-2 text-sm text-gold-foreground">للتظلم في فارس يلزم ملف PDF فيه اسم الموظفة واسم المديرة المباشرة. الروابط والصور والملفات المضغوطة لا يُنظر فيها.</p>
      )}
      {strength !== "unrated" && missing.length > 0 && (
        <div className="mt-3 text-sm">
          <p className="font-semibold">لتقوية الشاهد</p>
          <ul className="mt-1 list-disc space-y-1 ps-5">{missing.map((c) => <li key={c.key}>{c.fix}</li>)}</ul>
        </div>
      )}
    </details>
  );
}

export function ProgressBlock({ progress, measure }: { progress: Progress; measure?: string | undefined }) {
  const p = progress;
  return (
    <div className="space-y-2 rounded-xl bg-muted/60 p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
        <span>{measure ? "التحقق بالشواهد" : "تحقق متطلبات الجدارة"}: {p.status}</span><span>{p.percent}%</span>
      </div>
      <Bar value={p.percent} label="نسبة التحقق بالشواهد" />
      <p>{measure ? `المثبت ${p.proven} من ${p.needed} (${measure})` : `المتطلبات المثبتة ${p.proven} من ${p.needed}`}</p>
      <p className="text-muted-foreground">
        {p.total === 0 ? "لا توجد شواهد مرفقة بعد." : `الشواهد: ${p.total} · قوي ${p.strong} · متوسط ${p.medium} · ضعيف ${p.weak} · لم يُقيّم ${p.unrated}`}
      </p>
    </div>
  );
}

const STATE: Record<RequirementState, { label: string; tone: string }> = {
  proven: { label: "مثبت", tone: "bg-teal text-teal-foreground" },
  weak: { label: "شاهده ضعيف", tone: "bg-destructive/10 text-destructive" },
  none: { label: "بلا شاهد", tone: "bg-muted text-muted-foreground" },
};

/** قائمة متطلبات الجدارة بمستوياتها وحالة كل متطلب */
export function RequirementList({ competency, ratings }: { competency: Competency; ratings: (Rating | undefined)[] }) {
  return (
    <div className="space-y-2">
      <h4 className="font-bold text-primary">متطلبات الجدارة</h4>
      {competency.levels.map((l) => {
        const done = l.requirements.filter((r) => requirementState(r.id, ratings) === "proven").length;
        return (
          <details key={l.label} className="rounded-xl border border-border p-3">
            <summary className="cursor-pointer text-sm font-semibold">{l.label} <span className="font-normal text-muted-foreground">({done} من {l.requirements.length}{l.required ? "" : "، إضافي للتميز"})</span></summary>
            <ul className="mt-3 space-y-3">
              {l.requirements.map((r) => {
                const state = STATE[requirementState(r.id, ratings)];
                return (
                  <li key={r.id} className="space-y-1 border-b border-border pb-3 text-sm last:border-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold">{r.text}</p>
                      <span className={cn("shrink-0 rounded-full px-2.5 py-0.5", state.tone)}>{state.label}</span>
                    </div>
                    <p className="text-muted-foreground">شاهد مناسب: {r.example}</p>
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
