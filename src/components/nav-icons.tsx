// أيقونات القائمة: خط ذهبي دقيق مع تعبئة شفافة بلون الأيقونة نفسه.
import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className="size-9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}
const tint = { fill: "currentColor", fillOpacity: 0.22 };

export function AboutIcon() {
  return (
    <Icon>
      <rect x="4" y="6.5" width="24" height="19" rx="3.5" />
      <circle cx="11.5" cy="13.5" r="2.75" {...tint} />
      <path d="M6.9 21.5c.5-2.6 2.3-4 4.6-4s4.1 1.4 4.6 4z" {...tint} />
      <path d="M19.5 12.5h5M19.5 16h5M19.5 19.5h3" />
    </Icon>
  );
}
export function CompetenciesIcon() {
  return (
    <Icon>
      <path d="m11 18.5-2.5 9 7.5-3.5 7.5 3.5-2.5-9" />
      <circle cx="16" cy="12" r="8.25" {...tint} />
      <path d="m16 7.4 1.45 2.9 3.2.47-2.32 2.26.55 3.19L16 14.71l-2.88 1.51.55-3.19-2.32-2.26 3.2-.47z" />
    </Icon>
  );
}
export function InitiativesIcon() {
  return (
    <Icon>
      <path d="M12.5 21.5c0-2-3.75-3.75-3.75-8.25a7.25 7.25 0 0 1 14.5 0c0 4.5-3.75 6.25-3.75 8.25z" {...tint} />
      <path d="M12.75 24.75h6.5M14.25 27.75h3.5M16 21.5v-6m0 0-2.25-2M16 15.5l2.25-2" />
      <path d="M16 1.75v1.5M4.75 6l1.25.9M27.25 6 26 6.9M3.25 14h1.5M27.25 14h1.5" />
    </Icon>
  );
}
