import { describe, expect, it } from "vitest";

import { MAX_FILE_BYTES, checkFile, normalizeLink } from "@/lib/attachment-rules";
import { DEFAULT_SETTINGS } from "@/lib/local-store";
import { MISSING_MARK, buildPrompt } from "@/lib/prompt-builder";

describe("قواعد المرفقات", () => {
  it("يقبل ملفًا بحجم 25 ميجابايت ويرفض ما يزيد عنه", () => {
    expect(MAX_FILE_BYTES).toBe(25 * 1024 * 1024);
    expect(checkFile({ name: "a.pdf", size: MAX_FILE_BYTES }).ok).toBe(true);
    expect(checkFile({ name: "a.pdf", size: MAX_FILE_BYTES + 1 }).ok).toBe(false);
  });

  it("يقبل الصور وPDF وOffice والنصوص والأرشيف ويرفض غيرها", () => {
    for (const n of ["p.PNG", "d.pdf", "w.docx", "x.xlsx", "s.pptx", "t.txt", "z.zip"])
      expect(checkFile({ name: n, size: 10 }).ok).toBe(true);
    for (const n of ["run.exe", "script.js", "noext"])
      expect(checkFile({ name: n, size: 10 }).ok).toBe(false);
  });

  it("يقبل روابط http و https فقط", () => {
    expect(normalizeLink("https://example.com/a")).toBe("https://example.com/a");
    expect(normalizeLink(" http://example.com ")).toBe("http://example.com/");
    expect(normalizeLink("ftp://example.com")).toBeNull();
    expect(normalizeLink("javascript:alert(1)")).toBeNull();
    expect(normalizeLink("example.com")).toBeNull();
  });
});

describe("برومبت المراسلات", () => {
  it("لا يضيف قيمًا لم تُدخل ويطلب ترك الناقص فارغًا", () => {
    const p = buildPrompt("outgoing", { subject: "طلب صيانة" }, DEFAULT_SETTINGS);
    expect(p).toContain("الموضوع: طلب صيانة");
    expect(p).toContain("لا تخمّن");
    expect(p).toContain(`حقول لم تُدخل (اكتب مكانها ${MISSING_MARK})`);
    expect(p).toContain("- رقم الخطاب");
    expect(p).not.toContain("رقم الخطاب:");
    expect(p).not.toContain("\nالمدرسة: ");
  });
});
