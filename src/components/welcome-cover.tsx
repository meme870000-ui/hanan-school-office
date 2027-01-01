import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export function WelcomeCover() {
  return (
    <main dir="rtl" className="min-h-dvh bg-[#06493c] p-3 sm:p-6">
      <section aria-labelledby="welcome-title" className="mx-auto grid min-h-[calc(100dvh-1.5rem)] max-w-4xl place-items-center border border-[#b79550] bg-[#faf7ef] px-5 py-12 text-center text-[#06493c] sm:min-h-[calc(100dvh-3rem)]">
        <div className="w-full max-w-xl">
          <Link to="/dashboard" aria-label="دخول المنصة عبر الشعار" className="mx-auto block w-32 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06493c] sm:w-40">
            <svg viewBox="0 0 160 160" aria-hidden="true" className="h-auto w-full">
              <circle cx="80" cy="80" r="74" fill="#06493c" stroke="#b79550" strokeWidth="3" />
              <circle cx="80" cy="80" r="65" fill="none" stroke="#dfca8a" />
              <path d="M47 109V55a6 6 0 0 1 6-6h22l10 11h22a6 6 0 0 1 6 6v43a6 6 0 0 1-6 6H53a6 6 0 0 1-6-6Z" fill="none" stroke="#dfca8a" strokeWidth="3" />
              <path d="m67 86 9 9 19-19" fill="none" stroke="#dfca8a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="m80 25 5 7-5 7-5-7Zm0 100 5 7-5 7-5-7Z" fill="#dfca8a" />
            </svg>
          </Link>
          <h1 id="welcome-title" className="mt-8 text-3xl leading-relaxed font-bold sm:text-5xl sm:leading-relaxed">أهلًا بك في منصة حنان الإدارية</h1>
          <div aria-hidden="true" className="mx-auto my-5 h-px w-24 bg-[#b79550]" />
          <p className="text-base text-[#765824] sm:text-lg">المساعد الإداري</p>
          <p className="mt-1 text-xl font-semibold sm:text-2xl">الأستاذة حنان الجاسر</p>
          <Link to="/dashboard" className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#06493c] px-7 py-3 font-semibold text-white hover:bg-[#0b5b4a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06493c]">
            الدخول إلى المنصة <ArrowLeft aria-hidden="true" className="size-5" />
          </Link>
        </div>
      </section>
    </main>
  );
}
