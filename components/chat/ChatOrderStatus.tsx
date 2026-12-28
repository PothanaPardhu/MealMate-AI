import type { ChatOrderStatus as ChatOrderStatusData } from "../../lib/client/chat";
import { statusLabel } from "../../lib/client/orders";

const progressStatuses = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

export function ChatOrderStatus({
  order,
}: {
  order: ChatOrderStatusData;
}) {
  const completedStatuses = new Set(
    order.statusHistory.map((event) => event.toStatus),
  );
  const currentIndex = progressStatuses.indexOf(
    order.status as (typeof progressStatuses)[number],
  );

  return (
    <section className="tg-card p-5" aria-label="Order status">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#c2410c]">
            {order.orderNumber}
          </p>
          <h3 className="mt-2 text-lg font-extrabold text-[#1f1f1f]">
            {order.restaurantName ?? "Order status"}
          </h3>
        </div>
        <span className="rounded-full bg-[#ffd9b0] px-3 py-1.5 text-xs font-black text-[#1f1f1f]">
          {statusLabel(order.status)}
        </span>
      </div>

      {order.status === "CANCELLED" ? (
        <div className="mt-5 rounded-[20px] bg-[#f5f2ec] p-4 text-sm font-bold text-[#6b6b6b]">
          Cancelled
        </div>
      ) : (
        <ol
          className="mt-5 grid grid-cols-1 gap-2 min-[480px]:grid-cols-5"
          aria-label="Order progress"
        >
          {progressStatuses.map((status, index) => {
            const completed = completedStatuses.has(status);
            const current = currentIndex === index && !completed;
            return (
              <li key={status} className="min-w-0">
                <span
                  className={`block h-1.5 rounded-full ${
                    completed || current
                      ? "bg-[#ea580c]"
                      : "bg-[#e7d8c9]"
                  }`}
                />
                <p
                  className={`mt-2 text-[10px] font-bold leading-4 ${
                    completed || current
                      ? "text-[#1f1f1f]"
                      : "text-[#6b6b6b]"
                  } ${current ? "tg-status-current" : ""}`}
                >
                  {statusLabel(status)}
                </p>
              </li>
            );
          })}
        </ol>
      )}

      {order.items.length > 0 && (
        <div className="mt-5 space-y-2 border-t border-[#e7d8c9] pt-4">
          {order.items.map((item, index) => (
            <div
              key={`${item.dishName}-${index}`}
              className="flex justify-between gap-4 text-sm"
            >
              <span className="text-[#6b6b6b]">
                {item.quantity} × {item.dishName}
              </span>
              <span className="font-bold text-[#1f1f1f]">
                ₹{item.lineTotal}
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="mt-4 flex justify-between gap-4 border-t border-[#e7d8c9] pt-4">
        <span className="text-sm font-bold text-[#6b6b6b]">Total</span>
        <span className="font-extrabold text-[#c2410c]">₹{order.total}</span>
      </div>
    </section>
  );
}
