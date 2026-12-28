"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../../../../components/app/AppShell";
import { DishCard } from "../../../../components/menu/DishCard";
import { CartSuccessNotification } from "../../../../components/success/CartSuccessNotification";
import {
  addToCart,
  fetchCart,
  fetchMenu,
  fetchRestaurant,
  type CartView,
  type MenuDish,
  type MenuResponse,
  type RestaurantDetails,
} from "../../../../lib/client/commerce";
import { useSession } from "../../../../components/auth/SessionProvider";
import type { CartSuccessOrigin } from "../../../../components/success/CartSuccessNotification";

export default function RestaurantMenuPage() {
  const params = useParams<{ restaurantId: string }>();
  const restaurantId = params.restaurantId;
  const { profile } = useSession();
  const [menu, setMenu] = useState<MenuResponse | null>(null);
  const [restaurant, setRestaurant] =
    useState<RestaurantDetails | null>(null);
  const [cart, setCart] = useState<CartView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartSuccess, setCartSuccess] = useState<{
    dishName: string;
    itemCount: number;
    originRect?: CartSuccessOrigin;
  } | null>(null);
  const [jainFriendly, setJainFriendly] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [maxSpiceLevel, setMaxSpiceLevel] = useState("");
  const [diet, setDiet] = useState<"" | "veg" | "jain" | "eggetarian" | "nonveg">("");
  const [allergenText, setAllergenText] = useState("");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const menuFilters = useMemo(
    () => ({
      diet,
      allergens: Array.from(
        new Set(
          allergenText
            .split(",")
            .map((value) => value.trim().toLowerCase().replace(/\s+/g, "_"))
            .filter((value) => /^[a-z][a-z0-9_-]*$/.test(value)),
        ),
      ),
      minPrice,
      maxPrice,
      maxSpiceLevel,
      jainFriendly: jainFriendly as "" | "true" | "false",
      page,
      limit: 50,
    }),
    [allergenText, diet, jainFriendly, maxPrice, maxSpiceLevel, minPrice, page],
  );

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetchMenu(
        restaurantId,
        menuFilters,
        profile
          ? { diet: profile.diet, allergens: profile.allergens }
          : null,
      ),
      fetchCart(),
      fetchRestaurant(restaurantId),
    ]).then(([menuResult, cartResult, restaurantResult]) => {
      if (!active) return;
      if (menuResult.ok) {
        setMenu(menuResult.data);
      } else {
        setError(menuResult.error);
        setMenu(null);
      }
      if (cartResult.ok) setCart(cartResult.cart);
      if (restaurantResult.ok) {
        setRestaurant(restaurantResult.restaurant);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [menuFilters, profile, restaurantId]);

  async function handleAdd(
    dish: MenuDish,
    originRect?: CartSuccessOrigin,
  ) {
    setCartSuccess(null);
    setError("");
    const result = await addToCart(restaurantId, dish.id, 1);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setCart(result.cart);
    setCartSuccess({
      dishName: dish.name,
      itemCount: result.cart.items.reduce(
        (total, item) => total + item.quantity,
        0,
      ),
      originRect,
    });
  }

  function resetFilters() {
    setLoading(true);
    setError("");
    setDiet(profile?.diet ?? "");
    setAllergenText(profile?.allergens.join(", ") ?? "");
    setMinPrice("");
    setMaxPrice("");
    setMaxSpiceLevel("");
    setJainFriendly("");
    setPage(1);
  }

  const totalPages =
    menu && menu.limit > 0
      ? Math.max(1, Math.ceil(menu.total / menu.limit))
      : 1;

  return (
    <AppShell title="Restaurant menu">
      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Link
          href="/restaurants"
          className="tg-button-secondary inline-flex items-center px-4 text-sm"
        >
          Back to restaurants
        </Link>

        <div className="mt-5 flex flex-col gap-4 rounded-[28px] bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)] p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c2410c]">
              Menu
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1f1f1f]">
              {menu?.restaurant.name ?? "Restaurant"}
            </h1>
            {menu && (
              <p className="mt-2 text-sm text-[#6b6b6b]">
                {menu.restaurant.cuisine} · {menu.restaurant.city}
              </p>
            )}
          </div>
          <div
            data-cart-target
            className="inline-flex min-h-11 items-center rounded-full border border-white/70 bg-white/80 px-4 text-sm font-bold text-[#c2410c] shadow-[0_8px_20px_rgba(120,60,20,.08)]"
          >
            <span
              key={cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0}
              className="inline-block cart-count-pulse"
            >
              Cart: {cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0}
            </span>
            {" · "}₹{cart?.total ?? 0}
          </div>
        </div>

        {cartSuccess && (
          <div className="mt-5">
            <CartSuccessNotification
              dishName={cartSuccess.dishName}
              itemCount={cartSuccess.itemCount}
              originRect={cartSuccess.originRect}
              onDismiss={() => setCartSuccess(null)}
            />
          </div>
        )}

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
          } mt-6 border border-[#e7d8c9] bg-white p-5 shadow-[0_10px_30px_rgba(120,60,20,.08)] md:block md:rounded-[24px] md:p-5`}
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
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
            <div>
              <label htmlFor="menu-diet" className="text-xs font-bold text-[#6b6b6b]">
                Diet
              </label>
              <select
                id="menu-diet"
                value={diet}
                onChange={(event) => {
                  setDiet(event.target.value as typeof diet);
                  setPage(1);
                }}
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
              <label htmlFor="menu-allergens" className="text-xs font-bold text-[#6b6b6b]">
                Exclude allergens
              </label>
              <input
                id="menu-allergens"
                value={allergenText}
                onChange={(event) => {
                  setAllergenText(event.target.value);
                  setPage(1);
                }}
                placeholder="peanut, dairy"
                className="tg-input mt-2 w-full px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="menu-min-price" className="text-xs font-bold text-[#6b6b6b]">
                Minimum price
              </label>
              <input
                id="menu-min-price"
                inputMode="numeric"
                value={minPrice}
                onChange={(event) => {
                  setMinPrice(event.target.value);
                  setPage(1);
                }}
                className="tg-input mt-2 w-full px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="menu-max-price" className="text-xs font-bold text-[#6b6b6b]">
                Maximum price
              </label>
              <input
                id="menu-max-price"
                inputMode="numeric"
                value={maxPrice}
                onChange={(event) => {
                  setMaxPrice(event.target.value);
                  setPage(1);
                }}
                className="tg-input mt-2 w-full px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="menu-spice" className="text-xs font-bold text-[#6b6b6b]">
                Maximum spice
              </label>
              <input
                id="menu-spice"
                inputMode="numeric"
                value={maxSpiceLevel}
                onChange={(event) => {
                  setMaxSpiceLevel(event.target.value);
                  setPage(1);
                }}
                className="tg-input mt-2 w-full px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="menu-jain" className="text-xs font-bold text-[#6b6b6b]">
                Jain friendly
              </label>
              <select
                id="menu-jain"
                value={jainFriendly}
                onChange={(event) => {
                  setJainFriendly(event.target.value);
                  setPage(1);
                }}
                className="tg-input mt-2 w-full px-3 text-sm"
              >
                <option value="">Any</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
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
            className="mt-6 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4"
            aria-label="Loading menu"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="tg-skeleton h-96 rounded-[24px]" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="mt-6 rounded-[24px] border border-red-200 bg-red-50 p-6 text-sm text-red-800">
            {error}
          </div>
        ) : menu && menu.dishes.length === 0 ? (
          <div className="mt-6 rounded-[24px] border border-dashed border-[#e7d8c9] bg-white px-6 py-16 text-center">
            <p className="font-extrabold text-[#1f1f1f]">No dishes match these filters.</p>
            <p className="mt-2 text-sm text-[#6b6b6b]">
              Try widening the dietary or price filters.
            </p>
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
            <div className="mt-6 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
              {menu?.dishes.map((dish) => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  restaurantOpen={restaurant?.openNow === true}
                  onAdd={handleAdd}
                />
              ))}
            </div>
            {menu && menu.total > menu.limit && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => value - 1)}
                  className="tg-button-secondary px-4 text-sm"
                >
                  Previous
                </button>
                <span className="text-sm font-bold text-[#6b6b6b]">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((value) => value + 1)}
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
