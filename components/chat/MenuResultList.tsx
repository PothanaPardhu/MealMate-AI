import type { MenuToolResult } from "../../lib/client/chat";
import type { CartSuccessOrigin } from "../success/CartSuccessNotification";
import { ChatDishCard } from "./ChatDishCard";

export function MenuResultList({
  dishes,
  onAddDish,
}: {
  dishes: MenuToolResult[];
  onAddDish?: (
    dish: MenuToolResult,
    originRect?: CartSuccessOrigin,
  ) => Promise<boolean>;
}) {
  if (dishes.length === 0) return null;

  return (
    <div className="mt-3 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3">
      {dishes.slice(0, 6).map((dish, index) => (
        <ChatDishCard
          key={dish.id ?? `${dish.name}-${index}`}
          dish={dish}
          onAdd={onAddDish}
        />
      ))}
      {dishes.length > 6 && (
        <p className="text-xs font-bold text-[#6b6b6b]">
          +{dishes.length - 6} more menu items
        </p>
      )}
    </div>
  );
}
