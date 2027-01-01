// الشواهد المشتركة: تُحفظ في لوفابل وتظهر من أي جهاز.
// الرابط الخاص يحمل المفتاح بعد العلامة #k= ، وصلاحيته إما تحرير (حنان) أو مشاهدة (زائر).
import { useMemo, useSyncExternalStore } from "react";

import type { FileKind } from "./attachment-rules";
import { newId } from "./local-store";

export type Attachment = { id: string; category: string; kind: FileKind | "link"; name: string; size: number; mime: string; createdAt: number; url?: string; /** رابط مؤقت للمحتوى */ src?: string };
export type Initiative = { id: string; title: string; createdAt: number };
type State = { status: "loading" | "ready" | "error"; role: "editor" | "viewer" | "guest"; share: string | null; items: Attachment[]; initiatives: Initiative[] };

const START: State = { status: "loading", role: "guest", share: null, items: [], initiatives: [] };
const KEY = "hanan.key";
let state = START;
let key: string | null = null;
let started = false;
let loadedAt = 0;
const listeners = new Set<() => void>();
const set = (next: Partial<State>) => { state = { ...state, ...next }; for (const l of listeners) l(); };

const box = (kind: "localStorage" | "sessionStorage") => ({
  get: () => { try { return window[kind].getItem(KEY); } catch { return null; } },
  set: (v: string | null) => { try { if (v) window[kind].setItem(KEY, v); else window[kind].removeItem(KEY); } catch { /* التخزين مغلق: يبقى المفتاح لهذه الصفحة */ } },
});

/** رابط المشاهدة لا يلغي صلاحية الرفع المحفوظة في الجهاز، بل يسري في هذه النافذة فقط */
function keep(found: string) {
  const local = box("localStorage"), session = box("sessionStorage");
  if (!local.get()) local.set(found); else session.set(found === local.get() ? null : found);
  return found;
}

export function adoptKey(found: string) {
  key = keep(found);
  set(START);
  if (started) void refresh();
}

function takeKey() {
  const found = /^#k=([\w-]{20,})$/.exec(window.location.hash)?.[1];
  if (found) {
    // يُحذف المفتاح من شريط العنوان حتى لا يُنسخ بالخطأ
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    return keep(found);
  }
  return key ?? box("sessionStorage").get() ?? box("localStorage").get();
}

async function call(init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("x-hanan-key", key ?? "");
  const res = await fetch("/api/evidence", { ...init, headers, cache: "no-store" });
  if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? "تعذّر الاتصال", { cause: res.status });
  return res;
}

export async function refresh() {
  if (!key) { set({ ...START, status: "ready" }); return; }
  try {
    const d = (await (await call()).json()) as { role: "editor" | "viewer"; share?: string; files: Attachment[]; initiatives: Initiative[] };
    if (d.role === "editor") { box("localStorage").set(key); box("sessionStorage").set(null); }
    loadedAt = Date.now();
    set({ status: "ready", role: d.role, share: d.share ?? null, items: d.files, initiatives: d.initiatives });
  } catch (error) {
    if (error instanceof Error && error.cause === 401) set({ ...START, status: "ready" });
    else set({ status: "error" });
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!started) {
    started = true;
    key = takeKey();
    void refresh();
    window.addEventListener("hashchange", () => { if (window.location.hash.startsWith("#k=")) { key = takeKey(); set(START); void refresh(); } });
    // الروابط المؤقتة تنتهي، فتُجدّد عند العودة إلى الصفحة
    document.addEventListener("visibilitychange", () => { if (!document.hidden && key && Date.now() - loadedAt > 60_000) void refresh(); });
  }
  return () => { listeners.delete(cb); };
}

export const useCloud = () => useSyncExternalStore(subscribe, () => state, () => START);
export const useCanEdit = () => useCloud().role === "editor";
export function useAttachments(category?: string) {
  const { items, status } = useCloud();
  return { status, items: useMemo(() => (category ? items.filter((a) => a.category === category) : items), [items, category]) };
}

export async function uploadRaw(meta: { id: string; category: string; name: string; createdAt: number }, blob: Blob) {
  // نسخة مستقلة من المحتوى: سفاري قد يعجز عن قراءة ملف مرتبط بالصور أو بآيكلاود
  await call({ method: "PUT", body: await blob.arrayBuffer(), headers: { "content-type": "application/octet-stream", "x-hanan-meta": encodeURIComponent(JSON.stringify(meta)) } });
}
const send = (method: "POST" | "DELETE", value: unknown) => call({ method, body: JSON.stringify(value), headers: { "content-type": "application/json" } });

export async function addFileAttachment(category: string, file: File) {
  await uploadRaw({ id: newId(), category, name: file.name, createdAt: Date.now() }, file);
  await refresh();
}
export async function addLinkAttachment(category: string, url: string, name: string, id = newId(), createdAt = Date.now()) {
  await send("POST", { type: "link", id, category, url, name: name.trim(), createdAt });
  await refresh();
}
export async function deleteAttachment(id: string) { await send("DELETE", { type: "file", id }); await refresh(); }
export async function addInitiative(title: string, id = newId(), createdAt = Date.now()) { await send("POST", { type: "initiative", id, title, createdAt }); await refresh(); }
export async function deleteInitiative(id: string) { await send("DELETE", { type: "initiative", id }); await refresh(); }
