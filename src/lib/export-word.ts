// تصدير نص إلى ملف Word (‎.docx) داخل المتصفح دون أي خدمة خارجية.
export type WordDoc = {
  fileName: string;
  headerLines: string[];
  metaLines: string[];
  title: string;
  body: string;
};

export async function exportWord(doc: WordDoc): Promise<void> {
  const { AlignmentType, Document, Packer, Paragraph, TextRun } = await import("docx");
  const font = "Traditional Arabic";
  const run = (text: string, opts: { bold?: boolean; size?: number } = {}) =>
    new TextRun({
      text,
      font,
      rightToLeft: true,
      size: opts.size ?? 28,
      ...(opts.bold ? { bold: true } : {}),
    });

  const children = [
    ...doc.headerLines.map(
      (l) =>
        new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.START,
          children: [run(l, { bold: true, size: 26 })],
        }),
    ),
    ...doc.metaLines.map(
      (l) =>
        new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.START,
          children: [run(l, { size: 24 })],
        }),
    ),
    new Paragraph({ children: [] }),
    ...(doc.title
      ? [
          new Paragraph({
            bidirectional: true,
            alignment: AlignmentType.CENTER,
            spacing: { after: 240 },
            children: [run(doc.title, { bold: true, size: 32 })],
          }),
        ]
      : []),
    ...doc.body.split(/\r?\n/).map(
      (line) =>
        new Paragraph({
          bidirectional: true,
          alignment: AlignmentType.BOTH,
          spacing: { after: 120, line: 360 },
          children: [run(line)],
        }),
    ),
  ];

  const file = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(file);
  downloadBlob(blob, doc.fileName);
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
