import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "Home", href: "/dashboard", icon: "home" },
  { label: "AI Chat", href: "/chat", icon: "sparkles" },
  { label: "Restaurants", href: "/restaurants", icon: "utensils" },
  { label: "Cart", href: "/cart", icon: "bag" },
  { label: "Orders", href: "/orders", icon: "receipt" },
  { label: "Profile", href: "/profile", icon: "user" },
];

function Icon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    home: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v9.5h13V10" /></>,
    sparkles: <><path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3Z" /><path d="m18.5 14 .7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3Z" /></>,
    utensils: <><path d="M7 3v8" /><path d="M4 3v5a3 3 0 0 0 6 0V3" /><path d="M7 11v10" /><path d="M17 3v18" /><path d="M17 3c3 2 3 7 0 9" /></>,
    bag: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></>,
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      {paths[name]}
    </svg>
  );
}

export function DesktopSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-20 shrink-0 border-r border-[#e7d8c9] bg-white md:flex md:flex-col lg:w-64">
      <Link href="/dashboard" className="flex h-20 items-center justify-center gap-3 px-3 lg:justify-start lg:px-6">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-sm font-black text-white shadow-[0_8px_20px_rgba(234,88,12,.22)]">
          TG
        </span>
        <span className="hidden font-extrabold tracking-tight text-[#1f1f1f] lg:block">
          Twiggy Genie
        </span>
      </Link>
      <nav className="flex-1 px-3 py-5 lg:px-4" aria-label="Primary navigation">
        <div className="space-y-2">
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
                title={item.label}
                className={`flex min-h-12 items-center justify-center gap-3 rounded-2xl px-3 text-sm font-bold transition lg:justify-start lg:px-4 ${
                  active
                    ? "bg-[#fff1df] text-[#c2410c]"
                    : "text-[#6b6b6b] hover:bg-[#f5f2ec] hover:text-[#1f1f1f]"
                }`}
              >
                <Icon name={item.icon} />
                <span className="hidden lg:inline">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="m-3 rounded-2xl bg-[#f5f2ec] p-3 lg:m-4 lg:p-4">
        <p className="hidden text-xs font-bold text-[#c2410c] lg:block">Twiggy Genie</p>
        <p className="hidden text-xs leading-5 text-[#6b6b6b] lg:block">
          Your conversational food guide.
        </p>
        <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-[#ffd9b0] text-xs font-black text-[#c2410c] lg:hidden">
          TG
        </span>
      </div>
    </aside>
  );
}
