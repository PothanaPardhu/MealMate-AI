import Link from "next/link";
import type { PlacedOrderConfirmation } from "../../lib/client/order-approval";
import { OrderStatusBadge } from "../orders/OrderStatusBadge";
import { SuccessCheckmark } from "./SuccessCheckmark";

export function OrderSuccessConfirmation({
  order,
  compact = false,
}: {
  order: PlacedOrderConfirmation;
  compact?: boolean;
}) {
  return (
    <section
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`relative isolate overflow-hidden rounded-[24px] border border-[#e7d8c9] bg-[linear-gradient(145deg,#fff,#fff7ed,#ffe3d6)] p-5 shadow-[0_10px_30px_rgba(120,60,20,.08)] ${
        compact ? "tg-success-enter" : "tg-success-enter sm:p-7"
      }`}
    >
      {!compact && (
        <div className="success-confetti" aria-hidden="true">
          {Array.from({ length: 14 }, (_, index) => (
            <span key={index} style={{ left: `${5 + index * 7}%` }} />
          ))}
        </div>
      )}
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          className={`relative shrink-0 ${compact ? "h-28 w-28" : "h-40 w-40"}`}
          aria-hidden="true"
        >
          <div className="tg-pack-receipt absolute left-1/2 top-0 w-24 -translate-x-1/2 rounded-[14px] border border-[#e7d8c9] bg-white p-2 text-center shadow-[0_8px_20px_rgba(120,60,20,.10)]">
            <span className="block text-[8px] font-black uppercase tracking-[0.12em] text-[#c2410c]">
              Order
            </span>
            <span className="mt-1 block truncate text-[9px] font-bold text-[#1f1f1f]">
              {order.orderNumber ?? order.id}
            </span>
          </div>
          <div className="tg-pack-container absolute bottom-8 left-5 h-9 w-12 rounded-[10px] bg-[#ffd9b0] shadow-[0_8px_18px_rgba(120,60,20,.12)]" />
          <div className="tg-pack-container tg-pack-container-delay absolute bottom-8 right-5 h-9 w-12 rounded-[10px] bg-[#fbc4da] shadow-[0_8px_18px_rgba(120,60,20,.12)]" />
          <div className="tg-pack-bag absolute bottom-0 left-1/2 h-24 w-28 -translate-x-1/2 rounded-b-[22px] rounded-t-[10px] border border-[#e7d8c9] bg-[linear-gradient(145deg,#fff1df,#ffd9b0)] shadow-[0_14px_30px_rgba(120,60,20,.16)]">
            <span className="absolute left-1/2 top-0 h-3 w-16 -translate-x-1/2 rounded-b-full bg-[#c2410c]" />
          </div>
          <div className="tg-pack-seal absolute bottom-5 left-1/2 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-br from-[#ea580c] to-[#c2410c] shadow-[0_10px_26px_rgba(234,88,12,.28)]">
            <SuccessCheckmark />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="tg-success-info">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#c2410c]">
              Order confirmed
            </p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#1f1f1f] sm:text-2xl">
              {compact
                ? "Your order has been placed!"
                : "Order placed successfully!"}
            </h2>
            <p className="mt-1 text-sm text-[#6b6b6b]">
              Order details are available in your order history.
            </p>
          </div>
          <dl className="tg-success-info tg-success-info-delay mt-5 grid gap-3 rounded-[20px] border border-white/90 bg-white/80 p-4 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="text-xs font-bold text-[#6b6b6b]">Order ID</dt>
              <dd className="mt-1 overflow-wrap-anywhere font-bold text-[#1f1f1f]">
                {order.id}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-bold text-[#6b6b6b]">Restaurant</dt>
              <dd className="mt-1 truncate font-bold text-[#1f1f1f]">
                {order.restaurantName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#6b6b6b]">Order total</dt>
              <dd className="mt-1 text-lg font-extrabold text-[#c2410c]">
                ₹{order.total}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-[#6b6b6b]">Status</dt>
              <dd className="mt-1">
                <OrderStatusBadge status={order.status} />
              </dd>
            </div>
          </dl>
          <div className="tg-success-info tg-success-info-delay-more mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/orders/${encodeURIComponent(order.id)}`}
              className="tg-button-primary inline-flex items-center justify-center px-5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea580c]"
            >
              Track your order
            </Link>
            <Link
              href="/orders"
              className="tg-button-secondary inline-flex items-center justify-center px-5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea580c]"
            >
              View my orders
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
