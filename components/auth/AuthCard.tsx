import type { ReactNode } from "react";
import Link from "next/link";

export function AuthCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-screen bg-[#fff7ed] lg:grid-cols-[.92fr_1.08fr]">
      <section className="relative hidden overflow-hidden bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)] p-12 text-[#1f1f1f] lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/35 blur-3xl" />
        <div className="absolute -bottom-28 right-[-80px] h-96 w-96 rounded-full bg-[#ffa36c]/25 blur-3xl" />
        <Link href="/" className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-sm font-black text-white shadow-[0_10px_26px_rgba(234,88,12,.24)]">
            TG
          </span>
          <span className="font-extrabold tracking-tight">Twiggy Genie</span>
        </Link>
        <div className="relative max-w-md rounded-[32px] border border-white/70 bg-white/55 p-8 shadow-[0_24px_70px_rgba(120,60,20,.12)] backdrop-blur-xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#c2410c]">
            Your conversational food guide
          </p>
          <p className="mt-5 text-4xl font-extrabold leading-tight">
            Discover a meal that fits your craving.
          </p>
          <p className="mt-5 max-w-sm leading-7 text-[#6b6b6b]">
            Your preferences, cart and order approvals stay together in one calm experience.
          </p>
        </div>
        <p className="relative text-xs text-[#6b6b6b]">
          Personal. Clear. Explicitly approved.
        </p>
      </section>
      <section className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-8 flex items-center gap-3 lg:hidden"
            aria-label="Twiggy Genie home"
          >
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-sm font-black text-white">
              TG
            </span>
            <span className="font-bold">Twiggy Genie</span>
          </Link>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c2410c]">
            {eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1f1f1f] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#6b6b6b]">{description}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </main>
  );
}
