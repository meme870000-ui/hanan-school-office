import { Link, useLocation } from "@tanstack/react-router";
import {
  Award,
  ChevronDown,
  ClipboardList,
  IdCard,
  LayoutDashboard,
  MailPlus,
  PanelRightClose,
  PanelRightOpen,
  School,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { useAssetUrl } from "@/lib/idb";
import { DEFAULT_SETTINGS, LOGO_ASSET, SETTINGS_KEY, useStored } from "@/lib/local-store";
import { ACHIEVEMENT_CATEGORIES, TASK_CATEGORIES } from "@/lib/sections";
import { cn } from "@/lib/utils";

type Mode = "auto" | "open" | "closed";

const labelCls =
  "min-w-0 flex-1 truncate group-data-[mode=closed]/side:hidden group-data-[mode=auto]/side:max-lg:hidden";
const itemCls =
  "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring";
const activeCls = "bg-sidebar-accent text-gold shadow-[inset_-3px_0_0_var(--gold)]";

function isDesktop() {
  return window.matchMedia("(min-width: 1024px)").matches;
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("auto");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const { pathname } = useLocation();
  const [settings] = useStored(SETTINGS_KEY, DEFAULT_SETTINGS);
  const logo = useAssetUrl(LOGO_ASSET);

  const toggle = () =>
    setMode((m) => {
      if (m === "auto") return isDesktop() ? "closed" : "open";
      return m === "open" ? "closed" : "open";
    });
  const closeOnMobile = () => {
    if (!isDesktop()) setMode("closed");
  };

  useEffect(() => {
    if (mode !== "open") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDesktop()) setMode("closed");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  const single = (to: "/" | "/dashboard" | "/correspondence" | "/competencies" | "/settings", label: string, Icon: LucideIcon) => {
    const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
    return (
      <li>
        <Link
          to={to}
          search={to === "/" ? { view: "cv" } : {}}
          onClick={closeOnMobile}
          title={label}
          aria-current={active ? "page" : undefined}
          className={cn(itemCls, active && activeCls)}
        >
          <Icon className="size-5 shrink-0" />
          <span className={labelCls}>{label}</span>
        </Link>
      </li>
    );
  };

  const group = (
    base: "/tasks" | "/achievements",
    childTo: "/tasks/$category" | "/achievements/$category",
    label: string,
    Icon: LucideIcon,
    cats: { slug: string; title: string }[],
  ) => {
    const inGroup = pathname.startsWith(base);
    const open = openGroups[base] ?? inGroup;
    return (
      <li>
        <div className="flex items-center gap-1">
          <Link
            to={base}
            onClick={closeOnMobile}
            title={label}
            aria-current={pathname === base ? "page" : undefined}
            className={cn(itemCls, "min-w-0 flex-1", inGroup && activeCls)}
          >
            <Icon className="size-5 shrink-0" />
            <span className={labelCls}>{label}</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpenGroups((g) => ({ ...g, [base]: !open }))}
            aria-expanded={open}
            aria-label={open ? `طيّ فئات ${label}` : `عرض فئات ${label}`}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[mode=closed]/side:hidden group-data-[mode=auto]/side:max-lg:hidden"
          >
            <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
          </button>
        </div>
        {open && (
          <ul className="mt-1 mr-5 space-y-0.5 border-r border-sidebar-border pr-2 group-data-[mode=closed]/side:hidden group-data-[mode=auto]/side:max-lg:hidden">
            {cats.map((c) => {
              const active = pathname === `${base}/${c.slug}`;
              return (
                <li key={c.slug}>
                  <Link
                    to={childTo}
                    params={{ category: c.slug }}
                    onClick={closeOnMobile}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-md px-3 py-2 text-[13px] leading-5 text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      active && "bg-sidebar-accent font-semibold text-gold",
                    )}
                  >
                    {c.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </li>
    );
  };


  return (
    <div className="flex min-h-screen">
      <aside
        data-mode={mode}
        className={cn(
          "group/side relative z-40 shrink-0 print:hidden",
          mode === "closed" ? "w-14 sm:w-16" : "w-14 sm:w-16 lg:w-72",
        )}
      >
        <nav
          aria-label="القائمة الرئيسية"
          className={cn(
            "fixed inset-y-0 right-0 flex flex-col overflow-hidden bg-sidebar text-sidebar-foreground shadow-elegant transition-[width] duration-200",
            mode === "open" && "w-72",
            mode === "closed" && "w-14 sm:w-16",
            mode === "auto" && "w-14 sm:w-16 lg:w-72",
          )}
        >
          <div className="pattern-geo pointer-events-none absolute inset-0 opacity-[0.07]" />
          <div className="relative flex h-16 shrink-0 items-center gap-3 border-b border-sidebar-border px-2 sm:px-3">
            <button
              type="button"
              onClick={toggle}
              aria-label="توسيع أو تصغير القائمة"
              className="grid size-10 shrink-0 place-items-center rounded-lg text-gold hover:bg-sidebar-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              <PanelRightOpen className="size-5 group-data-[mode=closed]/side:hidden group-data-[mode=auto]/side:max-lg:hidden" />
              <PanelRightClose className="hidden size-5 group-data-[mode=closed]/side:block group-data-[mode=auto]/side:max-lg:block" />
            </button>
            <div className={labelCls}>
              <p className="font-display text-xl font-bold leading-6 text-gold">منصة حنان</p>
              <p className="truncate text-[11px] text-sidebar-foreground/65">مساعد إداري مدرسي</p>
            </div>
          </div>
          <ul className="relative flex-1 space-y-1 overflow-y-auto overflow-x-hidden p-2">
            {single("/", "السيرة الذاتية", IdCard)}
            {single("/dashboard", "لوحة التحكم", LayoutDashboard)}
            {single("/correspondence", "مساعد المراسلات الذكي", MailPlus)}
            {single("/competencies", "الأهداف والجدارات", Award)}
            {group("/tasks", "/tasks/$category", "المهام والأعمال", ClipboardList, TASK_CATEGORIES)}
            {group("/achievements", "/achievements/$category", "إنجازاتي", Trophy, ACHIEVEMENT_CATEGORIES)}
            {single("/settings", "إعدادات المدرسة", School)}
          </ul>
          <p className={cn(labelCls, "relative flex-none border-t border-sidebar-border px-4 py-3 text-[11px] text-sidebar-foreground/55")}>
            البيانات محفوظة على هذا الجهاز فقط
          </p>
        </nav>
        {mode === "open" && (
          <button
            type="button"
            aria-label="إغلاق القائمة"
            onClick={() => setMode("closed")}
            className="fixed inset-0 -z-10 bg-ink-deep/55 lg:hidden"
          />
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md print:hidden">
          <div className="grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-bold text-primary sm:text-xl">
                مرحبًا بك، الأستاذة حنان
              </p>
              {settings.school && (
                <p className="truncate text-xs text-muted-foreground">
                  {settings.school}
                  {settings.year ? ` · ${settings.year}` : ""}
                </p>
              )}
            </div>
            <div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-gold bg-card text-primary">
              {logo ? (
                <img src={logo} alt="شعار المدرسة" className="size-full object-contain" />
              ) : (
                <School className="size-5" />
              )}
            </div>
          </div>
          <div className="gold-rule" />
        </header>
        <main className="relative min-w-0 flex-1">
          <div className="pattern-geo pointer-events-none absolute inset-x-0 top-0 h-56 opacity-[0.16] [mask-image:linear-gradient(to_bottom,black,transparent)] print:hidden" />
          <div className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 print:max-w-none print:p-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between print:hidden">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-xs font-semibold text-teal">{eyebrow}</p>}
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
