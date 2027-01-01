import { createFileRoute } from "@tanstack/react-router";
import { ImagePlus, School, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app-shell";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MAX_FILE_BYTES } from "@/lib/attachment-rules";
import { putAsset, removeAsset, useAssetUrl } from "@/lib/idb";
import {
  DEFAULT_SETTINGS,
  LOGO_ASSET,
  SETTINGS_KEY,
  useStored,
  type SchoolSettings,
} from "@/lib/local-store";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "إعدادات المدرسة | منصة حنان" },
      { name: "description", content: "بيانات الإدارة والمكتب والمدرسة والشعار المستخدمة في المنصة." },
      { property: "og:title", content: "إعدادات المدرسة | منصة حنان" },
      { property: "og:description", content: "بيانات الإدارة والمكتب والمدرسة والشعار المستخدمة في المنصة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Settings,
});

const FIELDS: { key: keyof SchoolSettings; label: string }[] = [
  { key: "administration", label: "إدارة التعليم" },
  { key: "office", label: "مكتب التعليم" },
  { key: "school", label: "اسم المدرسة" },
  { key: "principal", label: "مديرة المدرسة" },
  { key: "assistant", label: "المساعد الإداري" },
  { key: "year", label: "العام الدراسي" },
  { key: "code", label: "الرمز" },
];

function Settings() {
  const [settings, setSettings] = useStored(SETTINGS_KEY, DEFAULT_SETTINGS);
  const logo = useAssetUrl(LOGO_ASSET);
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmLogo, setConfirmLogo] = useState(false);

  async function onLogo(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("الشعار يجب أن يكون صورة");
    if (file.size > MAX_FILE_BYTES) return void toast.error("حجم الصورة يتجاوز 25 ميجابايت");
    try {
      await putAsset(LOGO_ASSET, file);
      toast.success("تم حفظ الشعار");
    } catch {
      toast.error("تعذّر حفظ الشعار على هذا الجهاز");
    }
  }

  return (
    <div>
      <PageHeader
        title="إعدادات المدرسة"
        description="تُحفظ التغييرات تلقائيًا وتظهر في ترويسة الخطابات المطبوعة."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="card-elegant grid gap-4 p-4 sm:grid-cols-2 sm:p-6">
          {FIELDS.map((f) => (
            <div key={f.key} className="grid gap-2">
              <Label htmlFor={`set-${f.key}`}>{f.label}</Label>
              <Input
                id={`set-${f.key}`}
                value={settings[f.key]}
                onChange={(e) => {
                  if (!setSettings((p) => ({ ...p, [f.key]: e.target.value })))
                    toast.error("تعذّر الحفظ على هذا الجهاز");
                }}
              />
            </div>
          ))}
        </section>

        <section className="card-elegant flex flex-col items-center gap-4 p-6 text-center">
          <h2 className="text-xl font-bold text-primary">شعار المدرسة</h2>
          <div className="grid size-36 place-items-center overflow-hidden rounded-2xl border border-gold bg-background text-muted-foreground">
            {logo ? (
              <img src={logo} alt="شعار المدرسة" className="size-full object-contain" />
            ) : (
              <School className="size-12" />
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="اختيار شعار المدرسة"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              void onLogo(f);
            }}
          />
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <ImagePlus />
              {logo ? "تغيير الشعار" : "رفع الشعار"}
            </Button>
            {logo && (
              <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setConfirmLogo(true)}>
                <Trash2 />
                إزالة
              </Button>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmLogo}
        title="إزالة الشعار؟"
        description="سيُحذف شعار المدرسة من هذا الجهاز."
        confirmLabel="إزالة"
        onConfirm={() => {
          setConfirmLogo(false);
          void removeAsset(LOGO_ASSET).then(() => toast.success("تمت إزالة الشعار"));
        }}
        onClose={() => setConfirmLogo(false)}
      />
    </div>
  );
}
