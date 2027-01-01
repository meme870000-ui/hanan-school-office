import { createFileRoute } from "@tanstack/react-router";

import { CategoryNotFound, CategoryPage } from "@/components/category-page";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/sections";

export const Route = createFileRoute("/achievements/$category")({
  head: ({ params }) => {
    const title = `${ACHIEVEMENT_CATEGORIES.find((c) => c.slug === params.category)?.title ?? "إنجازاتي"} | منصة حنان`;
    return {
      meta: [
        { title },
        { name: "description", content: "مرفقات وسجل الفئة ضمن إنجازاتي." },
        { property: "og:title", content: title },
        { property: "og:description", content: "مرفقات وسجل الفئة ضمن إنجازاتي." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: AchievementCategory,
});

function AchievementCategory() {
  const { category } = Route.useParams();
  const def = ACHIEVEMENT_CATEGORIES.find((c) => c.slug === category);
  if (!def) return <CategoryNotFound back="/achievements" label="إنجازاتي" />;
  return <CategoryPage category={def} eyebrow="إنجازاتي" />;
}
