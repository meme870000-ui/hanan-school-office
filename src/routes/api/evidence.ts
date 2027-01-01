import { createFileRoute } from "@tanstack/react-router";

import { MAX_FILE_BYTES, extensionOf, kindOfFile, normalizeLink } from "@/lib/attachment-rules";

const reply = (value: unknown, status = 200) => Response.json(value, { status, headers: { "cache-control": "no-store" } });
const ID = /^[\w-]{6,80}$/;
const CATEGORY = /^[\w./-]{1,200}$/;
const MIME: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", bmp: "image/bmp", heic: "image/heic", txt: "text/plain; charset=utf-8", csv: "text/plain; charset=utf-8", md: "text/plain; charset=utf-8" };

async function guard(request: Request, needEditor: boolean, run: (s: typeof import("@/lib/evidence-store.server"), access: { role: "editor" | "viewer"; share_key: string | null }) => Promise<Response>) {
  try {
    const store = await import("@/lib/evidence-store.server");
    const access = await store.roleOf(request.headers.get("x-hanan-key"));
    if (!access) return reply({ error: "الرابط غير صالح" }, 401);
    if (needEditor && access.role !== "editor") return reply({ error: "المشاهدة فقط" }, 403);
    return await run(store, access);
  } catch (error) { console.error(error); return reply({ error: "تعذّر الوصول إلى الملفات" }, 502); }
}

export const Route = createFileRoute("/api/evidence")({
  server: {
    handlers: {
      GET: ({ request }) => guard(request, false, async (s, access) => reply({ role: access.role, ...(access.role === "editor" ? { share: access.share_key } : {}), ...(await s.listAll()) })),
      // رفع ملف: المحتوى في جسم الطلب وبياناته في x-hanan-meta
      PUT: ({ request }) => guard(request, true, async (s) => {
        const meta = JSON.parse(decodeURIComponent(request.headers.get("x-hanan-meta") ?? "{}")) as Record<string, unknown>;
        const id = String(meta["id"] ?? ""), category = String(meta["category"] ?? ""), name = String(meta["name"] ?? "").slice(0, 300);
        const kind = kindOfFile(name);
        if (!ID.test(id) || !CATEGORY.test(category) || !kind) return reply({ error: "بيانات الملف غير صحيحة" }, 400);
        if (Number(request.headers.get("content-length") ?? 0) > MAX_FILE_BYTES) return reply({ error: "الملف كبير" }, 413);
        const data = await request.arrayBuffer();
        if (!data.byteLength || data.byteLength > MAX_FILE_BYTES) return reply({ error: "حجم الملف غير مناسب" }, 413);
        const ext = extensionOf(name);
        await s.putFile({ id, category, kind, name, size: data.byteLength, mime: MIME[ext] ?? "application/octet-stream", created_at: Number(meta["createdAt"]) || Date.now() }, ext, data);
        return reply({ ok: true });
      }),
      // رابط أو مبادرة
      POST: ({ request }) => guard(request, true, async (s) => {
        const v = (await request.json()) as Record<string, unknown>;
        const id = String(v["id"] ?? ""), created_at = Number(v["createdAt"]) || Date.now();
        if (!ID.test(id)) return reply({ error: "بيانات غير صحيحة" }, 400);
        if (v["type"] === "initiative") {
          const title = String(v["title"] ?? "").trim().slice(0, 200);
          if (!title) return reply({ error: "اسم المبادرة مطلوب" }, 400);
          await s.putRow("initiatives", { id, title, created_at });
        } else {
          const url = normalizeLink(String(v["url"] ?? "")), category = String(v["category"] ?? "");
          if (!url || !CATEGORY.test(category)) return reply({ error: "الرابط غير صحيح" }, 400);
          await s.putRow("evidence_files", { id, category, kind: "link", name: String(v["name"] || url).slice(0, 300), size: 0, mime: "", url, path: null, created_at });
        }
        return reply({ ok: true });
      }),
      DELETE: ({ request }) => guard(request, true, async (s) => {
        const v = (await request.json()) as { type?: string; id?: string };
        if (!v.id || !ID.test(v.id)) return reply({ error: "بيانات غير صحيحة" }, 400);
        await (v.type === "initiative" ? s.removeInitiative(v.id) : s.removeFile(v.id));
        return reply({ ok: true });
      }),
    },
  },
});
