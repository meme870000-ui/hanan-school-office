import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { WelcomeCover } from "@/components/welcome-cover";
import { adoptKey } from "@/lib/cloud";
import { SHORT_LINK } from "@/lib/short-link";

/** الرابط القصير الخاص: hanan-xxxxxxxx.html */
export const Route = createFileRoute("/$code")({
  beforeLoad: ({ params }) => { if (!SHORT_LINK.test(params.code)) throw notFound(); },
  head: () => ({ meta: [{ title: "منصة الأستاذة حنان الجاسر" }, { name: "robots", content: "noindex" }] }),
  component: ShortLink,
});

function ShortLink() {
  const { code } = Route.useParams();
  const navigate = useNavigate();
  useEffect(() => { adoptKey(code.replace(".html", "")); void navigate({ to: "/", search: {}, replace: true }); }, [code, navigate]);
  return <WelcomeCover />;
}
