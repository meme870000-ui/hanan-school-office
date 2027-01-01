import { Link } from "@tanstack/react-router";
import { ChevronLeft, FolderOpen } from "lucide-react";

import { PageHeader } from "@/components/app-shell";
import { AttachmentManager } from "@/components/attachment-manager";
import { RecordsPanel } from "@/components/records-panel";
import { useAttachments } from "@/lib/cloud";
import { EMPTY_RECORDS, recordsKey, useStored, type RecordItem } from "@/lib/local-store";
import type { CategoryDef } from "@/lib/sections";

export function CategoryPage({ category, eyebrow }: { category: CategoryDef; eyebrow?: string }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={category.title}
        description={category.description}
        {...(eyebrow ? { eyebrow } : {})}
      />
      <AttachmentManager key={category.storageKey} category={category.storageKey} />
      <RecordsPanel key={`r-${category.storageKey}`} category={category} />
    </div>
  );
}

function CategoryCard({
  category,
  to,
}: {
  category: CategoryDef;
  to: "/tasks/$category" | "/achievements/$category";
}) {
  const { items } = useAttachments(category.storageKey);
  const [records] = useStored<RecordItem[]>(recordsKey(category.storageKey), EMPTY_RECORDS);
  return (
    <li>
      <Link
        to={to}
        params={{ category: category.slug }}
        className="card-elegant group flex h-full flex-col gap-3 p-5 transition-shadow hover:shadow-elegant focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-soft text-teal">
            <FolderOpen className="size-5" />
          </span>
          <ChevronLeft className="size-5 text-gold transition-transform group-hover:-translate-x-1" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-primary">{category.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
        </div>
        <p className="mt-auto flex gap-4 border-t border-border pt-3 text-xs text-muted-foreground">
          <span>
            المرفقات: <b className="text-foreground">{items.length}</b>
          </span>
          <span>
            السجل: <b className="text-foreground">{records.length}</b>
          </span>
        </p>
      </Link>
    </li>
  );
}

export function CategoryGrid({
  title,
  description,
  categories,
  to,
}: {
  title: string;
  description: string;
  categories: CategoryDef[];
  to: "/tasks/$category" | "/achievements/$category";
}) {
  return (
    <div>
      <PageHeader title={title} description={description} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <CategoryCard key={c.slug} category={c} to={to} />
        ))}
      </ul>
    </div>
  );
}

export function CategoryNotFound({ back, label }: { back: "/tasks" | "/achievements"; label: string }) {
  return (
    <div className="card-elegant mx-auto max-w-md p-8 text-center">
      <h1 className="text-2xl font-bold text-primary">الفئة غير موجودة</h1>
      <p className="mt-2 text-sm text-muted-foreground">لا توجد فئة بهذا العنوان.</p>
      <Link to={back} className="mt-5 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
        العودة إلى {label}
      </Link>
    </div>
  );
}
