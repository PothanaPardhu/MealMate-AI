import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import { DesktopSidebar } from "./DesktopSidebar";
import { MobileNavigation } from "./MobileNavigation";

export function AppShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#fff7ed] text-[#1f1f1f]">
      <div className="flex min-h-screen">
        <DesktopSidebar />
        <div className="min-w-0 flex-1">
          <AppHeader title={title} />
          <main
            id="main-content"
            className="pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-8"
          >
            {children}
          </main>
        </div>
      </div>
      <MobileNavigation />
    </div>
  );
}
