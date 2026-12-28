"use client";

import { useEffect, useRef, useState } from "react";
import type { MenuToolResult } from "../../lib/client/chat";
import type { CartSuccessOrigin } from "../success/CartSuccessNotification";

export function ChatDishCard({
  dish,
  onAdd,
}: {
  dish: MenuToolResult;
  onAdd?: (
    dish: MenuToolResult,
    originRect?: CartSuccessOrigin,
  ) => Promise<boolean>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [added, setAdded] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!added) return;
    const timeout = window.setTimeout(() => setAdded(false), 900);
    return () => window.clearTimeout(timeout);
  }, [added]);

  async function handleAdd() {
    if (!onAdd || submitting) return;
    setSubmitting(true);
    const rect = addButtonRef.current?.getBoundingClientRect();
    const success = await onAdd(
      dish,
      rect
        ? {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          }
        : undefined,
    );
    setSubmitting(false);
    if (success) setAdded(true);
  }

  const canAdd = Boolean(dish.id && dish.restaurantId && onAdd);
  const vegLabel =
    dish.vegType === "veg"
      ? "Vegetarian"
      : dish.vegType === "egg"
        ? "Egg"
        : dish.vegType === "nonveg"
          ? "Non-vegetarian"
          : null;

  return (
    <article className="tg-card group min-w-0 max-w-full overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(120,60,20,.14)]">
      <div className="relative grid h-36 place-items-center overflow-hidden bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)]">
        <div className="absolute inset-0">
          <span className="absolute left-5 top-5 h-3 w-3 rounded-full bg-[#ff9f1c]" />
          <span className="absolute right-6 top-8 h-5 w-5 rounded-full bg-[#fbc4da]" />
        </div>
        <div className="grid h-24 w-24 place-items-center rounded-full border-[8px] border-white/75 bg-white/45 text-3xl font-black text-[#c2410c] shadow-[0_18px_34px_rgba(120,60,20,.18)] transition duration-300 group-hover:scale-[1.06]">
          {dish.name.charAt(0).toUpperCase()}
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-base font-extrabold text-[#1f1f1f]">
            {dish.name}
          </h3>
          {dish.price !== undefined && (
            <p className="shrink-0 text-base font-extrabold text-[#c2410c]">
              ₹{dish.price}
            </p>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold text-[#6b6b6b]">
          {vegLabel && (
            <span className="rounded-full bg-[#c4ecfa] px-2.5 py-1 text-[#1f1f1f]">
              {vegLabel}
            </span>
          )}
          {dish.jainFriendly && (
            <span className="rounded-full bg-[#fcefa1] px-2.5 py-1 text-[#1f1f1f]">
              Jain-friendly
            </span>
          )}
          {dish.rating !== undefined && (
            <span className="rounded-full bg-[#f5f2ec] px-2.5 py-1">
              ★ {dish.rating.toFixed(1)}
            </span>
          )}
        </div>
        {(dish.spiceLevel !== undefined ||
          dish.prepMinutes !== undefined ||
          dish.allergens?.length) && (
          <p className="mt-3 text-xs leading-5 text-[#6b6b6b]">
            {[
              dish.spiceLevel !== undefined
                ? `Spice ${dish.spiceLevel}/5`
                : null,
              dish.prepMinutes !== undefined
                ? `${dish.prepMinutes} min`
                : null,
              dish.allergens?.length
                ? `Allergens: ${dish.allergens.join(", ")}`
                : null,
            ].filter(Boolean).join(" · ")}
          </p>
        )}
        {onAdd && (
          <button
            ref={addButtonRef}
            type="button"
            onClick={handleAdd}
            disabled={!canAdd || submitting}
            className="tg-button-primary relative mt-4 flex w-full items-center justify-center gap-2 overflow-visible px-4 text-sm"
          >
            {added ? (
              <>
                <span aria-hidden="true">✓</span>
                Added
                <span aria-hidden="true" className="absolute inset-0">
                  <span className="tg-add-sparkle" />
                  <span className="tg-add-sparkle" />
                  <span className="tg-add-sparkle" />
                  <span className="tg-add-sparkle" />
                </span>
              </>
            ) : submitting ? (
              "Adding..."
            ) : (
              <>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-5 w-5"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Add to cart
              </>
            )}
          </button>
        )}
      </div>
    </article>
  );
}
