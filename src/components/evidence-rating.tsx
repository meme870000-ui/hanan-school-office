import { useState } from "react";

import type { Attachment } from "@/lib/idb";
import { CRITERIA, STRENGTH_LABEL, scoreOf, strengthOf, unitsOf, type Progress, type Rating, type Strength } from "@/lib/performance";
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

export function EvidenceRating({ item, rating, measure, onChange }: {
  item: Attachment; rating?: Rating | undefined; measure?: string | undefined; onChange: (next: Rating) => void;
}) {
  const strength = strengthOf(rating);
  const [startOpen] = useState(strength === "unrated");
  const checks = rating?.checks ?? [];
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
        <span>{measure ? "التحقق بالشواهد" : "دعم الجدارة بالشواهد"}: {p.status}</span><span>{p.percent}%</span>
      </div>
      <Bar value={p.percent} label="نسبة التحقق بالشواهد" />
      <p>{measure ? `المثبت ${p.proven} من ${p.needed} (${measure})` : `الشواهد القوية ${p.strong}، والمطلوب ${p.needed}`}</p>
      <p className="text-muted-foreground">
        {p.total === 0 ? "لا توجد شواهد مرفقة بعد." : `الشواهد: ${p.total} · قوي ${p.strong} · متوسط ${p.medium} · ضعيف ${p.weak} · لم يُقيّم ${p.unrated}`}
      </p>
    </div>
  );
}
