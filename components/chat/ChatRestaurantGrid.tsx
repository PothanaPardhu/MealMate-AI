import type { RestaurantToolResult } from "../../lib/client/chat";
import { RestaurantResultCard } from "./RestaurantResultCard";

export function ChatRestaurantGrid({
  restaurants,
}: {
  restaurants: RestaurantToolResult[];
}) {
  if (restaurants.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3">
      {restaurants.slice(0, 6).map((restaurant, index) => (
        <RestaurantResultCard
          key={restaurant.id ?? `${restaurant.name}-${index}`}
          restaurant={restaurant}
        />
      ))}
    </div>
  );
}
