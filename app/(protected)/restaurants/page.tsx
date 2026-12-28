"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../../../components/app/AppShell";
import { RestaurantCard } from "../../../components/restaurants/RestaurantCard";
import {
  fetchCart,
  fetchRestaurants,
  type CartView,
  type RestaurantFilters,
  type RestaurantSearchResponse,
} from "../../../lib/client/commerce";
import { useSession } from "../../../components/auth/SessionProvider";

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

export default function RestaurantsPage() {
  const { profile } = useSession();
  const [filters, setFilters] = useState<RestaurantFilters>(defaultFilters);
  const [allergenText, setAllergenText] = useState("");
  const [result, setResult] = useState<RestaurantSearchResponse | null>(null);
  const [cart, setCart] = useState<CartView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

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
    let active = true;
    void Promise.all([
      fetchRestaurants(filters, profileDefaults),
      fetchCart(),
    ]).then(([restaurantResult, cartResult]) => {
      if (!active) return;
      if (restaurantResult.ok) {
        setResult(restaurantResult.data);
      } else {
        setError(restaurantResult.error);
        setResult(null);
      }
      if (cartResult.ok) setCart(cartResult.cart);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [filters, profileDefaults]);

  function setFilter<K extends keyof RestaurantFilters>(
    key: K,
    value: RestaurantFilters[K],
  ) {
    setLoading(true);
    setError("");
    setFilters((current) => ({
      ...current,
      [key]: value,
      page: key === "page" ? (value as number) : 1,
    }));
  }

  function resetFilters() {
    setLoading(true);
    setError("");
    setAllergenText(profile?.allergens.join(", ") ?? "");
    setFilters({
      ...defaultFilters,
      city: profile?.city || "",
      diet: profile?.diet || "",
      allergens: profile?.allergens ?? [],
      maxBudget:
        profile?.defaultBudget !== undefined
          ? profile.defaultBudget.toString()
          : "",
    });
  }

  const totalPages =
    result && result.limit > 0
      ? Math.max(1, Math.ceil(result.total / result.limit))
      : 1;

  return (
    <AppShell title="Restaurants">
      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c2410c]">
              Discover
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1f1f1f]">
              Find your next meal
            </h1>
          </div>
          <div className="inline-flex min-h-11 items-center rounded-full border border-[#e7d8c9] bg-white px-4 text-sm font-bold text-[#c2410c]">
            Cart: {cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0}
            {" · "}₹{cart?.total ?? 0}
          </div>
        </div>

        <div className="mt-6 flex justify-end md:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="tg-button-secondary inline-flex items-center gap-2 px-5 text-sm"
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
          </button>
        </div>

        {filtersOpen && (
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
            className="fixed inset-0 z-40 bg-[#262626]/45 md:hidden"
          />
        )}

        <section
          className={`${
            filtersOpen
              ? "fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-[32px]"
              : "hidden"
          } mt-6 border border-[#e7d8c9] bg-white p-5 shadow-[0_10px_30px_rgba(120,60,20,.08)] md:block md:relative md:inset-auto md:max-h-none md:overflow-visible md:rounded-[24px] md:p-5`}
        >
          <div className="mb-5 flex items-center justify-between md:hidden">
            <h2 className="text-lg font-extrabold text-[#1f1f1f]">Filters</h2>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="tg-icon-button"
              aria-label="Close filters"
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
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div>
              <label htmlFor="restaurant-city" className="text-xs font-bold text-[#6b6b6b]">
                City
              </label>
              <input
                id="restaurant-city"
                value={filters.city}
                onChange={(event) => setFilter("city", event.target.value)}
                className="tg-input mt-2 w-full px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="restaurant-cuisine" className="text-xs font-bold text-[#6b6b6b]">
                Cuisine
              </label>
              <input
                id="restaurant-cuisine"
                value={filters.cuisine}
                onChange={(event) => setFilter("cuisine", event.target.value)}
                className="tg-input mt-2 w-full px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="restaurant-diet" className="text-xs font-bold text-[#6b6b6b]">
                Dietary preference
              </label>
              <select
                id="restaurant-diet"
                value={filters.diet}
                onChange={(event) =>
                  setFilter(
                    "diet",
                    event.target.value as RestaurantFilters["diet"],
                  )
                }
                className="tg-input mt-2 w-full px-3 text-sm"
              >
                <option value="">Saved preference</option>
                <option value="veg">Vegetarian</option>
                <option value="jain">Jain</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="nonveg">Non-vegetarian</option>
              </select>
            </div>
            <div>
              <label htmlFor="restaurant-allergens" className="text-xs font-bold text-[#6b6b6b]">
                Exclude allergens
              </label>
              <input
                id="restaurant-allergens"
                value={allergenText}
                onChange={(event) => {
                  setLoading(true);
                  setError("");
                  setAllergenText(event.target.value);
                  setFilters((current) => ({
                    ...current,
                    allergens: Array.from(
                      new Set(
                        event.target.value
                          .split(",")
                          .map((value) =>
                            value.trim().toLowerCase().replace(/\s+/g, "_"),
                          )
                          .filter((value) =>
                            /^[a-z][a-z0-9_-]*$/.test(value),
                          ),
                      ),
                    ),
                    page: 1,
                  }));
                }}
                placeholder="peanut, dairy"
                className="tg-input mt-2 w-full px-3 text-sm"
              />
            </div>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <div>
              <label htmlFor="restaurant-open" className="text-xs font-bold text-[#6b6b6b]">
                Availability
              </label>
              <select
                id="restaurant-open"
                value={filters.open}
                onChange={(event) =>
                  setFilter("open", event.target.value as RestaurantFilters["open"])
                }
                className="tg-input mt-2 w-full px-3 text-sm"
              >
                <option value="">Any</option>
                <option value="true">Open only</option>
                <option value="false">Closed only</option>
              </select>
            </div>
            <div>
              <label htmlFor="restaurant-rating" className="text-xs font-bold text-[#6b6b6b]">
                Minimum rating
              </label>
              <input
                id="restaurant-rating"
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={filters.minRating}
                onChange={(event) => setFilter("minRating", event.target.value)}
                className="tg-input mt-2 w-full px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="restaurant-price" className="text-xs font-bold text-[#6b6b6b]">
                Price band
              </label>
              <select
                id="restaurant-price"
                value={filters.priceBand}
                onChange={(event) =>
                  setFilter(
                    "priceBand",
                    event.target.value as RestaurantFilters["priceBand"],
                  )
                }
                className="tg-input mt-2 w-full px-3 text-sm"
              >
                <option value="">Any</option>
                <option value="1">₹</option>
                <option value="2">₹₹</option>
                <option value="3">₹₹₹</option>
                <option value="4">₹₹₹₹</option>
              </select>
            </div>
            <div>
              <label htmlFor="restaurant-budget" className="text-xs font-bold text-[#6b6b6b]">
                Maximum dish budget
              </label>
              <input
                id="restaurant-budget"
                inputMode="numeric"
                value={filters.maxBudget}
                onChange={(event) => setFilter("maxBudget", event.target.value)}
                className="tg-input mt-2 w-full px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="restaurant-eta" className="text-xs font-bold text-[#6b6b6b]">
                Maximum ETA
              </label>
              <input
                id="restaurant-eta"
                inputMode="numeric"
                value={filters.maxEtaMinutes}
                onChange={(event) => setFilter("maxEtaMinutes", event.target.value)}
                placeholder="Minutes"
                className="tg-input mt-2 w-full px-3 text-sm"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="tg-button-secondary px-5 text-sm"
            >
              Reset filters
            </button>
          </div>
        </section>

        {loading ? (
          <div
            className="mt-6 grid gap-4 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4"
            aria-label="Loading restaurants"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="tg-skeleton h-72 rounded-[24px]" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="mt-6 rounded-[24px] border border-red-200 bg-red-50 p-6 text-sm text-red-800">
            {error}
          </div>
        ) : result && result.restaurants.length === 0 ? (
          <div className="tg-card mt-6 border-dashed px-6 py-16 text-center">
            <p className="font-extrabold text-[#1f1f1f]">No restaurants match these filters.</p>
            <p className="mt-2 text-sm text-[#6b6b6b]">Try clearing a filter or widening the search.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="tg-button-primary mt-5 px-5 text-sm"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-4 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
              {result?.restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
            {result && result.total > result.limit && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={filters.page <= 1}
                  onClick={() => setFilter("page", filters.page - 1)}
                  className="tg-button-secondary px-4 text-sm"
                >
                  Previous
                </button>
                <span className="text-sm font-bold text-[#6b6b6b]">
                  Page {filters.page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={filters.page >= totalPages}
                  onClick={() => setFilter("page", filters.page + 1)}
                  className="tg-button-secondary px-4 text-sm"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
