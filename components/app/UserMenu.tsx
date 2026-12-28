"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession } from "../auth/SessionProvider";

export function UserMenu() {
  const router = useRouter();
  const { user, profile, logout } = useSession();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setError("");
    setLoggingOut(true);
    const result = await logout();
    setLoggingOut(false);
    if (!result.ok) {
      setError(result.error ?? "Could not log out.");
      return;
    }
    router.replace("/");
  }

  const initials =
    profile?.fullName
      ?.split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || user?.email.slice(0, 2).toUpperCase() || "TG";

  return (
    <div className="flex items-center gap-3">
      {error && <span className="hidden text-xs text-red-700 lg:block">{error}</span>}
      <div className="hidden text-right sm:block">
        <p className="max-w-36 truncate text-sm font-bold text-[#1f1f1f]">
          {profile?.fullName || "Twiggy User"}
        </p>
        <p className="max-w-36 truncate text-xs text-[#6b6b6b]">{user?.email}</p>
      </div>
      <Link
        href="/profile"
        className="grid h-11 w-11 place-items-center rounded-full bg-[#ffd9b0] text-xs font-black text-[#c2410c] shadow-[0_8px_20px_rgba(120,60,20,.12)] transition hover:-translate-y-0.5"
        title="Open profile"
        aria-label="Open profile"
      >
        {initials}
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className="hidden min-h-11 rounded-full border border-[#e7d8c9] bg-white px-4 text-sm font-bold text-[#6b6b6b] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:inline-flex sm:items-center"
        aria-label={loggingOut ? "Logging out" : "Log out"}
      >
        {loggingOut ? "Logging out..." : "Log out"}
      </button>
    </div>
  );
}
