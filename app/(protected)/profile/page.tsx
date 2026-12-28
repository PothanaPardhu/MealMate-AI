"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "../../../components/app/AppShell";
import { ProfileForm } from "../../../components/profile/ProfileForm";
import { useSession } from "../../../components/auth/SessionProvider";
import { fetchProfile } from "../../../lib/client/profile";
import type { SessionProfile } from "../../../lib/client/session";

export default function ProfilePage() {
  const router = useRouter();
  const { logout } = useSession();
  const [profile, setProfile] = useState<SessionProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchProfile().then((result) => {
      if (!active) return;
      if (result.ok) {
        setProfile(result.profile);
      } else {
        setError(result.error);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    setLogoutError("");
    setLoggingOut(true);
    const result = await logout();
    setLoggingOut(false);
    if (!result.ok) {
      setLogoutError(result.error ?? "Could not log out.");
      return;
    }
    router.replace("/");
  }

  return (
    <AppShell title="Profile">
      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="tg-card p-5 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c2410c]">
            Personal preferences
          </p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#1f1f1f] sm:text-3xl">
            Your Twiggy profile
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6b6b6b]">
            Keep your delivery and dietary details current so recommendations stay relevant.
          </p>
          {loading ? (
            <div className="mt-8 flex min-h-40 items-center justify-center">
              <div
                className="h-8 w-8 animate-spin rounded-full border-2 border-[#ffd9b0] border-t-[#ea580c]"
                role="status"
                aria-label="Loading profile"
              />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          ) : (
            <div className="mt-8">
              <ProfileForm initialProfile={profile} mode="profile" />
            </div>
          )}

          <div className="mt-8 border-t border-[#e7d8c9] pt-6">
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-red-300 bg-white px-5 text-sm font-bold text-red-700 transition hover:-translate-y-0.5 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M10 5H5v14h5" />
                <path d="M14 8l4 4-4 4M18 12H9" />
              </svg>
              {loggingOut ? "Logging out..." : "Log out"}
            </button>
            {logoutError && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {logoutError}
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
