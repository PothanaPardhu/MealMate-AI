"use client";

import type { CartView } from "../../lib/client/commerce";

export function CartLineItem({
  item,
  busy,
  onIncrease,
  onDecrease,
  onRemove,
}: {
  item: CartView["items"][number];
  busy: boolean;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
}) {
  return (
    <article className="tg-card flex gap-4 p-4 sm:p-5">
      <div className="grid h-20 w-20 shrink-0 place-items-center rounded-[20px] bg-[linear-gradient(145deg,#dcefc0,#fff1df,#ffe3d6)] text-2xl font-extrabold text-[#c2410c]">
        {item.name.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-extrabold text-[#1f1f1f]">{item.name}</h2>
            <p className="mt-1 text-sm text-[#6b6b6b]">
              ₹{item.unitPrice} each
            </p>
          </div>
          <p className="shrink-0 font-extrabold text-[#c2410c]">
            ₹{item.lineTotal}
          </p>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-grid grid-cols-[44px_44px_44px] overflow-hidden rounded-full bg-[#ea580c] text-white"
            aria-label={`Quantity for ${item.name}`}
          >
            <button
              type="button"
              onClick={onDecrease}
              disabled={busy}
              className="grid min-h-11 place-items-center text-lg font-black disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={`Decrease ${item.name} quantity`}
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#c2410c]">
                −
              </span>
            </button>
            <span
              className="grid min-h-11 place-items-center text-sm font-black"
              aria-live="polite"
            >
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={onIncrease}
              disabled={busy}
              className="grid min-h-11 place-items-center text-lg font-black disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={`Increase ${item.name} quantity`}
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#c2410c]">
                +
              </span>
            </button>
          </div>
          <button
            type="button"
            onClick={onRemove}
            disabled={busy}
            className="min-h-11 rounded-full px-3 text-sm font-bold text-[#c2410c] hover:bg-[#fff1df] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}
