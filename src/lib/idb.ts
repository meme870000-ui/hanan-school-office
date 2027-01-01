// تخزين الملفات محليًا في IndexedDB: مرفقات كل فئة + الصور المفردة (الشعار والصورة الشخصية).
import { useCallback, useEffect, useState } from "react";

import type { FileKind } from "./attachment-rules";
import { newId } from "./local-store";

export type Attachment = {
  id: string;
  category: string;
  kind: FileKind | "link";
  name: string;
  size: number;
  mime: string;
  createdAt: number;
  blob?: Blob;
  url?: string;
};

const DB_NAME = "hanan-platform";
const ATTACH = "attachments";
const ASSETS = "assets";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(ATTACH)) {
          const store = db.createObjectStore(ATTACH, { keyPath: "id" });
          store.createIndex("category", "category");
        }
        if (!db.objectStoreNames.contains(ASSETS)) db.createObjectStore(ASSETS);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error ?? new Error("IndexedDB unavailable"));
      };
    });
  }
  return dbPromise;
}

function run<T>(
  storeName: string,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const req = fn(tx.objectStore(storeName));
        let result: T;
        req.onsuccess = () => {
          result = req.result;
        };
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error ?? req.error);
        tx.onabort = () => reject(tx.error ?? req.error);
      }),
  );
}

const listeners = new Set<() => void>();
function emit() {
  for (const l of listeners) l();
}

export async function listAttachments(category?: string): Promise<Attachment[]> {
  const all = await run<Attachment[]>(ATTACH, "readonly", (s) =>
    category ? s.index("category").getAll(category) : s.getAll(),
  );
  return all;
}

export async function addFileAttachment(
  category: string,
  file: File,
  kind: FileKind,
): Promise<string> {
  // نسخة مستقلة من المحتوى: سفاري قد يعجز عن حفظ ملف مرتبط بالصور أو بآيكلاود
  const blob = new Blob([await file.arrayBuffer()], { type: file.type });
  const item: Attachment = {
    id: newId(),
    category,
    kind,
    name: file.name,
    size: file.size,
    mime: file.type,
    createdAt: Date.now(),
    blob,
  };
  await run(ATTACH, "readwrite", (s) => s.add(item));
  emit();
  return item.id;
}

export async function addLinkAttachment(category: string, url: string, name: string) {
  const item: Attachment = {
    id: newId(),
    category,
    kind: "link",
    name: name.trim() || url,
    size: 0,
    mime: "",
    createdAt: Date.now(),
    url,
  };
  await run(ATTACH, "readwrite", (s) => s.add(item));
  emit();
}

export async function deleteAttachment(id: string) {
  await run(ATTACH, "readwrite", (s) => s.delete(id));
  emit();
}

export function useAttachments(category?: string) {
  const [items, setItems] = useState<Attachment[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const refresh = useCallback(() => {
    listAttachments(category)
      .then((list) => {
        setItems(list);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [category]);

  useEffect(() => {
    refresh();
    listeners.add(refresh);
    return () => {
      listeners.delete(refresh);
    };
  }, [refresh]);

  return { items, status };
}

// ——— الصور المفردة ———
export async function putAsset(key: string, blob: Blob) {
  await run(ASSETS, "readwrite", (s) => s.put(blob, key));
  emit();
}
export async function removeAsset(key: string) {
  await run(ASSETS, "readwrite", (s) => s.delete(key));
  emit();
}
export function getAsset(key: string): Promise<Blob | undefined> {
  return run<Blob | undefined>(ASSETS, "readonly", (s) => s.get(key));
}

/** رابط مؤقت لصورة محفوظة محليًا، أو null إن لم توجد */
export function useAssetUrl(key: string): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let current: string | null = null;
    let cancelled = false;
    const load = () => {
      getAsset(key)
        .then((blob) => {
          if (cancelled) return;
          if (current) URL.revokeObjectURL(current);
          current = blob ? URL.createObjectURL(blob) : null;
          setUrl(current);
        })
        .catch(() => setUrl(null));
    };
    load();
    listeners.add(load);
    return () => {
      cancelled = true;
      listeners.delete(load);
      if (current) URL.revokeObjectURL(current);
    };
  }, [key]);
  return url;
}

/** رابط مؤقت لملف (Blob) يُلغى عند الإزالة */
export function useBlobUrl(blob: Blob | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!blob) {
      setUrl(null);
      return;
    }
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return url;
}
