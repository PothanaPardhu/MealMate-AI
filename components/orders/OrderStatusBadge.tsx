import {
  statusLabel,
  type OrderStatus,
} from "../../lib/client/orders";

export function OrderStatusBadge({
  status,
}: {
  status: OrderStatus;
}) {
  const styles: Record<OrderStatus, string> = {
    PLACED: "bg-[#c4ecfa] text-[#1f1f1f]",
    ACCEPTED: "bg-[#fcefa1] text-[#1f1f1f]",
    PREPARING: "bg-[#ffd9b0] text-[#1f1f1f]",
    OUT_FOR_DELIVERY: "bg-[#fbc4da] text-[#1f1f1f]",
    DELIVERED: "bg-[#dcefc0] text-[#2f7d4a]",
    CANCELLED: "bg-[#f5f2ec] text-[#6b6b6b]",
  };
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-black ${styles[status]}`}
    >
      {statusLabel(status)}
    </span>
  );
}
