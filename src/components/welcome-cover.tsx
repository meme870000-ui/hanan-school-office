import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export function WelcomeCover() {
  return (
    <main dir="rtl" className="gold-metal min-h-dvh p-[18px] sm:p-6">
      <section aria-labelledby="welcome-title" className="mx-auto grid min-h-[calc(100dvh-36px)] place-items-center rounded-md border-2 border-primary bg-background outline outline-1 -outline-offset-[10px] outline-gold px-5 py-8 text-center text-primary sm:min-h-[calc(100dvh-3rem)]">
        <div className="w-full max-w-2xl">
          <Link to="/" search={{ view: "cv" }} aria-label="دخول المنصة عبر الشعار" className="mx-auto block w-[min(44vw,26dvh,16rem)] rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <span className="logo-shine relative block">
              <img src="/logo-v2.svg" alt="" width={400} height={400} className="h-auto w-full" />
              <span aria-hidden="true" className="logo-rim" />
              <span aria-hidden="true" className="logo-sweep" />
              <span aria-hidden="true" className="logo-spark" style={{ top: "9%", left: "74%" }} />
              <span aria-hidden="true" className="logo-spark" style={{ top: "70%", left: "4%", animationDelay: "1.5s" }} />
              <span aria-hidden="true" className="logo-spark" style={{ top: "86%", left: "70%", animationDelay: "2.9s" }} />
            </span>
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
