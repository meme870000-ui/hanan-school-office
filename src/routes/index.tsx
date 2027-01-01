import { createFileRoute } from "@tanstack/react-router";

import { AboutPage } from "@/components/about-page";
import { WelcomeCover } from "@/components/welcome-cover";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { view?: "cv" } => (search["view"] === "cv" ? { view: "cv" } : {}),
  head: () => ({
    meta: [
      { title: "منصة حنان الإدارية" },
      { name: "description", content: "منصة الأستاذة حنان الجاسر لتوثيق الجدارات والأهداف والمبادرات." },
      { property: "og:title", content: "منصة حنان الإدارية" },
      { property: "og:description", content: "منصة الأستاذة حنان الجاسر لتوثيق الجدارات والأهداف والمبادرات." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return Route.useSearch().view === "cv" ? <AboutPage /> : <WelcomeCover />;
}
