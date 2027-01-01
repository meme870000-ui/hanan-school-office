// أيقونات القائمة: أشكال ذهبية مصمتة بتدرج معدني، ونسخة كحلية للقسم المفتوح.
import type { ReactNode } from "react";

type Props = { active?: boolean };

function Icon({ id, active, children }: { id: string; active: boolean; children: (main: string, shade: string, cut: string) => ReactNode }) {
  const [a, b, c, d] = active ? ["#2c4672", "#14274a", "#1a3058", "#0b1730"] : ["#fdf0c8", "#d9ae5c", "#c4934a", "#8c6226"];
  return (
    <svg viewBox="0 0 32 32" aria-hidden className="nav-icon" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={id + "-m"} x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        <linearGradient id={id + "-s"} x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor={c} /><stop offset="1" stopColor={d} /></linearGradient>
      </defs>
      {children(`url(#${id}-m)`, `url(#${id}-s)`, active ? "#f0d595" : "#14274a")}
    </svg>
  );
}

export function AboutIcon({ active = false }: Props) {
  return (
    <Icon id="nav-about" active={active}>
      {(main, shade) => <>
        <path d="M4.5 27.5c0-6.5 4.7-10.3 11.5-10.3s11.5 3.8 11.5 10.3c0 .6-.4 1-1 1h-21c-.6 0-1-.4-1-1Z" fill={main} />
        <path d="M16 17.2c6.8 0 11.5 3.8 11.5 10.3 0 .6-.4 1-1 1H16Z" fill={shade} opacity=".55" />
        <circle cx="16" cy="9.7" r="6.4" fill={main} />
        <path d="M16 3.3a6.4 6.4 0 0 1 0 12.8Z" fill={shade} opacity=".55" />
      </>}
    </Icon>
  );
}
export function CompetenciesIcon({ active = false }: Props) {
  return (
    <Icon id="nav-comp" active={active}>
      {(main, shade, cut) => <>
        <path d="M10.5 17 6.8 28.2c-.2.7.4 1.2 1 1l3.5-1.2 2.1 2.3c.5.5 1.3.3 1.5-.3L18 20Z" fill={shade} />
        <path d="m21.5 17 3.7 11.2c.2.7-.4 1.2-1 1L20.7 28l-2.1 2.3c-.5.5-1.3.3-1.5-.3L14 20Z" fill={shade} />
        <circle cx="16" cy="12" r="10" fill={main} />
        <circle cx="16" cy="12" r="7.3" fill="none" stroke={cut} strokeWidth="1" opacity=".75" />
        <path d="m16 6.9 1.550 3.150 3.450.5-2.5 2.450.6 3.450L16 14.8l-3.1 1.650.6-3.450-2.5-2.450 3.450-.5Z" fill={cut} />
      </>}
    </Icon>
  );
}
export function InitiativesIcon({ active = false }: Props) {
  return (
    <Icon id="nav-init" active={active}>
      {(main, shade, cut) => <>
        <path d="M16 3.5a8.7 8.7 0 0 0-8.7 8.7c0 3.3 1.7 5.3 3.1 7 .9 1.1 1.5 2 1.5 3.1h8.2c0-1.1.6-2 1.5-3.1 1.4-1.7 3.1-3.7 3.1-7A8.7 8.7 0 0 0 16 3.5Z" fill={main} />
        <path d="M16 3.5a8.7 8.7 0 0 1 8.7 8.7c0 3.3-1.7 5.3-3.1 7-.9 1.1-1.5 2-1.5 3.1H16Z" fill={shade} opacity=".5" />
        <path d="M16 22v-7.5m0 0-2.7-2.3M16 14.5l2.7-2.3" fill="none" stroke={cut} strokeWidth="1.5" />
        <rect x="11.9" y="23.6" width="8.2" height="2.5" rx="1.250" fill={shade} />
        <rect x="13.2" y="27.2" width="5.6" height="2.4" rx="1.2" fill={shade} />
        <path d="M3.2 12.2h1.3M27.5 12.2h1.3M5.8 4.2l.9.8M26.2 4.2l-.9.8" fill="none" stroke={main} strokeWidth="1.6" />
      </>}
    </Icon>
  );
}
