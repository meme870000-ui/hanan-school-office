import { Link, useLocation } from "@tanstack/react-router";
import type { ComponentType, ReactNode } from "react";

import { AboutIcon, CompetenciesIcon, InitiativesIcon } from "@/components/nav-icons";
import { cn } from "@/lib/utils";

const NAV: { to: "/" | "/competencies" | "/initiatives"; label: string; Icon: ComponentType }[] = [
  { to: "/", label: "نبذة", Icon: AboutIcon },
  { to: "/competencies", label: "الجدارات", Icon: CompetenciesIcon },
  { to: "/initiatives", label: "المبادرات", Icon: InitiativesIcon },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen">
      <div aria-hidden className="page-frame print:hidden" />
      {/* أول عنصر في صفحة عربية: يظهر على اليمين */}
      <aside className="w-20 shrink-0 sm:w-32 print:hidden">
        <nav aria-label="القائمة الرئيسية" className="rail fixed inset-y-0 right-0 z-40 w-20 border-l border-gold/70 sm:w-32">
          <ul className="flex flex-col gap-3 pt-20">
            {NAV.map(({ to, label, Icon }) => {
              const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
              return (
                <li key={to} className="relative">
                  {active && <span aria-hidden className="absolute inset-y-3 right-[9px] w-1 rounded-l-full bg-gold" />}
                  <Link
                    to={to}
                    search={to === "/" ? { view: "cv" } : {}}
                    aria-current={active ? "page" : undefined}
                    className={cn("group flex flex-col items-center gap-2 py-3 text-[13px] font-medium text-sidebar-foreground/80 transition-colors hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold sm:text-base", active && "font-semibold text-gold hover:text-gold")}
                  >
                    <span className={cn("nav-tile", active && "nav-tile-active")}>
                      <Icon />
                    </span>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md print:hidden">
          <div className="flex h-16 items-center px-4 sm:px-6 lg:px-8">
            <Link to="/" search={{}} title="العودة إلى الغلاف" className="flex min-w-0 items-center gap-3 font-display text-xl font-bold text-primary">
              <img src="/logo-v2.svg" alt="" width={48} height={48} className="size-12 shrink-0" />
              منصة حنان الإدارية
            </Link>
          </div>
          <div className="gold-rule" />
        </header>
        <main className="relative min-w-0 flex-1">
          <div className="relative mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 print:max-w-none print:p-0">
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
