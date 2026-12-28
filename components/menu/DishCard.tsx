"use client";

import { useRef, useState } from "react";
import type { MenuDish } from "../../lib/client/commerce";
import type { CartSuccessOrigin } from "../success/CartSuccessNotification";

export function DishCard({
  dish,
  restaurantOpen,
  onAdd,
}: {
  dish: MenuDish;
  restaurantOpen: boolean;
  onAdd: (
    dish: MenuDish,
    originRect?: CartSuccessOrigin,
  ) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  async function handleAdd() {
    setSubmitting(true);
    try {
      const rect = addButtonRef.current?.getBoundingClientRect();
      await onAdd(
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
    } finally {
      setSubmitting(false);
    }
  }

  const vegLabel =
    dish.vegType === "veg"
      ? "Vegetarian"
      : dish.vegType === "egg"
        ? "Egg"
        : "Non-vegetarian";

  return (
    <article className="tg-card group min-w-0 max-w-full overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(120,60,20,.14)]">
      <div className="relative flex h-40 items-end overflow-hidden bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)] p-5">
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden"
        >
          <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-[10px] border-white/75 bg-white/35 shadow-[0_18px_34px_rgba(120,60,20,.18)] transition duration-300 group-hover:scale-[1.06]" />
          <div className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-3xl font-black text-white shadow-[0_12px_28px_rgba(234,88,12,.28)] transition duration-300 group-hover:scale-[1.04]">
            {dish.name.charAt(0).toUpperCase()}
          </div>
          <span className="absolute left-5 top-5 h-3 w-3 rounded-full bg-[#ff9f1c]" />
          <span className="absolute right-6 top-8 h-5 w-5 rounded-full bg-[#fbc4da]" />
        </div>
        <span
          className={`relative rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wide ${
            dish.vegType === "veg"
              ? "bg-[#c4ecfa] text-[#1f1f1f]"
              : dish.vegType === "egg"
                ? "bg-[#fcefa1] text-[#1f1f1f]"
                : "bg-[#fbc4da] text-[#1f1f1f]"
          }`}
        >
          {vegLabel}
        </span>
      </div>
      <div className="p-5">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold text-[#1f1f1f]">{dish.name}</h3>
            <p className="mt-2 text-lg font-extrabold text-[#c2410c]">
              ₹{dish.price}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#f5f2ec] px-3 py-1.5 text-xs font-black text-[#6b6b6b]">
            ★ {dish.rating.toFixed(1)}
          </span>
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-2 text-xs text-[#6b6b6b] min-[480px]:gap-3">
          <div className="rounded-2xl bg-[#f5f2ec] p-3">
            <dt>Spice</dt>
            <dd className="mt-1 font-black text-[#1f1f1f]">{dish.spiceLevel}/5</dd>
          </div>
          <div className="rounded-2xl bg-[#f5f2ec] p-3">
            <dt>Prep</dt>
            <dd className="mt-1 font-black text-[#1f1f1f]">{dish.prepMinutes} min</dd>
          </div>
          <div className="rounded-2xl bg-[#f5f2ec] p-3">
            <dt>Jain</dt>
            <dd className="mt-1 font-black text-[#1f1f1f]">
              {dish.jainFriendly ? "Friendly" : "Not marked"}
            </dd>
          </div>
        </dl>
        {dish.allergens.length > 0 && (
          <p className="mt-4 text-xs leading-5 text-[#6b6b6b]">
            Allergens: {dish.allergens.join(", ")}
          </p>
        )}
        <button
          ref={addButtonRef}
          type="button"
          onClick={handleAdd}
          disabled={submitting || !restaurantOpen}
          className="tg-button-primary mt-5 flex w-full items-center justify-center gap-2 px-4 text-sm group-hover:shadow-[0_16px_34px_rgba(234,88,12,.32)]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="h-5 w-5 transition duration-200 group-hover:rotate-90"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          {!restaurantOpen
            ? "Restaurant closed"
            : submitting
              ? "Adding..."
              : "Add to cart"}
        </button>
      </div>
    </article>
  );
}
