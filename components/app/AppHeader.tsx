import { UserMenu } from "./UserMenu";

export function AppHeader({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#e7d8c9]/80 bg-[#fff7ed]/90 px-4 backdrop-blur-xl sm:px-6 lg:h-20 lg:px-8">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-xs font-black text-white shadow-[0_8px_20px_rgba(234,88,12,.22)] lg:hidden">
          TG
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c2410c] lg:hidden">
            Twiggy
          </p>
          <h1 className="text-lg font-extrabold tracking-tight text-[#1f1f1f] sm:text-xl">
            {title}
          </h1>
        </div>
      </div>
      <UserMenu />
    </header>
  );
}
