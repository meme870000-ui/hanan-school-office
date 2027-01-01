// قواعد المرفقات: الحد الأقصى للحجم، الأنواع المسموحة، وصحة الروابط.
export const MAX_FILE_BYTES = 25 * 1024 * 1024;

export const ALLOWED_EXTENSIONS = {
  image: ["jpg", "jpeg", "png", "gif", "webp", "bmp", "heic"],
  pdf: ["pdf"],
  office: ["doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "odp"],
  text: ["txt", "csv", "md", "rtf"],
  archive: ["zip", "rar", "7z", "tar", "gz"],
} as const;

export type FileKind = keyof typeof ALLOWED_EXTENSIONS;

export const ACCEPT_ATTR = Object.values(ALLOWED_EXTENSIONS)
  .flat()
  .map((e) => `.${e}`)
  .join(",");

export function extensionOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i <= 0 ? "" : name.slice(i + 1).toLowerCase();
}

export function kindOfFile(name: string): FileKind | null {
  const ext = extensionOf(name);
  for (const [kind, list] of Object.entries(ALLOWED_EXTENSIONS)) {
    if ((list as readonly string[]).includes(ext)) return kind as FileKind;
  }
  return null;
}

export type FileCheck = { ok: true; kind: FileKind } | { ok: false; reason: string };

export function checkFile(file: { name: string; size: number }): FileCheck {
  const kind = kindOfFile(file.name);
  if (!kind) return { ok: false, reason: "نوع الملف غير مسموح" };
  if (file.size > MAX_FILE_BYTES) return { ok: false, reason: "الحجم يتجاوز 25 ميجابايت" };
  if (file.size === 0) return { ok: false, reason: "الملف فارغ" };
  return { ok: true, kind };
}

/** يعيد الرابط بصيغته النظامية إن كان http أو https، وإلا null */
export function normalizeLink(input: string): string | null {
  const raw = input.trim();
  if (!raw || /\s/.test(raw)) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ك.ب`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`;
}

export const KIND_LABEL: Record<FileKind | "link", string> = {
  image: "صورة",
  pdf: "PDF",
  office: "مستند Office",
  text: "ملف نصي",
  archive: "أرشيف",
  link: "رابط",
};

export function formatDate(ts: number): string {
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ts));
}
