import Link from "next/link";
import {
  statusLabel,
  type OrderGroups,
  type OrderSummary,
} from "../../lib/client/orders";
import { OrderStatusBadge } from "./OrderStatusBadge";

const variantStyles: Record<keyof OrderGroups, string> = {
  active: "border-[#e7d8c9] bg-white",
  completed: "border-[#c4ecfa] bg-[#f5f2ec]",
  cancelled: "border-[#e7d8c9] bg-[#f5f2ec]",
};

export function OrderCard({
  order,
  variant = "active",
}: {
  order: OrderSummary;
  variant?: keyof OrderGroups;
}) {
  return (
    <article
      className={`tg-card min-w-0 p-5 ${variantStyles[variant]}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words text-xs font-bold uppercase tracking-[0.14em] text-[#6b6b6b]">
            {order.orderNumber}
          </p>
          <h2 className="mt-2 break-words font-extrabold text-[#1f1f1f]">
            {order.restaurantName}
          </h2>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-4 text-sm text-[#6b6b6b]">
        Placed {new Date(order.placedAt).toLocaleString()}
      </p>
      <p className="mt-2 overflow-wrap-anywhere text-xs text-[#6b6b6b]">
        Order ID: <span className="font-mono">{order.id}</span>
      </p>
      <div className="mt-5 flex items-end justify-between gap-4 border-t border-[#e7d8c9] pt-4">
        <div>
          <p className="text-xs text-[#6b6b6b]">Status</p>
          <p className="mt-1 text-sm font-bold text-[#1f1f1f]">
            {statusLabel(order.status)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#6b6b6b]">Total</p>
          <p className="mt-1 text-lg font-extrabold text-[#c2410c]">
            ₹{order.total}
          </p>
        </div>
      </div>
      <Link
        href={`/orders/${encodeURIComponent(order.id)}`}
        aria-label={`View order ${order.orderNumber}`}
        className="tg-button-secondary mt-5 inline-flex w-full items-center justify-center px-4 text-sm text-[#c2410c]"
      >
        View order
      </Link>
    </article>
  );
}
