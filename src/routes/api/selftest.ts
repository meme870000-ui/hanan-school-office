import { createFileRoute } from "@tanstack/react-router";

// فحص مؤقت: يكتب ملفًا صغيرًا ويقرؤه ثم يحذفه
export const Route = createFileRoute("/api/selftest")({
  server: { handlers: { GET: async () => {
    const out: Record<string, unknown> = {};
    const s = await import("@/lib/evidence-store.server");
    const id = "selftest-file";
    try {
      await s.putFile({ id, category: "selftest", kind: "text", name: "فحص.txt", size: 5, mime: "text/plain; charset=utf-8", created_at: 1 }, "txt", new TextEncoder().encode("hello").buffer as ArrayBuffer);
      out["put"] = true;
      await s.putRow("initiatives", { id: "selftest-init", title: "فحص", created_at: 1 });
      const all = await s.listAll();
      const f = all.files.find((x) => x.id === id) as { src?: string; name: string } | undefined;
      out["listed"] = f?.name; out["initiative"] = all.initiatives.some((i) => i.id === "selftest-init");
      if (f?.src) {
        const r = await fetch(f.src), d = await fetch(f.src + "&download=" + encodeURIComponent("فحص.txt"));
        out["read"] = [r.status, await r.text(), r.headers.get("content-type"), r.headers.get("access-control-allow-origin")];
        out["download"] = [d.status, d.headers.get("content-disposition")];
        out["withoutToken"] = (await fetch(f.src.split("?")[0]!)).status;
      }
    } catch (e) { out["error"] = String(e); }
    try { await s.removeFile(id); await s.removeInitiative("selftest-init"); const l = await s.listAll(); out["left"] = [l.files.length, l.initiatives.length]; } catch (e) { out["cleanup"] = String(e); }
    return Response.json(out);
  } } },
});
