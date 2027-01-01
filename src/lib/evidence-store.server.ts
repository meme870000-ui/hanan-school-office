// وصول الخادم إلى ملفات الشواهد. الجداول والملفات مغلقة عن المتصفح، ولا تُقرأ إلا من هنا بمفتاح.
import { createHash } from "node:crypto";

export type Role = "editor" | "viewer";
const BUCKET = "evidence";

export async function api(path: string, init: RequestInit & { duplex?: "half" } = {}): Promise<Response> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) throw new Error("التخزين غير مهيأ");
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  headers.set("authorization", `Bearer ${key}`);
  const res = await fetch(url + path, { ...init, headers });
  if (!res.ok) throw new Error(`storage ${init.method ?? "GET"} ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res;
}
const body = (method: string, value: unknown, prefer?: string): RequestInit => ({
  method, body: JSON.stringify(value), headers: { "content-type": "application/json", ...(prefer ? { prefer } : {}) },
});

type KeyRow = { role: Role; share_key: string | null };
export async function roleOf(key: string | null): Promise<KeyRow | null> {
  if (!key || key.length < 20 || key.length > 200) return null;
  const hash = createHash("sha256").update(key).digest("hex");
  const rows = (await (await api(`/rest/v1/access_keys?select=role,share_key&key_hash=eq.${hash}`)).json()) as KeyRow[];
  return rows[0] ?? null;
}

type FileRow = { id: string; category: string; kind: string; name: string; size: number; mime: string; url: string | null; path: string | null; created_at: number };

export async function listAll() {
  const [files, initiatives] = await Promise.all([
    api("/rest/v1/evidence_files?select=*&order=created_at.asc").then((r) => r.json() as Promise<FileRow[]>),
    api("/rest/v1/initiatives?select=*&order=created_at.asc").then((r) => r.json() as Promise<{ id: string; title: string; created_at: number }[]>),
  ]);
  const paths = files.flatMap((f) => (f.path ? [f.path] : []));
  const signed = new Map<string, string>();
  if (paths.length) {
    const rows = (await (await api(`/storage/v1/object/sign/${BUCKET}`, body("POST", { expiresIn: 43_200, paths }))).json()) as { path: string; signedURL: string | null }[];
    for (const r of rows) if (r.signedURL) signed.set(r.path, `${process.env["SUPABASE_URL"]}/storage/v1${r.signedURL}`);
  }
  return {
    files: files.map((f) => ({ id: f.id, category: f.category, kind: f.kind, name: f.name, size: f.size, mime: f.mime, createdAt: f.created_at, ...(f.url ? { url: f.url } : {}), ...(f.path ? { src: signed.get(f.path) } : {}) })),
    initiatives: initiatives.map((i) => ({ id: i.id, title: i.title, createdAt: i.created_at })),
  };
}

export async function putFile(row: Omit<FileRow, "url" | "path">, ext: string, data: ArrayBuffer) {
  const path = `${row.id}.${ext}`;
  await api(`/storage/v1/object/${BUCKET}/${path}`, { method: "POST", body: data, headers: { "content-type": row.mime || "application/octet-stream", "x-upsert": "true" } });
  try { await putRow("evidence_files", { ...row, url: null, path }); }
  catch (error) { await api(`/storage/v1/object/${BUCKET}`, body("DELETE", { prefixes: [path] })).catch(() => undefined); throw error; }
}
export async function putRow(table: "evidence_files" | "initiatives", row: Record<string, unknown>) {
  await api(`/rest/v1/${table}`, body("POST", row, "resolution=merge-duplicates,return=minimal"));
}
export async function removeFile(id: string) {
  const at = `/rest/v1/evidence_files?id=eq.${encodeURIComponent(id)}`;
  const rows = (await (await api(at + "&select=path")).json()) as { path: string | null }[];
  const path = rows[0]?.path;
  if (path) await api(`/storage/v1/object/${BUCKET}`, body("DELETE", { prefixes: [path] }));
  await api(at, { method: "DELETE" });
}
export async function removeInitiative(id: string) {
  await api(`/rest/v1/initiatives?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
}
