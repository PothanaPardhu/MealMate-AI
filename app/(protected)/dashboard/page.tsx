"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "../../../components/app/AppShell";
import { RestaurantCard } from "../../../components/restaurants/RestaurantCard";
import { useSession } from "../../../components/auth/SessionProvider";
import {
  fetchRestaurants,
  type RestaurantFilters,
  type RestaurantSearchResponse,
} from "../../../lib/client/commerce";
import { isProfileComplete } from "../../../lib/client/profile";

const defaultFilters: RestaurantFilters = {
  city: "",
  cuisine: "",
  open: "",
  minRating: "",
  priceBand: "",
  diet: "",
  allergens: [],
  maxBudget: "",
  maxEtaMinutes: "",
  page: 1,
  limit: 12,
};

export default function DashboardPage() {
  const router = useRouter();
  const { profile, status } = useSession();
  const [search, setSearch] = useState("");
  const [result, setResult] = useState<RestaurantSearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const firstName = profile?.fullName?.trim().split(/\s+/)[0] || "there";
  const profileDefaults = useMemo(
    () => ({
      city: profile?.city,
      diet: profile?.diet,
      allergens: profile?.allergens,
      defaultBudget: profile?.defaultBudget,
      latitude: profile?.latitude,
      longitude: profile?.longitude,
    }),
    [profile],
  );

  useEffect(() => {
    if (
      status === "authenticated" &&
      (profile === null || !isProfileComplete(profile))
    ) {
      router.replace("/profile/onboarding");
    }
  }, [profile, router, status]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      void fetchRestaurants(
        {
          ...defaultFilters,
          city: profile?.city ?? "",
          cuisine: search.trim(),
        },
        profileDefaults,
      ).then((response) => {
        if (!active) return;
        if (response.ok) {
          setResult(response.data);
        } else {
          setResult(null);
          setError(response.error);
        }
        setLoading(false);
      });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [profile?.city, profileDefaults, search]);

  const cuisines = useMemo(
    () =>
      Array.from(
        new Set(
          result?.restaurants
            .map((restaurant) => restaurant.cuisine)
            .filter(Boolean) ?? [],
        ),
      ).slice(0, 8),
    [result],
  );

  return (
    <AppShell title="Home">
      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)] px-5 py-7 sm:px-8 sm:py-9">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/45 blur-3xl" />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c2410c]">
              {profile?.city ? `Delivering around ${profile.city}` : "Your food guide"}
            </p>
            <h1 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-[#1f1f1f] sm:text-4xl">
              What are you craving, {firstName}?
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#6b6b6b]">
              Find a restaurant or ask Twiggy to help with your next meal.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="dashboard-search" className="sr-only">
                Search restaurants
              </label>
              <input
                id="dashboard-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search cuisine or restaurant"
                className="tg-input w-full px-5 sm:max-w-xl"
              />
              <Link
                href="/restaurants"
                className="tg-button-secondary inline-flex items-center justify-center gap-2 px-5 text-sm"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-5 w-5"
                >
                  <path d="M4 6h16M7 12h10M10 18h4" />
                </svg>
                Filters
              </Link>
            </div>
          </div>
        </section>

        {cuisines.length > 0 && (
          <section className="mt-8" aria-labelledby="dashboard-categories">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c2410c]">
                  Explore
                </p>
                <h2 id="dashboard-categories" className="mt-2 text-2xl font-extrabold text-[#1f1f1f]">
                  Cuisines
                </h2>
              </div>
            </div>
            <div className="-mx-4 mt-5 flex gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
              {cuisines.map((cuisine) => (
                <button
                  key={cuisine}
                  type="button"
                  onClick={() => setSearch(cuisine)}
                  className="flex shrink-0 flex-col items-center gap-2"
                >
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)] text-lg font-extrabold text-[#c2410c] shadow-[0_8px_20px_rgba(120,60,20,.10)]">
                    {cuisine.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-20 truncate text-xs font-bold text-[#6b6b6b]">
                    {cuisine}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="mt-8" aria-labelledby="dashboard-popular">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c2410c]">
                From your area
              </p>
              <h2 id="dashboard-popular" className="mt-2 text-2xl font-extrabold text-[#1f1f1f]">
                Popular restaurants
              </h2>
            </div>
            <Link
              href="/restaurants"
              className="text-sm font-bold text-[#c2410c] hover:text-[#ea580c]"
            >
              View all
            </Link>
          </div>

          {loading ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="tg-skeleton h-72 rounded-[24px]" />
              ))}
            </div>
          ) : error ? (
            <div role="alert" className="mt-5 rounded-[24px] border border-red-200 bg-red-50 p-5 text-sm text-red-800">
              {error}
            </div>
          ) : result && result.restaurants.length > 0 ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.restaurants.slice(0, 6).map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          ) : (
            <div className="tg-card mt-5 border-dashed px-6 py-12 text-center">
              <p className="font-extrabold text-[#1f1f1f]">No restaurants found.</p>
              <p className="mt-2 text-sm text-[#6b6b6b]">
                Try a different cuisine or browse all restaurants.
              </p>
              <Link
                href="/restaurants"
                className="tg-button-primary mt-5 inline-flex items-center px-5 text-sm"
              >
                Browse restaurants
              </Link>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
