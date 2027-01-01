import { createFileRoute } from "@tanstack/react-router";

import { CategoryNotFound, CategoryPage } from "@/components/category-page";
import { TASK_CATEGORIES } from "@/lib/sections";

export const Route = createFileRoute("/tasks/$category")({
  head: ({ params }) => {
    const title = `${TASK_CATEGORIES.find((c) => c.slug === params.category)?.title ?? "المهام والأعمال"} | منصة حنان`;
    return {
      meta: [
        { title },
        { name: "description", content: "مرفقات وسجل الفئة ضمن المهام والأعمال." },
        { property: "og:title", content: title },
        { property: "og:description", content: "مرفقات وسجل الفئة ضمن المهام والأعمال." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: TaskCategory,
});

function TaskCategory() {
  const { category } = Route.useParams();
  const def = TASK_CATEGORIES.find((c) => c.slug === category);
  if (!def) return <CategoryNotFound back="/tasks" label="المهام والأعمال" />;
  return <CategoryPage category={def} eyebrow="المهام والأعمال" />;
}
