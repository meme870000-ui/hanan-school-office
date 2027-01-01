import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/category-page";
import { COMPETENCIES_CATEGORY } from "@/lib/sections";

export const Route = createFileRoute("/competencies")({
  head: () => ({
    meta: [
      { title: "جداراتي | منصة حنان" },
      { name: "description", content: "الجدارات المهنية وشواهدها ومرفقاتها." },
      { property: "og:title", content: "جداراتي | منصة حنان" },
      { property: "og:description", content: "الجدارات المهنية وشواهدها ومرفقاتها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Competencies,
});

function Competencies() {
  return <CategoryPage category={COMPETENCIES_CATEGORY} />;
}
