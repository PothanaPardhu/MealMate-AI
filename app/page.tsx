"use client";

import Link from "next/link";
import { useSession } from "../components/auth/SessionProvider";

const steps = [
  {
    title: "Tell us the craving",
    text: "Describe your mood, diet or next meal in natural language.",
  },
  {
    title: "Discover thoughtfully",
    text: "Restaurant and menu options stay aligned with your saved preferences.",
  },
  {
    title: "Approve every order",
    text: "Preview totals and review explicit approval before anything is placed.",
  },
];

const platformFeatures = [
  {
    title: "Conversational discovery",
    text: "Ask for a craving and use Twiggy's existing AI chat flow.",
    icon: "sparkles",
  },
  {
    title: "Restaurant browsing",
    text: "Explore restaurants and menus using your saved preferences.",
    icon: "utensils",
  },
  {
    title: "Clear cart control",
    text: "Review quantities, totals and the existing order preview.",
    icon: "bag",
  },
  {
    title: "Explicit approval",
    text: "Every order remains gated by the existing approval workflow.",
    icon: "shield",
  },
];

function FeatureIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    sparkles: <><path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3Z" /><path d="m18.5 14 .7 2.3 2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3Z" /></>,
    utensils: <><path d="M7 3v8" /><path d="M4 3v5a3 3 0 0 0 6 0V3" /><path d="M7 11v10" /><path d="M17 3v18" /><path d="M17 3c3 2 3 7 0 9" /></>,
    bag: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    shield: <><path d="M12 3 5 6v5c0 5 3 8.5 7 10 4-1.5 7-5 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
  };
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      {paths[name]}
    </svg>
  );
}

export default function Home() {
  const { status } = useSession();

  return (
    <main className="min-h-screen overflow-hidden bg-[#fff7ed] text-[#1f1f1f]">
      <nav className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Link href="/" className="flex items-center gap-3" aria-label="Twiggy Genie home">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-sm font-black text-white shadow-[0_10px_26px_rgba(234,88,12,.24)]">
            TG
          </span>
          <span className="text-lg font-extrabold tracking-tight">Twiggy Genie</span>
        </Link>
        <div className="flex items-center gap-2">
          {status === "authenticated" ? (
            <Link href="/dashboard" className="tg-button-primary inline-flex items-center px-5 text-sm">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden min-h-12 items-center rounded-full px-5 text-sm font-bold text-[#1f1f1f] sm:inline-flex"
              >
                Log in
              </Link>
              <Link href="/register" className="tg-button-primary inline-flex items-center px-5 text-sm">
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 pb-16 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:pb-24 lg:pt-20">
        <div className="tg-hero-enter">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e7d8c9] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c2410c] shadow-[0_8px_20px_rgba(120,60,20,.08)]">
            <span className="h-2 w-2 rounded-full bg-[#ff9f1c]" />
            Your conversational food guide
          </div>
          <h1 className="mt-7 max-w-3xl text-5xl font-extrabold leading-[1.02] tracking-tight text-[#1f1f1f] sm:text-6xl lg:text-[72px]">
            What are you
            <span className="block text-[#c2410c]">craving?</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-[#6b6b6b] sm:text-xl">
            Discover the right food, build your cart and review every order with
            a calmer, more conversational experience.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            {status === "authenticated" ? (
              <Link href="/dashboard" className="tg-button-primary inline-flex items-center justify-center px-7 text-sm">
                Open Genie dashboard
              </Link>
            ) : (
              <Link href="/register" className="tg-button-primary inline-flex items-center justify-center px-7 text-sm">
                Get started
              </Link>
            )}
            <Link
              href="/login"
              className="tg-button-secondary inline-flex items-center justify-center px-7 text-sm"
            >
              I already have an account
            </Link>
          </div>
        </div>

        <div className="tg-hero-enter-delay relative mx-auto w-full max-w-xl">
          <div className="absolute inset-12 rounded-full bg-[radial-gradient(circle,#ffa36c_0%,rgba(255,163,108,.28)_35%,transparent_70%)] blur-2xl" />
          <div className="relative aspect-square overflow-hidden rounded-[40px] bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)] p-6 shadow-[0_24px_70px_rgba(120,60,20,.12)] sm:p-8">
            <div className="tg-orbit absolute inset-[12%] rounded-full border border-dashed border-[#c2410c]/25" />
            <div className="absolute left-7 top-7 h-12 w-12 rounded-full bg-[#fcefa1]" />
            <div className="absolute bottom-10 right-8 h-16 w-16 rounded-full bg-[#fbc4da]" />
            <div className="relative grid h-full place-items-center">
              <div className="grid aspect-square w-[68%] place-items-center rounded-full border-[18px] border-white/80 bg-white/70 shadow-[0_24px_55px_rgba(120,60,20,.18)]">
                <div className="grid h-[72%] w-[72%] place-items-center rounded-full bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-5xl font-black text-white shadow-[0_18px_40px_rgba(234,88,12,.32)]">
                  <span className="relative">
                    TG
                    <span className="absolute -right-8 -top-7 h-5 w-5 rounded-full bg-[#ff9f1c]" />
                  </span>
                </div>
              </div>
            </div>
            <div className="absolute bottom-5 left-5 right-5 rounded-[22px] border border-white/80 bg-white/85 p-4 shadow-[0_10px_30px_rgba(120,60,20,.10)] backdrop-blur-xl sm:bottom-7 sm:left-7 sm:right-7">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#ffd9b0] text-[#c2410c]">
                  <FeatureIcon name="sparkles" />
                </span>
                <div>
                  <p className="text-sm font-extrabold">Twiggy AI</p>
                  <p className="text-xs text-[#6b6b6b]">Food discovery, cart and order approval</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#e7d8c9] bg-white">
        <div className="mx-auto grid max-w-[1280px] gap-px bg-[#e7d8c9] md:grid-cols-3">
          {steps.map((step, index) => (
            <article key={step.title} className="bg-white px-6 py-8 sm:px-8">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#ffd9b0] text-sm font-black text-[#c2410c]">
                0{index + 1}
              </span>
              <h2 className="mt-5 font-extrabold text-[#1f1f1f]">{step.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#6b6b6b]">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c2410c]">
            Built around your order
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1f1f1f] sm:text-4xl">
            One calm flow from craving to confirmation.
          </h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {platformFeatures.map((feature, index) => (
            <article
              key={feature.title}
              className="tg-card tg-card-reveal p-5"
              style={{ animationDelay: `${index * 90}ms` }}
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff1df] text-[#c2410c]">
                <FeatureIcon name={feature.icon} />
              </span>
              <h3 className="mt-5 text-lg font-extrabold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#6b6b6b]">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-xs font-black text-white">
            TG
          </span>
          <span className="font-extrabold">Twiggy Genie</span>
        </div>
        <div className="flex gap-5 text-sm font-bold text-[#6b6b6b]">
          <Link href="/login" className="hover:text-[#c2410c]">Log in</Link>
          <Link href="/register" className="hover:text-[#c2410c]">Create account</Link>
        </div>
      </footer>
    </main>
  );
}
