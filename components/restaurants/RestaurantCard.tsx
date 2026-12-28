import Link from "next/link";
import type { RestaurantSearchResult } from "../../lib/client/commerce";
import { RestaurantAvailabilityBadge } from "./RestaurantAvailabilityBadge";

export function RestaurantCard({
  restaurant,
}: {
  restaurant: RestaurantSearchResult;
}) {
  return (
    <article className="tg-card group min-w-0 max-w-full overflow-hidden transition duration-200 hover:-translate-y-0.5">
      <div className="h-32 bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)]">
        <div className="flex h-full items-end justify-between p-5">
          <RestaurantAvailabilityBadge openNow={restaurant.openNow} />
          <span className="rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-xs font-black text-[#1f1f1f]">
            ★ {restaurant.rating.toFixed(1)}
          </span>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="break-words text-lg font-extrabold text-[#1f1f1f]">
              {restaurant.name}
            </h2>
            <p className="mt-1 text-sm text-[#6b6b6b]">
              {restaurant.cuisine} · {restaurant.city}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#f5f2ec] px-3 py-1.5 text-xs font-black text-[#1f1f1f]">
            {"₹".repeat(restaurant.priceBand)}
          </span>
        </div>
        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-[#6b6b6b]">Matching dish from</p>
            <p className="mt-1 font-extrabold text-[#c2410c]">
              ₹{restaurant.lowestMatchingDishPrice}
            </p>
          </div>
          {restaurant.estimatedDelivery.available &&
          restaurant.estimatedDelivery.minutes !== null ? (
            <p className="text-xs font-bold text-[#6b6b6b]">
              {restaurant.estimatedDelivery.minutes} min
            </p>
          ) : (
            <p className="text-xs font-bold text-[#6b6b6b]">ETA unavailable</p>
          )}
        </div>
        <Link
          href={`/restaurants/${encodeURIComponent(restaurant.id)}`}
          className="tg-button-secondary mt-5 inline-flex w-full items-center justify-center px-4 text-sm text-[#c2410c]"
        >
          View menu
        </Link>
      </div>
    </article>
  );
}
