import Link from "next/link";
import type { OrderSummary } from "../../lib/client/orders";
import { OrderStatusBadge } from "../orders/OrderStatusBadge";

export function OrderCancellationConfirmation({
  order,
}: {
  order: OrderSummary;
}) {
  return (
    <section
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="tg-cancel-enter rounded-[24px] border border-[#e7d8c9] bg-[linear-gradient(145deg,#fff,#f5f2ec)] p-5 shadow-[0_10px_30px_rgba(120,60,20,.08)] sm:p-6"
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row">
        <div
          className="relative h-32 w-32 shrink-0"
          aria-hidden="true"
        >
          <div className="tg-unpack-bag absolute bottom-0 left-1/2 h-20 w-24 -translate-x-1/2 rounded-b-[20px] rounded-t-[9px] border border-[#e7d8c9] bg-[linear-gradient(145deg,#fff1df,#ffd9b0)] shadow-[0_12px_26px_rgba(120,60,20,.14)]">
            <span className="absolute left-1/2 top-0 h-3 w-14 -translate-x-1/2 rounded-b-full bg-[#c2410c]" />
          </div>
          <div className="tg-unpack-container absolute left-2 top-8 h-8 w-10 rounded-[9px] bg-[#fbc4da]" />
          <div className="tg-unpack-container absolute right-2 top-5 h-8 w-10 rounded-[9px] bg-[#c4ecfa]" />
          <div className="tg-cancel-cross tg-cancel-ripple absolute bottom-3 left-1/2 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full bg-[#6b6b6b] text-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="h-6 w-6"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </div>
        </div>
        <div className="tg-cancel-info min-w-0 w-full flex-1">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#2f7d4a]">
            Cancellation confirmed
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-[#1f1f1f]">
            Order cancelled successfully
          </h2>
          <p className="mt-1 text-sm text-[#6b6b6b]">
            Your order has been cancelled.
          </p>
          <dl className="mt-4 grid gap-3 rounded-[20px] bg-white/80 p-4 text-sm sm:grid-cols-3">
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
              <dt className="text-xs font-bold text-[#6b6b6b]">Final status</dt>
              <dd className="mt-1">
                <OrderStatusBadge status={order.status} />
              </dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/orders"
              className="tg-button-primary inline-flex items-center justify-center px-5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea580c]"
            >
              View my orders
            </Link>
            <Link
              href="/restaurants"
              className="tg-button-secondary inline-flex items-center justify-center px-5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea580c]"
            >
              Back to restaurants
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
