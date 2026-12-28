import Link from "next/link";
import type { RestaurantToolResult } from "../../lib/client/chat";
import { RestaurantAvailabilityBadge } from "../restaurants/RestaurantAvailabilityBadge";

export function RestaurantResultCard({
  restaurant,
}: {
  restaurant: RestaurantToolResult;
}) {
  const validRestaurantId =
    restaurant.id &&
    restaurant.id.length <= 32 &&
    !/[\u0000-\u001F\u007F]/.test(restaurant.id)
      ? restaurant.id
      : null;

  const card = (
    <>
      <div className="relative h-36 overflow-hidden bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)]">
        <div className="absolute inset-0">
          <span className="absolute left-5 top-5 h-3 w-3 rounded-full bg-[#ff9f1c]" />
          <span className="absolute right-6 top-8 h-5 w-5 rounded-full bg-[#fbc4da]" />
        </div>
        <div className="absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[8px] border-white/75 bg-white/45 text-3xl font-black text-[#c2410c] shadow-[0_18px_34px_rgba(120,60,20,.18)] transition duration-300 group-hover:scale-[1.06]">
          {restaurant.name.charAt(0).toUpperCase()}
        </div>
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
          <RestaurantAvailabilityBadge openNow={restaurant.openNow} />
          {restaurant.rating !== undefined && (
            <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-black text-[#1f1f1f] shadow-[0_8px_20px_rgba(120,60,20,.10)]">
              ★ {restaurant.rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-base font-extrabold text-[#1f1f1f]">
          {restaurant.name}
        </h3>
        <p className="mt-1 text-xs leading-5 text-[#6b6b6b]">
          {[restaurant.cuisine, restaurant.city].filter(Boolean).join(" · ") ||
            "Restaurant"}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {restaurant.priceBand !== undefined && (
            <span className="rounded-full bg-[#f5f2ec] px-2.5 py-1 font-bold text-[#6b6b6b]">
              {"₹".repeat(restaurant.priceBand)}
            </span>
          )}
          {restaurant.estimatedMinutes !== undefined &&
            restaurant.estimatedMinutes !== null && (
              <span className="rounded-full bg-[#dcefc0] px-2.5 py-1 font-bold text-[#2f7d4a]">
                {restaurant.estimatedMinutes} min
              </span>
            )}
        </div>
        {restaurant.lowestMatchingDishPrice !== undefined && (
          <p className="mt-4 text-xs text-[#6b6b6b]">
            Matching dish from{" "}
            <span className="font-extrabold text-[#c2410c]">
              ₹{restaurant.lowestMatchingDishPrice}
            </span>
          </p>
        )}
        <span className="tg-button-secondary mt-4 inline-flex w-full items-center justify-center px-4 text-sm text-[#c2410c]">
          View menu
        </span>
      </div>
    </>
  );

  if (!validRestaurantId) {
    return (
      <article className="tg-card group min-w-0 max-w-full overflow-hidden">
        {card}
      </article>
    );
  }

  return (
    <Link
      href={`/restaurants/${encodeURIComponent(validRestaurantId)}`}
      aria-label={`View menu for ${restaurant.name}`}
      className="tg-card group block min-w-0 max-w-full overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(120,60,20,.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea580c]"
    >
      {card}
    </Link>
  );
}
