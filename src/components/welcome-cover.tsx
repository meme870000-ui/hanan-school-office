import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export function WelcomeCover() {
  return (
    <main dir="rtl" className="min-h-dvh bg-ink-deep p-3 sm:p-6">
      <section aria-labelledby="welcome-title" className="mx-auto grid min-h-[calc(100dvh-1.5rem)] max-w-4xl place-items-center border-2 border-gold bg-background outline outline-1 -outline-offset-[10px] outline-gold px-5 py-12 text-center text-primary sm:min-h-[calc(100dvh-3rem)]">
        <div className="w-full max-w-xl">
          <Link to="/" search={{ view: "cv" }} aria-label="دخول المنصة عبر الشعار" className="mx-auto block w-60 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:w-72">
            <img src="/logo-v2.svg" alt="" width={400} height={400} className="h-auto w-full" />
          </Link>
          <h1 id="welcome-title" className="mt-8 text-3xl leading-relaxed font-bold sm:text-5xl sm:leading-relaxed">أهلًا بك في منصة حنان الإدارية</h1>
          <div aria-hidden="true" className="mx-auto my-5 h-px w-24 bg-gold" />
          <p className="text-base text-gold-ink sm:text-lg">المساعد الإداري</p>
          <p className="mt-1 text-xl font-semibold sm:text-2xl">الأستاذة حنان الجاسر</p>
          <Link to="/" search={{ view: "cv" }} className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-lg bg-primary px-7 py-3 font-semibold text-gold hover:bg-ink-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            دخول <ArrowLeft aria-hidden="true" className="size-5" />
          </Link>
        </div>
      </section>
    </main>
  );
}
