import { createFileRoute } from "@tanstack/react-router";

import { CategoryGrid } from "@/components/category-page";
import { TASK_CATEGORIES } from "@/lib/sections";

export const Route = createFileRoute("/tasks/")({
  head: () => ({
    meta: [
      { title: "المهام والأعمال | منصة حنان" },
      { name: "description", content: "الصادر والوارد والتقارير ورصد السلوك المتميز واطلاع الموظفات." },
      { property: "og:title", content: "المهام والأعمال | منصة حنان" },
      { property: "og:description", content: "الصادر والوارد والتقارير ورصد السلوك المتميز واطلاع الموظفات." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TasksIndex,
});

function TasksIndex() {
  return (
    <CategoryGrid
      title="المهام والأعمال"
      description="لكل فئة مرفقاتها وسجلها المستقل."
      categories={TASK_CATEGORIES}
      to="/tasks/$category"
    />
  );
}
