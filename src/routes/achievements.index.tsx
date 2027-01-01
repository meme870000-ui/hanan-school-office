import { createFileRoute } from "@tanstack/react-router";

import { CategoryGrid } from "@/components/category-page";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/sections";

export const Route = createFileRoute("/achievements/")({
  head: () => ({
    meta: [
      { title: "إنجازاتي | منصة حنان" },
      { name: "description", content: "الدورات والفرص التطوعية والتكليفات والشهادات والمبادرات." },
      { property: "og:title", content: "إنجازاتي | منصة حنان" },
      { property: "og:description", content: "الدورات والفرص التطوعية والتكليفات والشهادات والمبادرات." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AchievementsIndex,
});

function AchievementsIndex() {
  return (
    <CategoryGrid
      title="إنجازاتي"
      description="لكل فئة مرفقاتها وسجلها المستقل."
      categories={ACHIEVEMENT_CATEGORIES}
      to="/achievements/$category"
    />
  );
}
