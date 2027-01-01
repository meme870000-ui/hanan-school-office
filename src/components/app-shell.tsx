import { Link, useLocation } from "@tanstack/react-router";
import { Award, Lightbulb, UserRound, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const NAV: { to: "/" | "/competencies" | "/initiatives"; label: string; Icon: LucideIcon }[] = [
  { to: "/", label: "نبذة", Icon: UserRound },
  { to: "/competencies", label: "الجدارات", Icon: Award },
  { to: "/initiatives", label: "المبادرات", Icon: Lightbulb },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md print:hidden">
          <div className="flex h-16 items-center px-4 sm:px-6 lg:px-8">
            <Link to="/" search={{}} title="العودة إلى الغلاف" className="truncate font-display text-xl font-bold text-primary">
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

      {/* آخر عنصر في صفحة عربية: يظهر على اليسار */}
      <aside className="w-20 shrink-0 sm:w-28 print:hidden">
        <nav aria-label="القائمة الرئيسية" className="fixed inset-y-0 left-0 z-40 w-20 border-r-2 border-gold bg-sidebar sm:w-28">
          <ul className="flex flex-col items-center gap-6 pt-24">
            {NAV.map(({ to, label, Icon }) => {
              const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
              return (
                <li key={to}>
                  <Link
                    to={to}
                    search={to === "/" ? { view: "cv" } : {}}
                    aria-current={active ? "page" : undefined}
                    className={cn("group flex flex-col items-center gap-2 rounded-lg text-sm font-semibold text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:text-base", active && "text-gold")}
                  >
                    <span className={cn("grid size-14 place-items-center rounded-full border-2 border-gold text-gold transition-colors group-hover:bg-sidebar-accent sm:size-16", active && "bg-gold text-gold-foreground group-hover:bg-gold")}>
                      <Icon className="size-7" />
                    </span>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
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
