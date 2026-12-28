import Link from "next/link";
import { usePathname } from "next/navigation";

export function MobileNavigation() {
  const pathname = usePathname();
  const items = [
    { label: "Home", href: "/dashboard", icon: "home" },
    { label: "Restaurants", href: "/restaurants", icon: "utensils" },
    { label: "AI Chat", href: "/chat", icon: "sparkles", raised: true },
    { label: "Cart", href: "/cart", icon: "bag" },
    { label: "Orders", href: "/orders", icon: "receipt" },
  ];

  function Icon({ name }: { name: string }) {
    const paths: Record<string, React.ReactNode> = {
      home: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v9.5h13V10" /></>,
      utensils: <><path d="M7 3v8" /><path d="M4 3v5a3 3 0 0 0 6 0V3" /><path d="M7 11v10" /><path d="M17 3v18" /><path d="M17 3c3 2 3 7 0 9" /></>,
      sparkles: <><path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3Z" /><path d="m18.5 14 .7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3Z" /></>,
      bag: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
      receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></>,
    };
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        {paths[name]}
      </svg>
    );
  }

  return (
    <nav
      className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 grid h-[76px] grid-cols-5 rounded-[28px] bg-[#262626] px-2 shadow-[0_18px_50px_rgba(38,38,38,.28)] md:hidden"
      aria-label="Mobile navigation"
    >
      {items.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname === item.href ||
              pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 text-[10px] font-bold transition ${
              item.raised
                ? "-translate-y-4 text-white"
                : active
                  ? "text-[#ff9f1c]"
                  : "text-white/60"
            }`}
          >
            <span
              className={
                item.raised
                  ? "grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-[#ea580c] to-[#c2410c] shadow-[0_10px_26px_rgba(234,88,12,.42)]"
                  : "grid h-7 w-7 place-items-center"
              }
            >
              <Icon name={item.icon} />
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
