// تخزين محلي (localStorage) مع اشتراك حتى تتحدث كل الواجهات عند التغيير.
import { useCallback, useSyncExternalStore } from "react";

const PREFIX = "hanan.";
const cache = new Map<string, { raw: string | null; value: unknown }>();
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith(PREFIX)) {
      version++;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

let version = 0;
function emit() {
  version++;
  for (const l of listeners) l();
}

/** رقم يتغير مع كل تعديل على التخزين المحلي؛ يُستخدم لإعادة حساب الملخصات */
export function useStoreVersion(): number {
  return useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  );
}

export function readStored<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(PREFIX + key);
  } catch {
    return fallback;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

export function writeStored<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    emit();
    return true;
  } catch {
    return false;
  }
}

/**
 * قيمة محفوظة محليًا. fallback يجب أن يكون مرجعًا ثابتًا (معرّفًا خارج المكوّن).
 * أثناء العرض الأول على الخادم تُستخدم القيمة الافتراضية ثم تُقرأ القيمة المحفوظة.
 */
export function useStored<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    subscribe,
    () => readStored(key, fallback),
    () => fallback,
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (p: T) => T)(readStored(key, fallback)) : next;
      return writeStored(key, resolved);
    },
    [key, fallback],
  );
  return [value, set] as const;
}

const noopSubscribe = () => () => {};
/** true بعد اكتمال التحميل في المتصفح */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// ——— السجلات النصية لكل فئة ———
export type RecordItem = { id: string; createdAt: number; values: Record<string, string> };
export const EMPTY_RECORDS: RecordItem[] = [];
export const recordsKey = (storageKey: string) => `records.${storageKey}`;

// ——— إعدادات المدرسة ———
export type SchoolSettings = {
  administration: string;
  office: string;
  school: string;
  principal: string;
  assistant: string;
  year: string;
  code: string;
};
export const DEFAULT_SETTINGS: SchoolSettings = {
  administration: "",
  office: "",
  school: "",
  principal: "",
  assistant: "حنان الجاسر",
  year: "",
  code: "",
};
export const SETTINGS_KEY = "settings";
export const LOGO_ASSET = "school-logo";
export const PHOTO_ASSET = "cv-photo";
